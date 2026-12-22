const PIP_POSITIONS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

const FACE_ROTATION: Record<number, string> = {
  1: 'rotateX(0deg) rotateY(0deg)',
  2: 'rotateX(0deg) rotateY(-90deg)',
  3: 'rotateX(-90deg) rotateY(0deg)',
  4: 'rotateX(90deg) rotateY(0deg)',
  5: 'rotateX(0deg) rotateY(90deg)',
  6: 'rotateX(0deg) rotateY(180deg)',
};

function DieFace({ faceNum, tone }: { faceNum: number; tone?: 'crit' | 'fumble' }) {
  const active = PIP_POSITIONS[faceNum] ?? [];
  return (
    <div className={`dice-face face-${faceNum} ${tone ?? ''}`}>
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className={active.includes(i) ? 'dice-pip' : 'opacity-0'} />
      ))}
    </div>
  );
}

export function Dice3D({
  values,
  rolling,
  crit,
  fumble,
}: {
  values: [number, number] | null;
  rolling: boolean;
  crit?: boolean;
  fumble?: boolean;
}) {
  const v1 = values ? values[0] : 6;
  const v2 = values ? values[1] : 6;
  const tone = crit ? 'crit' : fumble ? 'fumble' : undefined;

  return (
    <div className="flex items-center gap-5 py-2 flex-wrap">
      {[v1, v2].map((val, idx) => (
        <div key={idx} className="dice-scene">
          <div
            className={`dice-cube ${rolling ? 'rolling' : ''}`}
            style={{
              transform: rolling ? undefined : `${FACE_ROTATION[val]} rotateZ(${idx === 0 ? -5 : 6}deg)`,
            }}
          >
            {[1, 2, 3, 4, 5, 6].map((f) => (
              <DieFace key={f} faceNum={f} tone={rolling ? undefined : tone} />
            ))}
          </div>
        </div>
      ))}
      {!rolling && values && (
        <div className="flex flex-col">
          <span className="font-display font-extrabold text-2xl leading-none">
            {v1} + {v2} = {v1 + v2}
          </span>
          {crit && <span className="text-sm font-extrabold text-gold2">Crítico! Duplo 6!</span>}
          {fumble && <span className="text-sm font-extrabold text-coral">Falha crítica! Duplo 1!</span>}
        </div>
      )}
    </div>
  );
}
