import type { ReactNode } from 'react';
import { avc, LV_LABEL } from '../data/gameData';
import type { CompanyImpact, LogEntry } from '../types/game';
import { CON } from '../data/gameData';
import { GameIcon } from './GameIcon';

export function IconTile({
  name,
  color = '--ac',
  size = 'md',
}: {
  name: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dims = size === 'sm' ? 'w-7 h-7 rounded-lg' : size === 'lg' ? 'w-11 h-11 rounded-xl' : 'w-9 h-9 rounded-xl';
  const ic = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';
  const resolved = color.startsWith('#') ? color : `var(${color})`;
  return (
    <span
      className={`${dims} grid place-items-center shrink-0 transition-transform duration-200`}
      style={{
        background: `color-mix(in srgb, ${resolved} 18%, var(--card))`,
        color: resolved,
      }}
    >
      <GameIcon name={name} className={ic} />
    </span>
  );
}

export function Avatar({
  person,
  small = false,
}: {
  person: { av: string; photo?: string | null; name?: string };
  small?: boolean;
}) {
  if (person.photo) {
    return (
      <img
        src={person.photo}
        alt={person.name || ''}
        className={`${small ? 'w-6 h-6 border-2' : 'w-12 h-12 border-[3px]'} rounded-full object-cover border-ac shrink-0`}
      />
    );
  }
  const color = `var(${avc(person.av)})`;
  return (
    <span
      className={`${small ? 'w-6 h-6' : 'w-12 h-12'} rounded-full grid place-items-center text-white shrink-0`}
      style={{
        background: color,
        boxShadow: small ? 'none' : `0 3px 0 color-mix(in srgb, ${color} 60%, #000)`,
      }}
    >
      <GameIcon name={person.av} className={small ? 'w-3.5 h-3.5' : 'w-6 h-6'} />
    </span>
  );
}

export function Tag({
  children,
  color = '--mut',
  icon,
}: {
  children: ReactNode;
  color?: string;
  icon?: string;
}) {
  const c = color.startsWith('#') ? color : `var(${color})`;
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap"
      style={{
        background: `color-mix(in srgb, ${c} 14%, var(--card))`,
        color: c,
      }}
    >
      {icon && <GameIcon name={icon} className="w-3.5 h-3.5" />}
      {children}
    </span>
  );
}

export function StatBar({
  icon,
  label,
  value,
  color,
  max = 10,
}: {
  icon: string;
  label: string;
  value: number;
  color: string;
  max?: number;
}) {
  const c = color.startsWith('#') ? color : `var(${color})`;
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="grid grid-cols-[112px_1fr_28px] gap-2 items-center text-[13px] font-bold my-1">
      <span className="flex items-center gap-1.5 truncate">
        <GameIcon name={icon} className="w-3.5 h-3.5 shrink-0" style={{ color: c }} />
        <span className="truncate">{label}</span>
      </span>
      <div className="h-2.5 bg-bg2 rounded-full overflow-hidden border border-bd">
        <div
          className="h-full rounded-full transition-all duration-500 bar-shimmer"
          style={{ width: `${pct}%`, background: c }}
        />
      </div>
      <b className="text-right tabular-nums">{value}</b>
    </div>
  );
}

export function LogCard({ entry }: { entry: LogEntry }) {
  const colorVar = {
    great: '--mint',
    good: '--teal',
    neutral: '--mut',
    bad: '--gold2',
    awful: '--coral',
  }[entry.lv];

  return (
    <div
      className="flex items-center gap-2.5 p-2.5 my-1.5 rounded-xl border-2 anim-fade-up"
      style={{
        background: `color-mix(in srgb, var(${colorVar}) 10%, var(--card))`,
        borderColor: `color-mix(in srgb, var(${colorVar}) 35%, transparent)`,
      }}
    >
      <span
        className="w-8 h-8 rounded-lg grid place-items-center text-white shrink-0"
        style={{ background: `var(${colorVar})` }}
      >
        <GameIcon name={entry.icon} className="w-4 h-4" />
      </span>
      <span className="flex-1 min-w-0 text-sm font-semibold">{entry.text}</span>
      <span
        className="text-[11px] font-extrabold px-2 py-0.5 rounded-full whitespace-nowrap"
        style={{
          background: `color-mix(in srgb, var(${colorVar}) 18%, var(--card))`,
          color: `var(${colorVar})`,
        }}
      >
        {LV_LABEL[entry.lv]}
      </span>
    </div>
  );
}

export function ImpactBars({ impact }: { impact: CompanyImpact | null }) {
  if (!impact) return null;
  return (
    <div className="mt-3 p-3 rounded-xl border-2 border-dashed border-bd bg-bg/50">
      <div className="flex items-center gap-1.5 text-sm font-extrabold mb-1.5">
        <GameIcon name="bar-chart-3" className="w-4 h-4 text-ac" />
        Impacto no time e na empresa
      </div>
      {CON.map((meta, i) => {
        const d = impact.delta[i];
        const color = d < 0 ? '--coral' : meta[2];
        return (
          <div key={meta[1]} className="grid grid-cols-[120px_1fr_42px] gap-2 items-center text-[13px] font-bold my-1">
            <span className="flex items-center gap-1.5">
              <GameIcon name={meta[0]} className="w-3.5 h-3.5" style={{ color: `var(${color})` }} />
              {meta[1]}
            </span>
            <div className="h-2.5 bg-bg2 rounded-full overflow-hidden border border-bd">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${impact.after[i] * 10}%`, background: `var(${color})` }}
              />
            </div>
            <b
              className="text-right tabular-nums"
              style={{ color: d > 0 ? 'var(--mint)' : d < 0 ? 'var(--coral)' : 'var(--mut)' }}
            >
              {d > 0 ? `+${d}` : d < 0 ? `−${-d}` : '·'}
            </b>
          </div>
        );
      })}
    </div>
  );
}
