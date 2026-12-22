import { AT, AVS, avc, COUNTRIES, DISC, SIGNS, TEMPERAMENTS } from '../data/gameData';
import {
  calcDiscProfile,
  calcOratoryCharisma,
  compressImageFile,
  discName,
} from '../engine/gameEngine';
import type { DiscKey, PlayerSetup } from '../types/game';
import { GameIcon } from './GameIcon';
import { Avatar, IconTile, StatBar } from './UiPrimitives';

export function PlayerCardSetup({
  player,
  index,
  onChange,
}: {
  player: PlayerSetup;
  index: number;
  onChange: (next: PlayerSetup) => void;
}) {
  const [oratory, charisma] = calcOratoryCharisma(player.sel);

  const pickDisc = (key: DiscKey) => {
    const exists = player.sel.includes(key);
    const nextSel = exists ? player.sel.filter((k) => k !== key) : [...player.sel, key].slice(-2);
    if (!nextSel.length) return;
    onChange({
      ...player,
      sel: nextSel,
      at: calcDiscProfile(nextSel),
      left: 0,
    });
  };

  const setCustom = () => {
    onChange({
      ...player,
      sel: [],
      at: AT.map(() => 1),
      left: 8,
    });
  };

  const adjustAttr = (attrIdx: number, delta: number) => {
    if (delta > 0 && (player.left < 1 || player.at[attrIdx] >= 5)) return;
    if (delta < 0 && player.at[attrIdx] <= 1) return;
    const nextAt = [...player.at];
    nextAt[attrIdx] += delta;
    onChange({
      ...player,
      sel: [],
      at: nextAt,
      left: player.left - delta,
    });
  };

  const handlePhoto = async (file?: File) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 140, 140, 0.84);
      onChange({ ...player, photo: dataUrl });
    } catch {
      // ignore invalid image
    }
  };

  return (
    <div className="g-card flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <Avatar person={player} />
        <input
          type="text"
          className="g-input flex-1"
          aria-label={`Nome do jogador ${index + 1}`}
          value={player.name}
          maxLength={18}
          onChange={(e) => onChange({ ...player, name: e.target.value })}
        />
      </div>

      <div className="text-xs font-bold text-mut flex items-center gap-1.5">
        <GameIcon name="contact" className="w-3.5 h-3.5" />
        Matrícula: <b className="text-tx">{player.mat}</b>
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        <label className="text-xs font-bold text-mut flex items-center gap-1.5">
          <GameIcon name="cake" className="w-3.5 h-3.5" />
          Idade
          <input
            type="number"
            className="g-input !w-[72px] !py-1"
            min={16}
            max={70}
            value={player.age}
            onChange={(e) =>
              onChange({ ...player, age: Math.max(16, Math.min(70, Number(e.target.value) || 22)) })
            }
          />
        </label>
        <select
          className="g-input !w-auto !py-1"
          aria-label="Signo"
          value={player.sign}
          onChange={(e) => onChange({ ...player, sign: e.target.value })}
        >
          {SIGNS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-2">
        <input
          type="text"
          className="g-input flex-1 min-w-[120px] !py-1.5"
          placeholder="Cidade"
          maxLength={24}
          value={player.city}
          onChange={(e) => onChange({ ...player, city: e.target.value })}
        />
        <select
          className="g-input !w-auto !py-1.5"
          aria-label="País"
          value={player.co}
          onChange={(e) => onChange({ ...player, co: Number(e.target.value) })}
        >
          {COUNTRIES.map((c, idx) => (
            <option key={c[0]} value={idx}>
              {c[1]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        <label className="g-btn !py-1.5 !px-3 text-xs cursor-pointer">
          <GameIcon name="camera" className="w-3.5 h-3.5" />
          Usar foto
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handlePhoto(e.target.files?.[0])}
          />
        </label>
        {player.photo && (
          <button
            type="button"
            className="g-btn g-btn-danger !py-1.5 !px-3 text-xs"
            onClick={() => onChange({ ...player, photo: null })}
          >
            <GameIcon name="trash-2" className="w-3.5 h-3.5" />
            Remover
          </button>
        )}
        <span className="text-xs text-mut font-semibold">ou escolha um avatar:</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {AVS.map((av) => {
          const active = player.av === av && !player.photo;
          return (
            <button
              key={av}
              type="button"
              aria-label={`Avatar ${av}`}
              onClick={() => onChange({ ...player, av, photo: null })}
              className={`w-9 h-9 rounded-full grid place-items-center text-white transition-transform hover:scale-110 ${
                active ? 'ring-[3px] ring-gold ring-offset-2 ring-offset-card scale-105' : ''
              }`}
              style={{
                background: `var(${avc(av)})`,
              }}
            >
              <GameIcon name={av} className="w-4 h-4" />
            </button>
          );
        })}
      </div>

      <div>
        <h3 className="font-display font-bold text-base flex items-center gap-1.5 mb-1.5">
          <GameIcon name="activity" className="w-4 h-4 text-ac" />
          Temperamento
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {TEMPERAMENTS.map((tp, idx) => (
            <button
              key={tp.n}
              type="button"
              onClick={() => onChange({ ...player, tp: idx })}
              className={`g-btn !py-1.5 !px-2.5 text-xs ${player.tp === idx ? 'g-btn-primary' : ''}`}
            >
              <GameIcon name={tp.e} className="w-3.5 h-3.5" />
              {tp.n}
            </button>
          ))}
        </div>
        <p className="text-xs text-mut mt-1.5 font-semibold">{TEMPERAMENTS[player.tp].d}</p>
      </div>

      <div>
        <h3 className="font-display font-bold text-base flex items-center gap-1.5 mb-1.5">
          <GameIcon name="puzzle" className="w-4 h-4 text-violet" />
          Perfil profissional (até 2)
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(DISC) as DiscKey[]).map((key) => {
            const d = DISC[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => pickDisc(key)}
                className={`g-btn !py-1.5 !px-2.5 text-xs ${
                  player.sel.includes(key) ? 'g-btn-primary' : ''
                }`}
              >
                <GameIcon name={d.e} className="w-3.5 h-3.5" />
                {d.n}
              </button>
            );
          })}
          <button
            type="button"
            onClick={setCustom}
            className={`g-btn !py-1.5 !px-2.5 text-xs ${!player.sel.length ? 'g-btn-primary' : ''}`}
          >
            <GameIcon name="wrench" className="w-3.5 h-3.5" />
            Personalizar
          </button>
        </div>

        <p className="text-xs text-mut mt-1.5 font-semibold">
          Perfil: <b className="text-tx">{discName(player.sel)}</b> · Pontos restantes:{' '}
          <b className="text-tx">{player.left}</b> (mín. 1, máx. 5)
        </p>

        <div className="mt-1">
          <StatBar icon="mic" label="Oratória" value={oratory} color="--violet" max={5} />
          <StatBar icon="sparkles" label="Carisma" value={charisma} color="--pink" max={5} />
        </div>
      </div>

      <div className="border-t-2 border-dashed border-bd pt-2">
        {AT.map((attr, idx) => (
          <div
            key={attr[1]}
            className="flex items-center justify-between py-1.5 border-b border-dashed border-bd/60 last:border-b-0"
          >
            <span className="flex items-center gap-2 text-sm font-bold">
              <IconTile name={attr[0]} color={attr[2]} size="sm" />
              {attr[1]}
            </span>
            <span className="flex items-center gap-2">
              <button
                type="button"
                className="g-btn !px-2 !py-0.5 text-sm"
                aria-label={`Diminuir ${attr[1]}`}
                onClick={() => adjustAttr(idx, -1)}
              >
                <GameIcon name="minus" className="w-3.5 h-3.5" />
              </button>
              <b className="min-w-[18px] text-center tabular-nums">{player.at[idx]}</b>
              <button
                type="button"
                className="g-btn !px-2 !py-0.5 text-sm"
                aria-label={`Aumentar ${attr[1]}`}
                onClick={() => adjustAttr(idx, 1)}
              >
                <GameIcon name="plus" className="w-3.5 h-3.5" />
              </button>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
