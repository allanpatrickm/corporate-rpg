export type LogLevel = 'great' | 'good' | 'neutral' | 'bad' | 'awful';
export type TrackKey = 'T' | 'L';
export type DiscKey = 'E' | 'I' | 'P' | 'A';
export type TraitKey = 'pro' | 'leal' | 'amb' | 'cri';
export type GamePhase = 'pick' | 'choose' | 'roll' | 'env' | 'next' | 'done';
export type ViewKey =
  | 'home'
  | 'setup'
  | 'game'
  | 'stats'
  | 'org'
  | 'admin'
  | 'cv'
  | 'badge'
  | 'saves'
  | 'online'
  | 'manual';

export interface LogEntry {
  id: string;
  text: string;
  lv: LogLevel;
  icon: string;
  month?: number;
}

export interface HistoryEntry {
  m: number;
  icon: string;
  text: string;
}

export interface TeamMember {
  id: string;
  name: string;
  av: string;
  a: number;
  lvl: number;
  mor: number;
  sal: number;
  tr: TraitKey;
}

export interface ActiveStudy {
  i: number;
  left: number;
}

export interface TelemetryPoint {
  m: number;
  salary: number;
  cash: number;
  rank: number;
  score: number;
  motivation: number;
  mood: number;
  fatigue: number;
  health: number;
}

export interface PlayerStats {
  crits: number;
  fumbles: number;
  burnouts: number;
  layoffsSurvived: number;
  coursesDone: number;
  hiresMade: number;
  promotions: number;
  wheelSpins: number;
  actionsOk: number;
  actionsFail: number;
}

export interface PlayerSetup {
  name: string;
  av: string;
  tp: number;
  sel: DiscKey[];
  at: number[];
  left: number;
  photo: string | null;
  age: number;
  sign: string;
  city: string;
  co: number;
  mat: string;
}

export interface Player {
  uid: string | null;
  name: string;
  av: string;
  photo: string | null;
  age: number;
  sign: string;
  city: string;
  co: number;
  mat: string;
  tp: number;
  disc: string;
  or: number;
  ca: number;
  at: number[];
  rank: number;
  prog: number;
  st: number;
  sal: number;
  cash: number;
  /** 0 = burnout, 10 = máxima motivação */
  motivation: number;
  mood: number;
  fatigue: number;
  health: number;
  fp: number;
  cl: number;
  hist: HistoryEntry[];
  study: ActiveStudy | null;
  grad: boolean;
  gl: number;
  track: TrackKey | null;
  pick: boolean;
  ben: string[];
  pts: number;
  out: boolean;
  wn: number;
  team: TeamMember[];
  cands: TeamMember[];
  hired: boolean;
  telemetry: TelemetryPoint[];
  achievements: string[];
  stats: PlayerStats;
  investments?: Record<string, number>;
  purchases?: string[];
  warnings?: number;
}

export interface NpcEntity {
  id: string;
  name: string;
  rank: number;
  disc: DiscKey;
  tp: number;
  or: number;
  ca: number;
  av: string;
  photo: string | null;
  story: string;
  track: TrackKey | null;
  prog?: number;
  aggro?: 'tranquilo' | 'normal' | 'ambicioso';
}

export interface CarEntity {
  id: string;
  name: string;
  plate: string;
  desc: string;
  img: string | null;
}

export interface CompanyEntity {
  id?: string;
  name: string;
  ramo: string;
  icon: string;
  c: string;
  co: [number, number, number];
  prob: string;
  trait: string;
  hit: number;
  bo: number;
}

export interface AdminData {
  npcs: NpcEntity[];
  cars: CarEntity[];
  comps: CompanyEntity[];
}

export interface CompanyImpact {
  before: [number, number, number];
  delta: [number, number, number];
  after: [number, number, number];
}

export interface LastActionResult {
  dice: [number, number] | null;
  modifier?: number;
  target?: number;
  total?: number;
  crit?: boolean;
  fumble?: boolean;
  entry: LogEntry;
  impact: CompanyImpact | null;
}

export interface EnvResult {
  key: WheelEventKey;
  entry: LogEntry;
  impact: CompanyImpact | null;
}

export type WheelEventKey =
  | 'layoff'
  | 'audit'
  | 'corte'
  | 'reorg'
  | 'gripe'
  | 'calm'
  | 'bonus'
  | 'aquis'
  | 'confra'
  | 'reconh'
  | 'recorde'
  | 'inovacao'
  | 'promocao_relampago'
  | 'crise_clientes'
  | 'investidor'
  | 'turnover'
  | 'treinamento';

export interface GameOverInfo {
  winnerName: string;
  winnerIsNpc: boolean;
  winnerRankLabel: string;
  winnerAv: string;
  winnerPhoto: string | null;
  why: string;
}

export interface CelebrationEvent {
  id: string;
  kind: 'promotion' | 'crit' | 'graduation' | 'achievement' | 'victory';
  title: string;
  subtitle?: string;
}

export interface GameState {
  max: number;
  pl: Player[];
  t: number;
  round: number;
  ph: GamePhase;
  last: LastActionResult | null;
  env: EnvResult | null;
  notes: LogEntry[];
  msg: string;
  log: LogEntry[];
  over: GameOverInfo | null;
  co: [number, number, number];
  comp: CompanyEntity;
  npcs: NpcEntity[];
  cars: CarEntity[];
  rot: number;
  date: string;
  celebration: CelebrationEvent | null;
}

export interface SaveSlotPayload {
  names: string[];
  round: number;
  max: number;
  at: number;
  top: string;
  over: boolean;
  G: GameState;
}

export interface RoomSeat {
  uid: string;
  pl: PlayerSetup;
}

export interface RoomState {
  code: string;
  host: string;
  status: 'lobby' | 'play' | 'over';
  len: number;
  seats: RoomSeat[];
  game: GameState | null;
  v: number;
  at: number;
  by: string;
  connected?: number;
}

export interface ActionDef {
  e: string;
  n: string;
  a: number;
  r: number;
  g: number;
  min: number;
  max: number;
  d: string;
  rl?: number;
  k?: 'folga' | 'terapia' | 'med';
  s?: number;
  f?: number;
  m?: number;
  h?: number;
  cost?: number;
  tr?: TrackKey;
}

export interface EducationDef {
  e: string;
  n: string;
  cost: number;
  dur: number;
  fp: number;
  g: number;
  min: number;
  d: string;
}

export interface BenefitDef {
  k: string;
  e: string;
  n: string;
  min: number;
  d: string;
}

export interface TeamActionDef {
  k: '1on1' | 'train' | 'deleg' | 'party';
  e: string;
  n: string;
  r?: number;
  cost?: number;
  d: string;
}

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  icon: string;
  color: string;
  check: (p: Player, g: GameState) => boolean;
}

export interface InvestmentDef {
  k: string;
  e: string;
  n: string;
  price: number;
  minRank: number;
  d: string;
  kind: 'fixed' | 'variable';
}

export interface PurchaseDef {
  k: string;
  e: string;
  n: string;
  price: number;
  minRank: number;
  repeatable?: boolean;
  d: string;
}
