import { useState } from 'react';
import { TEMPERAMENTS } from '../data/gameData';
import type { PlayerSetup, RoomState, SaveSlotPayload } from '../types/game';
import { GameIcon } from '../components/GameIcon';
import { PlayerCardSetup } from '../components/PlayerCardSetup';
import { Avatar, IconTile, Tag } from '../components/UiPrimitives';

const SLOTS = ['auto', 'slot1', 'slot2', 'slot3'] as const;
const slotLabel = (k: string) => (k === 'auto' ? 'Salvamento automático' : `Espaço ${k.slice(4)}`);
const fmtWhen = (t: number) =>
  new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export function SavesView({
  saves,
  backendOnline,
  hasGame,
  isOnline,
  onSave,
  onLoad,
  onDelete,
}: {
  saves: Record<string, SaveSlotPayload>;
  backendOnline: boolean;
  hasGame: boolean;
  isOnline: boolean;
  onSave: (slot: string) => void;
  onLoad: (slot: string) => void;
  onDelete: (slot: string) => void;
}) {
  const [confirmDel, setConfirmDel] = useState<string | null>(null);

  return (
    <div className="max-w-5xl mx-auto px-4 py-4">
      <h1 className="font-display font-extrabold text-3xl mb-1">Jogos salvos</h1>
      <p className="text-sm text-mut mb-4">
        {backendOnline
          ? 'Os jogos ficam salvos no servidor e também em cache neste navegador.'
          : 'Modo local: os jogos ficam salvos neste navegador.'}
      </p>

      <div className="grid sm:grid-cols-2 gap-3">
        {SLOTS.map((slot) => {
          const b = saves[slot];
          return (
            <div key={slot} className="g-card space-y-2">
              <h2 className="font-display font-bold text-lg flex items-center gap-2 m-0">
                <IconTile name={slot === 'auto' ? 'clock' : 'save'} color={slot === 'auto' ? '--teal' : '--ac'} size="sm" />
                {slotLabel(slot)}
              </h2>
              {b ? (
                <div>
                  <div className="font-extrabold">{b.names.join(', ')}</div>
                  <div className="text-xs text-mut font-semibold">
                    Mês {b.round}/{b.max} · cargo mais alto: {b.top}
                    {b.over ? ' · partida encerrada' : ''}
                    <br />
                    Salvo em {fmtWhen(b.at)}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-mut m-0">Vazio</p>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                {b && (
                  <button type="button" className="g-btn g-btn-primary text-sm" onClick={() => onLoad(slot)}>
                    <GameIcon name="play" className="w-4 h-4" />
                    Carregar
                  </button>
                )}
                {hasGame && !isOnline && slot !== 'auto' && (
                  <button type="button" className="g-btn g-btn-gold text-sm" onClick={() => onSave(slot)}>
                    <GameIcon name="save" className="w-4 h-4" />
                    Salvar aqui
                  </button>
                )}
                {b &&
                  (confirmDel === slot ? (
                    <>
                      <button
                        type="button"
                        className="g-btn g-btn-danger text-sm"
                        onClick={() => {
                          setConfirmDel(null);
                          onDelete(slot);
                        }}
                      >
                        Confirmar
                      </button>
                      <button type="button" className="g-btn text-sm" onClick={() => setConfirmDel(null)}>
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="g-btn g-btn-danger text-sm"
                      aria-label="Apagar"
                      onClick={() => setConfirmDel(slot)}
                    >
                      <GameIcon name="trash-2" className="w-4 h-4" />
                    </button>
                  ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function OnlineView({
  backendOnline,
  lanUrl,
  uid,
  room,
  recentRooms,
  gameLen,
  localPlayer,
  onSetLen,
  onUpdateLocalPlayer,
  onCreateRoom,
  onJoinRoom,
  onSeatMe,
  onUnseat,
  onStartOnline,
  onGoToGame,
  onLeaveRoom,
  onNewLocal,
  onToast,
}: {
  backendOnline: boolean;
  lanUrl: string;
  uid: string;
  room: RoomState | null;
  recentRooms: Array<{ code: string; status: string; len: number; players: number; at: number }>;
  gameLen: number;
  localPlayer: PlayerSetup;
  onSetLen: (len: number) => void;
  onUpdateLocalPlayer: (next: PlayerSetup) => void;
  onCreateRoom: () => void;
  onJoinRoom: (code: string) => void;
  onSeatMe: () => void;
  onUnseat: () => void;
  onStartOnline: () => void;
  onGoToGame: () => void;
  onLeaveRoom: () => void;
  onNewLocal: () => void;
  onToast: (msg: string) => void;
}) {
  const [joinCode, setJoinCode] = useState(() => {
    try {
      const code = new URLSearchParams(window.location.search).get('room') ?? '';
      return code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
    } catch {
      return '';
    }
  });

  if (!backendOnline) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <h1 className="font-display font-extrabold text-3xl mb-3">Jogar online</h1>
        <div className="g-card space-y-3">
          <h2 className="font-display font-bold text-xl flex items-center gap-2 m-0">
            <IconTile name="wifi-off" color="--coral" size="sm" />
            Servidor multiplayer não detectado
          </h2>
          <p className="text-sm text-mut m-0">
            O multiplayer em tempo real precisa do servidor ativo (backend FastAPI + WebSocket). Se estiver rodando localmente, inicie a pasta <code className="bg-bg px-1.5 py-0.5 rounded font-bold text-tx">backend/</code> (veja o <code className="bg-bg px-1.5 py-0.5 rounded font-bold text-tx">README.md</code>). Se estiver na internet, aguarde alguns segundos para o servidor acordar e recarregue a página.
          </p>
          <button type="button" className="g-btn g-btn-primary" onClick={onNewLocal}>
            <GameIcon name="sparkles" />
            Jogar neste aparelho mesmo
          </button>
        </div>
      </div>
    );
  }

  if (!room) {
    const shareUrl = lanUrl || window.location.origin;
    return (
      <div className="max-w-5xl mx-auto px-4 py-4 space-y-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl m-0">Jogar online</h1>
          <p className="text-sm text-mut mt-1">
            Compartilhe este link para cada jogador abrir no próprio navegador ou celular:{' '}
            {shareUrl && <b className="text-tx">{shareUrl}</b>}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-3">
          <div className="g-card space-y-3">
            <h2 className="font-display font-bold text-lg flex items-center gap-2 m-0">
              <IconTile name="log-in" color="--mint" size="sm" />
              Entrar numa sala
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                className="g-input uppercase font-display font-extrabold text-xl tracking-[0.18em]"
                maxLength={5}
                placeholder="EX: K7Q2M"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                onKeyDown={(e) => e.key === 'Enter' && joinCode.length === 5 && onJoinRoom(joinCode)}
              />
              <button
                type="button"
                disabled={joinCode.length !== 5}
                className="g-btn g-btn-primary shrink-0"
                onClick={() => onJoinRoom(joinCode)}
              >
                <GameIcon name="arrow-right" />
                Abrir
              </button>
            </div>

            {recentRooms.length > 0 && (
              <div className="pt-2 border-t-2 border-dashed border-bd space-y-1.5">
                <div className="text-xs font-extrabold text-mut flex items-center gap-1">
                  <GameIcon name="clock" className="w-3.5 h-3.5" />
                  Salas recentes
                </div>
                {recentRooms.map((r) => (
                  <div key={r.code} className="flex items-center justify-between text-sm">
                    <span>
                      <b className="tracking-widest">{r.code}</b>{' '}
                      <span className="text-xs text-mut">
                        ({r.players}/4 · {r.status === 'lobby' ? 'aguardando' : r.status === 'play' ? 'em jogo' : 'encerrada'})
                      </span>
                    </span>
                    <button type="button" className="g-btn !py-1 !px-2.5 text-xs" onClick={() => onJoinRoom(r.code)}>
                      <GameIcon name="play" className="w-3 h-3" />
                      Entrar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="g-card space-y-3">
            <h2 className="font-display font-bold text-lg flex items-center gap-2 m-0">
              <IconTile name="plus" color="--ac" size="sm" />
              Criar uma sala
            </h2>
            <div className="flex flex-wrap gap-2">
              {[
                [80, 'Curta'],
                [120, 'Normal'],
                [180, 'Longa'],
              ].map(([n, label]) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => onSetLen(Number(n))}
                  className={`g-btn text-sm ${gameLen === n ? 'g-btn-primary' : ''}`}
                >
                  {label} · {n}
                </button>
              ))}
            </div>
            <p className="text-xs text-mut font-semibold m-0">
              Ajuste seu personagem abaixo e clique em Criar sala.
            </p>
            <button type="button" className="g-btn g-btn-gold text-base" onClick={onCreateRoom}>
              <GameIcon name="globe" />
              Criar sala
            </button>
          </div>
        </div>

        <h2 className="font-display font-bold text-xl flex items-center gap-2 pt-2">
          <IconTile name="user-round" color="--violet" size="sm" />
          Seu personagem
        </h2>
        <div className="max-w-xl">
          <PlayerCardSetup player={localPlayer} index={0} onChange={onUpdateLocalPlayer} />
        </div>
      </div>
    );
  }

  const seated = room.seats.some((s) => s.uid === uid);
  const isHost = room.host === uid;

  const inviteBase = (lanUrl && /^https?:\/\//.test(lanUrl) ? lanUrl : window.location.origin).replace(/\/$/, '');
  const inviteUrl = `${inviteBase}/?room=${room.code}`;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(room.code);
      onToast('Código copiado!');
    } catch {
      onToast(`Código da sala: ${room.code}`);
    }
  };

  const copyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      onToast('Link de convite copiado!');
    } catch {
      onToast(inviteUrl);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 space-y-4">
      <div className="g-card turn-banner">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-white/85">Código da sala</div>
            <div className="font-display font-extrabold text-5xl tracking-[0.18em] leading-none">
              {room.code}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="g-btn g-btn-gold" onClick={copyInviteLink}>
              <GameIcon name="link" />
              Copiar link
            </button>
            <button type="button" className="g-btn" onClick={copyCode}>
              <GameIcon name="copy" />
              Copiar código
            </button>
            <button type="button" className="g-btn" onClick={onLeaveRoom}>
              <GameIcon name="log-out" />
              Sair
            </button>
          </div>
        </div>
        <div className="text-xs font-bold text-white/90 mt-2">
          Partida {room.len} meses · {room.seats.length}/4 jogadores
          {room.connected !== undefined ? ` · ${room.connected} conectado(s) em tempo real` : ''}
        </div>
      </div>

      <div className="g-card space-y-2">
        <h2 className="font-display font-bold text-xl flex items-center gap-2 m-0">
          <IconTile name="users" color="--violet" size="sm" />
          Na sala
        </h2>
        {room.seats.map((s) => (
          <div key={s.uid} className="flex items-center gap-2 py-2 border-b-2 border-dashed border-bd last:border-b-0">
            <Avatar person={s.pl} />
            <b className="text-base">{s.pl.name}</b>
            {s.uid === room.host && (
              <Tag color="--gold2" icon="crown">
                anfitrião
              </Tag>
            )}
            {s.uid === uid && <Tag color="--ac">você</Tag>}
            <Tag icon={TEMPERAMENTS[s.pl.tp].e}>{TEMPERAMENTS[s.pl.tp].n}</Tag>
          </div>
        ))}

        {room.status !== 'lobby' ? (
          <button type="button" className="g-btn g-btn-primary text-base mt-2" onClick={onGoToGame}>
            <GameIcon name="play" />
            {seated ? 'Ir para o jogo' : 'Assistir partida'}
          </button>
        ) : (
          <div className="flex flex-wrap gap-2 items-center pt-2">
            {isHost ? (
              <>
                <button
                  type="button"
                  disabled={room.seats.length < 2}
                  className="g-btn g-btn-gold text-base"
                  onClick={onStartOnline}
                >
                  <GameIcon name="rocket" />
                  Começar partida
                </button>
                <span className="text-xs text-mut font-semibold">
                  {room.seats.length < 2 ? 'Precisa de pelo menos 2 jogadores.' : 'Todos prontos!'}
                </span>
              </>
            ) : seated ? (
              <>
                <span className="text-sm text-mut font-bold">Aguardando o anfitrião começar...</span>
                <button type="button" className="g-btn text-sm" onClick={onUnseat}>
                  Sair da vaga
                </button>
              </>
            ) : null}
          </div>
        )}
      </div>

      {room.status === 'lobby' && !seated && (
        <div className="space-y-3">
          <h2 className="font-display font-bold text-xl">Monte seu personagem para entrar</h2>
          <PlayerCardSetup player={localPlayer} index={0} onChange={onUpdateLocalPlayer} />
          <button
            type="button"
            disabled={room.seats.length >= 4 || localPlayer.left > 0}
            className="g-btn g-btn-gold text-base"
            onClick={onSeatMe}
          >
            <GameIcon name="log-in" />
            Entrar na sala
          </button>
        </div>
      )}
    </div>
  );
}
