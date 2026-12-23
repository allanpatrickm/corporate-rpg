import { useCallback, useEffect, useRef, useState } from 'react';
import { COMPS, SEGMENT_ANGLE, WHEEL_SEGMENTS } from './data/gameData';
import {
  applyBuyInvestment,
  applyBuyPurchase,
  applyChooseTrack,
  applyClearCelebration,
  applyEnroll,
  applyFire,
  applyHire,
  applyNextTurn,
  applyRestAction,
  applySellInvestment,
  applyTeamParty,
  applyTeamRollAction,
  applyToggleBenefit,
  applyUpgradeAttr,
  applyWheelEvent,
  applyWorkAction,
  createInitialGame,
  currentPlayer,
  newPlayerSetup,
  rankInfo,
  rnd,
  score,
} from './engine/gameEngine';
import { api, getOrCreateUid } from './services/api';
import type {
  AdminData,
  CarEntity,
  CompanyEntity,
  GameState,
  NpcEntity,
  PlayerSetup,
  RoomState,
  SaveSlotPayload,
  TrackKey,
  ViewKey,
} from './types/game';
import { isSoundMuted, setSoundMuted, sfx } from './utils/audio';
import { ConfettiBurst } from './components/Confetti';
import { GameIcon } from './components/GameIcon';
import { AdminView } from './views/AdminView';
import { BadgesView, CvView } from './views/CvAndBadgeViews';
import { GameView } from './views/GameView';
import { HomeView } from './views/HomeView';
import { ManualView } from './views/ManualView';
import { OnlineView, SavesView } from './views/OnlineAndSavesViews';
import { OrgChartView } from './views/OrgChartView';
import { SetupView } from './views/SetupView';
import { StatsAndTrophiesView } from './views/StatsAndTrophiesView';

const SESSION_ID = Math.random().toString(36).slice(2, 10);
const SAVE_SLOTS = ['auto', 'slot1', 'slot2', 'slot3'];

function loadLocalAdmin(): AdminData {
  try {
    const raw = localStorage.getItem('crpg-adm-v2');
    if (raw) return { npcs: [], cars: [], comps: [], ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return { npcs: [], cars: [], comps: [] };
}

function saveLocalAdmin(adm: AdminData) {
  try {
    localStorage.setItem('crpg-adm-v2', JSON.stringify(adm));
  } catch {
    // ignore
  }
}

function loadLocalSaves(): Record<string, SaveSlotPayload> {
  const out: Record<string, SaveSlotPayload> = {};
  for (const k of SAVE_SLOTS) {
    try {
      const raw = localStorage.getItem(`crpg-save-${k}`);
      if (raw) out[k] = JSON.parse(raw);
    } catch {
      // ignore
    }
  }
  return out;
}

export function App() {
  const initialInviteCode = (() => {
    try {
      const code = new URLSearchParams(window.location.search).get('room') ?? '';
      const clean = code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
      return clean.length === 5 ? clean : '';
    } catch {
      return '';
    }
  })();

  const [view, setView] = useState<ViewKey>(initialInviteCode ? 'online' : 'home');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('crpg-theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const [muted, setMuted] = useState<boolean>(isSoundMuted());

  const [backendOnline, setBackendOnline] = useState(false);
  const [lanUrl, setLanUrl] = useState('');
  const [recentRooms, setRecentRooms] = useState<
    Array<{ code: string; status: string; len: number; players: number; at: number }>
  >([]);

  const [playerCount, setPlayerCount] = useState(1);
  const [gameLen, setGameLen] = useState(120);
  const [compIdx, setCompIdx] = useState(0);
  const [setups, setSetups] = useState<PlayerSetup[]>([newPlayerSetup(0)]);

  const [admin, setAdmin] = useState<AdminData>(() => loadLocalAdmin());
  const [saves, setSaves] = useState<Record<string, SaveSlotPayload>>(() => loadLocalSaves());
  const [game, setGame] = useState<GameState | null>(null);

  const [diceRolling, setDiceRolling] = useState(false);
  const [wheelSpinning, setWheelSpinning] = useState(false);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [confettiKey, setConfettiKey] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Multiplayer WebSocket state
  const uidRef = useRef<string>(getOrCreateUid());
  const [room, setRoom] = useState<RoomState | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const lastRoomVersionRef = useRef<number>(-1);
  const gameRef = useRef<GameState | null>(null);
  gameRef.current = game;

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 3800);
    return () => clearTimeout(t);
  }, [toastMsg]);

  // Apply theme
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('crpg-theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Probe backend health on mount
  useEffect(() => {
    let active = true;
    (async () => {
      const ok = await api.checkHealth();
      if (!active) return;
      setBackendOnline(ok);
      if (ok) {
        try {
          const [info, remoteSaves, remoteAdmin] = await Promise.all([
            api.getInfo(),
            api.listSaves(),
            api.getAdminData(),
          ]);
          if (!active) return;
          setLanUrl(info.frontendUrl);
          setRecentRooms(info.recentRooms);
          setSaves((prev) => {
            const merged = { ...prev };
            for (const [k, v] of Object.entries(remoteSaves)) {
              if (!merged[k] || v.at >= merged[k].at) merged[k] = v;
            }
            return merged;
          });
          setAdmin(remoteAdmin);
          saveLocalAdmin(remoteAdmin);
        } catch {
          // ignore
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Trigger confetti + sounds on game celebrations
  useEffect(() => {
    if (!game?.celebration) return;
    const cel = game.celebration;
    if (cel.kind === 'promotion' || cel.kind === 'victory') {
      sfx.promotion();
      setConfettiKey(cel.id);
    } else if (cel.kind === 'crit') {
      sfx.crit();
      setConfettiKey(cel.id);
    } else if (cel.kind === 'graduation') {
      sfx.promotion();
      setConfettiKey(cel.id);
    } else if (cel.kind === 'achievement') {
      sfx.achievement();
    }
    showToast(`${cel.title}${cel.subtitle ? ` — ${cel.subtitle}` : ''}`);
    setGame((prev) => (prev ? applyClearCelebration(prev) : prev));
  }, [game?.celebration, showToast]);

  // Sync player count
  const handleSetCount = (n: number) => {
    setPlayerCount(n);
    setSetups((prev) => Array.from({ length: n }, (_, i) => prev[i] ?? newPlayerSetup(i)));
  };

  const handleToggleSound = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    if (!next) sfx.click();
  };

  const handleToggleTheme = () => {
    sfx.click();
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  };

  // Save helpers
  const persistSave = useCallback(
    async (slot: string, targetGame: GameState, quiet = false) => {
      const topPlayer = targetGame.pl.reduce((a, b) => (score(a) >= score(b) ? a : b));
      const payload: SaveSlotPayload = {
        names: targetGame.pl.map((p) => p.name),
        round: Math.min(targetGame.round, targetGame.max),
        max: targetGame.max,
        at: Date.now(),
        top: rankInfo(topPlayer)[1],
        over: Boolean(targetGame.over),
        G: targetGame,
      };
      try {
        localStorage.setItem(`crpg-save-${slot}`, JSON.stringify(payload));
      } catch {
        // ignore quota
      }
      setSaves((prev) => ({ ...prev, [slot]: payload }));
      if (backendOnline) {
        try {
          await api.putSave(slot, payload);
        } catch {
          // ignore
        }
      }
      if (!quiet) {
        sfx.coin();
        showToast(`Jogo salvo (${slot === 'auto' ? 'Automático' : `Espaço ${slot.slice(4)}`}).`);
      }
    },
    [backendOnline, showToast],
  );

  const pushWsState = useCallback((nextGame: GameState) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          type: 'push_state',
          game: nextGame,
          sid: SESSION_ID,
        }),
      );
    }
  }, []);

  const commitGame = useCallback(
    (nextGame: GameState) => {
      setGame(nextGame);
      setWheelRotation(nextGame.rot);
      if (room && wsRef.current?.readyState === WebSocket.OPEN) {
        pushWsState(nextGame);
      }
    },
    [room, pushWsState],
  );

  // Connect WebSocket to a room
  const connectRoom = useCallback(
    (code: string) => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      lastRoomVersionRef.current = -1;
      const ws = new WebSocket(api.wsUrl(code));
      wsRef.current = ws;

      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          if (msg.type === 'room_state') {
            const incoming: RoomState = msg.room;
            setRoom(incoming);
            if (
              incoming.game &&
              incoming.v > lastRoomVersionRef.current &&
              (incoming.by !== SESSION_ID || !gameRef.current)
            ) {
              lastRoomVersionRef.current = incoming.v;
              setGame(incoming.game);
              setWheelRotation(incoming.game.rot ?? 0);
              setView('game');
            } else if (incoming.v > lastRoomVersionRef.current) {
              lastRoomVersionRef.current = incoming.v;
            }
          } else if (msg.type === 'presence') {
            setRoom((prev) => (prev ? { ...prev, connected: msg.connected } : prev));
          } else if (msg.type === 'error') {
            showToast(msg.message);
          }
        } catch {
          // ignore
        }
      };
      ws.onerror = () => {
        showToast('Falha na conexão WebSocket com o servidor.');
      };
      ws.onclose = () => {
        if (wsRef.current === ws) wsRef.current = null;
      };
    },
    [showToast],
  );

  const leaveRoom = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setRoom(null);
    lastRoomVersionRef.current = -1;
  }, []);

  const handleCreateRoom = async () => {
    if (setups[0].left > 0) return showToast('Distribua todos os pontos do seu personagem.');
    try {
      const created = await api.createRoom(uidRef.current, gameLen, setups[0]);
      setRoom(created);
      connectRoom(created.code);
      setView('online');
      showToast(`Sala ${created.code} criada!`);
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Erro ao criar sala.');
    }
  };

  const handleJoinRoom = useCallback(
    async (code: string) => {
      try {
        const found = await api.getRoom(code);
        setRoom(found);
        connectRoom(found.code);
        setView('online');
      } catch (e) {
        showToast(e instanceof Error ? e.message : 'Sala não encontrada.');
      }
    },
    [connectRoom, showToast],
  );

  // Abrir automaticamente sala recebida via link de convite (?room=CODE)
  const inviteHandledRef = useRef(false);
  useEffect(() => {
    if (!backendOnline || !initialInviteCode || inviteHandledRef.current) return;
    inviteHandledRef.current = true;
    handleJoinRoom(initialInviteCode);
    try {
      window.history.replaceState({}, '', window.location.pathname);
    } catch {
      // ignore
    }
  }, [backendOnline, initialInviteCode, handleJoinRoom]);

  const handleStartOnline = () => {
    if (!room || room.host !== uidRef.current || room.seats.length < 2) return;
    const allComps: CompanyEntity[] = [...COMPS, ...admin.comps];
    const selectedComp = allComps[compIdx] ?? COMPS[0];
    const initial = createInitialGame(
      room.seats.map((s) => s.pl),
      room.len,
      selectedComp,
      admin.npcs,
      admin.cars,
      room.seats.map((s) => s.uid),
    );
    setGame(initial);
    setWheelRotation(0);
    setView('game');
    wsRef.current?.send(
      JSON.stringify({
        type: 'start_game',
        uid: uidRef.current,
        game: initial,
        sid: SESSION_ID,
      }),
    );
  };

  const startLocalGame = () => {
    leaveRoom();
    const allComps: CompanyEntity[] = [...COMPS, ...admin.comps];
    const selectedComp = allComps[compIdx] ?? COMPS[0];
    const initial = createInitialGame(setups, gameLen, selectedComp, admin.npcs, admin.cars);
    setGame(initial);
    setWheelRotation(0);
    sfx.coin();
    setView('game');
  };

  const myTurn = !room || !game || currentPlayer(game).uid === uidRef.current;

  // Action handlers
  const handleWorkAction = (actIdx: number) => {
    if (!game || diceRolling) return;
    const d1 = rnd();
    const d2 = rnd();
    setDiceRolling(true);
    sfx.diceRoll();
    setGame({ ...game, ph: 'roll' });

    setTimeout(() => {
      const next = applyWorkAction(game, actIdx, d1, d2);
      setDiceRolling(false);
      if (next.last?.entry.lv === 'good') sfx.success();
      else if (next.last?.entry.lv === 'bad') sfx.fail();
      else if (next.last?.entry.lv === 'awful') sfx.fumble();
      commitGame(next);
    }, 680);
  };

  const handleTeamAction = (idx: number) => {
    if (!game || diceRolling) return;
    if (idx === 3) {
      sfx.success();
      commitGame(applyTeamParty(game));
      return;
    }
    const d1 = rnd();
    const d2 = rnd();
    setDiceRolling(true);
    sfx.diceRoll();
    setGame({ ...game, ph: 'roll' });

    setTimeout(() => {
      const next = applyTeamRollAction(game, idx, d1, d2);
      setDiceRolling(false);
      if (next.last?.entry.lv === 'good') sfx.success();
      else sfx.fail();
      commitGame(next);
    }, 680);
  };

  const handleSpinWheel = () => {
    if (!game || wheelSpinning) return;
    setWheelSpinning(true);
    const segIdx = Math.floor(Math.random() * WHEEL_SEGMENTS.length);
    const currentMod = wheelRotation % 360;
    const delta = (((-segIdx * SEGMENT_ANGLE - currentMod) % 360) + 360) % 360;
    const jitter = Math.random() * 10 - 5;
    const targetRot = wheelRotation + 1800 + delta + jitter;
    setWheelRotation(targetRot);

    // Tick sound pulses
    let tickCount = 0;
    const tickTimer = setInterval(() => {
      tickCount++;
      sfx.wheelTick();
      if (tickCount > 14) clearInterval(tickTimer);
    }, 220);

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => {
      clearInterval(tickTimer);
      setWheelSpinning(false);
      const next = applyWheelEvent(game, segIdx, targetRot);
      commitGame(next);
    }, reduced ? 80 : 3900);
  };

  const handleNextTurn = () => {
    if (!game) return;
    sfx.click();
    const next = applyNextTurn(game);
    commitGame(next);
    if (!room) {
      persistSave('auto', next, true);
    }
  };

  // Admin persistence
  const handleSaveAdminEntity = async (
    kind: 'npcs' | 'cars' | 'comps',
    entity: NpcEntity | CarEntity | CompanyEntity,
  ) => {
    const id = entity.id || `${Date.now()}`;
    const item = { ...entity, id };
    const exists = admin[kind].some((x) => x.id === id);
    const updated: AdminData = {
      ...admin,
      [kind]: exists
        ? admin[kind].map((x) => (x.id === id ? item : x))
        : [...admin[kind], item],
    };
    setAdmin(updated);
    saveLocalAdmin(updated);
    if (backendOnline) {
      await api.upsertAdminEntity(kind, id, item).catch(() => {});
    }
  };

  const handleSeedNpcs = async (npcs: NpcEntity[]) => {
    const updated: AdminData = {
      ...admin,
      npcs: [...admin.npcs, ...npcs],
    };
    setAdmin(updated);
    saveLocalAdmin(updated);
    if (backendOnline) {
      for (const npc of npcs) {
        await api.upsertAdminEntity('npcs', npc.id, npc).catch(() => {});
      }
    }
    sfx.coin();
    showToast(`${npcs.length} concorrentes gerados! Você pode editá-los na aba Admin.`);
  };

  const handleDeleteAdminEntity = async (kind: 'npcs' | 'cars' | 'comps', id: string) => {
    const updated: AdminData = {
      ...admin,
      [kind]: admin[kind].filter((x) => x.id !== id),
    };
    setAdmin(updated);
    saveLocalAdmin(updated);
    if (backendOnline) {
      await api.deleteAdminEntity(kind, id).catch(() => {});
    }
  };

  const navItems: Array<[ViewKey, string, string, boolean]> = [
    ['manual', 'book-open', 'Manual', false],
    ['game', 'gamepad-2', 'Jogo', !game],
    ['stats', 'line-chart', 'Evolução', !game],
    ['org', 'network', 'Organograma', false],
    ['admin', 'shield', 'Admin', false],
    ['cv', 'file-text', 'Currículo', !game],
    ['badge', 'contact', 'Crachá', !game],
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <ConfettiBurst triggerKey={confettiKey} onDone={() => setConfettiKey(null)} />

      {view !== 'home' && (
        <nav className="sticky top-0 z-30 bg-card border-b-2 border-bd flex items-center gap-1.5 px-3 py-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setView('home')}
            className="flex items-center gap-2 font-display font-extrabold text-lg mr-2 shrink-0 bg-transparent border-0 cursor-pointer text-tx"
          >
            <span className="w-8 h-8 rounded-lg grid place-items-center bg-ac text-white">
              <GameIcon name="briefcase" className="w-4 h-4" />
            </span>
            Corporate RPG
          </button>

          {navItems.map(([key, icon, label, disabled]) => (
            <button
              key={key}
              type="button"
              disabled={disabled}
              onClick={() => {
                sfx.click();
                setView(key);
              }}
              className={`g-btn !py-1.5 !px-3 text-xs shrink-0 ${view === key ? 'g-btn-primary' : ''}`}
            >
              <GameIcon name={icon} className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}

          {room ? (
            <button
              type="button"
              onClick={() => setView('online')}
              className={`g-btn !py-1.5 !px-3 text-xs shrink-0 ${view === 'online' ? 'g-btn-primary' : ''}`}
            >
              <GameIcon name="globe" className="w-3.5 h-3.5" />
              Sala {room.code}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setView('saves')}
              className={`g-btn !py-1.5 !px-3 text-xs shrink-0 ${view === 'saves' ? 'g-btn-primary' : ''}`}
            >
              <GameIcon name="save" className="w-3.5 h-3.5" />
              {game ? 'Salvar' : 'Jogos salvos'}
            </button>
          )}

          <div className="flex-1" />

          <button
            type="button"
            className="g-btn !py-1.5 !px-2.5 text-xs shrink-0"
            aria-label="Alternar som"
            onClick={handleToggleSound}
          >
            <GameIcon name={muted ? 'volume-x' : 'volume-2'} className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            className="g-btn !py-1.5 !px-2.5 text-xs shrink-0"
            aria-label="Alternar tema"
            onClick={handleToggleTheme}
          >
            <GameIcon name={theme === 'dark' ? 'sun' : 'moon'} className="w-3.5 h-3.5" />
          </button>
        </nav>
      )}

      <div className="flex-1">
        {view === 'home' && (
          <HomeView
            hasActiveGame={Boolean(game)}
            backendOnline={backendOnline}
            soundMuted={muted}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onToggleSound={handleToggleSound}
            onContinue={() => setView('game')}
            onNewGame={() => {
              leaveRoom();
              setGame(null);
              setView('setup');
            }}
            onNavigate={setView}
          />
        )}

        {view === 'setup' && (
          <SetupView
            playerCount={playerCount}
            gameLen={gameLen}
            compIdx={compIdx}
            players={setups}
            admin={admin}
            onSetCount={handleSetCount}
            onSetLen={setGameLen}
            onSetComp={setCompIdx}
            onUpdatePlayer={(idx, next) =>
              setSetups((prev) => prev.map((p, i) => (i === idx ? next : p)))
            }
            onStart={startLocalGame}
            onSeedNpcs={handleSeedNpcs}
            onOpenAdmin={() => setView('admin')}
          />
        )}

        {view === 'game' && game && (
          <GameView
            g={game}
            myTurn={myTurn}
            isOnlineHost={Boolean(room && room.host === uidRef.current)}
            roomCode={room?.code ?? null}
            diceRolling={diceRolling}
            wheelSpinning={wheelSpinning}
            wheelRotation={wheelRotation}
            onChooseTrack={(t: TrackKey) => commitGame(applyChooseTrack(game, t))}
            onUpgradeAttr={(idx) => commitGame(applyUpgradeAttr(game, idx))}
            onToggleBenefit={(k) => commitGame(applyToggleBenefit(game, k))}
            onEnroll={(idx) => {
              sfx.coin();
              commitGame(applyEnroll(game, idx));
            }}
            onWorkAction={handleWorkAction}
            onRestAction={(idx) => {
              sfx.success();
              commitGame(applyRestAction(game, idx));
            }}
            onHire={(id) => {
              sfx.coin();
              commitGame(applyHire(game, id));
            }}
            onFire={(id) => commitGame(applyFire(game, id))}
            onTeamAction={handleTeamAction}
            onBuyInvestment={(k) => {
              sfx.coin();
              commitGame(applyBuyInvestment(game, k));
            }}
            onSellInvestment={(k) => {
              sfx.coin();
              commitGame(applySellInvestment(game, k));
            }}
            onBuyPurchase={(k) => {
              sfx.coin();
              commitGame(applyBuyPurchase(game, k));
            }}
            onSpinWheel={handleSpinWheel}
            onNextTurn={handleNextTurn}
            onSkipTurn={handleNextTurn}
            onNewLocal={() => {
              leaveRoom();
              setGame(null);
              setView('setup');
            }}
          />
        )}

        {view === 'stats' && game && <StatsAndTrophiesView g={game} />}
        {view === 'org' && <OrgChartView g={game} admin={admin} />}
        {view === 'cv' && game && <CvView g={game} />}
        {view === 'badge' && game && <BadgesView g={game} />}
        {view === 'manual' && <ManualView />}

        {view === 'admin' && (
          <AdminView
            admin={admin}
            backendOnline={backendOnline}
            onSaveEntity={handleSaveAdminEntity}
            onDeleteEntity={handleDeleteAdminEntity}
            onToast={showToast}
          />
        )}

        {view === 'saves' && (
          <SavesView
            saves={saves}
            backendOnline={backendOnline}
            hasGame={Boolean(game)}
            isOnline={Boolean(room)}
            onSave={(slot) => game && persistSave(slot, game)}
            onLoad={(slot) => {
              const b = saves[slot];
              if (!b) return;
              leaveRoom();
              setGame(b.G);
              setWheelRotation(b.G.rot ?? 0);
              setView('game');
              sfx.coin();
              showToast(`Jogo carregado: mês ${b.round}.`);
            }}
            onDelete={async (slot) => {
              try {
                localStorage.removeItem(`crpg-save-${slot}`);
              } catch {
                // ignore
              }
              setSaves((prev) => {
                const next = { ...prev };
                delete next[slot];
                return next;
              });
              if (backendOnline) {
                await api.deleteSave(slot).catch(() => {});
              }
            }}
          />
        )}

        {view === 'online' && (
          <OnlineView
            backendOnline={backendOnline}
            lanUrl={lanUrl}
            uid={uidRef.current}
            room={room}
            recentRooms={recentRooms}
            gameLen={gameLen}
            localPlayer={setups[0]}
            onSetLen={setGameLen}
            onUpdateLocalPlayer={(next) => setSetups((prev) => [next, ...prev.slice(1)])}
            onCreateRoom={handleCreateRoom}
            onJoinRoom={handleJoinRoom}
            onSeatMe={() => {
              wsRef.current?.send(
                JSON.stringify({ type: 'seat', uid: uidRef.current, pl: setups[0] }),
              );
            }}
            onUnseat={() => {
              wsRef.current?.send(JSON.stringify({ type: 'unseat', uid: uidRef.current }));
            }}
            onStartOnline={handleStartOnline}
            onGoToGame={() => setView('game')}
            onLeaveRoom={() => {
              leaveRoom();
              setGame(null);
              setView('home');
            }}
            onNewLocal={() => {
              leaveRoom();
              setGame(null);
              setView('setup');
            }}
            onToast={showToast}
          />
        )}
      </div>

      {toastMsg && (
        <div
          role="status"
          className="fixed left-1/2 -translate-x-1/2 bottom-5 z-50 bg-tx text-bg font-bold text-sm px-4 py-2.5 rounded-xl shadow-lg max-w-[calc(100%-32px)] anim-fade-up"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}

export default App;
