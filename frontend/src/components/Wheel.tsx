import { ENVC, EV, SEGMENT_ANGLE, WHEEL_SEGMENTS } from '../data/gameData';
import { GameIcon } from './GameIcon';

function pt(deg: number, r: number): [string, string] {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [(100 + r * Math.cos(rad)).toFixed(1), (100 + r * Math.sin(rad)).toFixed(1)];
}

export function Wheel({ rotation, spinning }: { rotation: number; spinning: boolean }) {
  const R0 = 95;
  return (
    <div className="relative w-[min(320px,82vw)] mx-auto my-3 select-none">
      <div
        className="absolute -top-4 left-1/2 -translate-x-1/2 z-10 w-0 h-0 border-l-[14px] border-r-[14px] border-t-[24px] border-l-transparent border-r-transparent"
        style={{
          borderTopColor: 'var(--coral)',
          filter: 'drop-shadow(0 2px 0 rgba(0,0,0,0.25))',
        }}
      />
      <svg
        viewBox="0 0 200 200"
        className="w-full block drop-shadow-md"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: spinning ? 'transform 3.8s cubic-bezier(0.12, 0.6, 0.1, 1)' : 'none',
        }}
      >
        <circle cx="100" cy="100" r="99" style={{ fill: 'var(--bd2)' }} />
        {WHEEL_SEGMENTS.map((segKey, i) => {
          const [x0, y0] = pt(i * SEGMENT_ANGLE - SEGMENT_ANGLE / 2, R0);
          const [x1, y1] = pt(i * SEGMENT_ANGLE + SEGMENT_ANGLE / 2, R0);
          const [tx, ty] = pt(i * SEGMENT_ANGLE, 72);
          const ev = EV[segKey];
          const isCalm = ev[2] === 'mut';
          return (
            <g key={`${segKey}-${i}`}>
              <path
                d={`M100 100L${x0} ${y0}A${R0} ${R0} 0 0 1 ${x1} ${y1}Z`}
                style={{ fill: `var(${ENVC[ev[2]]})` }}
                stroke="var(--card)"
                strokeWidth="1.5"
              />
              <foreignObject
                x={Number(tx) - 8}
                y={Number(ty) - 8}
                width="16"
                height="16"
                transform={`rotate(${i * SEGMENT_ANGLE} ${tx} ${ty})`}
              >
                <div className="w-full h-full grid place-items-center">
                  <GameIcon
                    name={ev[0]}
                    className="w-3.5 h-3.5"
                    style={{ color: isCalm ? 'var(--mut)' : '#fff' }}
                  />
                </div>
              </foreignObject>
            </g>
          );
        })}
        <circle
          cx="100"
          cy="100"
          r="14"
          style={{ fill: 'var(--card)', stroke: 'var(--bd2)', strokeWidth: 3 }}
        />
      </svg>
    </div>
  );
}
