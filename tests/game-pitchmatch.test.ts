import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  DIFFICULTIES,
  DISTANCES,
  REGISTERS,
  WINDOW_CENTS,
  beatFrequency,
  bestKey,
  candidatePool,
  centsToFrequency,
  drawRound,
  formatCents,
  formatSignedCents,
  frequencyToCents,
  isBetter,
  midiToNoteName,
  quantize,
  sanitizeSettings,
  scoreRound,
  seriesAverage,
  starsFor,
  visualCycles,
  type Difficulty,
  type Distance,
  type PitchSettings,
  type Register,
} from '@/modules/home/games/pitchMatchLogic';
import { midiToFrequency } from '@/theory';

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

describe('cents et fréquences', () => {
  it('1200 cents = une octave, 100 cents = un demi-ton', () => {
    expect(centsToFrequency(440, 1200)).toBeCloseTo(880, 9);
    expect(centsToFrequency(440, -1200)).toBeCloseTo(220, 9);
    expect(centsToFrequency(440, 100)).toBeCloseTo(midiToFrequency(70), 6);
    expect(centsToFrequency(440, 0)).toBe(440);
  });
  it('aller-retour cents ↔ fréquence', () => {
    for (const c of [-450, -12.5, 0, 0.25, 33, 600]) {
      expect(frequencyToCents(centsToFrequency(110, c), 110)).toBeCloseTo(c, 9);
    }
  });
  it('battements : |f2 − f1|, nuls à l’unisson, plus lents près de la cible', () => {
    expect(beatFrequency(440, 0)).toBe(0);
    expect(beatFrequency(440, 10)).toBeCloseTo(440 * (Math.pow(2, 10 / 1200) - 1), 9);
    expect(beatFrequency(440, 5)).toBeLessThan(beatFrequency(440, 10));
    expect(beatFrequency(440, -10)).toBeGreaterThan(0);
  });
});

describe('candidats', () => {
  it('chromatique : toute la plage du registre, entre Mi2 et Mi5', () => {
    for (const r of Object.keys(REGISTERS) as Register[]) {
      const pool = candidatePool('chromatic', r);
      expect(pool[0]).toBe(REGISTERS[r].min);
      expect(pool.at(-1)).toBe(REGISTERS[r].max);
      expect(pool.length).toBe(r === 'any' ? 37 : 13);
    }
    expect(REGISTERS.low.min).toBe(40);
    expect(REGISTERS.high.max).toBe(76);
  });
  it('cordes à vide : Mi La Ré Sol Si Mi, registre ignoré', () => {
    expect(candidatePool('open', 'low')).toEqual([40, 45, 50, 55, 59, 64]);
    expect(candidatePool('open', 'high')).toEqual([40, 45, 50, 55, 59, 64]);
  });
});

describe('tirage de la manche', () => {
  const diffs = Object.keys(DIFFICULTIES) as Difficulty[];
  const dists = Object.keys(DISTANCES) as Distance[];

  it('respecte les bornes : note du pool, départ loin de la cible, dans la fenêtre', () => {
    for (const difficulty of diffs) {
      for (const distance of dists) {
        for (const noteSet of ['chromatic', 'open'] as const) {
          const settings: PitchSettings = { ...DEFAULT_SETTINGS, difficulty, distance, noteSet };
          const tol = DIFFICULTIES[difficulty].tolerance;
          const pool = candidatePool(noteSet, settings.register);
          const rng = seeded(difficulty.length * 100 + distance.length);
          for (let i = 0; i < 400; i++) {
            const r = drawRound(settings, rng);
            expect(pool).toContain(r.midi);
            expect(Math.abs(r.start)).toBeGreaterThan(tol * 3);
            expect(r.windowMax - r.windowMin).toBeCloseTo(WINDOW_CENTS, 9);
            expect(r.start).toBeGreaterThanOrEqual(r.windowMin);
            expect(r.start).toBeLessThanOrEqual(r.windowMax);
            // cible (0) dans la fenêtre, mais jamais au centre exact
            expect(r.windowMin).toBeLessThan(0);
            expect(r.windowMax).toBeGreaterThan(0);
            const frac = -r.windowMin / WINDOW_CENTS;
            expect(frac).toBeGreaterThanOrEqual(0.35);
            expect(frac).toBeLessThanOrEqual(0.65);
          }
        }
      }
    }
  });

  it('l’écart de départ suit la distance choisie (hors garde-fou de tolérance)', () => {
    const rng = seeded(7);
    for (let i = 0; i < 300; i++) {
      const r = drawRound({ ...DEFAULT_SETTINGS, distance: 'far' }, rng);
      expect(Math.abs(r.start)).toBeGreaterThanOrEqual(DISTANCES.far.min);
      expect(Math.abs(r.start)).toBeLessThanOrEqual(DISTANCES.far.max);
    }
  });

  it('est déterministe avec un RNG injecté', () => {
    expect(drawRound(DEFAULT_SETTINGS, seeded(42))).toEqual(drawRound(DEFAULT_SETTINGS, seeded(42)));
  });

  it('une série de 5 ne répète pas de note tant que le pool le permet', () => {
    const rng = seeded(3);
    for (let s = 0; s < 100; s++) {
      const used: number[] = [];
      for (let i = 0; i < 5; i++) used.push(drawRound(DEFAULT_SETTINGS, rng, used).midi);
      expect(new Set(used).size).toBe(5);
    }
  });

  it('retombe sur le pool complet si tout est exclu', () => {
    const all = candidatePool('open', 'mid');
    expect(all).toContain(drawRound({ ...DEFAULT_SETTINGS, noteSet: 'open' }, seeded(1), all).midi);
  });

  it('les deux sens de départ existent', () => {
    const rng = seeded(11);
    const signs = new Set<number>();
    for (let i = 0; i < 100; i++) signs.add(Math.sign(drawRound(DEFAULT_SETTINGS, rng).start));
    expect(signs).toEqual(new Set([-1, 1]));
  });
});

describe('notation', () => {
  it('étoiles aux seuils', () => {
    expect(starsFor(0, 10)).toBe(3);
    expect(starsFor(5, 10)).toBe(3);
    expect(starsFor(5.1, 10)).toBe(2);
    expect(starsFor(10, 10)).toBe(2);
    expect(starsFor(10.1, 10)).toBe(1);
    expect(starsFor(20, 10)).toBe(1);
    expect(starsFor(20.1, 10)).toBe(0);
    expect(starsFor(-5, 10)).toBe(3);
  });
  it('scoreRound : signe, direction, arrondi, pas de -0', () => {
    expect(scoreRound(3.24, 10)).toMatchObject({ signed: 3.2, error: 3.2, direction: 'high', hit: true, stars: 3 });
    expect(scoreRound(-12, 10)).toMatchObject({ signed: -12, error: 12, direction: 'low', hit: false, stars: 1 });
    const zero = scoreRound(-0.01, 10);
    expect(Object.is(zero.signed, -0)).toBe(false);
    expect(zero.direction).toBe('exact');
    expect(scoreRound(40, 10).stars).toBe(0);
  });
  it('formats français', () => {
    expect(formatCents(3.2)).toBe('3,2 cents');
    expect(formatCents(1)).toBe('1 cent');
    expect(formatCents(0.5)).toBe('0,5 cent');
    expect(formatCents(12)).toBe('12 cents');
    expect(formatSignedCents(3.24)).toBe('+3,2 cents');
    expect(formatSignedCents(-7)).toBe('−7 cents');
    expect(formatSignedCents(0)).toBe('0 cent');
  });
  it('moyenne de série sur les écarts absolus', () => {
    expect(seriesAverage([])).toBe(0);
    expect(seriesAverage([2, -4, 6, 0, 3])).toBe(3);
    expect(seriesAverage([1, 2])).toBe(1.5);
    expect(seriesAverage([1, 1, 2])).toBe(1.3);
  });
  it('meilleur score : plus petit = meilleur', () => {
    expect(isBetter(5, undefined)).toBe(true);
    expect(isBetter(4.9, 5)).toBe(true);
    expect(isBetter(5, 5)).toBe(false);
  });
  it('clé de meilleur score distingue les réglages comparables', () => {
    expect(bestKey(DEFAULT_SETTINGS)).not.toBe(bestKey({ ...DEFAULT_SETTINGS, aid: true }));
    expect(bestKey(DEFAULT_SETTINGS)).not.toBe(bestKey({ ...DEFAULT_SETTINGS, difficulty: 'expert' }));
    expect(bestKey(DEFAULT_SETTINGS)).toBe(bestKey({ ...DEFAULT_SETTINGS, register: 'high', distance: 'far' }));
  });
});

describe('divers', () => {
  it('quantize arrondit à la résolution', () => {
    expect(quantize(3.1, 0.5)).toBe(3);
    expect(quantize(3.3, 0.5)).toBe(3.5);
    expect(quantize(-7.4, 1)).toBe(-7);
  });
  it('noms de notes', () => {
    expect(midiToNoteName(40)).toMatchObject({ octave: 2, note: { letter: 2, accidental: 0 } });
    expect(midiToNoteName(69)).toMatchObject({ octave: 4, note: { letter: 5, accidental: 0 } });
    expect(midiToNoteName(66)).toMatchObject({ octave: 4, note: { letter: 3, accidental: 1 } });
  });
  it('réglages sauvegardés : valeurs inconnues écartées', () => {
    expect(sanitizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(sanitizeSettings({ difficulty: 'expert', register: 'nope', memory: true, aid: 3 })).toEqual({
      ...DEFAULT_SETTINGS,
      difficulty: 'expert',
      memory: true,
    });
  });
  it('ondes : même nombre de cycles à l’unisson, bornées ailleurs', () => {
    expect(visualCycles(0)).toBe(7);
    expect(visualCycles(10)).toBeGreaterThan(7);
    expect(visualCycles(-10)).toBeLessThan(7);
    expect(visualCycles(5000)).toBeLessThan(25);
    expect(visualCycles(-5000)).toBeGreaterThan(2);
  });
});
