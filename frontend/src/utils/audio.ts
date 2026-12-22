/** Sintetizador de efeitos sonoros procedural (Web Audio API — zero arquivos externos). */

let ctx: AudioContext | null = null;
let muted = false;

try {
  muted = localStorage.getItem('crpg-muted') === '1';
} catch {
  muted = false;
}

export function isSoundMuted(): boolean {
  return muted;
}

export function setSoundMuted(value: boolean): void {
  muted = value;
  try {
    localStorage.setItem('crpg-muted', value ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

function getCtx(): AudioContext | null {
  if (muted) return null;
  if (!ctx && typeof window !== 'undefined') {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) ctx = new AudioCtx();
  }
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  gainPeak = 0.08,
  delay = 0,
  freqEnd?: number,
) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (freqEnd !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const sfx = {
  click() {
    tone(560, 0.055, 'sine', 0.045, 0, 420);
  },
  diceRoll() {
    for (let i = 0; i < 6; i++) {
      tone(220 + Math.random() * 260, 0.05, 'square', 0.03, i * 0.075, 160);
    }
  },
  success() {
    tone(523.25, 0.14, 'triangle', 0.09, 0);
    tone(659.25, 0.18, 'triangle', 0.09, 0.09);
  },
  crit() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      tone(f, 0.24, 'triangle', 0.1, idx * 0.08);
    });
  },
  fail() {
    tone(290, 0.18, 'sawtooth', 0.06, 0, 210);
    tone(210, 0.26, 'sawtooth', 0.06, 0.14, 150);
  },
  fumble() {
    tone(220, 0.22, 'sawtooth', 0.08, 0, 120);
    tone(140, 0.35, 'sawtooth', 0.08, 0.18, 90);
  },
  wheelTick() {
    tone(880, 0.025, 'square', 0.025, 0, 620);
  },
  promotion() {
    [440, 554.37, 659.25, 880, 1108.73].forEach((f, idx) => {
      tone(f, 0.28, 'triangle', 0.1, idx * 0.09);
    });
  },
  coin() {
    tone(987.77, 0.09, 'sine', 0.07, 0);
    tone(1318.51, 0.22, 'sine', 0.07, 0.08);
  },
  achievement() {
    [659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
      tone(f, 0.22, 'sine', 0.08, idx * 0.07);
    });
  },
};
