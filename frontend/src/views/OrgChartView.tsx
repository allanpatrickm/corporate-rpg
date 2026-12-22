import { useState } from 'react';
import {
  ACTS,
  BASE_SAL,
  BEN,
  EDU,
  MGR_RANK,
  NEED,
  RANK_COLORS,
  RANKS,
  REQ,
  SEATS,
  TEAMREQ,
  TRACK,
} from '../data/gameData';
import { currentPlayer, formatBRL, slots, teamSlots } from '../engine/gameEngine';
import type { AdminData, GameState, TrackKey } from '../types/game';
import { GameIcon } from '../components/GameIcon';
import { Avatar, Tag } from '../components/UiPrimitives';

export function OrgChartView({ g, admin }: { g: GameState | null; admin: AdminData }) {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const me = g && !g.over ? currentPlayer(g) : null;

  const occupantsOf = (r: number, tr?: TrackKey) => {
    const match = (x: { rank: number; track?: TrackKey | null }) =>
      x.rank === r && (tr === undefined || (x.track || 'T') === tr);
    const pls = g
      ? g.pl.filter((q) => !q.out && match(q)).map((n) => ({ n, isPlayer: true }))
      : [];
    const npcs = (g ? g.npcs : admin.npcs).filter(match).map((n) => ({ n, isPlayer: false }));
    return [...pls, ...npcs];
  };

  const renderCard = (r: number, tr?: TrackKey) => {
    const key = `${r}${tr ?? ''}`;
    const isOpen = openKey === key;
    const title = tr ? TRACK[tr][1] : RANKS[r][1];
    const icon = tr ? TRACK[tr][0] : RANKS[r][0];
    const occ = occupantsOf(r, tr);
    const isMe = me && me.rank === r && (!tr || (me.track || 'T') === tr);

    const newActs = ACTS.filter((a) => a.min === r && a.a < 6).length;
    const unlocks = [
      ...(r === MGR_RANK ? ['modo gestor (equipe e contratações)'] : []),
      ...BEN.filter((b) => b.min === r).map((b) => b.n),
      ...EDU.filter((e) => e.min === r && r > 0).map((e) => e.n),
    ];

    let playerHint = '';
    if (me) {
      if (r === me.rank) playerHint = 'Você está aqui.';
      else if (r < me.rank) playerHint = 'Já alcançado.';
      else {
        const gapPc = NEED.slice(me.rank, r).reduce((a, b) => a + b, 0) - me.prog;
        const gapFp = Math.max(0, REQ[r] - me.fp);
        playerHint = `Para você: faltam ${gapPc} PC${
          gapFp ? ` e ${gapFp} ponto(s) de formação` : ', formação já suficiente'
        }.`;
      }
    }

    return (
      <div
        key={key}
        onClick={() => setOpenKey(isOpen ? null : key)}
        className={`relative flex-1 max-w-[540px] min-w-0 border-2 border-bd rounded-2xl bg-card p-3 cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg ${
          isMe ? 'anim-glow border-gold' : ''
        }`}
        style={{ borderLeftWidth: '7px', borderLeftColor: RANK_COLORS[r] }}
      >
        <div className="flex items-center gap-2.5">
          <span
            className="w-9 h-9 rounded-xl grid place-items-center text-white shrink-0"
            style={{ background: RANK_COLORS[r] }}
          >
            <GameIcon name={icon} className="w-5 h-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="font-display font-extrabold text-base leading-tight truncate">{title}</div>
            <div className="flex flex-wrap gap-1 mt-1">
              <Tag color="--mint" icon="banknote">
                {formatBRL(BASE_SAL[r])}
              </Tag>
              {SEATS[r] < 9 && (
                <Tag color="--coral" icon="armchair">
                  {SEATS[r]} vaga(s)
                </Tag>
              )}
              {teamSlots(r) > 0 && (
                <Tag color="--ac" icon="users-round">
                  time {teamSlots(r)}
                </Tag>
              )}
            </div>
          </div>
          <GameIcon name={isOpen ? 'chevron-up' : 'chevron-down'} className="w-4 h-4 text-mut" />
        </div>

        <div className="flex flex-wrap gap-1.5 mt-2">
          {occ.length ? (
            occ.map((x, idx) => (
              <Tag key={`${x.n.name}-${idx}`} color={x.isPlayer ? '--ac' : '--coral'}>
                <Avatar person={x.n} small />
                {x.n.name}
                {x.isPlayer ? '' : ' · Colaborador'}
              </Tag>
            ))
          ) : (
            <span className="text-xs text-mut font-semibold">vago</span>
          )}
        </div>

        {isOpen && (
          <div className="mt-2.5 pt-2 border-t-2 border-dashed border-bd text-xs text-mut font-semibold space-y-1 anim-fade-up">
            <div>
              {slots(r)} vaga(s) de benefício
              {SEATS[r] < 9 ? ` · ${SEATS[r]} vaga(s) no cargo` : ''}
            </div>
            <div>
              Requisitos:{' '}
              {r === 0
                ? 'cargo inicial, com a graduação já em andamento.'
                : `acumular ${NEED[r - 1]} PC como ${RANKS[r - 1][1]} e ter ${REQ[r]} ponto(s) de formação${
                    r === 2 ? ', com a graduação concluída' : ''
                  }${TEAMREQ[r] ? `, com pelo menos ${TEAMREQ[r]} pessoas na equipe` : ''}${
                    r === 6 ? '. Aqui se escolhe a trilha: Especialista ou Supervisor' : ''
                  }.`}
            </div>
            <div>
              Libera: {newActs ? `${newActs} ação(ões) nova(s)` : 'ações de nível mais alto'}
              {unlocks.length ? `, ${unlocks.join(', ')}` : ''}
            </div>
            {playerHint && <div className="text-tx font-extrabold">{playerHint}</div>}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-4">
      <h1 className="font-display font-extrabold text-3xl mb-1">Organograma</h1>
      <p className="text-sm text-mut mb-5">
        Estrutura da empresa do topo à base. Clique em um cargo para ver requisitos e desbloqueios. Jogadores em azul, colaboradores em vermelho.
      </p>

      <div className="flex flex-col items-center pb-6">
        {[10, 9, 8, 7].map((r) => (
          <div key={r} className="org-lv">
            {renderCard(r)}
          </div>
        ))}
        <div className="org-lv split">
          {renderCard(6, 'T')}
          {renderCard(6, 'L')}
        </div>
        {[5, 4, 3, 2, 1, 0].map((r) => (
          <div key={r} className="org-lv">
            {renderCard(r)}
          </div>
        ))}
      </div>
    </div>
  );
}
