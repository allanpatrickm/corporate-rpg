import { useState } from 'react';
import { ACHIEVEMENTS } from '../data/achievements';
import {
  ACTS,
  AT,
  BEN,
  CAT,
  CON,
  COUNTRIES,
  EDU,
  EV,
  GRAD,
  INVESTMENTS,
  MGR_RANK,
  NEED,
  PURCHASES,
  RANK_COLORS,
  RANKS,
  REQ,
  TACTS,
  TEAM_TRAITS,
  TEAMREQ,
  TEMPERAMENTS,
  TRACK,
} from '../data/gameData';
import {
  actionModifier,
  currentPlayer,
  diff,
  eduCost,
  formatBRL,
  formatModCompact,
  formatMonthDate,
  hasBen,
  penalties,
  rankInfo,
  slots,
  teamBonus,
  teamBudget,
  teamMorale,
  teamPayroll,
  teamPower,
  teamSlots,
  wellbeingCost,
} from '../engine/gameEngine';
import type { GameState, Player, TrackKey } from '../types/game';
import { Dice3D } from '../components/Dice3D';
import { GameIcon } from '../components/GameIcon';
import { Avatar, IconTile, ImpactBars, LogCard, StatBar, Tag } from '../components/UiPrimitives';
import { Wheel } from '../components/Wheel';

export function PlayerSheet({ p, g }: { p: Player; g: GameState }) {
  const n = NEED[p.rank];
  const r = rankInfo(p);
  const tp = TEMPERAMENTS[p.tp];
  const pIdx = g.pl.indexOf(p);
  const car = hasBen(p, 'carro') && g.cars.length ? g.cars[Math.max(0, pIdx) % g.cars.length] : null;

  return (
    <div className={`g-card ${p.out ? 'opacity-60' : ''}`}>
      <div className="flex items-center gap-3">
        <Avatar person={p} />
        <div className="min-w-0">
          <div className="font-display font-extrabold text-xl truncate">{p.name}</div>
          <div className="flex flex-wrap gap-1 mt-0.5">
            <Tag color="--ac" icon={r[0]}>
              {p.out ? 'Demitido(a)' : r[1]}
            </Tag>
            <Tag color="--orange" icon={tp.e}>
              {tp.n}
            </Tag>
            <Tag color="--violet" icon="puzzle">
              {p.disc}
            </Tag>
            {(p.warnings ?? 0) > 0 && (
              <Tag color="--coral" icon="triangle-alert">
                Advertência RH
              </Tag>
            )}
          </div>
        </div>
      </div>

      <div className="text-xs text-mut font-semibold mt-2">
        MAT {p.mat} · {p.age} anos · {p.sign}
        <br />
        {p.city ? `${p.city}, ` : ''}
        {COUNTRIES[p.co]?.[1]}
      </div>

      <div className="grid grid-cols-2 gap-2 my-2.5">
        <div className="border-2 border-bd rounded-xl p-2 bg-bg">
          <div className="text-[11px] font-bold uppercase text-mut tracking-wide">Salário</div>
          <div className="font-display font-extrabold text-lg tabular-nums">{formatBRL(p.sal)}</div>
        </div>
        <div className="border-2 border-bd rounded-xl p-2 bg-bg">
          <div className="text-[11px] font-bold uppercase text-mut tracking-wide">Carteira</div>
          <div className="font-display font-extrabold text-lg tabular-nums">{formatBRL(p.cash)}</div>
        </div>
      </div>

      <div className="text-xs text-mut font-semibold">
        Formação <b className="text-tx">{p.fp}</b> ·{' '}
        {p.grad ? 'graduado(a)' : `graduação: faltam ${p.gl} meses`}
        {n ? ` (próx. cargo exige ${REQ[p.rank + 1]})` : ''}
        {p.study ? ` · ${EDU[p.study.i].n}: faltam ${p.study.left}` : ''}
      </div>

      {n ? (
        <>
          <div className="text-xs font-extrabold mt-2">
            Carreira: {p.prog}/{n} PC
          </div>
          <div className="h-2.5 bg-bg2 rounded-full overflow-hidden border border-bd my-1">
            <div
              className="h-full rounded-full transition-all duration-500 bar-shimmer"
              style={{ width: `${Math.min(100, (p.prog / n) * 100)}%`, background: 'var(--gold)' }}
            />
          </div>
          <div className="flex flex-wrap gap-1 mt-1">
            <Tag color={p.st >= 1 ? '--mint' : '--mut'} icon={p.st >= 1 ? 'check' : 'gift'}>
              Prêmio
            </Tag>
            <Tag color={p.st >= 2 ? '--mint' : '--mut'} icon={p.st >= 2 ? 'check' : 'banknote'}>
              Aumento
            </Tag>
            <Tag icon="award">Promoção</Tag>
          </div>
        </>
      ) : (
        <div className="mt-2">
          <Tag color="--gold2" icon="crown">
            No topo!
          </Tag>
        </div>
      )}

      <div className="mt-2.5">
        <StatBar icon="zap" label="Motivação" value={p.motivation} color={p.motivation <= 3 ? '--coral' : '--mint'} />
        <StatBar icon="smile" label="Humor" value={p.mood} color={p.mood <= 3 ? '--coral' : '--teal'} />
        <StatBar icon="battery-low" label="Cansaço" value={p.fatigue} color={p.fatigue >= 7 ? '--coral' : '--orange'} />
        <StatBar icon="heart" label="Saúde" value={p.health} color="--coral" />
        <StatBar icon="mic" label="Oratória" value={p.or || 2} color="--violet" max={5} />
        <StatBar icon="sparkles" label="Carisma" value={p.ca || 2} color="--pink" max={5} />
        {car && (
          <div className="text-xs font-bold text-mut flex items-center gap-1.5 mt-1">
            <GameIcon name="car" className="w-3.5 h-3.5 text-teal" />
            {car.name}
          </div>
        )}
      </div>

      <div className="mt-2.5 flex flex-wrap gap-1 items-center text-xs text-mut font-semibold">
        Benefícios:{' '}
        {p.ben.length
          ? p.ben.map((k) => {
              const b = BEN.find((x) => x.k === k);
              return b ? (
                <Tag key={k} color="--gold2" icon={b.e}>
                  {b.n}
                </Tag>
              ) : null;
            })
          : 'nenhum'}
      </div>

      {p.rank >= MGR_RANK && (
        <div className="mt-2 flex flex-wrap gap-1 items-center text-xs text-mut font-semibold">
          Equipe ({p.team.length}/{teamSlots(p.rank)}):{' '}
          {p.team.length ? p.team.map((m) => <Avatar key={m.id} person={m} small />) : 'ninguém ainda'}
        </div>
      )}
    </div>
  );
}

export function CompanyPanel({ g }: { g: GameState }) {
  const c = g.comp;
  const npcs = [...g.npcs].sort((a, b) => b.rank - a.rank || (b.prog ?? 0) - (a.prog ?? 0));
  const p = currentPlayer(g);

  return (
    <div className="flex flex-col gap-3">
      <div className="g-card" style={{ borderTopWidth: '5px', borderTopColor: c.c }}>
        <div className="flex items-center gap-2.5">
          <IconTile name={c.icon} color={c.c} size="md" />
          <div className="min-w-0">
            <div className="font-display font-extrabold text-lg leading-tight truncate">{c.name}</div>
            <div className="text-xs text-mut font-semibold">{c.ramo}</div>
          </div>
        </div>
        <p className="text-xs text-mut mt-2 mb-1">
          <b className="text-tx">Problema:</b> {c.prob}
        </p>
        <p className="text-xs text-mut mb-2">
          <b className="text-tx">Característica:</b> {c.trait} (+1 em {AT[c.bo]?.[1]})
        </p>

        {CON.map((meta, i) => (
          <StatBar
            key={meta[1]}
            icon={meta[0]}
            label={meta[1]}
            value={g.co[i]}
            color={g.co[i] <= 3 ? '--coral' : meta[2]}
          />
        ))}
        <p className="text-[11px] text-mut font-semibold mt-1">
          Moral ≤2: −1 motivação/mês. Resultados ≥8: +1 humor. Moral ≥8 anima as equipes.
        </p>

        {g.cars.length > 0 && (
          <div className="mt-3 pt-2 border-t-2 border-dashed border-bd">
            <h3 className="font-display font-bold text-sm flex items-center gap-1.5 mb-1.5">
              <GameIcon name="car" className="w-4 h-4 text-teal" />
              Frota
            </h3>
            <div className="grid gap-1.5">
              {g.cars.map((car) => (
                <div
                  key={car.id}
                  className="flex items-center gap-2 border-2 border-bd rounded-xl p-1 bg-bg text-xs"
                  title={car.desc}
                >
                  {car.img ? (
                    <img src={car.img} alt={car.name} className="w-14 h-9 object-cover rounded-lg" />
                  ) : (
                    <IconTile name="car" color="--teal" size="sm" />
                  )}
                  <div className="min-w-0">
                    <div className="font-bold truncate">{car.name}</div>
                    <div className="text-mut">{car.plate}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {npcs.length > 0 && (
          <div className="mt-3 pt-2 border-t-2 border-dashed border-bd">
            <h3 className="font-display font-bold text-sm flex items-center gap-1.5 mb-1.5">
              <GameIcon name="bot" className="w-4 h-4 text-coral" />
              Adversários (colaboradores)
            </h3>
            <div className="grid gap-1.5">
              {npcs.map((n) => (
                <div key={n.id} className="flex items-center gap-2">
                  <Avatar person={n} small />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-extrabold truncate">{n.name}</div>
                    <div className="text-[11px] text-mut">{rankInfo(n)[1]}</div>
                  </div>
                  <Tag color="--coral">
                    {n.prog ?? 0}/{NEED[n.rank] ?? 0}
                  </Tag>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Quick achievements preview */}
      <div className="g-card">
        <div className="flex items-center justify-between mb-1.5">
          <h3 className="font-display font-bold text-sm flex items-center gap-1.5 m-0">
            <GameIcon name="trophy" className="w-4 h-4 text-gold2" />
            Troféus de {p.name}
          </h3>
          <Tag color="--gold2">
            {p.achievements.length}/{ACHIEVEMENTS.length}
          </Tag>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ACHIEVEMENTS.map((a) => {
            const ok = p.achievements.includes(a.id);
            return (
              <span
                key={a.id}
                title={`${a.name}: ${a.desc}`}
                className={`w-8 h-8 rounded-lg grid place-items-center border-2 transition-transform hover:scale-110 ${
                  ok ? 'text-white border-transparent' : 'bg-bg text-mut/40 border-bd'
                }`}
                style={ok ? { background: `var(${a.color})` } : undefined}
              >
                <GameIcon name={a.icon} className="w-4 h-4" />
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function GameView({
  g,
  myTurn,
  isOnlineHost,
  roomCode,
  diceRolling,
  wheelSpinning,
  wheelRotation,
  onChooseTrack,
  onUpgradeAttr,
  onToggleBenefit,
  onEnroll,
  onWorkAction,
  onRestAction,
  onHire,
  onFire,
  onTeamAction,
  onBuyInvestment,
  onSellInvestment,
  onBuyPurchase,
  onSpinWheel,
  onNextTurn,
  onSkipTurn,
  onNewLocal,
}: {
  g: GameState;
  myTurn: boolean;
  isOnlineHost: boolean;
  roomCode: string | null;
  diceRolling: boolean;
  wheelSpinning: boolean;
  wheelRotation: number;
  onChooseTrack: (t: TrackKey) => void;
  onUpgradeAttr: (idx: number) => void;
  onToggleBenefit: (k: string) => void;
  onEnroll: (idx: number) => void;
  onWorkAction: (idx: number) => void;
  onRestAction: (idx: number) => void;
  onHire: (id: string) => void;
  onFire: (id: string) => void;
  onTeamAction: (idx: number) => void;
  onBuyInvestment: (k: string) => void;
  onSellInvestment: (k: string) => void;
  onBuyPurchase: (k: string) => void;
  onSpinWheel: () => void;
  onNextTurn: () => void;
  onSkipTurn: () => void;
  onNewLocal: () => void;
}) {
  const p = currentPlayer(g);
  const pn = penalties(p);
  const availableActs = ACTS.map((a, i) => ({ a, i })).filter(
    ({ a }) => p.rank >= a.min && p.rank <= a.max && (!a.tr || a.tr === p.track),
  );
  const cats = Array.from(
    new Set([...availableActs.map(({ a }) => a.a), 7, 8, 10, ...(p.rank >= MGR_RANK ? [9] : [])]),
  ).sort((a, b) => a - b);

  const [selectedCat, setSelectedCat] = useState<number>(p.rank >= MGR_RANK ? 9 : cats[0] ?? 0);
  const [confirmFireId, setConfirmFireId] = useState<string | null>(null);
  const activeCat = cats.includes(selectedCat) ? selectedCat : cats[0];

  const target = diff(p.rank);

  const n = NEED[p.rank];
  const m1 = n ? Math.ceil(n / 3) : 0;
  const m2 = n ? Math.ceil((n * 2) / 3) : 0;
  const req = REQ[p.rank + 1];
  const tq = TEAMREQ[p.rank + 1];
  const nextMilestone = !n
    ? 'Você chegou ao topo!'
    : p.st < 1
      ? `Prêmio em ${Math.max(0, m1 - p.prog)} PC`
      : p.st < 2
        ? `Aumento em ${Math.max(0, m2 - p.prog)} PC`
        : `Promoção em ${Math.max(0, n - p.prog)} PC`;

  const sl = teamSlots(p.rank);
  const bg = teamBudget(p.rank);
  const pr = teamPayroll(p);

  return (
    <div className="max-w-[1720px] mx-auto px-3 md:px-4 py-3 grid grid-cols-1 lg:grid-cols-[295px_minmax(0,1fr)] xl:grid-cols-[295px_minmax(0,1fr)_305px] gap-3 items-start">
      {/* Left sidebar */}
      <aside className="flex flex-col gap-3 lg:sticky lg:top-[64px]">
        <PlayerSheet p={p} g={g} />
        {g.pl.length > 1 && (
          <div className="g-card">
            <h3 className="font-display font-bold text-base flex items-center gap-2 mb-2">
              <IconTile name="users" color="--violet" size="sm" />
              Jogadores
            </h3>
            <div className="grid gap-1.5">
              {g.pl.map((q) => (
                <div
                  key={q.mat}
                  className={`flex items-center gap-2 text-sm py-1 ${q === p ? 'font-extrabold' : 'font-semibold'}`}
                >
                  <Avatar person={q} small />
                  <span className="truncate flex-1">{q.name}</span>
                  <Tag color="--ac" icon={rankInfo(q)[0]}>
                    {rankInfo(q)[1]}
                  </Tag>
                  {q.out && (
                    <Tag color="--coral" icon="door-open">
                      fora
                    </Tag>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </aside>

      {/* Main board */}
      <section className="flex flex-col gap-3 min-w-0">
        {g.over ? (
          <div className="g-card turn-banner">
            <h2 className="font-display font-extrabold text-2xl flex items-center gap-2 text-white mb-2">
              <GameIcon name="trophy" className="w-7 h-7" />
              Fim de jogo
            </h2>
            <div className="flex items-center gap-3 text-lg font-bold mb-4">
              <Avatar person={{ av: g.over.winnerAv, photo: g.over.winnerPhoto, name: g.over.winnerName }} />
              <span>
                <b>{g.over.winnerName}</b> {g.over.why}.{' '}
                {g.over.winnerIsNpc ? 'Derrota para os colaboradores.' : 'Vitória!'}
              </span>
            </div>
            <button type="button" className="g-btn g-btn-gold text-base !px-5 !py-2.5" onClick={onNewLocal}>
              <GameIcon name="rotate-ccw" className="w-5 h-5" />
              Novo jogo
            </button>
          </div>
        ) : (
          <>
            {/* Turn banner */}
            <div className="g-card turn-banner">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar person={p} />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white/85 uppercase tracking-wide">Vez de</div>
                    <h2 className="font-display font-extrabold text-2xl text-white leading-tight truncate">
                      {p.name} · {rankInfo(p)[1]}
                    </h2>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card/95 text-tx border-2 border-gold font-extrabold text-xs tabular-nums">
                    <GameIcon name="calendar" className="w-3.5 h-3.5 text-gold2" />
                    Mês {Math.min(g.round, g.max)}/{g.max} · {formatMonthDate(g.date, g.round)}
                  </span>
                  {roomCode && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card/95 text-tx border-2 border-mint font-extrabold text-xs">
                      <GameIcon name="globe" className="w-3.5 h-3.5 text-mint" />
                      Sala {roomCode}
                      {myTurn ? ' · sua vez' : ''}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Start of month + competencies */}
            <div className="g-card">
              <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-2">
                <IconTile name="newspaper" color="--teal" size="sm" />
                Início do mês
              </h2>
              {g.notes.map((entry) => (
                <LogCard key={entry.id} entry={entry} />
              ))}

              <div className="mt-3 pt-2 border-t-2 border-dashed border-bd">
                <h3 className="font-display font-bold text-base flex items-center gap-2 mb-1.5">
                  <GameIcon name="activity" className="w-4 h-4 text-ac" />
                  Competências
                  {p.pts > 0 && <Tag color="--gold2">{p.pts} ponto(s) para distribuir</Tag>}
                </h3>
                <div className="grid sm:grid-cols-2 gap-x-4">
                  {AT.map((attr, j) => (
                    <div
                      key={attr[1]}
                      className="flex items-center justify-between py-1.5 border-b border-dashed border-bd/60"
                    >
                      <span className="flex items-center gap-2 text-sm font-bold">
                        <IconTile name={attr[0]} color={attr[2]} size="sm" />
                        {attr[1]}
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="flex gap-0.5">
                          {Array.from({ length: 8 }, (_, k) => (
                            <i
                              key={k}
                              className="w-2.5 h-2.5 rounded-[3px] block"
                              style={{ background: k < p.at[j] ? `var(${attr[2]})` : 'var(--bd)' }}
                            />
                          ))}
                        </span>
                        <b className="min-w-[16px] text-right tabular-nums text-sm">{p.at[j]}</b>
                        {p.pts > 0 && g.ph === 'choose' && p.at[j] < 8 && myTurn && (
                          <button
                            type="button"
                            className="g-btn !px-1.5 !py-0.5 text-xs"
                            aria-label={`Aumentar ${attr[1]}`}
                            onClick={() => onUpgradeAttr(j)}
                          >
                            <GameIcon name="plus" className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </span>
                    </div>
                  ))}
                </div>

                {pn.length > 0 && (
                  <p className="text-coral font-bold text-sm flex items-center gap-1.5 mt-2">
                    <GameIcon name="circle-alert" className="w-4 h-4 shrink-0" />
                    Penalidade de −{pn.length} nas rolagens: {pn.join(', ')}.
                  </p>
                )}
              </div>
            </div>

            {/* Phase card */}
            {!myTurn && (g.ph === 'pick' || g.ph === 'choose' || g.ph === 'roll') ? (
              <div className="g-card">
                <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-1">
                  <IconTile name="clock" color="--teal" size="sm" />
                  Vez de {p.name}
                </h2>
                <p className="text-sm text-mut m-0">
                  A tela se atualiza automaticamente em tempo real via WebSocket quando a jogada chegar.
                </p>
                {isOnlineHost && (
                  <button type="button" className="g-btn mt-3" onClick={onSkipTurn}>
                    <GameIcon name="skip-forward" />
                    Pular a vez (jogador ausente)
                  </button>
                )}
              </div>
            ) : g.ph === 'pick' ? (
              <div className="g-card">
                <h2 className="font-display font-bold text-xl flex items-center gap-2 mb-2">
                  <IconTile name="compass" color="--gold2" size="sm" />
                  Escolha sua trilha de carreira
                </h2>
                <p className="text-sm text-mut mb-3">
                  Você chegou ao topo da carreira de analista. Escolha definitivamente entre trilha técnica ou de liderança (+1 nas rolagens e ações exclusivas).
                </p>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {(['T', 'L'] as TrackKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      className="g-btn !justify-start !items-start !text-left !p-3.5"
                      onClick={() => onChooseTrack(key)}
                    >
                      <IconTile name={TRACK[key][0]} color={key === 'T' ? '--teal' : '--violet'} size="lg" />
                      <div>
                        <div className="font-display font-extrabold text-base">{TRACK[key][1]}</div>
                        <div className="text-xs text-mut font-semibold">
                          {key === 'T'
                            ? 'Trilha técnica: +1 em Execução, Finanças e Estratégia. Ações exclusivas de inovação e pareceres.'
                            : 'Trilha de liderança: +1 em Liderança, Comunicação e Networking. Ações exclusivas de gestão de pessoas.'}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : g.ph === 'roll' ? (
              <div className="g-card">
                <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-2">
                  <IconTile name="dice-5" color="--violet" size="sm" />
                  Rolando dados 3D...
                </h2>
                <Dice3D values={null} rolling={true} />
              </div>
            ) : g.ph === 'choose' ? (
              <div className="g-card">
                <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-1">
                  <IconTile name="dice-5" color="--violet" size="sm" />
                  Escolha sua ação
                </h2>
                <p className="text-xs text-mut font-semibold mb-3">
                  2d6 + bônus (competência, temperamento, formação, trilha, equipe) contra a dificuldade (6 + cargo + risco).
                </p>

                <div className="flex flex-wrap gap-1.5 mb-3">
                  {cats.map((cIdx) => {
                    const active = activeCat === cIdx;
                    const colorVar = CAT[cIdx][2];
                    return (
                      <button
                        key={cIdx}
                        type="button"
                        onClick={() => {
                          setSelectedCat(cIdx);
                          setConfirmFireId(null);
                        }}
                        className="g-btn !py-1.5 !px-3 text-xs"
                        style={
                          active
                            ? {
                                background: `var(${colorVar})`,
                                color: '#fff',
                                borderColor: `color-mix(in srgb, var(${colorVar}) 70%, #000)`,
                                boxShadow: `0 3px 0 color-mix(in srgb, var(${colorVar}) 70%, #000)`,
                              }
                            : undefined
                        }
                      >
                        <GameIcon
                          name={CAT[cIdx][0]}
                          className="w-3.5 h-3.5"
                          style={{ color: active ? '#fff' : `var(${colorVar})` }}
                        />
                        {CAT[cIdx][1]}
                      </button>
                    );
                  })}
                </div>

                {/* Category bodies */}
                {activeCat === 9 ? (
                  <div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                      <div className="border-2 border-bd rounded-xl p-2 bg-bg">
                        <div className="text-[11px] font-bold uppercase text-mut">Vagas</div>
                        <div className="font-display font-extrabold text-xl">
                          {p.team.length}/{sl}
                        </div>
                      </div>
                      <div className="border-2 border-bd rounded-xl p-2 bg-bg">
                        <div className="text-[11px] font-bold uppercase text-mut">Folha / orçam.</div>
                        <div className="font-display font-extrabold text-sm">
                          {formatBRL(pr)} / {formatBRL(bg)}
                        </div>
                      </div>
                      <div className="border-2 border-bd rounded-xl p-2 bg-bg">
                        <div className="text-[11px] font-bold uppercase text-mut">Força</div>
                        <div className="font-display font-extrabold text-xl">{teamPower(p)}</div>
                      </div>
                      <div className="border-2 border-bd rounded-xl p-2 bg-bg">
                        <div className="text-[11px] font-bold uppercase text-mut">Moral média</div>
                        <div className="font-display font-extrabold text-xl">
                          {p.team.length ? teamMorale(p) : '—'}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-mut font-semibold mb-3">
                      A equipe gera até 3 PC/mês. Quem tem nível 3+ dá +1 na própria área (máx. +2).
                      {TEAMREQ[p.rank + 1] ? (
                        <>
                          {' '}
                          Próxima promoção exige <b className="text-tx">{TEAMREQ[p.rank + 1]} pessoas</b>.
                        </>
                      ) : null}
                    </p>

                    <h3 className="font-display font-bold text-base flex items-center gap-1.5 mb-2">
                      <GameIcon name="zap" className="w-4 h-4 text-ac" />
                      Ações de gestão (gastam o turno)
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-2 mb-4">
                      {TACTS.map((t, idx) => {
                        const cost = t.cost ? Math.round(p.sal * t.cost) : 0;
                        const disabled = !p.team.length || cost > p.cash;
                        const bonusText =
                          t.k === 'deleg'
                            ? `bônus ${formatModCompact(
                                Math.floor(teamPower(p) / 3) + Math.floor(p.at[1] / 2) - pn.length,
                              )} · alvo ${target + (t.r ?? 0)}`
                            : t.r !== undefined
                              ? `bônus ${formatModCompact(
                                  actionModifier(p, { a: 1, r: t.r }, g.comp),
                                )} · alvo ${target + t.r}`
                              : '';
                        return (
                          <button
                            key={t.k}
                            type="button"
                            disabled={disabled}
                            onClick={() => onTeamAction(idx)}
                            className="g-btn !justify-start !items-start !text-left !p-3"
                          >
                            <IconTile name={t.e} color="--ac" />
                            <div>
                              <div className="font-bold text-sm">{t.n}</div>
                              <div className="text-xs text-mut font-semibold">
                                {t.d}
                                {cost > 0 ? ` · custo ${formatBRL(cost)}` : ''}
                                {bonusText ? ` · ${bonusText}` : ''}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <h3 className="font-display font-bold text-base flex items-center gap-1.5 mb-2">
                      <GameIcon name="users-round" className="w-4 h-4 text-violet" />
                      Sua equipe
                    </h3>
                    {p.team.length ? (
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 mb-4">
                        {p.team.map((m) => {
                          const tr = TEAM_TRAITS[m.tr];
                          const a = AT[m.a];
                          return (
                            <div key={m.id} className="border-2 border-bd rounded-2xl p-3 bg-bg flex flex-col gap-1.5">
                              <div className="flex items-center gap-2">
                                <Avatar person={m} />
                                <div className="min-w-0">
                                  <div className="font-bold truncate">{m.name}</div>
                                  <Tag color={a[2]} icon={a[0]}>
                                    {a[1]}
                                  </Tag>
                                </div>
                              </div>
                              <div className="text-xs font-bold flex items-center gap-2">
                                Nível
                                <span className="flex gap-1">
                                  {[1, 2, 3, 4, 5].map((lv) => (
                                    <i
                                      key={lv}
                                      className="w-2.5 h-2.5 rounded-[3px] block"
                                      style={{ background: lv <= m.lvl ? 'var(--gold)' : 'var(--bd)' }}
                                    />
                                  ))}
                                </span>
                              </div>
                              <StatBar icon="smile" label="Moral" value={m.mor} color="--teal" />
                              <div className="text-xs text-mut font-semibold">
                                <b>{tr[1]}:</b> {tr[2]}
                              </div>
                              <div className="text-xs font-bold">{formatBRL(m.sal)}/mês</div>
                              {confirmFireId === m.id ? (
                                <div className="flex gap-1.5 mt-1">
                                  <button
                                    type="button"
                                    className="g-btn g-btn-danger text-xs flex-1 !py-1"
                                    onClick={() => {
                                      setConfirmFireId(null);
                                      onFire(m.id);
                                    }}
                                  >
                                    Confirmar
                                  </button>
                                  <button
                                    type="button"
                                    className="g-btn text-xs !py-1"
                                    onClick={() => setConfirmFireId(null)}
                                  >
                                    Cancelar
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  className="g-btn g-btn-danger text-xs !py-1 mt-1"
                                  onClick={() => setConfirmFireId(m.id)}
                                >
                                  <GameIcon name="user-minus" className="w-3.5 h-3.5" />
                                  Desligar
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-mut mb-4">Ninguém ainda. Contrate abaixo.</p>
                    )}

                    <h3 className="font-display font-bold text-base flex items-center gap-1.5 mb-2">
                      <GameIcon name="user-plus" className="w-4 h-4 text-mint" />
                      Candidatos deste mês
                    </h3>
                    {p.hired && (
                      <p className="text-xs text-mut font-bold mb-2">
                        Você já contratou este mês. Novos candidatos chegam no próximo turno.
                      </p>
                    )}
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {p.cands.map((m) => {
                        const tr = TEAM_TRAITS[m.tr];
                        const a = AT[m.a];
                        const canHire = !p.hired && p.team.length < sl && pr + m.sal <= bg;
                        return (
                          <div key={m.id} className="border-2 border-bd rounded-2xl p-3 bg-bg flex flex-col gap-1.5">
                            <div className="flex items-center gap-2">
                              <Avatar person={m} />
                              <div className="min-w-0">
                                <div className="font-bold truncate">{m.name}</div>
                                <Tag color={a[2]} icon={a[0]}>
                                  {a[1]}
                                </Tag>
                              </div>
                            </div>
                            <div className="text-xs font-bold flex items-center gap-2">
                              Nível
                              <span className="flex gap-1">
                                {[1, 2, 3, 4, 5].map((lv) => (
                                  <i
                                    key={lv}
                                    className="w-2.5 h-2.5 rounded-[3px] block"
                                    style={{ background: lv <= m.lvl ? 'var(--gold)' : 'var(--bd)' }}
                                  />
                                ))}
                              </span>
                            </div>
                            <div className="text-xs text-mut font-semibold">
                              <b>{tr[1]}:</b> {tr[2]}
                            </div>
                            <div className="text-xs font-bold">{formatBRL(m.sal)}/mês</div>
                            <button
                              type="button"
                              disabled={!canHire}
                              className="g-btn g-btn-primary text-xs !py-1.5 mt-1"
                              onClick={() => onHire(m.id)}
                            >
                              <GameIcon name="user-plus" className="w-3.5 h-3.5" />
                              Contratar
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : activeCat === 7 ? (
                  <div>
                    <p className="text-xs text-mut font-semibold mb-2.5">
                      Carteira: <b className="text-tx">{formatBRL(p.cash)}</b>. Formação dá +1 nas rolagens a cada 5 pontos e é exigida nas promoções.
                    </p>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {EDU.map((e, idx) => {
                        if (p.rank < e.min) {
                          return (
                            <button key={e.n} type="button" disabled className="g-btn !justify-start !text-left !p-3">
                              <IconTile name="lock" color="--mut" />
                              <div>
                                <div className="font-bold text-sm">{e.n}</div>
                                <div className="text-xs text-mut">Disponível em {RANKS[e.min][1]}</div>
                              </div>
                            </button>
                          );
                        }
                        const cost = eduCost(p, e);
                        const disabled = cost > p.cash || (e.dur > 1 && !!p.study) || (e.dur === 1 && p.cl >= 4);
                        return (
                          <button
                            key={e.n}
                            type="button"
                            disabled={disabled}
                            onClick={() => onEnroll(idx)}
                            className="g-btn !justify-start !items-start !text-left !p-3"
                          >
                            <IconTile name={e.e} color="--orange" />
                            <div>
                              <div className="font-bold text-sm">{e.n}</div>
                              <div className="text-xs text-mut font-semibold">
                                {e.d} · custo {formatBRL(cost)} · +{e.fp} formação · +{e.g} PC
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    {p.study && (
                      <p className="text-xs font-bold text-mut mt-2">
                        Em andamento: {EDU[p.study.i].n} (faltam {p.study.left} meses).
                      </p>
                    )}
                  </div>
                ) : activeCat === 10 ? (
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-mut font-semibold mb-2">
                        Carteira disponível: <b className="text-tx">{formatBRL(p.cash)}</b>. Investimentos e compras não gastam o seu turno!
                      </p>
                      <h3 className="font-display font-bold text-base flex items-center gap-1.5 mb-2">
                        <GameIcon name="trending-up" className="w-4 h-4 text-mint" />
                        Investimentos (renda mensal automática)
                      </h3>
                      <div className="grid sm:grid-cols-2 gap-2">
                        {INVESTMENTS.map((inv) => {
                          const qty = p.investments?.[inv.k] ?? 0;
                          const locked = p.rank < inv.minRank;
                          return (
                            <div
                              key={inv.k}
                              className="border-2 border-bd rounded-2xl p-3 bg-bg flex flex-col justify-between gap-2"
                            >
                              <div className="flex items-start gap-2.5">
                                <IconTile name={locked ? 'lock' : inv.e} color={locked ? '--mut' : '--mint'} />
                                <div className="min-w-0">
                                  <div className="font-bold text-sm flex items-center gap-1.5 flex-wrap">
                                    {inv.n}
                                    {qty > 0 && (
                                      <Tag color="--mint">
                                        {qty} {qty === 1 ? 'cota' : 'cotas'}
                                      </Tag>
                                    )}
                                  </div>
                                  <div className="text-xs text-mut font-semibold">
                                    {locked ? `Disponível em ${RANKS[inv.minRank][1]}` : inv.d}
                                  </div>
                                </div>
                              </div>
                              {!locked && (
                                <div className="flex items-center gap-2 pt-1">
                                  <button
                                    type="button"
                                    disabled={p.cash < inv.price}
                                    onClick={() => onBuyInvestment(inv.k)}
                                    className="g-btn g-btn-primary text-xs flex-1 !py-1.5"
                                  >
                                    <GameIcon name="plus" className="w-3.5 h-3.5" />
                                    Aplicar {formatBRL(inv.price)}
                                  </button>
                                  {qty > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => onSellInvestment(inv.k)}
                                      className="g-btn text-xs !py-1.5"
                                    >
                                      Resgatar
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-display font-bold text-base flex items-center gap-1.5 mb-2">
                        <GameIcon name="shopping-bag" className="w-4 h-4 text-gold2" />
                        Compras & Estilo de Vida
                      </h3>
                      <div className="grid sm:grid-cols-2 gap-2">
                        {PURCHASES.map((item) => {
                          const locked = p.rank < item.minRank;
                          const owned = !item.repeatable && Boolean(p.purchases?.includes(item.k));
                          const disabled = locked || owned || p.cash < item.price;
                          return (
                            <button
                              key={item.k}
                              type="button"
                              disabled={disabled}
                              onClick={() => onBuyPurchase(item.k)}
                              className="g-btn !justify-start !items-start !text-left !p-3"
                              style={owned ? { borderColor: 'var(--mint)' } : undefined}
                            >
                              <IconTile
                                name={locked ? 'lock' : owned ? 'check' : item.e}
                                color={locked ? '--mut' : owned ? '--mint' : '--gold2'}
                              />
                              <div>
                                <div className="font-bold text-sm">
                                  {item.n}{' '}
                                  {owned && <span className="text-mint text-xs font-extrabold">· Adquirido</span>}
                                </div>
                                <div className="text-xs text-mut font-semibold">
                                  {locked
                                    ? `Disponível em ${RANKS[item.minRank][1]}`
                                    : `${item.d} · ${formatBRL(item.price)}`}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : activeCat === 8 ? (
                  <div>
                    <p className="text-xs text-mut font-semibold mb-2">
                      Vagas de benefício: <b className="text-tx">{p.ben.length}/{slots(p.rank)}</b>. Trocar não gasta o turno.
                    </p>
                    {g.msg && <p className="text-xs font-bold text-coral mb-2">{g.msg}</p>}
                    <div className="grid sm:grid-cols-2 gap-2">
                      {BEN.map((b) => {
                        if (p.rank < b.min) {
                          return (
                            <button key={b.k} type="button" disabled className="g-btn !justify-start !text-left !p-3">
                              <IconTile name="lock" color="--mut" />
                              <div>
                                <div className="font-bold text-sm">{b.n}</div>
                                <div className="text-xs text-mut">Disponível em {RANKS[b.min][1]}</div>
                              </div>
                            </button>
                          );
                        }
                        const active = hasBen(p, b.k);
                        return (
                          <button
                            key={b.k}
                            type="button"
                            onClick={() => onToggleBenefit(b.k)}
                            className="g-btn !justify-start !items-start !text-left !p-3"
                            style={active ? { borderColor: 'var(--mint)' } : undefined}
                          >
                            <IconTile name={active ? 'check' : b.e} color={active ? '--mint' : '--gold2'} />
                            <div>
                              <div className="font-bold text-sm">{b.n}</div>
                              <div className="text-xs text-mut font-semibold">
                                {active ? 'Ativo · ' : ''}
                                {b.d}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-2">
                    {availableActs
                      .filter(({ a }) => a.a === activeCat)
                      .map(({ a, i }) => {
                        const colorVar = CAT[activeCat][2];
                        if (a.a === 6) {
                          const cost = wellbeingCost(p, a);
                          return (
                            <button
                              key={a.n}
                              type="button"
                              disabled={cost > p.cash}
                              onClick={() => onRestAction(i)}
                              className="g-btn !justify-start !items-start !text-left !p-3"
                            >
                              <IconTile name={a.e} color={colorVar} />
                              <div>
                                <div className="font-bold text-sm">{a.n}</div>
                                <div className="text-xs text-mut font-semibold">
                                  {a.d}
                                  {cost > 0 ? ` · custo ${formatBRL(cost)}` : a.cost ? ' · grátis pelo benefício' : ''}
                                </div>
                              </div>
                            </button>
                          );
                        }
                        const m = actionModifier(p, a, g.comp);
                        const tb = teamBonus(p, a.a);
                        return (
                          <button
                            key={a.n}
                            type="button"
                            onClick={() => onWorkAction(i)}
                            className="g-btn !justify-start !items-start !text-left !p-3"
                          >
                            <IconTile name={a.e} color={colorVar} />
                            <div>
                              <div className="font-bold text-sm">{a.n}</div>
                              <div className="text-xs text-mut font-semibold">
                                {a.d} · alvo {target + a.r} · bônus {formatModCompact(m)} · +{a.g} PC · +
                                {1 + (a.r >= 2 ? 1 : 0)} cansaço{tb > 0 ? ` (equipe +${tb})` : ''}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                  </div>
                )}
              </div>
            ) : (
              <>
                {g.last && (
                  <div className="g-card">
                    <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-2">
                      <IconTile name="dice-5" color="--violet" size="sm" />
                      Resultado
                    </h2>
                    {g.last.dice && (
                      <Dice3D
                        values={g.last.dice}
                        rolling={diceRolling}
                        crit={g.last.crit}
                        fumble={g.last.fumble}
                      />
                    )}
                    <LogCard entry={g.last.entry} />
                    <ImpactBars impact={g.last.impact} />
                  </div>
                )}

                <div className="g-card">
                  <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-1">
                    <IconTile name="ferris-wheel" color="--coral" size="sm" />
                    Roleta da empresa
                  </h2>
                  <Wheel rotation={wheelRotation} spinning={wheelSpinning} />

                  {g.ph === 'env' && myTurn && (
                    <div className="flex flex-col items-center gap-1.5">
                      <button
                        type="button"
                        disabled={wheelSpinning}
                        className="g-btn g-btn-gold text-base !px-6 !py-2.5"
                        onClick={onSpinWheel}
                      >
                        <GameIcon name="rotate-ccw" className={wheelSpinning ? 'animate-spin' : ''} />
                        {wheelSpinning ? 'Girando...' : 'Girar a roleta'}
                      </button>
                      <span className="text-xs text-mut font-semibold">
                        As fatias com xícara de café são dias tranquilos.
                      </span>
                    </div>
                  )}

                  {g.ph === 'env' && !myTurn && (
                    <p className="text-center text-sm text-mut font-bold">
                      Aguardando {p.name} girar a roleta...
                    </p>
                  )}

                  {g.ph === 'next' && g.env && (
                    <div className="mt-2">
                      <div className="flex items-center gap-1.5 text-sm font-extrabold mb-1">
                        <GameIcon name={EV[g.env.key][0]} className="w-4 h-4 text-coral" />
                        Evento sorteado: {EV[g.env.key][1]}
                      </div>
                      <LogCard entry={g.env.entry} />
                      <ImpactBars impact={g.env.impact} />
                      {myTurn ? (
                        <button
                          type="button"
                          className="g-btn g-btn-primary text-base !px-6 !py-2.5 mt-3"
                          onClick={onNextTurn}
                        >
                          <GameIcon name="arrow-right" className="w-5 h-5" />
                          Próximo turno
                        </button>
                      ) : (
                        <p className="text-center text-sm text-mut font-bold mt-2">
                          Aguardando {p.name} passar o turno...
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}

        {/* PDI Card */}
        <div className="g-card">
          <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-1">
            <IconTile name="map" color="--gold2" size="sm" />
            PDI de {p.name}
          </h2>
          <p className="text-xs text-mut font-semibold mb-2">
            Trilha de cargos (você e os colegas aparecem nas casinhas)
          </p>
          <div className="flex gap-1.5 overflow-x-auto pb-2">
            {RANKS.map((r, i) => {
              const label = i === 6 && p.track ? TRACK[p.track] : r;
              const here = g.pl.filter((q) => !q.out && q.rank === i);
              const state = i < p.rank ? 'done' : i === p.rank ? 'now' : '';
              return (
                <div key={r[1]} className="flex items-center gap-1 shrink-0">
                  <div
                    className={`min-w-[84px] text-center border-2 rounded-xl p-2 flex flex-col items-center gap-1 ${
                      state === 'now'
                        ? 'border-gold bg-gold/15 anim-glow'
                        : state === 'done'
                          ? 'border-mint bg-mint/10'
                          : 'border-bd bg-bg'
                    }`}
                  >
                    <span
                      className="w-8 h-8 rounded-lg grid place-items-center text-white"
                      style={{ background: RANK_COLORS[i] }}
                    >
                      <GameIcon name={label[0]} className="w-4 h-4" />
                    </span>
                    <small className="text-[11px] font-bold text-mut leading-tight">{label[1]}</small>
                    <div className="min-h-[24px] flex gap-0.5 justify-center">
                      {here.map((q) => (
                        <Avatar key={q.mat} person={q} small />
                      ))}
                    </div>
                  </div>
                  {i < RANKS.length - 1 && (
                    <GameIcon name="chevron-right" className="w-3.5 h-3.5 text-mut shrink-0" />
                  )}
                </div>
              );
            })}
          </div>

          {n && (
            <div className="mt-2">
              <div className="text-xs font-extrabold text-mut mb-1.5">
                Casinhas do cargo atual: {p.prog}/{n} PC
              </div>
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: n }, (_, idx) => {
                  const num = idx + 1;
                  const filled = num <= p.prog;
                  const isMs = num === m1 || num === m2 || num === n;
                  return (
                    <div
                      key={num}
                      className={`w-9 h-9 rounded-lg border-2 grid place-items-center text-xs font-extrabold ${
                        filled && isMs
                          ? 'bg-gold text-ongold border-gold2'
                          : filled
                            ? 'bg-ac text-white border-ac2'
                            : isMs
                              ? 'border-dashed border-gold2 text-gold2 bg-bg'
                              : 'border-bd text-mut bg-bg'
                      }`}
                    >
                      {num === n ? (
                        <GameIcon name="award" className="w-4 h-4" />
                      ) : num === m2 ? (
                        <GameIcon name="banknote" className="w-4 h-4" />
                      ) : num === m1 ? (
                        <GameIcon name="gift" className="w-4 h-4" />
                      ) : (
                        num
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 mt-3">
            {[
              { ok: !n, t: 'Próximo marco', d: nextMilestone },
              {
                ok: p.grad,
                t: 'Graduação',
                d: p.grad ? 'Concluída' : `${GRAD.dur - p.gl}/${GRAD.dur} meses cursados`,
              },
              ...(n
                ? [
                    {
                      ok: p.fp >= req,
                      t: 'Formação p/ próximo cargo',
                      d: `${p.fp}/${req} pontos${p.rank + 1 === 2 && !p.grad ? ' · exige diploma' : ''}`,
                    },
                  ]
                : []),
              ...(tq
                ? [
                    {
                      ok: p.team.length >= tq,
                      t: 'Equipe p/ próximo cargo',
                      d: `${p.team.length}/${tq} pessoas`,
                    },
                  ]
                : []),
              {
                ok: !p.study,
                t: 'Estudo em curso',
                d: p.study ? `${EDU[p.study.i].n}: faltam ${p.study.left} meses` : 'Nenhum curso longo',
              },
              {
                ok: p.ben.length >= slots(p.rank),
                t: 'Benefícios',
                d: `${p.ben.length}/${slots(p.rank)} vagas em uso`,
              },
            ].map((item) => (
              <div
                key={item.t}
                className={`border-2 rounded-xl p-2.5 bg-bg ${item.ok ? 'border-mint' : 'border-bd'}`}
              >
                <div className="flex items-center gap-1.5 text-sm font-extrabold">
                  <GameIcon
                    name={item.ok ? 'check-circle' : 'hourglass'}
                    className={`w-4 h-4 ${item.ok ? 'text-mint' : 'text-gold2'}`}
                  />
                  {item.t}
                </div>
                <div className="text-xs text-mut font-semibold">{item.d}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Journal */}
        <div className="g-card">
          <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-2">
            <IconTile name="scroll-text" color="--orange" size="sm" />
            Diário da empresa
          </h2>
          <div className="max-h-[340px] overflow-auto pr-1">
            {g.log.slice(0, 40).map((entry) => (
              <LogCard key={entry.id} entry={entry} />
            ))}
          </div>
        </div>
      </section>

      {/* Right sidebar */}
      <aside className="xl:sticky xl:top-[64px] lg:col-span-2 xl:col-span-1">
        <CompanyPanel g={g} />
      </aside>
    </div>
  );
}
