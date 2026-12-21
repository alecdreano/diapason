import { describe, expect, it } from 'vitest';
import {
  LEVELS,
  MIN_SPACING_ST,
  ROUNDS,
  START_GAP,
  TIERS,
  bestKey,
  centsBetween,
  centsToFrequency,
  dragDelta,
  drawSeries,
  feedbackFor,
  formatHz,
  formatScore,
  formatSignedCents,
  hzToPitch,
  isBetter,
  nearestNote,
  pitchToHz,
  scoreFor,
  scoreRound,
  seriesScore,
  tierFor,
  wavelengthFor,
  windowOf,
} from '@/modules/home/games/pitchMatchLogic';
import type { Level } from '@/data/levels';

/** RNG déterministe (mulberry32). */
function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const levels: Level[] = [1, 2, 3];

describe('hauteurs et fréquences', () => {
  it('La4 = 440 Hz, une octave = ×2, aller-retour', () => {
    expect(pitchToHz(69)).toBeCloseTo(440, 9);
    expect(pitchToHz(81)).toBeCloseTo(880, 9);
    expect(hzToPitch(pitchToHz(57.37))).toBeCloseTo(57.37, 9);
    expect(centsBetween(70, 69.5)).toBeCloseTo(50, 9);
    expect(centsToFrequency(440, 1200)).toBeCloseTo(880, 9);
  });
  it('formats : 2 décimales, virgule en français', () => {
    expect(formatHz(155.8576, 'fr')).toBe('155,86');
    expect(formatHz(155.8576, 'en')).toBe('155.86');
  });
});

describe('tirage de la série', () => {
  it('5 sons continus dans la plage du niveau, espacés, départ éloigné et dans la fenêtre réglable', () => {
    for (const level of levels) {
      const { low, high } = LEVELS[level];
      const win = windowOf(level);
      const rng = seeded(level * 31);
      for (let s = 0; s < 300; s++) {
        const series = drawSeries(level, rng);
        expect(series).toHaveLength(ROUNDS);
        series.forEach((r, i) => {
          expect(r.target).toBeGreaterThanOrEqual(low);
          expect(r.target).toBeLessThanOrEqual(high);
          expect(r.start).toBeGreaterThanOrEqual(win.min);
          expect(r.start).toBeLessThanOrEqual(win.max);
          expect(Math.abs(r.start - r.target)).toBeGreaterThanOrEqual(START_GAP[0] - 1e-9);
          expect(Math.abs(r.start - r.target)).toBeLessThanOrEqual(START_GAP[1] + 1e-9);
          for (let j = 0; j < i; j++) expect(Math.abs(series[j]!.target - r.target)).toBeGreaterThanOrEqual(MIN_SPACING_ST);
        });
      }
    }
  });
  it('les sons ne tombent pas toujours sur des notes entières', () => {
    const rng = seeded(5);
    const fractions = drawSeries(2, rng).map((r) => Math.abs(r.target - Math.round(r.target)));
    expect(fractions.some((f) => f > 0.05)).toBe(true);
  });
  it('est déterministe avec un RNG injecté, et les deux sens de départ existent', () => {
    expect(drawSeries(2, seeded(42))).toEqual(drawSeries(2, seeded(42)));
    const signs = new Set<number>();
    const rng = seeded(11);
    for (let i = 0; i < 50; i++) for (const r of drawSeries(2, rng)) signs.add(Math.sign(r.start - r.target));
    expect(signs).toEqual(new Set([-1, 1]));
  });
  it('la plage réglable déborde de la plage des sons', () => {
    for (const level of levels) {
      expect(windowOf(level).min).toBeLessThan(LEVELS[level].low);
      expect(windowOf(level).max).toBeGreaterThan(LEVELS[level].high);
    }
  });
});

describe('geste', () => {
  it('glisser vers le haut monte, vers le bas descend', () => {
    expect(dragDelta(-10, 16)).toBeGreaterThan(0);
    expect(dragDelta(10, 16)).toBeLessThan(0);
    expect(dragDelta(0, 16)).toBeCloseTo(0, 12);
  });
  it('lent = fin, rapide = grand, borné', () => {
    const slow = Math.abs(dragDelta(-1, 50)) * 100; // cents pour 1 px lent
    const fast = Math.abs(dragDelta(-40, 8)) * 100 / 40; // cents par px, rapide
    expect(slow).toBeLessThan(0.6);
    expect(fast).toBeGreaterThan(slow * 5);
    expect(fast).toBeLessThanOrEqual(10 + 1e-9);
  });
});

describe('notation', () => {
  it('100 à l’unisson, décroissant avec l’écart, symétrique', () => {
    expect(scoreFor(0, 2)).toBe(100);
    expect(scoreFor(10, 2)).toBeGreaterThan(scoreFor(25, 2));
    expect(scoreFor(25, 2)).toBeGreaterThan(scoreFor(100, 2));
    expect(scoreFor(-30, 2)).toBe(scoreFor(30, 2));
    expect(scoreFor(1200, 2)).toBeLessThan(1);
  });
  it('plus indulgent au niveau débutant', () => {
    expect(scoreFor(30, 1)).toBeGreaterThan(scoreFor(30, 2));
    expect(scoreFor(30, 2)).toBeGreaterThan(scoreFor(30, 3));
  });
  it('scoreRound : signe, arrondi, pas de -0', () => {
    expect(scoreRound(60.1, 60, 2)).toMatchObject({ signed: 10, error: 10 });
    expect(scoreRound(59.9, 60, 2).signed).toBe(-10);
    const zero = scoreRound(60 - 0.0001, 60, 2);
    expect(Object.is(zero.signed, -0)).toBe(false);
    expect(zero.score).toBe(100);
  });
  it('moyenne de série ; vide = 0', () => {
    expect(seriesScore([])).toBe(0);
    expect(seriesScore([100, 50, 0, 80, 70])).toBe(60);
  });
  it('paliers : tous atteignables, monotones', () => {
    expect(tierFor(100)).toBe('perfect');
    expect(tierFor(0)).toBe('lost');
    const seen = new Set<string>();
    let prev = -1;
    for (let s = 0; s <= 100; s += 1) {
      const t = tierFor(s);
      seen.add(t);
      const idx = TIERS.indexOf(t);
      if (prev >= 0) expect(idx).toBeLessThanOrEqual(prev); // le palier ne peut qu'améliorer quand le score monte
      prev = idx;
    }
    expect(seen.size).toBe(TIERS.length);
  });
  it('retour de couleur : vert / neutre / rouge', () => {
    expect(feedbackFor(90)).toBe('ok');
    expect(feedbackFor(50)).toBe('mid');
    expect(feedbackFor(5)).toBe('ko');
  });
  it('record : plus grand = meilleur ; une clé par niveau', () => {
    expect(isBetter(50, undefined)).toBe(true);
    expect(isBetter(51, 50)).toBe(true);
    expect(isBetter(50, 50)).toBe(false);
    expect(bestKey(1)).not.toBe(bestKey(2));
  });
});

describe('notes et formats', () => {
  it('note la plus proche et écart restant', () => {
    expect(nearestNote(69)).toMatchObject({ octave: 4, note: { letter: 5, accidental: 0 }, cents: 0 });
    const n = nearestNote(69.25);
    expect(n.cents).toBe(25);
    expect(nearestNote(68.7)).toMatchObject({ cents: -30, octave: 4 });
    expect(nearestNote(40)).toMatchObject({ octave: 2, note: { letter: 2, accidental: 0 } });
  });
  it('cents signés, virgule française', () => {
    expect(formatSignedCents(3.24)).toBe('+3,2 cents');
    expect(formatSignedCents(-7)).toBe('−7 cents');
    expect(formatSignedCents(0)).toBe('0 cent');
    expect(formatSignedCents(-1, 'en')).toBe('−1 cent');
    expect(formatSignedCents(12.5, 'en')).toBe('+12.5 cents');
  });
  it('score affiché : une décimale, borné', () => {
    expect(formatScore(87.43, 'fr')).toBe('87,4');
    expect(formatScore(100, 'en')).toBe('100.0');
    expect(formatScore(120)).toBe('100,0');
  });
  it('onde plus serrée quand le son monte', () => {
    expect(wavelengthFor(440, 800)).toBeLessThan(wavelengthFor(110, 800));
    expect(wavelengthFor(100000, 800)).toBeGreaterThan(0);
  });
});
