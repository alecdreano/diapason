import { describe, expect, it } from 'vitest';
import { pluck } from '@/audio/karplus';
import { midiToFrequency } from '@/theory';

const SR = 44100;

/** Estime la fréquence par autocorrélation (interpolation parabolique), sur une fenêtre après l'attaque. */
function estimateFrequency(samples: Float32Array, expected: number): number {
  const start = Math.floor(0.15 * SR);
  const len = 8192;
  const seg = samples.subarray(start, start + len);
  const minLag = Math.floor(SR / (expected * 1.5));
  const maxLag = Math.ceil(SR / (expected / 1.5));
  const r = (lag: number) => {
    let s = 0;
    for (let i = 0; i + lag < seg.length; i++) s += seg[i]! * seg[i + lag]!;
    return s;
  };
  let best = minLag,
    bestVal = -Infinity;
  for (let lag = minLag; lag <= maxLag; lag++) {
    const v = r(lag);
    if (v > bestVal) {
      bestVal = v;
      best = lag;
    }
  }
  const a = r(best - 1),
    b = r(best),
    c = r(best + 1);
  const shift = (a - c) / (2 * (a - 2 * b + c));
  return SR / (best + shift);
}
const cents = (f: number, ref: number) => 1200 * Math.log2(f / ref);

describe('synthèse de corde pincée', () => {
  for (const [label, midi] of [
    ['Mi2 (corde 6)', 40],
    ['La2', 45],
    ['Ré3', 50],
    ['Sol3', 55],
    ['Si3', 59],
    ['Mi4 (corde 1)', 64],
    ['Mi5 (frette 12)', 76],
  ] as const) {
    it(`${label} est juste à ±8 cents`, () => {
      const f = midiToFrequency(midi);
      const est = estimateFrequency(pluck({ frequency: f, sampleRate: SR }), f);
      expect(Math.abs(cents(est, f))).toBeLessThan(8);
    });
  }
  it("produit un signal borné, non silencieux et qui s'éteint", () => {
    const s = pluck({ frequency: 220, sampleRate: SR });
    const peak = (a: number, b: number) => s.subarray(a, b).reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    expect(peak(0, SR / 4)).toBeGreaterThan(0.3);
    expect(peak(0, s.length)).toBeLessThanOrEqual(0.9001);
    expect(peak(s.length - 1000, s.length)).toBeLessThan(0.05);
    expect(s.every(Number.isFinite)).toBe(true);
  });
  it('est déterministe', () => {
    expect(pluck({ frequency: 110, sampleRate: SR, duration: 0.2 })).toEqual(pluck({ frequency: 110, sampleRate: SR, duration: 0.2 }));
  });
  it('rejette une fréquence invalide', () => {
    expect(() => pluck({ frequency: 0, sampleRate: SR })).toThrow();
  });
});
