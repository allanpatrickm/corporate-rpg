import { AT, COMPS, DEFAULT_NPCS_TEMPLATES, RANKS } from '../data/gameData';
import { uid } from '../engine/gameEngine';
import type { AdminData, CompanyEntity, NpcEntity, PlayerSetup } from '../types/game';
import { GameIcon } from '../components/GameIcon';
import { PlayerCardSetup } from '../components/PlayerCardSetup';
import { IconTile, Tag } from '../components/UiPrimitives';

export function SetupView({
  playerCount,
  gameLen,
  compIdx,
  players,
  admin,
  onSetCount,
  onSetLen,
  onSetComp,
  onUpdatePlayer,
  onStart,
  onSeedNpcs,
  onOpenAdmin,
}: {
  playerCount: number;
  gameLen: number;
  compIdx: number;
  players: PlayerSetup[];
  admin: AdminData;
  onSetCount: (n: number) => void;
  onSetLen: (len: number) => void;
  onSetComp: (idx: number) => void;
  onUpdatePlayer: (idx: number, next: PlayerSetup) => void;
  onStart: () => void;
  onSeedNpcs: (npcs: NpcEntity[]) => void;
  onOpenAdmin: () => void;
}) {
  const allComps: CompanyEntity[] = [...COMPS, ...admin.comps];
  const anyPointsLeft = players.some((p) => p.left > 0);

  return (
    <main className="max-w-6xl mx-auto px-4 py-4">
      <h1 className="font-display font-extrabold text-3xl mb-1">Nova partida</h1>
      <p className="text-mut text-sm mb-4">
        Comece como estagiário, com a graduação em andamento, e chegue a Presidente. Em cada cargo você conquista prêmio, aumento e promoção.
      </p>

      <div className="g-card mb-3">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-2">
              <IconTile name="users" color="--violet" size="sm" />
              Jogadores
            </h2>
            <div className="flex flex-wrap gap-2 items-center">
              {[1, 2, 3, 4].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => onSetCount(k)}
                  className={`g-btn ${playerCount === k ? 'g-btn-primary' : ''}`}
                >
                  {k}
                </button>
              ))}
              <span className="text-xs text-mut font-semibold">revezando neste dispositivo</span>
            </div>
          </div>

          <div>
            <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-2">
              <IconTile name="hourglass" color="--orange" size="sm" />
              Duração (1 rodada = 1 mês)
            </h2>
            <div className="flex flex-wrap gap-2">
              {[
                [80, 'Curta'],
                [120, 'Normal'],
                [180, 'Longa'],
              ].map(([len, label]) => (
                <button
                  key={len}
                  type="button"
                  onClick={() => onSetLen(Number(len))}
                  className={`g-btn ${gameLen === len ? 'g-btn-primary' : ''}`}
                >
                  {label} · {len}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="g-card mb-3">
        <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-3">
          <IconTile name="map-pinned" color="--teal" size="sm" />
          Empresa (mapa da partida)
        </h2>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {allComps.map((c, i) => {
            const selected = compIdx === i;
            return (
              <button
                key={`${c.name}-${i}`}
                type="button"
                onClick={() => onSetComp(i)}
                className="g-btn !justify-start !text-left !items-start !p-3 w-full"
                style={{
                  borderColor: selected ? c.c : undefined,
                  boxShadow: selected ? `0 3px 0 ${c.c}, 0 0 14px color-mix(in srgb, ${c.c} 35%, transparent)` : undefined,
                }}
              >
                <IconTile name={c.icon} color={c.c} size="lg" />
                <div className="min-w-0">
                  <div className="font-display font-extrabold text-base">{c.name}</div>
                  <div className="text-xs text-mut font-semibold">
                    {c.ramo}. {c.prob}
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    <Tag color={c.c}>+1 em {AT[c.bo]?.[1] ?? 'Execução'}</Tag>
                    <Tag color="--violet">Moral {c.co[0]}</Tag>
                    <Tag color="--mint">Resultados {c.co[1]}</Tag>
                    <Tag color="--teal">Imagem {c.co[2]}</Tag>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        <div className="mt-3 pt-3 border-t-2 border-dashed border-bd flex flex-wrap items-center justify-between gap-2">
          {admin.npcs.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2 text-xs text-mut font-bold">
              <GameIcon name="bot" className="w-4 h-4 text-coral" />
              <span>
                {admin.npcs.length} concorrente(s) ativo(s):{' '}
                {admin.npcs.map((n) => `${n.name} (${RANKS[n.rank]?.[1] ?? ''})`).join(', ')}
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 text-xs text-mut font-bold">
              <GameIcon name="bot" className="w-4 h-4 text-mut" />
              <span>Nenhum concorrente NPC cadastrado (o jogo fica menos competitivo).</span>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {admin.npcs.length === 0 && (
              <button
                type="button"
                className="g-btn text-xs !py-1.5"
                onClick={() =>
                  onSeedNpcs(DEFAULT_NPCS_TEMPLATES.map((tpl) => ({ ...tpl, id: uid() })))
                }
              >
                <GameIcon name="sparkles" className="w-3.5 h-3.5 text-gold2" />
                Gerar 4 concorrentes
              </button>
            )}
            <button type="button" className="g-btn text-xs !py-1.5" onClick={onOpenAdmin}>
              <GameIcon name="pencil" className="w-3.5 h-3.5" />
              Criar / Editar NPCs
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {players.map((pl, idx) => (
          <PlayerCardSetup
            key={pl.mat}
            player={pl}
            index={idx}
            onChange={(next) => onUpdatePlayer(idx, next)}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 mt-5 pb-6">
        <button
          type="button"
          className="g-btn g-btn-gold text-lg !px-6 !py-3"
          disabled={anyPointsLeft}
          onClick={onStart}
        >
          <GameIcon name="rocket" className="w-5 h-5" />
          Começar a carreira
        </button>
        {anyPointsLeft && (
          <span className="text-sm font-bold text-coral">
            Distribua todos os pontos de competência para começar.
          </span>
        )}
      </div>
    </main>
  );
}
