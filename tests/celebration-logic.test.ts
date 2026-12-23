import { describe, expect, it } from 'vitest';
import {
  CELEBRATION_CHORD,
  CELEBRATION_MS,
  pluckSchedule,
  sparkAlpha,
  spawnSparks,
  stringOffset,
  WAVES,
  waveNotes,
} from '@/app/celebrationLogic';

describe('célébration : logique', () => {
  it('dure de 4 à 6 s et termine ses pincements avant le fondu', () => {
    expect(CELEBRATION_MS).toBeGreaterThanOrEqual(4000);
    expect(CELEBRATION_MS).toBeLessThanOrEqual(6000);
    expect(CELEBRATION_CHORD).toHaveLength(6);
    const plucks = pluckSchedule();
    expect(plucks).toHaveLength(6 * WAVES.length);
    expect(plucks.at(-1)!.at).toBeLessThan(CELEBRATION_MS - 1500);
    for (const w of WAVES) expect(new Set(plucks.filter((p) => p.at >= w.at && p.at < w.at + 6 * w.gap).map((p) => p.string)).size).toBe(6);
  });
  it('un seul arpège, de la corde grave à la corde aiguë', () => {
    expect(WAVES).toHaveLength(1);
    expect(waveNotes(WAVES[0]!)).toEqual([...CELEBRATION_CHORD]);
  });
  it('une corde vibre puis s’éteint ; ses extrémités restent fixes', () => {
    expect(stringOffset(-10, 0.5)).toBe(0);
    expect(stringOffset(40, 0)).toBeCloseTo(0, 10);
    expect(stringOffset(40, 1)).toBeCloseTo(0, 10);
    const early = Math.max(...Array.from({ length: 80 }, (_, k) => Math.abs(stringOffset(k * 5, 0.5))));
    const late = Math.max(...Array.from({ length: 80 }, (_, k) => Math.abs(stringOffset(2000 + k * 5, 0.5))));
    expect(early).toBeGreaterThan(5);
    expect(late).toBeLessThan(0.1);
  });
  it('les étincelles montent et restent dans la bande demandée', () => {
    let n = 0;
    const rand = () => ((n = (n * 7 + 3) % 11) + 1) / 12;
    const sparks = spawnSparks(50, 200, 400, 0, 20, rand);
    expect(sparks).toHaveLength(20);
    for (const s of sparks) {
      expect(s.vy).toBeLessThan(0);
      expect(s.x).toBeGreaterThanOrEqual(50);
      expect(s.x).toBeLessThanOrEqual(250);
      expect(s.life).toBeGreaterThan(1000);
    }
  });
  it('opacité : 0 avant la naissance et après la mort, maximale au début', () => {
    expect(sparkAlpha(-1, 1000)).toBe(0);
    expect(sparkAlpha(1001, 1000)).toBe(0);
    expect(sparkAlpha(150, 1000)).toBeCloseTo(1, 5);
    expect(sparkAlpha(900, 1000)).toBeLessThan(sparkAlpha(300, 1000));
  });
});
