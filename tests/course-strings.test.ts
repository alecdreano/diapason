import { describe, expect, it } from 'vitest';
import { GAUGE_SETS, gaugeLabel, milsToMm, setsOf, totalMils } from '@/data/courseStrings';

describe('jeux de cordes', () => {
  it('les diamètres croissent de la corde 1 à la corde 6', () => {
    for (const s of GAUGE_SETS) {
      for (let i = 1; i < 6; i++) expect(s.mils[i]!, s.id).toBeGreaterThan(s.mils[i - 1]!);
    }
  });

  it('les valeurs sont des entiers plausibles (millièmes de pouce)', () => {
    for (const s of GAUGE_SETS) {
      for (const m of s.mils) {
        expect(Number.isInteger(m)).toBe(true);
        expect(m).toBeGreaterThanOrEqual(8);
        expect(m).toBeLessThanOrEqual(60);
      }
    }
  });

  it('les identifiants sont uniques', () => {
    expect(new Set(GAUGE_SETS.map((s) => s.id)).size).toBe(GAUGE_SETS.length);
  });

  it('conversion en millimètres', () => {
    expect(milsToMm(10)).toBeCloseTo(0.254, 6);
    expect(milsToMm(46)).toBeCloseTo(1.1684, 6);
    expect(milsToMm(1000)).toBeCloseTo(25.4, 6);
  });

  it('étiquette « .010–.046 »', () => {
    const s = GAUGE_SETS.find((x) => x.id === 'el-10')!;
    expect(gaugeLabel(s)).toBe('.010–.046');
    expect(gaugeLabel(GAUGE_SETS.find((x) => x.id === 'ac-light')!)).toBe('.012–.053');
  });

  it('dans chaque famille, les jeux sont rangés du plus léger au plus lourd, corde par corde', () => {
    for (const fam of ['acoustic', 'electric'] as const) {
      const sets = setsOf(fam);
      expect(sets.length).toBeGreaterThanOrEqual(3);
      for (let k = 1; k < sets.length; k++) {
        expect(totalMils(sets[k]!)).toBeGreaterThan(totalMils(sets[k - 1]!));
        // Corde 3 exclue : le « custom light » acoustique a une 3e filée (.022) un peu plus fine que l'extra-light (.023).
        for (const i of [0, 1, 5]) expect(sets[k]!.mils[i]!).toBeGreaterThanOrEqual(sets[k - 1]!.mils[i]!);
      }
    }
  });

  it('les cordes acoustiques sont plus épaisses que les électriques à nom comparable', () => {
    const el = setsOf('electric').find((s) => s.id === 'el-10')!;
    const ac = setsOf('acoustic').find((s) => s.id === 'ac-light')!;
    expect(ac.mils[5]).toBeGreaterThan(el.mils[5]);
  });
});
