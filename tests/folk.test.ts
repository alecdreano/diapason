import { describe, expect, it } from 'vitest';
import { folkPluck } from '@/audio/folk';
import { midiToFrequency } from '@/theory';

const SR = 44100;

/** Estime la fréquence par autocorrélation (interpolation parabolique), après l'attaque. */
function estimateFrequency(samples: Float32Array, expected: number): number {
  const start = Math.floor(0.15 * SR);
  const seg = samples.subarray(start, start + 8192);
  const minLag = Math.floor(SR / (expected * 1.5));
  const maxLag = Math.ceil(SR / (expected / 1.5));
  const r = (lag: number) => {
    let s = 0;
    for (let i = 0; i + lag < seg.length; i++) s += seg[i]! * seg[i + lag]!;
    return s;
  };
  let best = minLag;
  let bestVal = -Infinity;
  for (let lag = minLag; lag <= maxLag; lag++) {
    const v = r(lag);
    if (v > bestVal) {
      bestVal = v;
      best = lag;
    }
  }
  const a = r(best - 1);
  const b = r(best);
  const c = r(best + 1);
  return SR / (best + (a - c) / (2 * (a - 2 * b + c)));
}

/** Énergie dans une bande de fréquences (transformée de Fourier directe sur une fenêtre, assez rapide pour un test). */
function bandEnergy(s: Float32Array, lo: number, hi: number): number {
  const seg = s.subarray(Math.floor(0.05 * SR), Math.floor(0.05 * SR) + 8192);
  let e = 0;
  for (let f = lo; f <= hi; f += 5) {
    let re = 0;
    let im = 0;
    for (let i = 0; i < seg.length; i++) {
      const ph = (2 * Math.PI * f * i) / SR;
      re += seg[i]! * Math.cos(ph);
      im += seg[i]! * Math.sin(ph);
    }
    e += re * re + im * im;
  }
  return e;
}

describe('guitare folk synthétisée', () => {
  for (const [label, midi] of [
    ['Mi2', 40],
    ['La2', 45],
    ['Ré3', 50],
    ['Sol3', 55],
    ['Si3', 59],
    ['Mi4', 64],
    ['Mi5', 76],
  ] as const) {
    it(`${label} est juste à ±8 cents`, () => {
      const f = midiToFrequency(midi);
      const est = estimateFrequency(folkPluck({ frequency: f, sampleRate: SR }), f);
      expect(Math.abs(1200 * Math.log2(est / f))).toBeLessThan(8);
    });
  }
  it("produit un signal borné, fini, qui s'éteint", () => {
    const s = folkPluck({ frequency: 196, sampleRate: SR });
    expect(s.every(Number.isFinite)).toBe(true);
    expect(s.reduce((m, v) => Math.max(m, Math.abs(v)), 0)).toBeLessThanOrEqual(0.9001);
    expect(s.subarray(s.length - 1000).reduce((m, v) => Math.max(m, Math.abs(v)), 0)).toBeLessThan(0.05);
  });
  it('est déterministe', () => {
    expect(folkPluck({ frequency: 110, sampleRate: SR, duration: 0.3 })).toEqual(folkPluck({ frequency: 110, sampleRate: SR, duration: 0.3 }));
  });
  it('la caisse renforce les graves par rapport au son sans caisse', () => {
    const f = midiToFrequency(45);
    const withBody = folkPluck({ frequency: f, sampleRate: SR, duration: 0.6 });
    const without = folkPluck({ frequency: f, sampleRate: SR, duration: 0.6, body: false });
    const ratio = (s: Float32Array) => bandEnergy(s, 85, 115) / bandEnergy(s, 800, 1200);
    expect(ratio(withBody)).toBeGreaterThan(ratio(without));
  });
  it('rejette une fréquence invalide', () => {
    expect(() => folkPluck({ frequency: -1, sampleRate: SR })).toThrow();
  });
});
