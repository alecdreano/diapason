import { describe, expect, it } from 'vitest';
import {
  TEMPO_RANGES,
  appendTap,
  clampGuess,
  deviationPct,
  jitterCv,
  pickTempo,
  regularityPoints,
  seriesGrade,
  seriesTotal,
  steadinessOf,
  tapDeviations,
  tapEstimate,
  tapPoints,
  tempoPoints,
  verdictOf,
  type RangeId,
} from '@/modules/home/games/tempoLogic';

const grid = (bpm: number, n: number, start = 1000) => Array.from({ length: n }, (_, i) => start + (i * 60000) / bpm);
/** RNG déterministe (LCG). */
function lcg(seed: number) {
  let s = seed;
  return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
}

describe('tirage du tempo', () => {
  it('reste dans la plage et jamais deux fois le même', () => {
    for (const id of Object.keys(TEMPO_RANGES) as RangeId[]) {
      const rng = lcg(7);
      let prev: number | null = null;
      for (let i = 0; i < 300; i++) {
        const t = pickTempo(id, prev, rng);
        expect(t).toBeGreaterThanOrEqual(TEMPO_RANGES[id].min);
        expect(t).toBeLessThanOrEqual(TEMPO_RANGES[id].max);
        expect(t).not.toBe(prev);
        prev = t;
      }
    }
  });
  it('gère un tirage qui retombe sur le précédent, aux bornes', () => {
    expect(pickTempo('slow', 50, () => 0)).not.toBe(50);
    expect(pickTempo('slow', 80, () => 0.9999)).not.toBe(80);
    expect(pickTempo('all', null, () => 0)).toBe(50);
    expect(pickTempo('all', null, () => 0.9999)).toBe(180);
  });
  it('est déterministe avec le même RNG', () => {
    expect(pickTempo('all', 90, lcg(3))).toBe(pickTempo('all', 90, lcg(3)));
  });
});

describe('écart et verdict', () => {
  it('écart en % signé', () => {
    expect(deviationPct(110, 100)).toBeCloseTo(10);
    expect(deviationPct(90, 100)).toBeCloseTo(-10);
    expect(deviationPct(120, 120)).toBe(0);
  });
  it('catégories à ±3 % et ±6 %', () => {
    expect(verdictOf(3)).toBe('just');
    expect(verdictOf(-3)).toBe('just');
    expect(verdictOf(3.01)).toBe('close');
    expect(verdictOf(-6)).toBe('close');
    expect(verdictOf(6.5)).toBe('far');
  });
  it('points : 100 à zéro, ≥ 85 si juste, 0 au-delà de 20 %', () => {
    expect(tempoPoints(0)).toBe(100);
    expect(tempoPoints(3)).toBeGreaterThanOrEqual(85);
    expect(tempoPoints(-20)).toBe(0);
    expect(tempoPoints(55)).toBe(0);
  });
  it('clampGuess borne la saisie', () => {
    expect(clampGuess(5)).toBe(30);
    expect(clampGuess(999)).toBe(240);
    expect(clampGuess(99.6)).toBe(100);
  });
});

describe('moyenne glissante des taps', () => {
  it('taps réguliers : tempo exact, gigue nulle', () => {
    const e = tapEstimate(grid(100, 10))!;
    expect(e.bpm).toBeCloseTo(100, 1);
    expect(e.cv).toBeCloseTo(0, 5);
  });
  it('trop peu de taps : pas d’estimation', () => {
    expect(tapEstimate([])).toBeNull();
    expect(tapEstimate(grid(100, 2))).toBeNull();
    expect(tapEstimate(grid(100, 3))).not.toBeNull();
  });
  it('un trou de plus de 2 s repart de zéro', () => {
    let taps: number[] = [];
    for (const t of grid(100, 5)) taps = appendTap(taps, t);
    expect(taps).toHaveLength(5);
    taps = appendTap(taps, taps[4]! + 2500);
    expect(taps).toHaveLength(1);
    expect(tapEstimate(taps)).toBeNull();
    taps = appendTap(taps, taps[0]! + 1999);
    expect(taps).toHaveLength(2);
  });
  it('fenêtre glissante : suit un changement de tempo', () => {
    const slow = grid(60, 8);
    const fast = grid(120, 12, slow[7]! + 500);
    const e = tapEstimate([...slow, ...fast])!;
    expect(e.bpm).toBeGreaterThan(110);
    expect(e.bpm).toBeLessThan(125);
  });
  it('ignore le premier tap hésitant quand il y en a assez', () => {
    const taps = grid(100, 8);
    taps[0] = taps[1]! - 1500; // premier tap très en avance
    expect(tapEstimate(taps)!.bpm).toBeCloseTo(100, 0);
  });
  it('tempo extrême borné, doublons ignorés', () => {
    expect(tapEstimate(grid(2000, 6))!.bpm).toBe(240);
    expect(tapEstimate(grid(10, 3))!.bpm).toBe(30);
    expect(tapEstimate([100, 100, 100])).toBeNull();
  });
  it('appendTap garde au plus 32 taps', () => {
    let taps: number[] = [];
    for (const t of grid(240, 50)) taps = appendTap(taps, t);
    expect(taps).toHaveLength(32);
  });
});

describe('régularité', () => {
  it('gigue', () => {
    expect(jitterCv([500, 500, 500])).toBe(0);
    expect(jitterCv([500])).toBe(0);
    expect(jitterCv([450, 550, 450, 550])).toBeCloseTo(10, 5);
  });
  it('points et libellés', () => {
    expect(regularityPoints(0)).toBe(100);
    expect(regularityPoints(12)).toBe(0);
    expect(regularityPoints(40)).toBe(0);
    expect(steadinessOf(2)).toBe('great');
    expect(steadinessOf(5)).toBe('good');
    expect(steadinessOf(8)).toBe('shaky');
    expect(steadinessOf(20)).toBe('wild');
  });
  it('écarts à la grille : nuls pour un jeu parfait, quelle que soit la phase', () => {
    const d = tapDeviations(grid(90, 8, 4321), 90);
    d.forEach((x) => expect(x).toBeCloseTo(0, 6));
    expect(tapDeviations([], 90)).toEqual([]);
  });
  it('écarts à la grille : une dérive donne une pente, un tap en retard est positif', () => {
    const d = tapDeviations(grid(100, 8), 120);
    // plus lent que demandé : le début est en avance sur la grille, la fin en retard
    expect(d[0]!).toBeLessThan(0);
    expect(d[7]!).toBeGreaterThan(0);
    const late = grid(100, 6);
    late[3]! += 80;
    const dl = tapDeviations(late, 100);
    expect(dl[3]!).toBeGreaterThan(50);
  });
});

describe('notation', () => {
  it('note de manche « Tape le tempo »', () => {
    expect(tapPoints(100, 100, 0)).toBe(100);
    expect(tapPoints(100, 100, 12)).toBe(60);
    expect(tapPoints(150, 100, 0)).toBe(40);
    expect(tapPoints(150, 100, 30)).toBe(0);
  });
  it('série', () => {
    expect(seriesTotal([])).toBe(0);
    expect(seriesTotal([10, 20, 30])).toBe(60);
    expect(seriesGrade(500)).toBe('Métronome humain');
    expect(seriesGrade(0)).toBe('À affiner');
  });
});
