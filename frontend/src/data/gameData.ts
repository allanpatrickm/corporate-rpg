import type {
  ActionDef,
  BenefitDef,
  CompanyEntity,
  DiscKey,
  EducationDef,
  InvestmentDef,
  LogLevel,
  NpcEntity,
  PurchaseDef,
  TeamActionDef,
  TrackKey,
  TraitKey,
  WheelEventKey,
} from '../types/game';

export const AT: ReadonlyArray<[string, string, string]> = [
  ['settings', 'Execução', '--ac'],
  ['users', 'Liderança', '--violet'],
  ['message-circle', 'Comunicação', '--coral'],
  ['coins', 'Finanças', '--gold2'],
  ['target', 'Estratégia', '--teal'],
  ['handshake', 'Networking', '--mint'],
];

export const RANKS: ReadonlyArray<[string, string]> = [
  ['graduation-cap', 'Estagiário'],
  ['paperclip', 'Auxiliar'],
  ['folder-open', 'Assistente'],
  ['trending-up', 'Analista Jr'],
  ['bar-chart-3', 'Analista Pleno'],
  ['medal', 'Analista Sênior'],
  ['compass', 'Especialista / Supervisor'],
  ['puzzle', 'Coordenador'],
  ['briefcase', 'Gerente'],
  ['landmark', 'Diretor'],
  ['crown', 'Presidente'],
];

export const RANK_COLORS = [
  '#6b7280',
  '#2f855a',
  '#2f855a',
  '#2b6cb0',
  '#2b6cb0',
  '#2b6cb0',
  '#6b46c1',
  '#c05621',
  '#c05621',
  '#9b2c2c',
  '#b7791f',
];

export const TOP_RANK = 10;
export const MGR_RANK = 7;

export const TRACK: Record<TrackKey, [string, string]> = {
  T: ['brain', 'Especialista'],
  L: ['user-cog', 'Supervisor'],
};

export const TRK_ATTRS: Record<TrackKey, number[]> = {
  T: [0, 3, 4],
  L: [1, 2, 5],
};

export const NEED = [6, 8, 10, 12, 14, 16, 18, 21, 24, 28];
export const REQ = [0, 0, 2, 2, 3, 4, 5, 7, 9, 11, 14];
export const BASE_SAL = [1500, 2200, 3200, 4500, 6500, 9000, 12000, 16000, 22000, 32000, 50000];
export const SEATS = [9, 9, 9, 9, 9, 9, 4, 3, 2, 2, 1];
export const TEAMREQ: Record<number, number> = { 8: 2, 9: 4, 10: 5 };
export const GRAD = { dur: 18, fee: 300 };

export const AVS = [
  'user-round',
  'briefcase',
  'laptop',
  'code',
  'cat',
  'dog',
  'bird',
  'rabbit',
  'glasses',
  'rocket',
  'bot',
  'ghost',
  'crown',
  'fish',
  'squirrel',
  'turtle',
];

export const AVCOL = ['--ac', '--coral', '--mint', '--violet', '--orange', '--teal', '--pink', '--gold2'];
export const avc = (n: string) => AVCOL[Math.max(0, AVS.indexOf(n)) % AVCOL.length];

export const LV_LABEL: Record<LogLevel, string> = {
  great: 'Ótimo',
  good: 'Bom',
  neutral: 'Neutro',
  bad: 'Ruim',
  awful: 'Péssimo',
};

export const CAT: ReadonlyArray<[string, string, string]> = [
  ['settings', 'Operação', '--ac'],
  ['users', 'Liderança', '--violet'],
  ['message-circle', 'Comunicação', '--coral'],
  ['coins', 'Finanças', '--gold2'],
  ['target', 'Estratégia', '--teal'],
  ['handshake', 'Networking', '--mint'],
  ['leaf', 'Bem-estar', '--pink'],
  ['graduation-cap', 'Formação', '--orange'],
  ['gift', 'Benefícios', '--gold2'],
  ['users-round', 'Minha equipe', '--ac'],
  ['piggy-bank', 'Finanças & Compras', '--gold2'],
];

export const CALM_MSGS = [
  'Nada de especial aconteceu: a empresa seguiu o ritmo normal.',
  'Dia tranquilo no escritório. Sem surpresas.',
  'Silêncio na empresa hoje: nenhum evento relevante.',
  'Reuniões rápidas e café fresco. Tudo sob controle.',
];

export interface TemperamentDef {
  e: string;
  n: string;
  d: string;
  mood: number;
  motLoss: number;
  moodLoss: number;
}

export const TEMPERAMENTS: TemperamentDef[] = [
  {
    e: 'flame',
    n: 'Colérico',
    d: 'Decidido: +1 em ações de risco alto. Falhas custam −2 de motivação.',
    mood: 7,
    motLoss: 2,
    moodLoss: 1,
  },
  {
    e: 'smile',
    n: 'Sanguíneo',
    d: 'Sociável: +1 em Comunicação e Networking. Falhas custam −2 de humor.',
    mood: 8,
    motLoss: 1,
    moodLoss: 2,
  },
  {
    e: 'cloud-rain',
    n: 'Melancólico',
    d: 'Perfeccionista: +1 em Finanças e Estratégia. Começa com humor baixo e falhas custam −2 de humor.',
    mood: 5,
    motLoss: 1,
    moodLoss: 2,
  },
  {
    e: 'leaf',
    n: 'Fleumático',
    d: 'Calmo: +1 em Operação e Liderança e falhas não abalam a motivação. Ganha −1 PC em ações de risco alto (mín. 1).',
    mood: 7,
    motLoss: 0,
    moodLoss: 1,
  },
];

export const TP_BONUS: ReadonlyArray<(a: ActionDef) => boolean> = [
  (a) => a.r >= 2,
  (a) => a.a === 2 || a.a === 5,
  (a) => a.a === 3 || a.a === 4,
  (a) => a.a <= 1,
];

export const DISC: Record<DiscKey, { e: string; n: string; v: number[]; oc: [number, number] }> = {
  E: { e: 'rocket', n: 'Executor', v: [3, 3, 0, 0, 1, 1], oc: [3, 2] },
  I: { e: 'mic', n: 'Comunicador', v: [0, 1, 3, 0, 1, 3], oc: [5, 5] },
  P: { e: 'calendar', n: 'Planejador', v: [2, 1, 0, 1, 3, 1], oc: [2, 3] },
  A: { e: 'microscope', n: 'Analista', v: [2, 0, 0, 3, 2, 1], oc: [3, 1] },
};

const sc = (x: number) => Math.round((x * 10) / 6);

const RAW_ACTS: ActionDef[] = [
  { e: 'file-text', n: 'Entregar relatório no prazo', a: 0, r: 0, g: 1, min: 0, max: 2, d: 'Seguro, pouca recompensa' },
  { e: 'folder', n: 'Organizar planilhas e arquivos', a: 0, r: 0, g: 1, min: 0, max: 1, d: 'Seguro, tarefa de base' },
  { e: 'wrench', n: 'Resolver um problema técnico', a: 0, r: 1, g: 2, min: 1, max: 3, d: 'Risco médio' },
  { e: 'cpu', n: 'Automatizar rotina com scripts', a: 0, r: 1, g: 2, min: 1, max: 4, d: 'Risco médio' },
  { e: 'clipboard-list', n: 'Gerenciar um projeto', a: 0, r: 1, g: 2, min: 3, max: 5, d: 'Risco médio' },
  { e: 'siren', n: 'Liderar força-tarefa de crise', a: 0, r: 2, g: 3, min: 3, max: 6, d: 'Risco alto, muita visibilidade' },
  { e: 'check-circle', n: 'Garantir a entrega crítica do trimestre', a: 0, r: 2, g: 3, min: 4, max: 6, d: 'Risco alto, muita visibilidade' },
  { e: 'heart-handshake', n: 'Ajudar um colega novo', a: 1, r: 0, g: 1, min: 1, max: 3, d: 'Seguro, pouca recompensa' },
  { e: 'scale', n: 'Mediar conflito de equipe', a: 1, r: 0, g: 1, min: 1, max: 4, d: 'Seguro, pouca recompensa' },
  { e: 'user-check', n: 'Mentorar estagiários', a: 1, r: 1, g: 2, min: 2, max: 5, d: 'Risco médio' },
  { e: 'presentation', n: 'Liderar reunião de equipe', a: 1, r: 1, g: 2, min: 3, max: 6, d: 'Risco médio' },
  { e: 'message-square', n: 'Implementar cultura de feedback', a: 1, r: 1, g: 2, min: 3, max: 6, d: 'Risco médio' },
  { e: 'flame', n: 'Apagar incêndio entre equipes', a: 1, r: 2, g: 3, min: 3, max: 6, d: 'Risco alto, muita visibilidade' },
  { e: 'puzzle', n: 'Reestruturar o time', a: 1, r: 2, g: 4, min: 5, max: 6, d: 'Risco alto, recompensa enorme' },
  { e: 'mail', n: 'Escrever e-mail de status', a: 2, r: 0, g: 1, min: 0, max: 2, d: 'Seguro, pouca recompensa' },
  { e: 'target', n: 'Pitch para clientes', a: 2, r: 1, g: 2, min: 1, max: 4, d: 'Risco médio' },
  { e: 'presentation', n: 'Conduzir workshop interno', a: 2, r: 1, g: 2, min: 1, max: 4, d: 'Risco médio' },
  { e: 'handshake', n: 'Negociar com fornecedor', a: 2, r: 1, g: 2, min: 2, max: 5, d: 'Risco médio' },
  { e: 'mic', n: 'Apresentar para a diretoria', a: 2, r: 2, g: 3, min: 2, max: 6, d: 'Risco alto, muita visibilidade' },
  { e: 'globe', n: 'Representar a empresa em congresso', a: 2, r: 2, g: 4, min: 4, max: 6, d: 'Risco alto, recompensa enorme' },
  { e: 'newspaper', n: 'Dar entrevista para a imprensa', a: 2, r: 2, g: 3, min: 5, max: 6, d: 'Risco alto, muita visibilidade' },
  { e: 'receipt', n: 'Conferir notas e despesas', a: 3, r: 0, g: 1, min: 0, max: 2, d: 'Seguro, pouca recompensa' },
  { e: 'trending-down', n: 'Montar análise de custos', a: 3, r: 1, g: 2, min: 1, max: 3, d: 'Risco médio' },
  { e: 'file-check', n: 'Auditar contratos de fornecedores', a: 3, r: 1, g: 2, min: 2, max: 5, d: 'Risco médio' },
  { e: 'scissors', n: 'Cortar custos do departamento', a: 3, r: 1, g: 2, min: 3, max: 5, d: 'Risco médio' },
  { e: 'briefcase', n: 'Defender o orçamento anual', a: 3, r: 2, g: 3, min: 4, max: 6, d: 'Risco alto, muita visibilidade' },
  { e: 'landmark', n: 'Negociar investimento com bancos', a: 3, r: 2, g: 4, min: 5, max: 6, d: 'Risco alto, recompensa enorme' },
  { e: 'building', n: 'Estruturar fusão ou aquisição (M&A)', a: 3, r: 2, g: 4, min: 5, max: 6, d: 'Risco alto, recompensa enorme' },
  { e: 'search', n: 'Pesquisar concorrentes', a: 4, r: 0, g: 1, min: 0, max: 2, d: 'Seguro, pouca recompensa' },
  { e: 'compass', n: 'Mapear novos mercados', a: 4, r: 1, g: 2, min: 1, max: 4, d: 'Risco médio' },
  { e: 'lightbulb', n: 'Propor melhoria de processo', a: 4, r: 1, g: 2, min: 2, max: 4, d: 'Risco médio' },
  { e: 'map', n: 'Propor nova estratégia', a: 4, r: 2, g: 3, min: 3, max: 6, d: 'Risco alto, muita visibilidade' },
  { e: 'sparkles', n: 'Liderar transformação digital', a: 4, r: 2, g: 4, min: 4, max: 6, d: 'Risco alto, recompensa enorme' },
  { e: 'building-2', n: 'Abrir nova unidade de negócio', a: 4, r: 2, g: 4, min: 5, max: 6, d: 'Risco alto, recompensa enorme' },
  { e: 'coffee', n: 'Café com colegas', a: 5, r: 0, g: 1, min: 0, max: 2, rl: 1, d: 'Seguro, +1 motivação' },
  { e: 'users', n: 'Participar de mentorias do setor', a: 5, r: 0, g: 1, min: 0, max: 4, rl: 1, d: 'Seguro, +1 motivação' },
  { e: 'beer', n: 'Happy hour de networking', a: 5, r: 0, g: 1, min: 0, max: 6, rl: 1, d: 'Seguro, +1 motivação' },
  { e: 'tent', n: 'Ir a evento do setor', a: 5, r: 1, g: 2, min: 2, max: 5, d: 'Risco médio' },
  { e: 'award', n: 'Organizar mesa-redonda com líderes', a: 5, r: 2, g: 3, min: 3, max: 6, d: 'Risco alto, muita visibilidade' },
  { e: 'wine', n: 'Jantar com executivos', a: 5, r: 2, g: 3, min: 4, max: 6, d: 'Risco alto, muita visibilidade' },
  { e: 'palmtree', n: 'Tirar uma folga', a: 6, r: 0, g: 0, k: 'folga', s: 2, f: 3, m: 1, h: 0, min: 0, max: 6, d: '+2 motivação, −3 cansaço, +1 humor' },
  { e: 'sun', n: 'Meditação e mindfulness', a: 6, r: 0, g: 0, s: 1, f: 2, m: 2, h: 0, min: 0, max: 6, d: '+1 motivação, −2 cansaço, +2 humor' },
  { e: 'dumbbell', n: 'Academia e esporte', a: 6, r: 0, g: 0, s: 1, f: 1, m: 1, h: 1, cost: 0.05, min: 0, max: 6, d: '+1 motivação, −1 cansaço, +1 humor, +1 saúde' },
  { e: 'heart', n: 'Terapia e coaching', a: 6, r: 0, g: 0, k: 'terapia', s: 3, f: 0, m: 2, h: 0, cost: 0.2, min: 1, max: 6, d: '+3 motivação, +2 humor' },
  { e: 'stethoscope', n: 'Check-up médico', a: 6, r: 0, g: 0, k: 'med', s: 0, f: 0, m: 0, h: 3, cost: 0.15, min: 1, max: 6, d: '+3 saúde' },
  { e: 'bath', n: 'Spa e fim de semana relaxante', a: 6, r: 0, g: 0, s: 2, f: 4, m: 2, h: 2, cost: 0.25, min: 2, max: 6, d: '+2 motivação, −4 cansaço, +2 humor, +2 saúde' },
];

export const ACTS: ActionDef[] = [
  ...RAW_ACTS.map((a) => ({ ...a, min: sc(a.min), max: sc(a.max) })),
  { e: 'flask-conical', n: 'Desenvolver solução inovadora', a: 0, r: 2, g: 4, min: 6, max: 10, tr: 'T', d: 'Trilha Especialista · risco alto, recompensa enorme' },
  { e: 'lightbulb', n: 'Registrar patente ou metodologia', a: 0, r: 2, g: 4, min: 6, max: 10, tr: 'T', d: 'Trilha Especialista · risco alto, recompensa enorme' },
  { e: 'scroll-text', n: 'Escrever parecer técnico', a: 4, r: 1, g: 2, min: 6, max: 8, tr: 'T', d: 'Trilha Especialista · risco médio' },
  { e: 'clipboard-check', n: 'Conduzir avaliação de desempenho', a: 1, r: 1, g: 2, min: 6, max: 9, tr: 'L', d: 'Trilha Supervisor · risco médio' },
  { e: 'star', n: 'Montar time de alto desempenho', a: 1, r: 2, g: 4, min: 6, max: 10, tr: 'L', d: 'Trilha Supervisor · risco alto, recompensa enorme' },
  { e: 'graduation-cap', n: 'Patrocinar programa de trainees', a: 1, r: 2, g: 4, min: 6, max: 10, tr: 'L', d: 'Trilha Supervisor · risco alto, recompensa enorme' },
];

export const EDU: EducationDef[] = [
  { e: 'book-open', n: 'Curso livre', cost: 0.3, dur: 1, fp: 1, g: 1, min: sc(0), d: 'Imediato (máx. 4 por carreira)' },
  { e: 'graduation-cap', n: 'Pós-graduação (MBA)', cost: 2, dur: 4, fp: 3, g: 2, min: sc(2), d: '4 meses' },
  { e: 'flask-conical', n: 'Mestrado', cost: 4, dur: 6, fp: 5, g: 3, min: sc(3), d: '6 meses' },
  { e: 'microscope', n: 'Doutorado', cost: 8, dur: 10, fp: 8, g: 4, min: sc(4), d: '10 meses' },
];

export const EDU_ICONS = ['graduation-cap', 'book-open', 'flask-conical', 'microscope'];

export const BEN: BenefitDef[] = [
  { k: 'vr', e: 'utensils', n: 'Vale-refeição', min: sc(0), d: '+1 humor por mês' },
  { k: 'saude', e: 'hospital', n: 'Plano de saúde', min: sc(0), d: '+1 saúde por mês, check-up grátis, imune à gripe' },
  { k: 'gym', e: 'dumbbell', n: 'Convênio de academia', min: sc(1), d: '−1 cansaço por mês' },
  { k: 'home', e: 'house', n: 'Home office flexível', min: sc(2), d: '+1 motivação por mês' },
  { k: 'auxedu', e: 'book-open', n: 'Auxílio educação', min: sc(2), d: '−50% no custo de cursos' },
  { k: 'plr', e: 'banknote', n: 'Participação nos lucros', min: sc(3), d: 'Bônus em dinheiro ×1,5' },
  { k: 'carro', e: 'car', n: 'Carro da empresa', min: sc(4), d: '+1 nas rolagens de Networking' },
  { k: 'ferias', e: 'palmtree', n: 'Férias estendidas', min: sc(4), d: 'Folga recupera +2 cansaço e +1 saúde' },
  { k: 'coach', e: 'user-cog', n: 'Coaching executivo', min: sc(5), d: 'Terapia grátis' },
  { k: 'stock', e: 'trending-up', n: 'Stock options', min: sc(5), d: 'Cada promoção paga 2 salários extras' },
];

export const TEAM_TRAITS: Record<TraitKey, [string, string, string]> = {
  pro: ['zap', 'Proativo', '+1 na produção mensal'],
  leal: ['shield', 'Leal', 'A moral não cai com o tempo'],
  amb: ['trending-up', 'Ambicioso', 'Aprende mais rápido nos treinos, mas pede demissão se a moral ficar em 4 ou menos'],
  cri: ['lightbulb', 'Criativo', 'Conta em dobro no bônus da área'],
};

export const TACTS: TeamActionDef[] = [
  { k: '1on1', e: 'message-circle', n: 'Reuniões 1:1 com o time', r: 0, d: 'Rola Liderança. Sucesso: +2 moral para todos. Falha: +1 moral.' },
  { k: 'train', e: 'graduation-cap', n: 'Treinar a equipe', r: 1, d: 'Rola Liderança. Sucesso: +1 nível para todos (máx. 5).' },
  { k: 'deleg', e: 'send', n: 'Delegar um projeto grande', r: 1, d: 'Rola com a força da equipe. Sucesso: muitos PC. Falha: −1 moral e −1 motivação.' },
  { k: 'party', e: 'party-popper', n: 'Happy hour do time', cost: 0.1, d: 'Sem rolagem: +2 moral para todos e +1 motivação para você.' },
];

export const FN = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Fábio', 'Gabi', 'Heitor', 'Íris', 'João', 'Kátia', 'Léo', 'Marina', 'Nilo', 'Olga', 'Paulo', 'Rita', 'Sérgio', 'Tati', 'Vitor', 'Yara', 'Zeca', 'Lucas', 'Bia', 'Caio', 'Duda'];
export const LN = ['Silva', 'Souza', 'Lima', 'Costa', 'Rocha', 'Alves', 'Melo', 'Nunes', 'Prado', 'Ramos', 'Teixeira', 'Moura', 'Barros', 'Farias'];

export const SIGNS = ['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes'];

export const COUNTRIES: ReadonlyArray<[string, string]> = [
  ['BR', 'Brasil'],
  ['PT', 'Portugal'],
  ['AR', 'Argentina'],
  ['UY', 'Uruguai'],
  ['CL', 'Chile'],
  ['CO', 'Colômbia'],
  ['MX', 'México'],
  ['US', 'Estados Unidos'],
  ['CA', 'Canadá'],
  ['GB', 'Reino Unido'],
  ['ES', 'Espanha'],
  ['FR', 'França'],
  ['DE', 'Alemanha'],
  ['IT', 'Itália'],
  ['JP', 'Japão'],
  ['CN', 'China'],
  ['IN', 'Índia'],
  ['AO', 'Angola'],
  ['MZ', 'Moçambique'],
  ['AU', 'Austrália'],
];

export const COMPS: CompanyEntity[] = [
  {
    name: 'Rass Indústria',
    ramo: 'Indústria metalúrgica',
    icon: 'factory',
    c: '#c05621',
    co: [5, 7, 5],
    prob: 'Máquinas antigas e greves frequentes derrubam a moral e a produção.',
    trait: 'Operação e hierarquia rígida: resultados altos, moral frágil.',
    hit: 0,
    bo: 0,
  },
  {
    name: 'Hospital Santiago',
    ramo: 'Saúde e hospitalar',
    icon: 'hospital',
    c: '#0897b4',
    co: [6, 6, 8],
    prob: 'Plantões longos e falta de leitos pesam no time e na reputação.',
    trait: 'Imagem forte, equipes cansadas e muita pressão por liderança.',
    hit: 2,
    bo: 1,
  },
  {
    name: 'Banco Royal',
    ramo: 'Serviços financeiros',
    icon: 'landmark',
    c: '#2340c9',
    co: [6, 8, 7],
    prob: 'Regulação rígida e metas agressivas geram auditorias e cortes de custo.',
    trait: 'Muito dinheiro e política interna intensa.',
    hit: 1,
    bo: 3,
  },
  {
    name: 'Omega Transportadora',
    ramo: 'Logística e transporte',
    icon: 'truck',
    c: '#2f855a',
    co: [7, 5, 5],
    prob: 'Frota envelhecida e atrasos nas entregas ferem resultados e imagem.',
    trait: 'Time unido, margens apertadas e planejamento de rotas.',
    hit: 1,
    bo: 4,
  },
];

export const CON: ReadonlyArray<[string, string, string]> = [
  ['users', 'Moral do time', '--violet'],
  ['trending-up', 'Resultados', '--mint'],
  ['building-2', 'Imagem', '--teal'],
];

export const IMPW: number[][] = [
  [0, 1, 0],
  [1, 0, 0],
  [1, 0, 1],
  [0, 1, 0],
  [0, 1, 1],
  [0, 0, 1],
  [0, 0, 0],
];

export const ENVC: Record<'bad' | 'warn' | 'mut' | 'ok' | 'teal', string> = {
  bad: '--coral',
  warn: '--gold',
  mut: '--calm',
  ok: '--mint',
  teal: '--teal',
};

export const EV: Record<WheelEventKey, [string, string, 'bad' | 'warn' | 'mut' | 'ok' | 'teal']> = {
  layoff: ['trending-down', 'Layoff em massa', 'bad'],
  audit: ['file-search', 'Auditoria interna', 'warn'],
  corte: ['scissors', 'Corte de orçamento', 'warn'],
  reorg: ['shuffle', 'Reorganização', 'warn'],
  gripe: ['thermometer', 'Surto de gripe', 'warn'],
  crise_clientes: ['triangle-alert', 'Crise com clientes', 'warn'],
  turnover: ['user-minus', 'Onda de saídas', 'warn'],
  calm: ['coffee', 'Dia tranquilo', 'mut'],
  bonus: ['gift', 'Bônus trimestral', 'ok'],
  aquis: ['building-2', 'Fusão e oportunidades', 'teal'],
  confra: ['party-popper', 'Confraternização', 'teal'],
  reconh: ['trophy', 'Reconhecimento', 'ok'],
  recorde: ['rocket', 'Ano recorde', 'ok'],
  inovacao: ['lightbulb', 'Hackathon de inovação', 'teal'],
  promocao_relampago: ['zap', 'Oportunidade relâmpago', 'ok'],
  investidor: ['trending-up', 'Novo investidor', 'ok'],
  treinamento: ['book-open', 'Semana de capacitação', 'teal'],
};

export const WHEEL_SEGMENTS: WheelEventKey[] = [
  'layoff',
  'bonus',
  'audit',
  'inovacao',
  'corte',
  'calm',
  'reorg',
  'investidor',
  'gripe',
  'promocao_relampago',
  'crise_clientes',
  'aquis',
  'calm',
  'reconh',
  'turnover',
  'confra',
  'treinamento',
  'calm',
  'recorde',
  'bonus',
];

export const SEGMENT_ANGLE = 360 / WHEEL_SEGMENTS.length;

export const INVESTMENTS: InvestmentDef[] = [
  {
    k: 'cdb',
    e: 'landmark',
    n: 'Renda Fixa (CDB)',
    price: 2000,
    minRank: 0,
    kind: 'fixed',
    d: 'Rende 1,2% ao mês (R$ 24/cota) garantido todo início de turno.',
  },
  {
    k: 'fii',
    e: 'building-2',
    n: 'Fundos Imobiliários',
    price: 5000,
    minRank: 1,
    kind: 'fixed',
    d: 'Rende 1,8% ao mês (R$ 90/cota) e +1 humor se render R$ 270+/mês.',
  },
  {
    k: 'acoes',
    e: 'trending-up',
    n: 'Ações na Bolsa',
    price: 8000,
    minRank: 2,
    kind: 'variable',
    d: 'Rendimento variável mensal entre −1% e +4,5% por cota.',
  },
  {
    k: 'startup',
    e: 'rocket',
    n: 'Investidor Anjo (Startup)',
    price: 20000,
    minRank: 4,
    kind: 'variable',
    d: 'Paga R$ 550/mês por cota + chance de bônus de +1 PC em Estratégia.',
  },
];

export const PURCHASES: PurchaseDef[] = [
  {
    k: 'terno',
    e: 'sparkles',
    n: 'Guarda-roupa Executivo',
    price: 2500,
    minRank: 0,
    d: '+1 Carisma permanente (máx. 5) e +1 humor imediato.',
  },
  {
    k: 'notebook',
    e: 'laptop',
    n: 'Setup & Notebook Pro',
    price: 4500,
    minRank: 0,
    d: '+1 Execução permanente (máx. 8).',
  },
  {
    k: 'oratoria_vip',
    e: 'mic',
    n: 'Mentoria de Oratória',
    price: 6000,
    minRank: 1,
    d: '+1 Oratória permanente (máx. 5).',
  },
  {
    k: 'viagem',
    e: 'plane',
    n: 'Viagem de Férias VIP',
    price: 3500,
    minRank: 0,
    repeatable: true,
    d: '−5 cansaço, +3 motivação e +3 humor imediatamente (repetível).',
  },
  {
    k: 'carro_prop',
    e: 'car',
    n: 'Carro Esportivo Próprio',
    price: 28000,
    minRank: 3,
    d: '+1 Networking permanente (máx. 8) e +2 motivação.',
  },
  {
    k: 'imovel',
    e: 'house',
    n: 'Apartamento Próprio',
    price: 45000,
    minRank: 4,
    d: 'Qualidade de vida: +1 humor e −1 cansaço todo início de mês!',
  },
];

export const DEFAULT_NPCS_TEMPLATES: Omit<NpcEntity, 'id'>[] = [
  {
    name: 'Carla Mendes',
    rank: 1,
    disc: 'E',
    tp: 0,
    or: 3,
    ca: 2,
    av: 'rocket',
    photo: null,
    story: 'Focada em metas agressivas, nunca perde um prazo e quer chegar à diretoria rápido.',
    track: null,
    aggro: 'ambicioso',
  },
  {
    name: 'Roberto Silva',
    rank: 2,
    disc: 'I',
    tp: 1,
    or: 5,
    ca: 5,
    av: 'mic',
    photo: null,
    story: 'Conhece todo mundo no café e transforma qualquer reunião em palco.',
    track: null,
    aggro: 'normal',
  },
  {
    name: 'Fernanda Lima',
    rank: 1,
    disc: 'A',
    tp: 2,
    or: 3,
    ca: 1,
    av: 'microscope',
    photo: null,
    story: 'Mestre das planilhas e auditorias. Raramente erra uma conta.',
    track: null,
    aggro: 'normal',
  },
  {
    name: 'Lucas Costa',
    rank: 0,
    disc: 'P',
    tp: 3,
    or: 2,
    ca: 3,
    av: 'calendar',
    photo: null,
    story: 'Calmo e metódico, avança de forma constante sem se abalar com crises.',
    track: null,
    aggro: 'tranquilo',
  },
];
