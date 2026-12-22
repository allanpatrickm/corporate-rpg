import { RANKS, TOP_RANK } from '../data/gameData';
import type { ViewKey } from '../types/game';
import { GameIcon } from '../components/GameIcon';
import { IconTile, Tag } from '../components/UiPrimitives';

const STAIR_COLORS = [
  '--ac',
  '--teal',
  '--mint',
  '--gold2',
  '--orange',
  '--coral',
  '--pink',
  '--violet',
  '--ac',
  '--teal',
  '--gold2',
];

export function HomeView({
  hasActiveGame,
  backendOnline,
  soundMuted,
  theme,
  onToggleTheme,
  onToggleSound,
  onContinue,
  onNewGame,
  onNavigate,
}: {
  hasActiveGame: boolean;
  backendOnline: boolean;
  soundMuted: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onContinue: () => void;
  onNewGame: () => void;
  onNavigate: (v: ViewKey) => void;
}) {
  return (
    <div className="max-w-5xl mx-auto px-4 py-6 md:py-10">
      <div className="flex justify-between items-center gap-2 mb-4">
        <Tag color={backendOnline ? '--mint' : '--gold2'} icon={backendOnline ? 'wifi' : 'hard-drive'}>
          {backendOnline ? 'Servidor online ativo' : 'Modo local (navegador)'}
        </Tag>
        <div className="flex gap-2">
          <button type="button" className="g-btn text-sm" onClick={onToggleSound}>
            <GameIcon name={soundMuted ? 'volume-x' : 'volume-2'} />
            {soundMuted ? 'Som desligado' : 'Som ligado'}
          </button>
          <button type="button" className="g-btn text-sm" onClick={onToggleTheme}>
            <GameIcon name={theme === 'dark' ? 'sun' : 'moon'} />
            {theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4 mt-2">
        <div
          className="w-16 h-16 rounded-2xl grid place-items-center text-white shrink-0"
          style={{
            background: 'linear-gradient(145deg, var(--ac), var(--violet))',
            boxShadow: '0 5px 0 var(--ac2)',
          }}
        >
          <GameIcon name="briefcase" className="w-9 h-9" />
        </div>
        <div className="flex flex-wrap gap-2">
          <Tag color="--violet" icon="dice-5">
            RPG de carreira · 1 a 4 jogadores
          </Tag>
          <Tag color="--mint" icon="sparkles">
            v2.0 · React + TypeScript + FastAPI
          </Tag>
        </div>
      </div>

      <h1 className="font-display font-extrabold text-[clamp(2.5rem,7vw,4.5rem)] leading-[0.95] mt-4 tracking-tight">
        Corporate <span className="text-gold">RPG</span>
      </h1>
      <p className="text-lg md:text-xl font-bold text-mut mt-3 mb-6 max-w-xl">
        Do crachá de estagiário à cadeira de presidente. Role dados 3D, acompanhe sua evolução em gráficos, desbloqueie conquistas e jogue online com seus amigos.
      </p>

      <div className="flex flex-wrap gap-2.5">
        {hasActiveGame && (
          <button type="button" className="g-btn g-btn-gold text-base !px-5 !py-3" onClick={onContinue}>
            <GameIcon name="play" className="w-5 h-5" />
            Continuar partida
          </button>
        )}
        <button type="button" className="g-btn g-btn-primary text-base !px-5 !py-3" onClick={onNewGame}>
          <GameIcon name="sparkles" className="w-5 h-5" />
          Novo jogo
        </button>
        <button
          type="button"
          className="g-btn g-btn-mint text-base !px-5 !py-3"
          onClick={() => onNavigate('online')}
        >
          <GameIcon name="globe" className="w-5 h-5" />
          Jogar online
        </button>
        <button type="button" className="g-btn text-base !px-5 !py-3" onClick={() => onNavigate('saves')}>
          <GameIcon name="save" className="w-5 h-5" />
          Carregar jogo
        </button>
        <button type="button" className="g-btn text-base !px-5 !py-3" onClick={() => onNavigate('manual')}>
          <GameIcon name="book-open" className="w-5 h-5" />
          Como jogar
        </button>
      </div>

      {/* Animated 11-rank ladder */}
      <div
        className="flex items-end gap-1.5 h-56 mt-8 px-1"
        aria-label="Escada de 11 cargos, de Estagiário a Presidente"
      >
        {RANKS.map((r, i) => (
          <div
            key={r[1]}
            title={r[1]}
            className={`flex-1 min-w-0 rounded-t-xl rounded-b-sm flex justify-center pt-2 text-white anim-stair relative ${
              i === TOP_RANK ? 'ring-2 ring-gold/60' : ''
            }`}
            style={{
              background: `var(${STAIR_COLORS[i]})`,
              height: `${16 + i * 8.4}%`,
              animationDelay: `${i * 55}ms`,
              boxShadow: 'inset 0 -6px 0 rgba(0,0,0,0.16)',
            }}
          >
            {i === TOP_RANK && (
              <span className="absolute -top-4 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-gold shadow-[0_0_0_4px_color-mix(in_srgb,var(--gold)_30%,transparent)]" />
            )}
            <GameIcon name={r[0]} className="w-4 h-4 md:w-5 md:h-5" />
          </div>
        ))}
      </div>
      <div className="flex justify-between text-xs md:text-sm font-extrabold text-mut mt-2">
        <span>Estagiário</span>
        <span>Coordenador: modo gestor</span>
        <span>Presidente</span>
      </div>

      {/* Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-7">
        <div className="g-card g-card-hover">
          <IconTile name="dice-5" color="--ac" />
          <h3 className="font-display font-bold text-lg mt-2.5 mb-1">Dados 3D e áudio</h3>
          <p className="text-sm text-mut m-0">
            Rolagens em cubo 3D, efeitos sonoros procedurais, roleta da empresa e confete nas promoções.
          </p>
        </div>
        <div className="g-card g-card-hover">
          <IconTile name="line-chart" color="--mint" />
          <h3 className="font-display font-bold text-lg mt-2.5 mb-1">Gráficos e troféus</h3>
          <p className="text-sm text-mut m-0">
            Acompanhe salário, carteira, motivação e saúde mês a mês, e desbloqueie 13 conquistas.
          </p>
        </div>
        <div className="g-card g-card-hover">
          <IconTile name="users-round" color="--violet" />
          <h3 className="font-display font-bold text-lg mt-2.5 mb-1">Modo gestor completo</h3>
          <p className="text-sm text-mut m-0">
            Contrate, treine, faça 1:1 e delegue projetos com equipe que gera bônus e PC mensais.
          </p>
        </div>
        <div className="g-card g-card-hover">
          <IconTile name="globe" color="--teal" />
          <h3 className="font-display font-bold text-lg mt-2.5 mb-1">Multiplayer em tempo real</h3>
          <p className="text-sm text-mut m-0">
            Crie uma sala com código de 5 letras e envie o link de convite para jogar pela internet ou rede local.
          </p>
        </div>
      </div>
    </div>
  );
}
