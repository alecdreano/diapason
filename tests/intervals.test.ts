import { describe, expect, it } from 'vitest';
import { INTERVALS, simpleDegree } from '@/theory';

describe('degré simple (code couleur)', () => {
  it('ramène les intervalles composés au degré de 1 à 7', () => {
    expect(simpleDegree(INTERVALS.P1)).toBe(1);
    expect(simpleDegree(INTERVALS.m3)).toBe(3);
    expect(simpleDegree(INTERVALS.M3)).toBe(3);
    expect(simpleDegree(INTERVALS.A4)).toBe(4);
    expect(simpleDegree(INTERVALS.d5)).toBe(5);
    expect(simpleDegree(INTERVALS.m7)).toBe(7);
    expect(simpleDegree(INTERVALS.P8)).toBe(1);
    expect(simpleDegree(INTERVALS.M9)).toBe(2);
  });
});
