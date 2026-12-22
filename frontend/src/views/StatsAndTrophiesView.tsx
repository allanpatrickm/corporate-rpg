import { useState } from 'react';
import { ACHIEVEMENTS } from '../data/achievements';
import { formatBRL, rankInfo } from '../engine/gameEngine';
import type { GameState } from '../types/game';
import { EvolutionCharts } from '../components/EvolutionCharts';
import { GameIcon } from '../components/GameIcon';
import { Avatar, IconTile, Tag } from '../components/UiPrimitives';

export function StatsAndTrophiesView({ g }: { g: GameState }) {
  const [selectedIdx, setSelectedIdx] = useState(g.t);
  const p = g.pl[selectedIdx] ?? g.pl[0];
  const totalActions = p.stats.actionsOk + p.stats.actionsFail;
  const winRate = totalActions ? Math.round((p.stats.actionsOk / totalActions) * 100) : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-3xl m-0">Evolução & Troféus</h1>
          <p className="text-sm text-mut m-0">
            Histórico de salário, carteira, bem-estar e conquistas desbloqueadas na partida.
          </p>
        </div>
        {g.pl.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {g.pl.map((pl, idx) => (
              <button
                key={pl.mat}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`g-btn text-sm ${idx === selectedIdx ? 'g-btn-primary' : ''}`}
              >
                <Avatar person={pl} small />
                {pl.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {[
          { l: 'Cargo', v: rankInfo(p)[1], c: '--ac', i: rankInfo(p)[0] },
          { l: 'Salário', v: formatBRL(p.sal), c: '--mint', i: 'banknote' },
          { l: 'Carteira', v: formatBRL(p.cash), c: '--teal', i: 'wallet' },
          { l: 'Taxa de acerto', v: `${winRate}%`, c: '--violet', i: 'target' },
          { l: 'Críticos (6+6)', v: `${p.stats.crits}`, c: '--gold2', i: 'sparkles' },
          { l: 'Troféus', v: `${p.achievements.length}/${ACHIEVEMENTS.length}`, c: '--pink', i: 'trophy' },
        ].map((k) => (
          <div key={k.l} className="g-card !p-3">
            <div className="text-[11px] font-bold uppercase text-mut flex items-center gap-1">
              <GameIcon name={k.i} className="w-3.5 h-3.5" style={{ color: `var(${k.c})` }} />
              {k.l}
            </div>
            <div className="font-display font-extrabold text-lg mt-0.5 truncate tabular-nums">{k.v}</div>
          </div>
        ))}
      </div>

      <EvolutionCharts player={p} allPlayers={g.pl} />

      {/* Achievements Grid */}
      <div className="g-card">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
          <h2 className="font-display font-bold text-xl flex items-center gap-2 m-0">
            <IconTile name="trophy" color="--gold2" size="sm" />
            Galeria de Conquistas de {p.name}
          </h2>
          <Tag color="--gold2">
            {p.achievements.length} de {ACHIEVEMENTS.length} desbloqueadas
          </Tag>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = p.achievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`border-2 rounded-2xl p-3 flex items-start gap-3 transition-all ${
                  unlocked ? 'bg-card shadow-sm' : 'bg-bg/70 opacity-60 border-bd'
                }`}
                style={unlocked ? { borderColor: `var(${ach.color})` } : undefined}
              >
                <span
                  className={`w-10 h-10 rounded-xl grid place-items-center shrink-0 ${
                    unlocked ? 'text-white' : 'bg-bg2 text-mut'
                  }`}
                  style={unlocked ? { background: `var(${ach.color})` } : undefined}
                >
                  <GameIcon name={unlocked ? ach.icon : 'lock'} className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <div className="font-display font-bold text-base leading-tight">{ach.name}</div>
                  <div className="text-xs text-mut font-semibold mt-0.5">{ach.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
