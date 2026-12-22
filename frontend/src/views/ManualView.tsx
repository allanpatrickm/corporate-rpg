import { IconTile } from '../components/UiPrimitives';

const ITEMS = [
  ['target', '--coral', 'Objetivo', 'Comece como estagiário e chegue a Presidente. Vence quem chegar primeiro ou quem estiver no cargo mais alto quando os meses acabarem.'],
  ['rotate-ccw', '--ac', 'Como funciona um turno (1 turno = 1 mês)', '1) Você recebe 40% do salário, benefícios, avanço da graduação e entregas da equipe. 2) Escolhe uma ação de trabalho, estudo, bem-estar ou gestão. 3) Gira a roleta da empresa. 4) Passa a vez.'],
  ['dice-5', '--violet', 'Dados 3D da ação', 'Role 2d6 e some seu bônus (competência, temperamento, formação, trilha, oratória/carisma e equipe, menos penalidades). Dois 6 = Crítico (com confete e som especial!). Dois 1 = Falha crítica.'],
  ['heart-pulse', '--pink', 'Bem-estar e Motivação', 'Agora a barra de Motivação é direta (10 = ótima, 0 = burnout). Motivação ≤ 3, Humor ≤ 3, Saúde ≤ 3 ou Cansaço ≥ 7 geram −1 nas rolagens.'],
  ['line-chart', '--mint', 'Gráficos e Troféus (Novo!)', 'Na aba Evolução você acompanha gráficos de salário, carteira, bem-estar e corrida entre jogadores, além de 13 conquistas desbloqueáveis.'],
  ['users-round', '--ac', 'Modo gestor', 'A partir de Coordenador você contrata 1 pessoa por mês, treina o time, faz reuniões 1:1, feliz happy hour e delega projetos grandes.'],
  ['globe', '--teal', 'Multiplayer online em tempo real', 'Crie uma sala com código de 5 letras e compartilhe o link de convite para jogar com amigos pela internet ou na mesma rede.'],
  ['save', '--orange', 'Salvamento automático', 'Com o servidor ativo, os saves e dados da Administração ficam persistidos no banco online (e também em cache local no navegador).'],
];

export function ManualView() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-4 space-y-3">
      <h1 className="font-display font-extrabold text-3xl mb-2">Manual do jogo</h1>
      {ITEMS.map(([icon, color, title, text]) => (
        <div key={title} className="g-card">
          <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-1">
            <IconTile name={icon} color={color} size="sm" />
            {title}
          </h2>
          <p className="text-sm text-mut font-semibold m-0">{text}</p>
        </div>
      ))}
    </div>
  );
}
