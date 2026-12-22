import { formatBRL } from '../engine/gameEngine';
import type { Player } from '../types/game';
import { GameIcon } from './GameIcon';

interface SeriesDef {
  label: string;
  color: string;
  values: number[];
}

function LineChart({
  title,
  icon,
  months,
  series,
  formatVal,
  fixedMax,
}: {
  title: string;
  icon: string;
  months: number[];
  series: SeriesDef[];
  formatVal?: (v: number) => string;
  fixedMax?: number;
}) {
  const W = 560;
  const H = 200;
  const PAD = { top: 18, right: 20, bottom: 30, left: 58 };
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const allVals = series.flatMap((s) => s.values);
  const rawMax = fixedMax ?? Math.max(10, ...allVals);
  const maxY = rawMax <= 0 ? 10 : rawMax * (fixedMax ? 1 : 1.12);
  const minY = 0;

  const xPos = (idx: number) => {
    if (months.length <= 1) return PAD.left + innerW / 2;
    return PAD.left + (idx / (months.length - 1)) * innerW;
  };
  const yPos = (val: number) => PAD.top + innerH - ((val - minY) / (maxY - minY)) * innerH;

  const ticksY = [0, 0.25, 0.5, 0.75, 1].map((t) => minY + (maxY - minY) * t);
  const fmt = formatVal ?? ((v: number) => `${Math.round(v)}`);

  return (
    <div className="g-card">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
        <h3 className="font-display font-bold text-lg flex items-center gap-2 m-0">
          <GameIcon name={icon} className="w-5 h-5 text-ac" />
          {title}
        </h3>
        <div className="flex flex-wrap gap-3 text-xs font-bold">
          {series.map((s) => (
            <span key={s.label} className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto overflow-visible">
        {ticksY.map((tv) => (
          <g key={tv}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={yPos(tv)}
              y2={yPos(tv)}
              stroke="var(--bd)"
              strokeDasharray="4 4"
            />
            <text
              x={PAD.left - 8}
              y={yPos(tv) + 4}
              textAnchor="end"
              fontSize="11"
              fill="var(--mut)"
              fontWeight="700"
            >
              {fmt(tv)}
            </text>
          </g>
        ))}

        {months.map((m, idx) => {
          const step = Math.max(1, Math.ceil(months.length / 8));
          if (idx !== 0 && idx !== months.length - 1 && idx % step !== 0) return null;
          return (
            <text
              key={`${m}-${idx}`}
              x={xPos(idx)}
              y={H - 8}
              textAnchor="middle"
              fontSize="11"
              fill="var(--mut)"
              fontWeight="700"
            >
              M{m}
            </text>
          );
        })}

        {series.map((s) => {
          if (!s.values.length) return null;
          const pts = s.values.map((v, i) => `${xPos(i).toFixed(1)},${yPos(v).toFixed(1)}`).join(' ');
          const lastIdx = s.values.length - 1;
          return (
            <g key={s.label}>
              <polyline
                fill="none"
                stroke={s.color}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={pts}
              />
              {s.values.length <= 24 &&
                s.values.map((v, i) => (
                  <circle
                    key={i}
                    cx={xPos(i)}
                    cy={yPos(v)}
                    r={i === lastIdx ? 4.5 : 3}
                    fill={s.color}
                    stroke="var(--card)"
                    strokeWidth="1.5"
                  >
                    <title>
                      {s.label} · Mês {months[i]}: {fmt(v)}
                    </title>
                  </circle>
                ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function EvolutionCharts({ player, allPlayers }: { player: Player; allPlayers: Player[] }) {
  const data = player.telemetry.length
    ? player.telemetry
    : [
        {
          m: 1,
          salary: player.sal,
          cash: Math.round(player.cash),
          rank: player.rank,
          score: player.rank * 100 + player.prog,
          motivation: player.motivation,
          mood: player.mood,
          fatigue: player.fatigue,
          health: player.health,
        },
      ];

  const months = data.map((d) => d.m);

  // Build comparative score series across players
  const compMonths = Array.from(
    new Set(allPlayers.flatMap((pl) => pl.telemetry.map((t) => t.m))),
  ).sort((a, b) => a - b);

  const playerColors = ['var(--ac)', 'var(--coral)', 'var(--mint)', 'var(--violet)'];

  return (
    <div className="grid gap-3">
      <LineChart
        title="Salário e Patrimônio (R$)"
        icon="trending-up"
        months={months}
        formatVal={(v) => (v >= 1000 ? `R$${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k` : formatBRL(v))}
        series={[
          { label: 'Salário', color: 'var(--ac)', values: data.map((d) => d.salary) },
          { label: 'Carteira', color: 'var(--mint)', values: data.map((d) => d.cash) },
        ]}
      />

      <LineChart
        title="Bem-estar ao longo da carreira"
        icon="heart-pulse"
        months={months}
        fixedMax={10}
        series={[
          { label: 'Motivação', color: 'var(--mint)', values: data.map((d) => d.motivation) },
          { label: 'Humor', color: 'var(--teal)', values: data.map((d) => d.mood) },
          { label: 'Saúde', color: 'var(--coral)', values: data.map((d) => d.health) },
          { label: 'Cansaço', color: 'var(--orange)', values: data.map((d) => d.fatigue) },
        ]}
      />

      {allPlayers.length > 1 && compMonths.length >= 1 && (
        <LineChart
          title="Corrida de Carreira (Pontuação)"
          icon="trophy"
          months={compMonths}
          series={allPlayers.map((pl, idx) => ({
            label: pl.name,
            color: playerColors[idx % playerColors.length],
            values: compMonths.map((m) => {
              const found = [...pl.telemetry].reverse().find((t) => t.m <= m);
              return found ? found.score : 0;
            }),
          }))}
        />
      )}
    </div>
  );
}
