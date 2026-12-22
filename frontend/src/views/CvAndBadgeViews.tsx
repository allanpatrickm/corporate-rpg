import { useState } from 'react';
import { AT, BEN, COUNTRIES, EDU_ICONS, RANK_COLORS, TEMPERAMENTS } from '../data/gameData';
import { formatBRL, formatFullDate, formatMonthDate, rankInfo } from '../engine/gameEngine';
import type { GameState } from '../types/game';
import { GameIcon } from '../components/GameIcon';
import { Avatar, StatBar, Tag } from '../components/UiPrimitives';

function Barcode({ mat }: { mat: string }) {
  const digits = mat.replace(/\D/g, '').split('');
  return (
    <svg viewBox="0 0 120 30" className="w-36 h-7 mx-auto mt-2 text-tx">
      {digits.map((d, i) => (
        <rect
          key={i}
          x={i * 13 + 6}
          y={2}
          width={2 + (Number(d) % 4)}
          height={26}
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

export function CvView({ g }: { g: GameState }) {
  const [idx, setIdx] = useState(g.t);
  const q = g.pl[idx] ?? g.pl[0];
  const r = rankInfo(q);
  const exp = q.hist.filter((h) => !EDU_ICONS.includes(h.icon));
  const edu = q.hist.filter((h) => EDU_ICONS.includes(h.icon));

  return (
    <div className="max-w-4xl mx-auto px-4 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h1 className="font-display font-extrabold text-3xl m-0">Currículo</h1>
        <button type="button" className="g-btn text-sm" onClick={() => window.print()}>
          <GameIcon name="printer" />
          Imprimir
        </button>
      </div>

      {g.pl.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {g.pl.map((pl, i) => (
            <button
              key={pl.mat}
              type="button"
              onClick={() => setIdx(i)}
              className={`g-btn text-sm ${idx === i ? 'g-btn-primary' : ''}`}
            >
              <Avatar person={pl} small />
              {pl.name}
            </button>
          ))}
        </div>
      )}

      <div className="g-card print-target space-y-4">
        <div className="flex items-center gap-3">
          <Avatar person={q} />
          <div>
            <h2 className="font-display font-extrabold text-2xl m-0">{q.name}</h2>
            <div className="my-1">
              <Tag color="--ac" icon={r[0]}>
                {r[1]}
              </Tag>
            </div>
            <div className="text-xs text-mut font-semibold">
              {q.age} anos · {q.sign} · {q.city ? `${q.city}, ` : ''}
              {COUNTRIES[q.co]?.[1]}
              <br />
              MAT {q.mat} · {q.disc} · {TEMPERAMENTS[q.tp].n}
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-display font-bold text-base flex items-center gap-1.5 mb-1">
            <GameIcon name="target" className="w-4 h-4 text-ac" />
            Resumo
          </h3>
          <p className="text-sm m-0">
            Profissional de perfil {q.disc.toLowerCase()} e temperamento {TEMPERAMENTS[q.tp].n.toLowerCase()}, admitido(a) em{' '}
            {formatFullDate(g.date)}. Hoje ganha {formatBRL(q.sal)} por mês, com {q.fp} ponto(s) de formação
            {q.team.length ? ` e lidera uma equipe de ${q.team.length} pessoa(s)` : ''}.
          </p>
        </div>

        <div>
          <h3 className="font-display font-bold text-base flex items-center gap-1.5 mb-1">
            <GameIcon name="briefcase" className="w-4 h-4 text-violet" />
            Experiência profissional
          </h3>
          {exp
            .slice()
            .reverse()
            .map((h, i) => (
              <div key={i} className="flex items-center gap-2 py-1.5 border-b-2 border-dashed border-bd text-sm">
                <GameIcon name={h.icon} className="w-4 h-4 text-ac" />
                <span>
                  <b>{formatMonthDate(g.date, h.m)}</b> · {h.text}
                </span>
              </div>
            ))}
        </div>

        <div>
          <h3 className="font-display font-bold text-base flex items-center gap-1.5 mb-1">
            <GameIcon name="graduation-cap" className="w-4 h-4 text-orange" />
            Formação acadêmica e cursos
          </h3>
          {!q.grad && (
            <div className="flex items-center gap-2 py-1.5 border-b-2 border-dashed border-bd text-sm">
              <GameIcon name="graduation-cap" className="w-4 h-4 text-orange" />
              <span>Graduação em andamento: faltam {q.gl} meses</span>
            </div>
          )}
          {edu
            .slice()
            .reverse()
            .map((h, i) => (
              <div key={i} className="flex items-center gap-2 py-1.5 border-b-2 border-dashed border-bd text-sm">
                <GameIcon name={h.icon} className="w-4 h-4 text-orange" />
                <span>
                  <b>{formatMonthDate(g.date, h.m)}</b> · {h.text}
                </span>
              </div>
            ))}
        </div>

        <div>
          <h3 className="font-display font-bold text-base flex items-center gap-1.5 mb-1">
            <GameIcon name="wrench" className="w-4 h-4 text-teal" />
            Competências
          </h3>
          {AT.map((a, j) => (
            <StatBar key={a[1]} icon={a[0]} label={a[1]} value={q.at[j]} color={a[2]} max={8} />
          ))}
        </div>

        <div>
          <h3 className="font-display font-bold text-base flex items-center gap-1.5 mb-1">
            <GameIcon name="gift" className="w-4 h-4 text-gold2" />
            Benefícios
          </h3>
          <p className="text-sm m-0">
            {q.ben.length
              ? q.ben.map((k) => BEN.find((x) => x.k === k)?.n).filter(Boolean).join(', ')
              : 'Nenhum benefício ativo.'}
          </p>
        </div>
      </div>
    </div>
  );
}

export function BadgesView({ g }: { g: GameState }) {
  return (
    <div className="max-w-5xl mx-auto px-4 py-4">
      <h1 className="font-display font-extrabold text-3xl mb-1">Crachás</h1>
      <p className="text-sm text-mut mb-5">
        O crachá muda de cor, cargo e nível de acesso a cada promoção. Data de admissão: {formatFullDate(g.date)}.
      </p>

      <div className="flex flex-wrap gap-5 items-start">
        {g.pl.map((q) => {
          const r = rankInfo(q);
          const color = RANK_COLORS[q.rank];
          return (
            <div
              key={q.mat}
              className="w-[232px] rounded-2xl border-2 border-bd bg-card pb-3 text-center overflow-hidden relative shadow-[0_5px_0_var(--bd)]"
            >
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-12 h-2 rounded-full bg-bg border border-bd" />
              <div className="pt-6 pb-2 px-2 text-white font-display font-extrabold text-sm" style={{ background: color }}>
                {g.comp.name.toUpperCase()}
                <div className="text-[10px] font-bold opacity-90">CRACHÁ DE FUNCIONÁRIO</div>
              </div>
              <div
                className="w-24 h-24 mx-auto my-3 rounded-full border-4 overflow-hidden grid place-items-center text-white"
                style={{ borderColor: color, background: 'var(--ac)' }}
              >
                {q.photo ? (
                  <img src={q.photo} alt={q.name} className="w-full h-full object-cover" />
                ) : (
                  <GameIcon name={q.av} className="w-12 h-12" />
                )}
              </div>
              <div className="font-display font-extrabold text-xl px-2">{q.name}</div>
              <div className="font-extrabold text-sm flex items-center justify-center gap-1 my-1" style={{ color }}>
                <GameIcon name={r[0]} className="w-4 h-4" />
                {r[1]}
              </div>
              <div className="text-xs text-mut font-semibold px-2 space-y-0.5">
                <div>MAT {q.mat}</div>
                <div>Admissão: {formatFullDate(g.date)}</div>
                <div>
                  {q.city || COUNTRIES[q.co]?.[1]} · {COUNTRIES[q.co]?.[0]}
                </div>
                <div>Nível de acesso {q.rank + 1}</div>
                {q.out && <div className="text-coral font-extrabold">DESLIGADO(A)</div>}
              </div>
              <Barcode mat={q.mat} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
