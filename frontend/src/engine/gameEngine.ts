import { ACHIEVEMENTS } from '../data/achievements';
import {
  ACTS,
  AT,
  AVS,
  BASE_SAL,
  BEN,
  CALM_MSGS,
  COMPS,
  DISC,
  EDU,
  EV,
  FN,
  GRAD,
  IMPW,
  INVESTMENTS,
  LN,
  MGR_RANK,
  NEED,
  PURCHASES,
  RANKS,
  REQ,
  SEATS,
  SIGNS,
  TACTS,
  TEAMREQ,
  TEMPERAMENTS,
  TOP_RANK,
  TP_BONUS,
  TRACK,
  TEAM_TRAITS,
  TRK_ATTRS,
  WHEEL_SEGMENTS,
} from '../data/gameData';
import type {
  ActionDef,
  CelebrationEvent,
  CompanyEntity,
  CompanyImpact,
  DiscKey,
  EducationDef,
  GameState,
  LogEntry,
  LogLevel,
  NpcEntity,
  Player,
  PlayerSetup,
  TeamMember,
  TrackKey,
  TraitKey,
  WheelEventKey,
} from '../types/game';

export const uid = () => Math.random().toString(36).slice(2, 9);
export const rnd = () => 1 + Math.floor(Math.random() * 6);
export const cl = (v: number, min = 0, max = 10) => Math.max(min, Math.min(max, v));
export const pick1 = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];

export const formatBRL = (v: number) =>
  Math.round(v).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  });

export const formatMod = (m: number) => (m >= 0 ? ` + ${m}` : ` − ${-m}`);
export const formatModCompact = (m: number) => (m >= 0 ? `+${m}` : `−${-m}`);

export const slots = (rank: number) => 1 + Math.floor(rank / 3);
export const diff = (rank: number) => 6 + Math.round(rank * 0.6);
export const score = (p: Player) => p.rank * 100 + p.prog;
export const hasBen = (p: Player, key: string) => p.ben.includes(key);
export const rankInfo = (entity: { rank: number; track: TrackKey | null }) =>
  entity.rank === 6 && entity.track ? TRACK[entity.track] : RANKS[entity.rank];

export const teamSlots = (rank: number) => (rank >= 10 ? 8 : rank >= 9 ? 6 : rank >= 8 ? 4 : rank >= MGR_RANK ? 3 : 0);
export const teamBudget = (rank: number) => ({ 7: 9000, 8: 16000, 9: 28000, 10: 45000 }[rank] ?? 0);
export const teamPayroll = (p: Player) => p.team.reduce((s, m) => s + m.sal, 0);
export const teamPower = (p: Player) =>
  Math.round(p.team.reduce((s, m) => s + (m.lvl * m.mor) / 10 + (m.tr === 'pro' ? 1 : 0), 0) * 10) / 10;
export const teamMorale = (p: Player) =>
  p.team.length ? Math.round((p.team.reduce((s, m) => s + m.mor, 0) / p.team.length) * 10) / 10 : 0;
export const teamBonus = (p: Player, attr: number) =>
  Math.min(
    2,
    p.team.filter((m) => m.a === attr && m.lvl >= 3).reduce((s, m) => s + (m.tr === 'cri' ? 2 : 1), 0),
  );

export function calcDiscProfile(sel: DiscKey[]): number[] {
  if (!sel.length) return AT.map(() => 1);
  const raw = AT.map((_, j) => sel.reduce((s, k) => s + DISC[k].v[j], 0) / sel.length);
  const ex = raw.map(Math.floor);
  let left = 8 - ex.reduce((a, b) => a + b, 0);
  raw
    .map((r, j) => [r - ex[j], j] as const)
    .sort((a, b) => b[0] - a[0])
    .forEach(([, j]) => {
      if (left > 0 && ex[j] < 4) {
        ex[j]++;
        left--;
      }
    });
  return ex.map((x) => x + 1);
}

export function calcOratoryCharisma(sel: DiscKey[]): [number, number] {
  if (!sel.length) return [2, 2];
  return [0, 1].map((idx) =>
    Math.max(1, Math.round(sel.reduce((sum, k) => sum + DISC[k].oc[idx], 0) / sel.length)),
  ) as [number, number];
}

export const discName = (sel: DiscKey[]) => (sel.length ? sel.map((k) => DISC[k].n).join('-') : 'Personalizado');

export function genMatricula(): string {
  const yr = String(new Date().getFullYear()).slice(2);
  return `${yr}-${Math.floor(Math.random() * 900000) + 100000}`;
}

export function newPlayerSetup(i: number): PlayerSetup {
  const defaults: DiscKey[][] = [['E'], ['A'], ['I'], ['P']];
  const sel = defaults[i % 4];
  return {
    name: `Jogador ${i + 1}`,
    av: AVS[(i * 2) % AVS.length],
    tp: i % 4,
    sel,
    at: calcDiscProfile(sel),
    left: 0,
    photo: null,
    age: 22 + i * 3,
    sign: pick1(SIGNS),
    city: '',
    co: 0,
    mat: genMatricula(),
  };
}

export function newCandidate(p: Player): TeamMember {
  const lvl = Math.min(
    5,
    1 + Math.floor(Math.random() * 3) + (p.rank >= 9 ? 1 : 0) + (Math.random() < 0.15 ? 1 : 0),
  );
  const a = Math.floor(Math.random() * 6);
  const traits = Object.keys(TEAM_TRAITS) as TraitKey[];
  return {
    id: uid(),
    name: `${pick1(FN)} ${pick1(LN)}`,
    av: pick1(AVS),
    a,
    lvl,
    mor: 5 + Math.floor(Math.random() * 4),
    sal: Math.round(((1800 + lvl * 1400) * (0.85 + Math.random() * 0.3)) / 50) * 50,
    tr: pick1(traits),
  };
}

export function penalties(p: Player): string[] {
  return [
    p.motivation <= 3 && 'motivação baixa',
    p.fatigue >= 7 && 'cansaço alto',
    p.mood <= 3 && 'humor baixo',
    p.health <= 3 && 'saúde baixa',
  ].filter(Boolean) as string[];
}

export function actionModifier(p: Player, a: Pick<ActionDef, 'a' | 'r'>, comp: CompanyEntity): number {
  return (
    p.at[a.a] +
    (TP_BONUS[p.tp](a as ActionDef) ? 1 : 0) +
    Math.floor(p.fp / 5) +
    (hasBen(p, 'carro') && a.a === 5 ? 1 : 0) +
    (p.track && TRK_ATTRS[p.track].includes(a.a) ? 1 : 0) +
    (a.a < 6 ? teamBonus(p, a.a) : 0) +
    (a.a === 2 || a.a === 1 || a.a === 5
      ? Math.floor(((a.a === 2 ? p.or || 2 : p.ca || 2) - 1) / 2)
      : 0) +
    (comp.bo === a.a ? 1 : 0) -
    penalties(p).length
  );
}

export const eduCost = (p: Player, e: EducationDef) =>
  Math.round(p.sal * e.cost * (hasBen(p, 'auxedu') ? 0.5 : 1));

export function wellbeingCost(p: Player, a: ActionDef): number {
  if (!a.cost) return 0;
  if ((a.k === 'terapia' && hasBen(p, 'coach')) || (a.k === 'med' && hasBen(p, 'saude'))) return 0;
  return Math.round(p.sal * a.cost);
}

export const bonusAmount = (p: Player) => Math.round(p.sal * (hasBen(p, 'plr') ? 1.5 : 1));

export const cloneState = <T,>(obj: T): T => JSON.parse(JSON.stringify(obj)) as T;

export const currentPlayer = (g: GameState): Player => g.pl[g.t];

function pushLog(g: GameState, text: string, lv: LogLevel, icon: string): LogEntry {
  const entry: LogEntry = { id: uid(), text, lv, icon, month: g.round };
  g.log.unshift(entry);
  if (g.log.length > 80) g.log.length = 80;
  return entry;
}

function pushHistLog(g: GameState, p: Player, text: string, lv: LogLevel, icon: string): LogEntry {
  const clean = text.startsWith(`${p.name} `) ? text.slice(p.name.length + 1) : text;
  p.hist.push({
    m: g.round,
    icon,
    text: clean.charAt(0).toUpperCase() + clean.slice(1),
  });
  return pushLog(g, text, lv, icon);
}

function setCelebration(
  g: GameState,
  kind: CelebrationEvent['kind'],
  title: string,
  subtitle?: string,
) {
  g.celebration = { id: uid(), kind, title, subtitle };
}

function recordTelemetry(g: GameState, p: Player) {
  const last = p.telemetry[p.telemetry.length - 1];
  const point = {
    m: g.round,
    salary: p.sal,
    cash: Math.round(p.cash),
    rank: p.rank,
    score: score(p),
    motivation: p.motivation,
    mood: p.mood,
    fatigue: p.fatigue,
    health: p.health,
  };
  if (last && last.m === g.round) {
    p.telemetry[p.telemetry.length - 1] = point;
  } else {
    p.telemetry.push(point);
  }
}

export function checkAchievements(g: GameState, p: Player): string[] {
  const newlyUnlocked: string[] = [];
  for (const ach of ACHIEVEMENTS) {
    if (!p.achievements.includes(ach.id) && ach.check(p, g)) {
      p.achievements.push(ach.id);
      newlyUnlocked.push(ach.name);
      pushLog(g, `🏆 Conquista desbloqueada por ${p.name}: ${ach.name}!`, 'great', ach.icon);
      if (!g.celebration) {
        setCelebration(g, 'achievement', `Conquista: ${ach.name}`, `${p.name} · ${ach.desc}`);
      }
    }
  }
  return newlyUnlocked;
}

function addCompanyMetrics(g: GameState, delta: [number, number, number]): CompanyImpact {
  const before: [number, number, number] = [...g.co];
  const after: [number, number, number] = [
    cl(before[0] + delta[0]),
    cl(before[1] + delta[1]),
    cl(before[2] + delta[2]),
  ];
  g.co = after;
  return { before, delta, after };
}

function actionImpact(g: GameState, a: ActionDef, lv: LogLevel): CompanyImpact {
  const w = IMPW[a.a] ?? [0, 0, 0];
  const m = ({ great: 2, good: 1, bad: -1, awful: -2 } as Record<string, number>)[lv] ?? 0;
  const f = a.g >= 4 ? 2 : 1;
  return addCompanyMetrics(g, [w[0] * m * f, w[1] * m * f, w[2] * m * f]);
}

function seatFull(g: GameState, nr: number, player?: Player): boolean {
  if (nr < 6) return false;
  const npcCount = g.npcs.filter((n) => n.rank === nr).length;
  const plCount = g.pl.filter((q) => q !== player && !q.out && q.rank === nr).length;
  return npcCount + plCount >= SEATS[nr];
}

function gainProg(g: GameState, p: Player, d: number) {
  if (p.out || p.rank >= TOP_RANK) return;
  p.prog = Math.max(0, p.prog + d);
  while (p.rank < TOP_RANK) {
    const n = NEED[p.rank];
    const m1 = Math.ceil(n / 3);
    const m2 = Math.ceil((n * 2) / 3);
    if (p.st < 1 && p.prog >= m1) {
      p.st = 1;
      const b = bonusAmount(p);
      p.cash += b;
      pushHistLog(g, p, `${p.name} ganhou uma bonificação de ${formatBRL(b)}!`, 'great', 'gift');
    }
    if (p.st < 2 && p.prog >= m2) {
      p.st = 2;
      const old = p.sal;
      p.sal = Math.round(p.sal * 1.15);
      pushHistLog(
        g,
        p,
        `${p.name} ganhou aumento salarial: ${formatBRL(old)} → ${formatBRL(p.sal)} por mês.`,
        'great',
        'banknote',
      );
    }
    if (p.prog >= n) {
      const nr = p.rank + 1;
      const tq = TEAMREQ[nr] ?? 0;
      const why =
        p.fp < REQ[nr]
          ? `falta formação (${p.fp}/${REQ[nr]})`
          : nr === 2 && !p.grad
            ? 'falta concluir a graduação'
            : p.team.length < tq
              ? `falta montar a equipe (${p.team.length}/${tq} pessoas)`
              : seatFull(g, nr, p)
                ? `a vaga de ${RANKS[nr][1]} está ocupada`
                : '';
      if (why) {
        p.prog = n;
        if (p.wn !== p.rank) {
          p.wn = p.rank;
          pushLog(g, `${p.name} tem PC para a promoção, mas ${why}.`, 'bad', 'circle-alert');
        }
        break;
      }
      p.prog -= n;
      p.rank++;
      p.st = 0;
      p.warnings = 0;
      p.pts += 2;
      p.sal = Math.max(p.sal, BASE_SAL[p.rank]);
      p.stats.promotions++;
      if (p.rank === 6 && !p.track) p.pick = true;
      if (hasBen(p, 'stock')) p.cash += p.sal * 2;
      pushHistLog(
        g,
        p,
        `${p.name} foi promovido(a) a ${rankInfo(p)[1]}! Salário ${formatBRL(p.sal)} e +2 pontos de competência.${p.pick ? ' Escolha sua trilha no próximo turno.' : ''}`,
        'great',
        'award',
      );
      setCelebration(
        g,
        p.rank === TOP_RANK ? 'victory' : 'promotion',
        p.rank === TOP_RANK ? `${p.name} chegou à Presidência!` : `Promoção! ${rankInfo(p)[1]}`,
        `${p.name} · Novo salário: ${formatBRL(p.sal)}`,
      );
      if (p.rank === MGR_RANK) {
        p.cands = [newCandidate(p), newCandidate(p), newCandidate(p)];
        pushLog(
          g,
          `Modo gestor liberado para ${p.name}: agora você pode contratar, treinar e delegar na aba Minha equipe.`,
          'great',
          'users-round',
        );
      }
      if (p.rank === TOP_RANK && !g.over) {
        g.over = {
          winnerName: p.name,
          winnerIsNpc: false,
          winnerRankLabel: rankInfo(p)[1],
          winnerAv: p.av,
          winnerPhoto: p.photo,
          why: 'chegou à presidência da empresa',
        };
      }
    } else {
      break;
    }
  }
}

function teamMonth(g: GameState, p: Player, notes: LogEntry[]) {
  if (p.rank < MGR_RANK) return;
  p.hired = false;
  p.cands = [newCandidate(p), newCandidate(p), newCandidate(p)];
  if (!p.team.length) return;
  const pw = teamPower(p);
  const pc = Math.min(3, Math.floor(pw / 6));
  if (pc > 0) {
    notes.push(
      pushLog(g, `A equipe de ${p.name} entregou o mês (força ${pw}): +${pc} PC.`, 'good', 'users-round'),
    );
    gainProg(g, p, pc);
  }
  p.team.forEach((m) => {
    if (m.tr !== 'leal') {
      if (p.motivation <= 3) m.mor--;
      if (Math.random() < 0.25) m.mor--;
    }
    if (g.co[0] >= 8) m.mor++;
    m.mor = cl(m.mor);
  });
  const quit = p.team.filter((m) => m.mor <= 2 || (m.tr === 'amb' && m.mor <= 4));
  quit.forEach((m) =>
    notes.push(
      pushLog(g, `${m.name} pediu demissão da equipe de ${p.name} (moral ${m.mor}).`, 'awful', 'door-open'),
    ),
  );
  if (quit.length) {
    p.team = p.team.filter((m) => !quit.includes(m));
    g.co[0] = cl(g.co[0] - 1);
  }
}

function startTurn(g: GameState): void {
  const p = currentPlayer(g);
  const notes: LogEntry[] = [];
  const inc = Math.round(p.sal * 0.4);
  const gp = !p.grad;
  p.cash += inc;

  if (gp) {
    p.cash -= GRAD.fee;
    p.gl--;
    if (p.gl % 2 === 0) p.fatigue = cl(p.fatigue + 1);
    if (p.gl <= 0) {
      p.grad = true;
      p.fp += 2;
      p.mood = cl(p.mood + 3);
      notes.push(
        pushHistLog(
          g,
          p,
          `${p.name} se formou na graduação! +2 de formação e a promoção a Assistente está liberada.`,
          'great',
          'graduation-cap',
        ),
      );
      setCelebration(g, 'graduation', `${p.name} se formou!`, '+2 formação · +1 PC');
      gainProg(g, p, 1);
    } else if (p.gl % 6 === 0) {
      notes.push(pushLog(g, `${p.name} segue na graduação: faltam ${p.gl} meses.`, 'neutral', 'graduation-cap'));
    }
  }

  if (g.co[0] <= 2) p.motivation = cl(p.motivation - 1);
  if (g.co[1] >= 8) p.mood = cl(p.mood + 1);
  if (hasBen(p, 'vr')) p.mood = cl(p.mood + 1);
  if (hasBen(p, 'saude')) p.health = cl(p.health + 1);
  if (hasBen(p, 'gym')) p.fatigue = cl(p.fatigue - 1);
  if (hasBen(p, 'home')) p.motivation = cl(p.motivation + 1);
  if (p.purchases?.includes('imovel')) {
    p.mood = cl(p.mood + 1);
    p.fatigue = cl(p.fatigue - 1);
  }

  // Monthly investment returns
  const inv = p.investments ?? {};
  let invIncome = 0;
  let invMoodBonus = false;
  let startupPc = false;
  for (const def of INVESTMENTS) {
    const qty = inv[def.k] ?? 0;
    if (qty <= 0) continue;
    if (def.k === 'cdb') {
      invIncome += Math.round(qty * def.price * 0.012);
    } else if (def.k === 'fii') {
      const fiiRet = Math.round(qty * def.price * 0.018);
      invIncome += fiiRet;
      if (fiiRet >= 270) invMoodBonus = true;
    } else if (def.k === 'acoes') {
      const rate = -0.01 + Math.random() * 0.055; // -1% to +4.5%
      invIncome += Math.round(qty * def.price * rate);
    } else if (def.k === 'startup') {
      invIncome += qty * 550;
      if (Math.random() < 0.2 * Math.min(3, qty)) startupPc = true;
    }
  }
  if (invIncome !== 0) {
    p.cash = Math.max(0, p.cash + invIncome);
    notes.push(
      pushLog(
        g,
        `Rendimentos de investimentos de ${p.name}: ${invIncome >= 0 ? '+' : '−'}${formatBRL(Math.abs(invIncome))}.`,
        invIncome >= 0 ? 'good' : 'bad',
        'piggy-bank',
      ),
    );
  }
  if (invMoodBonus) {
    p.mood = cl(p.mood + 1);
  }
  if (startupPc) {
    gainProg(g, p, 1);
    notes.push(
      pushLog(g, `Uma startup investida por ${p.name} decolou: +1 PC de Estratégia!`, 'great', 'rocket'),
    );
  }

  if (p.study) {
    const e = EDU[p.study.i];
    p.study.left--;
    p.fatigue = cl(p.fatigue + 1);
    if (p.study.left <= 0) {
      p.fp += e.fp;
      p.study = null;
      p.mood = cl(p.mood + 2);
      p.stats.coursesDone++;
      notes.push(
        pushHistLog(g, p, `${p.name} concluiu ${e.n}! +${e.fp} de formação.`, 'great', e.e),
      );
      setCelebration(g, 'graduation', `${e.n} concluído!`, `${p.name} · +${e.fp} formação`);
      gainProg(g, p, e.g);
    } else {
      notes.push(
        pushLog(
          g,
          `${p.name} segue em ${e.n}: faltam ${p.study.left} meses. +1 cansaço.`,
          'neutral',
          'book-open',
        ),
      );
    }
  }

  teamMonth(g, p, notes);

  const warns: string[] = [];
  if (p.motivation <= 3) {
    p.mood = cl(p.mood - 1);
    warns.push('motivação baixa: −1 humor');
  }
  if (p.fatigue >= 8 || p.motivation <= 2) {
    p.health = cl(p.health - 1);
    warns.push('o corpo cobrou a conta: −1 saúde');
  }
  if (warns.length) {
    notes.push(pushLog(g, `${p.name}: ${warns.join('; ')}.`, 'bad', 'stethoscope'));
  }

  notes.unshift({
    id: uid(),
    text: `${p.name} guardou ${formatBRL(inc)} do salário (40%)${gp ? ` e pagou ${formatBRL(GRAD.fee)} de mensalidade da faculdade` : ''}.`,
    lv: 'neutral',
    icon: 'wallet',
    month: g.round,
  });

  g.notes = notes;
  g.msg = '';
  recordTelemetry(g, p);
  checkAchievements(g, p);

  if (g.over) {
    g.ph = 'done';
    return;
  }

  const skips: string[] = [];
  if (p.health <= 0) {
    p.health = 4;
    gainProg(g, p, -2);
    skips.push('afastamento médico (saúde volta a 4 e −2 PC)');
  }
  if (p.motivation <= 0) {
    p.motivation = 5;
    p.mood = cl(p.mood - 2);
    gainProg(g, p, -2);
    p.stats.burnouts++;
    skips.push('burnout (motivação volta a 5, −2 humor e −2 PC)');
  }
  if (p.fatigue >= 10) {
    p.fatigue = 5;
    p.health = cl(p.health - 1);
    skips.push('exaustão (cansaço volta a 5 e −1 saúde)');
  }

  if (skips.length) {
    const entry = pushLog(
      g,
      `${p.name} perde o turno por ${skips.join(' e ')}.`,
      'awful',
      skips.some((s) => s.includes('burnout')) ? 'flame' : 'hospital',
    );
    g.last = { dice: null, entry, impact: null };
    g.ph = 'env';
  } else {
    g.last = null;
    g.ph = p.pick ? 'pick' : 'choose';
  }
  g.env = null;
}

export function createInitialGame(
  setups: PlayerSetup[],
  maxRounds: number,
  comp: CompanyEntity,
  npcs: NpcEntity[],
  cars: GameState['cars'],
  uids?: (string | null)[],
): GameState {
  const safeComp = comp ?? COMPS[0];
  const players: Player[] = setups.map((ps, i) => {
    const [or, ca] = calcOratoryCharisma(ps.sel);
    return {
      uid: uids ? uids[i] ?? null : null,
      name: ps.name.trim() || `Jogador ${i + 1}`,
      av: ps.av,
      photo: ps.photo,
      age: ps.age,
      sign: ps.sign,
      city: ps.city,
      co: ps.co,
      mat: ps.mat,
      tp: ps.tp,
      disc: discName(ps.sel),
      or,
      ca,
      at: [...ps.at],
      rank: 0,
      prog: 2,
      st: 0,
      sal: BASE_SAL[0],
      cash: 0,
      motivation: 9,
      mood: TEMPERAMENTS[ps.tp].mood,
      fatigue: 0,
      health: 9,
      fp: 0,
      cl: 0,
      hist: [{ m: 1, icon: 'contact', text: 'Admitido(a) como Estagiário' }],
      study: null,
      grad: false,
      gl: GRAD.dur,
      track: null,
      pick: false,
      ben: [],
      pts: 0,
      out: false,
      wn: -1,
      team: [],
      cands: [],
      hired: false,
      telemetry: [],
      achievements: [],
      investments: {},
      purchases: [],
      warnings: 0,
      stats: {
        crits: 0,
        fumbles: 0,
        burnouts: 0,
        layoffsSurvived: 0,
        coursesDone: 0,
        hiresMade: 0,
        promotions: 0,
        wheelSpins: 0,
        actionsOk: 0,
        actionsFail: 0,
      },
    };
  });

  const g: GameState = {
    max: maxRounds,
    pl: players,
    t: 0,
    round: 1,
    ph: 'choose',
    last: null,
    env: null,
    notes: [],
    msg: '',
    log: [{ id: uid(), text: 'A carreira começa. Boa sorte!', lv: 'neutral', icon: 'flag', month: 1 }],
    over: null,
    co: [...safeComp.co],
    comp: { ...safeComp },
    npcs: npcs.map((n) => ({ ...n, prog: 0 })),
    cars: cars.map((c) => ({ ...c })),
    rot: 0,
    date: new Date().toISOString(),
    celebration: null,
  };

  startTurn(g);
  return g;
}

export function applyClearCelebration(prev: GameState): GameState {
  const g = cloneState(prev);
  g.celebration = null;
  return g;
}

export function applyChooseTrack(prev: GameState, track: TrackKey): GameState {
  const g = cloneState(prev);
  const p = currentPlayer(g);
  p.track = track;
  p.pick = false;
  pushHistLog(g, p, `${p.name} escolheu a trilha de ${TRACK[track][1]}.`, 'great', TRACK[track][0]);
  checkAchievements(g, p);
  g.ph = 'choose';
  return g;
}

export function applyUpgradeAttr(prev: GameState, idx: number): GameState {
  const g = cloneState(prev);
  const p = currentPlayer(g);
  if (p.pts > 0 && p.at[idx] < 8) {
    p.at[idx]++;
    p.pts--;
  }
  return g;
}

export function applyToggleBenefit(prev: GameState, key: string): GameState {
  const g = cloneState(prev);
  const p = currentPlayer(g);
  const sl = slots(p.rank);
  g.msg = '';
  if (hasBen(p, key)) {
    p.ben = p.ben.filter((k) => k !== key);
  } else if (p.ben.length < sl) {
    p.ben.push(key);
  } else {
    g.msg = 'Sem vagas de benefício: desative outro primeiro.';
  }
  return g;
}

export function applyEnroll(prev: GameState, eduIdx: number): GameState {
  const g = cloneState(prev);
  const p = currentPlayer(g);
  const e = EDU[eduIdx];
  const cost = eduCost(p, e);
  if (cost > p.cash) return g;

  p.cash -= cost;
  p.fatigue = cl(p.fatigue + 1);
  let entry: LogEntry;
  if (e.dur === 1) {
    p.fp += e.fp;
    p.cl++;
    p.mood = cl(p.mood + 1);
    p.stats.coursesDone++;
    entry = pushHistLog(
      g,
      p,
      `${p.name} fez um ${e.n.toLowerCase()} (${formatBRL(cost)}): +${e.fp} de formação.`,
      'good',
      e.e,
    );
    gainProg(g, p, e.g);
  } else {
    p.study = { i: eduIdx, left: e.dur };
    entry = pushHistLog(
      g,
      p,
      `${p.name} se matriculou em ${e.n} (${formatBRL(cost)}): duração de ${e.dur} meses, com +1 cansaço por mês.`,
      'good',
      e.e,
    );
  }
  recordTelemetry(g, p);
  checkAchievements(g, p);
  g.last = { dice: null, entry, impact: null };
  g.ph = g.over ? 'done' : 'env';
  return g;
}

export function applyRestAction(prev: GameState, actIdx: number): GameState {
  const g = cloneState(prev);
  const p = currentPlayer(g);
  const a = ACTS[actIdx];
  const cost = wellbeingCost(p, a);
  if (cost > p.cash) return g;

  let fat = a.f ?? 0;
  let hp = a.h ?? 0;
  if (a.k === 'folga' && hasBen(p, 'ferias')) {
    fat += 2;
    hp += 1;
  }
  const mot = a.s ?? 0;
  const mood = a.m ?? 0;

  p.cash -= cost;
  p.motivation = cl(p.motivation + mot);
  p.fatigue = cl(p.fatigue - fat);
  p.mood = cl(p.mood + mood);
  p.health = cl(p.health + hp);

  const parts = [
    mot && `+${mot} motivação`,
    fat && `−${fat} cansaço`,
    mood && `+${mood} humor`,
    hp && `+${hp} saúde`,
  ]
    .filter(Boolean)
    .join(', ');

  const entry = pushLog(
    g,
    `${p.name}: ${a.n}. ${parts}${cost ? ` (custou ${formatBRL(cost)})` : ''}.`,
    'good',
    a.e,
  );
  recordTelemetry(g, p);
  checkAchievements(g, p);
  g.last = { dice: null, entry, impact: null };
  g.ph = 'env';
  return g;
}

export function applyWorkAction(prev: GameState, actIdx: number, d1: number, d2: number): GameState {
  const g = cloneState(prev);
  const p = currentPlayer(g);
  const a = ACTS[actIdx];
  const m = actionModifier(p, a, g.comp);
  const total = d1 + d2 + m;
  const target = diff(p.rank) + a.r;
  const gainPts = Math.max(1, a.g - (p.tp === 3 && a.r >= 2 ? 1 : 0));

  let text: string;
  let lv: LogLevel;
  let icon: string;
  let crit = false;
  let fumble = false;
  const detail = `(${d1}+${d2}${formatMod(m)} = ${total} contra ${target})`;

  if (d1 === 6 && d2 === 6) {
    crit = true;
    p.stats.crits++;
    p.stats.actionsOk++;
    p.warnings = 0;
    gainProg(g, p, gainPts + 2);
    p.mood = cl(p.mood + 2);
    text = `Crítico! Dobro de 6 em “${a.n}”: +${gainPts + 2} PC e +2 humor.`;
    lv = 'great';
    icon = 'sparkles';
    if (!g.celebration) {
      setCelebration(g, 'crit', 'Crítico! Duplo 6!', `${p.name} · +${gainPts + 2} PC`);
    }
  } else if (d1 === 1 && d2 === 1) {
    fumble = true;
    p.stats.fumbles++;
    p.stats.actionsFail++;
    p.motivation = cl(p.motivation - 2);
    p.mood = cl(p.mood - 2);
    gainProg(g, p, -1);
    text = `Falha crítica! Dobro de 1 em “${a.n}”: −1 PC, −2 motivação e −2 humor.`;
    lv = 'awful';
    icon = 'zap';
  } else if (total >= target) {
    p.stats.actionsOk++;
    gainProg(g, p, gainPts);
    p.mood = cl(p.mood + 1);
    if (a.rl) p.motivation = cl(p.motivation + 1);
    text = `Sucesso em “${a.n}” ${detail}: +${gainPts} PC e +1 humor.`;
    lv = 'good';
    icon = 'check-circle';
  } else {
    p.stats.actionsFail++;
    const tp = TEMPERAMENTS[p.tp];
    p.motivation = cl(p.motivation - tp.motLoss);
    p.mood = cl(p.mood - tp.moodLoss);
    text = `Falha em “${a.n}” ${detail}: −${tp.motLoss} motivação e −${tp.moodLoss} humor.`;
    lv = 'bad';
    icon = 'x-circle';
  }

  p.fatigue = cl(p.fatigue + 1 + (a.r >= 2 ? 1 : 0));
  const entry = pushLog(g, `${p.name}: ${text}`, lv, icon);
  const impact = actionImpact(g, a, lv);
  recordTelemetry(g, p);
  checkAchievements(g, p);
  g.last = { dice: [d1, d2], modifier: m, target, total, crit, fumble, entry, impact };
  g.ph = g.over ? 'done' : 'env';
  return g;
}

export function applyHire(prev: GameState, candId: string): GameState {
  const g = cloneState(prev);
  const p = currentPlayer(g);
  const cand = p.cands.find((x) => x.id === candId);
  if (!cand || p.hired || p.team.length >= teamSlots(p.rank) || teamPayroll(p) + cand.sal > teamBudget(p.rank)) {
    return g;
  }
  p.team.push(cand);
  p.cands = p.cands.filter((x) => x.id !== candId);
  p.hired = true;
  p.stats.hiresMade++;
  pushHistLog(
    g,
    p,
    `${p.name} contratou ${cand.name} para ${AT[cand.a][1]} (nível ${cand.lvl}, ${formatBRL(cand.sal)}/mês).`,
    'good',
    'user-plus',
  );
  checkAchievements(g, p);
  return g;
}

export function applyFire(prev: GameState, memberId: string): GameState {
  const g = cloneState(prev);
  const p = currentPlayer(g);
  const m = p.team.find((x) => x.id === memberId);
  if (!m) return g;
  p.team = p.team.filter((x) => x.id !== memberId);
  p.team.forEach((q) => (q.mor = cl(q.mor - 1)));
  g.co[0] = cl(g.co[0] - 1);
  pushLog(g, `${p.name} desligou ${m.name}. O time sentiu: −1 moral para quem ficou.`, 'bad', 'user-minus');
  return g;
}

export function applyTeamParty(prev: GameState): GameState {
  const g = cloneState(prev);
  const p = currentPlayer(g);
  const t = TACTS.find((x) => x.k === 'party')!;
  const cost = Math.round(p.sal * (t.cost ?? 0.1));
  if (!p.team.length || cost > p.cash) return g;
  p.cash -= cost;
  p.team.forEach((m) => (m.mor = cl(m.mor + 2)));
  p.motivation = cl(p.motivation + 1);
  const entry = pushLog(
    g,
    `${p.name} levou o time para um happy hour (${formatBRL(cost)}): +2 moral para a equipe e +1 motivação.`,
    'good',
    t.e,
  );
  const impact = addCompanyMetrics(g, [2, 0, 0]);
  recordTelemetry(g, p);
  g.last = { dice: null, entry, impact };
  g.ph = 'env';
  return g;
}

export function applyTeamRollAction(prev: GameState, idx: number, d1: number, d2: number): GameState {
  const g = cloneState(prev);
  const p = currentPlayer(g);
  const t = TACTS[idx];
  if (!p.team.length || t.k === 'party') return g;
  const r = t.r ?? 0;
  const m =
    t.k === 'deleg'
      ? Math.floor(teamPower(p) / 3) + Math.floor(p.at[1] / 2) - penalties(p).length
      : actionModifier(p, { a: 1, r }, g.comp);
  const total = d1 + d2 + m;
  const target = diff(p.rank) + r;
  const ok = (d1 === 6 && d2 === 6) || (!(d1 === 1 && d2 === 1) && total >= target);
  const f = `(${d1}+${d2}${formatMod(m)} = ${total} contra ${target})`;

  let text: string;
  let delta: [number, number, number];
  if (t.k === '1on1') {
    p.team.forEach((q) => (q.mor = cl(q.mor + (ok ? 2 : 1))));
    text = ok
      ? `as conversas 1:1 funcionaram ${f}: +2 moral para o time.`
      : `as conversas foram mornas ${f}: +1 moral para o time.`;
    delta = [ok ? 1 : 0, 0, 0];
  } else if (t.k === 'train') {
    if (ok) {
      p.team.forEach((q) => {
        q.lvl = Math.min(5, q.lvl + 1 + (q.tr === 'amb' && Math.random() < 0.5 ? 1 : 0));
      });
      gainProg(g, p, 1);
      text = `o treinamento foi um sucesso ${f}: +1 nível para todos e +1 PC.`;
      delta = [1, 1, 0];
    } else {
      text = `o treinamento não engrenou ${f}: ninguém subiu de nível.`;
      delta = [0, 0, 0];
    }
  } else {
    if (ok) {
      const gain = 2 + Math.floor(p.team.length / 2);
      gainProg(g, p, gain);
      p.team.forEach((q) => (q.mor = cl(q.mor + 1)));
      text = `o time entregou o projeto ${f}: +${gain} PC e +1 moral.`;
      delta = [1, 2, 1];
    } else {
      p.team.forEach((q) => (q.mor = cl(q.mor - 1)));
      p.motivation = cl(p.motivation - 1);
      text = `o projeto atrasou ${f}: −1 moral no time e −1 motivação.`;
      delta = [-1, -1, 0];
    }
  }

  p.fatigue = cl(p.fatigue + 1);
  const entry = pushLog(g, `${p.name}: ${text}`, ok ? 'good' : 'bad', t.e);
  const impact = addCompanyMetrics(g, delta);
  recordTelemetry(g, p);
  checkAchievements(g, p);
  g.last = {
    dice: [d1, d2],
    modifier: m,
    target,
    total,
    crit: d1 === 6 && d2 === 6,
    fumble: d1 === 1 && d2 === 1,
    entry,
    impact,
  };
  g.ph = g.over ? 'done' : 'env';
  return g;
}

export function applyBuyInvestment(prev: GameState, key: string): GameState {
  const g = cloneState(prev);
  const p = currentPlayer(g);
  const def = INVESTMENTS.find((x) => x.k === key);
  if (!def || p.rank < def.minRank || p.cash < def.price) return g;
  p.cash -= def.price;
  const inv = { ...(p.investments ?? {}) };
  inv[key] = (inv[key] ?? 0) + 1;
  p.investments = inv;
  pushLog(g, `${p.name} investiu ${formatBRL(def.price)} em ${def.n} (${inv[key]} cota(s)).`, 'good', def.e);
  recordTelemetry(g, p);
  checkAchievements(g, p);
  return g;
}

export function applySellInvestment(prev: GameState, key: string): GameState {
  const g = cloneState(prev);
  const p = currentPlayer(g);
  const def = INVESTMENTS.find((x) => x.k === key);
  const inv = { ...(p.investments ?? {}) };
  const qty = inv[key] ?? 0;
  if (!def || qty <= 0) return g;
  inv[key] = qty - 1;
  p.investments = inv;
  p.cash += def.price;
  pushLog(g, `${p.name} resgatou 1 cota de ${def.n} (+${formatBRL(def.price)}).`, 'neutral', def.e);
  recordTelemetry(g, p);
  return g;
}

export function applyBuyPurchase(prev: GameState, key: string): GameState {
  const g = cloneState(prev);
  const p = currentPlayer(g);
  const def = PURCHASES.find((x) => x.k === key);
  const owned = p.purchases ?? [];
  if (!def || p.rank < def.minRank || p.cash < def.price) return g;
  if (!def.repeatable && owned.includes(key)) return g;

  p.cash -= def.price;
  if (!def.repeatable) {
    p.purchases = [...owned, key];
  }

  let extra = '';
  if (key === 'terno') {
    p.ca = Math.min(5, (p.ca || 2) + 1);
    p.mood = cl(p.mood + 1);
    extra = ' (+1 Carisma permanente, +1 humor)';
  } else if (key === 'notebook') {
    p.at[0] = Math.min(8, p.at[0] + 1);
    extra = ' (+1 Execução permanente)';
  } else if (key === 'oratoria_vip') {
    p.or = Math.min(5, (p.or || 2) + 1);
    extra = ' (+1 Oratória permanente)';
  } else if (key === 'viagem') {
    p.fatigue = cl(p.fatigue - 5);
    p.motivation = cl(p.motivation + 3);
    p.mood = cl(p.mood + 3);
    extra = ' (−5 cansaço, +3 motivação, +3 humor)';
  } else if (key === 'carro_prop') {
    p.at[5] = Math.min(8, p.at[5] + 1);
    p.motivation = cl(p.motivation + 2);
    extra = ' (+1 Networking permanente, +2 motivação)';
  } else if (key === 'imovel') {
    p.mood = cl(p.mood + 2);
    extra = ' (+1 humor e −1 cansaço por mês)';
  }

  pushHistLog(g, p, `${p.name} adquiriu ${def.n} por ${formatBRL(def.price)}${extra}.`, 'great', def.e);
  recordTelemetry(g, p);
  checkAchievements(g, p);
  return g;
}

export function applyWheelEvent(prev: GameState, segIdx: number, finalRot: number): GameState {
  const g = cloneState(prev);
  const p = currentPlayer(g);
  const key: WheelEventKey = WHEEL_SEGMENTS[segIdx];
  const alive = g.pl.filter((q) => !q.out);
  g.rot = finalRot;
  p.stats.wheelSpins++;

  let text = '';
  let lv: LogLevel = ({ bad: 'awful', warn: 'bad', mut: 'neutral', ok: 'great', teal: 'good' } as const)[
    EV[key][2]
  ];
  let delta: [number, number, number] = [0, 0, 0];

  switch (key) {
    case 'layoff': {
      const victim = alive.reduce((a, b) => (score(a) <= score(b) ? a : b));
      delta = [-3, 1, -1];
      if (g.round <= 6) {
        victim.prog = Math.max(0, victim.prog - 2);
        victim.mood = cl(victim.mood - 1);
        victim.stats.layoffsSurvived++;
        text = `Corte na empresa, mas ${victim.name} está no período de adaptação: perdeu 2 PC e 1 humor e manteve o emprego.`;
      } else {
        const hadProg = victim.prog;
        victim.prog = Math.max(0, victim.prog - 3);
        const alreadyWarned = (victim.warnings ?? 0) >= 1;
        if (alreadyWarned && hadProg <= 1 && victim.motivation <= 4) {
          victim.out = true;
          text = `${victim.name} já tinha advertência do RH, estava com desempenho crítico e motivação baixa, e foi demitido(a).`;
        } else if (hadProg < 3) {
          victim.warnings = (victim.warnings ?? 0) + 1;
          victim.mood = cl(victim.mood - 2);
          victim.stats.layoffsSurvived++;
          text = `${victim.name} entrou na lista de corte, perdeu PC e 2 de humor e recebeu uma advertência do RH (sobreviveu ao layoff!).`;
        } else {
          victim.mood = cl(victim.mood - 1);
          victim.stats.layoffsSurvived++;
          text = `${victim.name} perdeu 3 PC e 1 de humor, mas tinha margem para escapar da demissão.`;
        }
      }
      if (p.team.length) {
        p.team.forEach((m) => (m.mor = cl(m.mor - 1)));
        text += ` A equipe de ${p.name} ficou abalada: −1 moral.`;
      }
      break;
    }
    case 'audit':
      if (p.at[3] >= 4) {
        text = `Finanças impecáveis de ${p.name} impressionaram os auditores: +1 PC.`;
        lv = 'good';
        gainProg(g, p, 1);
        delta = [0, 1, 0];
      } else {
        text = `${p.name} teve erros apontados na auditoria: −2 PC e −1 motivação.`;
        gainProg(g, p, -2);
        p.motivation = cl(p.motivation - 1);
        delta = [0, -1, -1];
      }
      break;
    case 'corte':
      alive.forEach((q) => {
        q.motivation = cl(q.motivation - 1);
        q.mood = cl(q.mood - 1);
      });
      text = 'Todos sentem a pressão: −1 motivação e −1 humor para cada jogador.';
      delta = [-1, 1, 0];
      break;
    case 'reorg':
      delta = [-1, 0, 0];
      if (p.at[5] >= 4) {
        text = `O networking de ${p.name} o(a) protegeu da reorganização.`;
        lv = 'neutral';
      } else {
        text = `${p.name} perdeu a sala e o foco: −1 PC e −1 motivação.`;
        gainProg(g, p, -1);
        p.motivation = cl(p.motivation - 1);
      }
      break;
    case 'gripe':
      alive.forEach((q) => {
        if (!hasBen(q, 'saude')) q.health = cl(q.health - 1);
        q.fatigue = cl(q.fatigue + 1);
      });
      text = 'Gripe no escritório: −1 saúde (quem tem plano de saúde escapa) e +1 cansaço para todos.';
      delta = [-1, -1, 0];
      break;
    case 'calm':
      text = pick1(CALM_MSGS);
      break;
    case 'bonus': {
      const b = Math.round((p.sal / 2) * (hasBen(p, 'plr') ? 1.5 : 1));
      p.cash += b;
      p.mood = cl(p.mood + 1);
      text = `${p.name} recebeu bônus de ${formatBRL(b)}, +2 PC e +1 humor.`;
      gainProg(g, p, 2);
      delta = [1, 0, 0];
      break;
    }
    case 'aquis':
      text = 'Nova aquisição abre vagas: +1 PC para todos.';
      alive.forEach((q) => gainProg(g, q, 1));
      delta = [0, 2, 1];
      break;
    case 'confra':
      alive.forEach((q) => {
        q.mood = cl(q.mood + 2);
        q.motivation = cl(q.motivation + 1);
        q.team.forEach((m) => (m.mor = cl(m.mor + 1)));
      });
      text = 'Festa de fim de ano: +2 humor e +1 motivação para todos, e +1 moral nas equipes.';
      delta = [2, 0, 1];
      break;
    case 'reconh':
      text = `${p.name} foi reconhecido(a): +3 PC, +2 humor e +1 motivação.`;
      p.warnings = 0;
      gainProg(g, p, 3);
      p.mood = cl(p.mood + 2);
      p.motivation = cl(p.motivation + 1);
      delta = [1, 0, 1];
      break;
    case 'recorde':
      text = 'Ano recorde! +2 PC, +2 humor e +2 motivação para todos.';
      alive.forEach((q) => {
        gainProg(g, q, 2);
        q.mood = cl(q.mood + 2);
        q.motivation = cl(q.motivation + 2);
      });
      delta = [2, 2, 2];
      break;
    case 'inovacao':
      if (p.at[0] >= 4 || p.at[4] >= 4) {
        text = `Hackathon de inovação: ${p.name} brilhou na solução! +2 PC e +1 motivação.`;
        gainProg(g, p, 2);
        p.motivation = cl(p.motivation + 1);
        delta = [1, 2, 1];
      } else {
        text = `Hackathon movimentou o escritório: +1 humor para todos.`;
        alive.forEach((q) => (q.mood = cl(q.mood + 1)));
        delta = [1, 1, 0];
      }
      break;
    case 'promocao_relampago':
      if (p.rank >= TOP_RANK) {
        p.cash += 1500;
        text = `Oportunidade relâmpago rendeu +${formatBRL(1500)} para ${p.name}.`;
      } else {
        p.warnings = 0;
        gainProg(g, p, 2);
        p.motivation = cl(p.motivation + 1);
        text = `Oportunidade relâmpago! ${p.name} ganhou +2 PC e +1 motivação.`;
      }
      delta = [0, 1, 1];
      break;
    case 'crise_clientes':
      if (p.at[2] >= 4) {
        gainProg(g, p, 1);
        text = `${p.name} contornou uma crise com clientes usando boa comunicação: +1 PC.`;
        lv = 'good';
        delta = [0, 0, 1];
      } else {
        p.mood = cl(p.mood - 1);
        text = `Crise com clientes abalou a imagem da empresa (−1 imagem) e −1 humor para ${p.name}.`;
        delta = [0, 0, -1];
      }
      break;
    case 'investidor':
      alive.forEach((q) => {
        q.cash += Math.round(q.sal * 0.3);
      });
      text = 'Novo investidor injetou capital na empresa! +2 Resultados, +1 Imagem e bônus de 30% do salário para todos.';
      delta = [0, 2, 1];
      break;
    case 'turnover':
      if (p.team.length && p.at[1] < 5) {
        p.team.forEach((m) => (m.mor = cl(m.mor - 1)));
        text = `Onda de pedidos de demissão no mercado: −1 moral da empresa e da equipe de ${p.name}.`;
      } else {
        text = 'Onda de pedidos de demissão no mercado abalou a moral da empresa (−1 moral).';
      }
      delta = [-1, 0, 0];
      break;
    case 'treinamento':
      alive.forEach((q) => {
        q.fp += 1;
        q.fatigue = cl(q.fatigue - 1);
      });
      text = 'Semana de capacitação corporativa: +1 formação e −1 cansaço para todos!';
      delta = [1, 1, 1];
      break;
  }

  const impact = delta.some((x) => x !== 0) ? addCompanyMetrics(g, delta) : null;
  const entry = pushLog(g, `${EV[key][1]}: ${text}`, lv, EV[key][0]);
  recordTelemetry(g, p);
  alive.forEach((q) => checkAchievements(g, q));
  g.env = { key, entry, impact };
  g.ph = g.over ? 'done' : 'next';
  return g;
}

function monthlyTick(g: GameState) {
  const c = g.comp;
  if (c && Math.random() < 0.3) {
    const d: [number, number, number] = [0, 0, 0];
    d[c.hit] = -1;
    addCompanyMetrics(g, d);
    pushLog(g, `Problema na ${c.name}: ${c.prob}`, 'bad', 'triangle-alert');
  }

  g.npcs.slice().forEach((n) => {
    if (n.rank >= 7 && n.rank < TOP_RANK && Math.random() < 0.04) {
      g.npcs = g.npcs.filter((x) => x.id !== n.id);
      pushLog(g, `${n.name} (colaborador) deixou a empresa e abriu vaga de ${rankInfo(n)[1]}.`, 'neutral', 'door-open');
      return;
    }
    const aggroBonus = n.aggro === 'ambicioso' ? 0.16 : n.aggro === 'tranquilo' ? -0.08 : 0;
    const rollChance = 0.3 + ((n.or + n.ca) / 10) * 0.35 + (n.rank < 3 ? 0.15 : 0) + aggroBonus;
    let gain = 0;
    if (Math.random() < rollChance) {
      gain = 1 + (Math.random() < (n.aggro === 'ambicioso' ? 0.3 : 0.18) ? 1 : 0);
    }
    // Occasional rival event for flavor
    if (gain >= 2 && Math.random() < 0.35) {
      pushLog(g, `Disputa acirrada: ${n.name} (concorrente) entregou um projeto de destaque (+2 PC).`, 'neutral', 'zap');
    } else if (gain === 0 && n.aggro === 'ambicioso' && Math.random() < 0.15) {
      pushLog(g, `${n.name} (concorrente) arriscou demais em uma entrega e ficou para trás este mês.`, 'good', 'shield');
    }

    const curProg = (n.prog ?? 0) + gain;
    n.prog = curProg;
    const need = NEED[n.rank];
    if (n.prog >= need && n.rank < TOP_RANK) {
      const nr = n.rank + 1;
      if (!seatFull(g, nr)) {
        n.prog = 0;
        n.rank = nr;
        if (nr === 6 && !n.track) n.track = Math.random() < 0.5 ? 'T' : 'L';
        pushLog(g, `${n.name} (colaborador) foi promovido(a) a ${rankInfo(n)[1]}.`, 'bad', 'trending-up');
        if (nr === TOP_RANK && !g.over) {
          g.over = {
            winnerName: n.name,
            winnerIsNpc: true,
            winnerRankLabel: rankInfo(n)[1],
            winnerAv: n.av,
            winnerPhoto: n.photo,
            why: '(colaborador) tomou a presidência da empresa',
          };
        }
      } else {
        n.prog = need;
      }
    }
  });

  g.pl.forEach((q) => gainProg(g, q, 0));
}

export function applyNextTurn(prev: GameState): GameState {
  const g = cloneState(prev);
  if (g.over) {
    g.ph = 'done';
    return g;
  }
  const alive = g.pl.filter((q) => !q.out);
  if (!alive.length) {
    g.over = {
      winnerName: 'Ninguém',
      winnerIsNpc: true,
      winnerRankLabel: 'Demissão Geral',
      winnerAv: 'ghost',
      winnerPhoto: null,
      why: '— todos os jogadores foram demitidos',
    };
    g.ph = 'done';
    return g;
  }

  const r0 = g.round;
  let i = g.t;
  do {
    i = (i + 1) % g.pl.length;
    if (i === 0) g.round++;
  } while (g.pl[i].out);
  g.t = i;

  if (g.round > r0 && g.round <= g.max) {
    monthlyTick(g);
  }
  if (g.over) {
    g.ph = 'done';
    return g;
  }
  if (g.round > g.max) {
    const winner = alive.reduce((a, b) => (score(a) >= score(b) ? a : b));
    g.over = {
      winnerName: winner.name,
      winnerIsNpc: false,
      winnerRankLabel: rankInfo(winner)[1],
      winnerAv: winner.av,
      winnerPhoto: winner.photo,
      why: `terminou o tempo no cargo mais alto (${rankInfo(winner)[1]})`,
    };
    setCelebration(g, 'victory', `Fim de jogo! ${winner.name}`, rankInfo(winner)[1]);
    g.ph = 'done';
    return g;
  }

  startTurn(g);
  return g;
}

export function formatMonthDate(isoStart: string, month: number): string {
  const d = new Date(isoStart);
  return new Date(d.getFullYear(), d.getMonth() + month - 1, 1).toLocaleDateString('pt-BR', {
    month: 'short',
    year: 'numeric',
  });
}

export function formatFullDate(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR');
}

export function compressImageFile(file: File, w: number, h: number, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler imagem'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Imagem inválida'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas indisponível'));
        const k = Math.max(w / img.width, h / img.height);
        const dw = img.width * k;
        const dh = img.height * k;
        ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
