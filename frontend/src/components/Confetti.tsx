import { useEffect, useMemo } from 'react';
import type { CSSProperties } from 'react';

const COLORS = ['#3457f5', '#f2a200', '#0fa982', '#ec3f57', '#7c4dee', '#ef6c1a', '#0897b4', '#de3c96'];

export function ConfettiBurst({
  triggerKey,
  onDone,
}: {
  triggerKey: string | null;
  onDone?: () => void;
}) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 98}%`,
        color: COLORS[i % COLORS.length],
        dur: `${1.9 + Math.random() * 1.4}s`,
        delay: `${Math.random() * 0.4}s`,
        rot: Math.floor(Math.random() * 360),
        w: i % 3 === 0 ? 12 : 9,
        h: i % 2 === 0 ? 14 : 9,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [triggerKey],
  );

  useEffect(() => {
    if (!triggerKey) return;
    const t = setTimeout(() => onDone?.(), 3400);
    return () => clearTimeout(t);
  }, [triggerKey, onDone]);

  if (!triggerKey) return null;

  return (
    <div aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={`${triggerKey}-${p.id}`}
          className="confetti-piece"
          style={
            {
              left: p.left,
              backgroundColor: p.color,
              width: p.w,
              height: p.h,
              transform: `rotate(${p.rot}deg)`,
              '--dur': p.dur,
              '--delay': p.delay,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
