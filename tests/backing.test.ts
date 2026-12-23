import { describe, expect, it } from 'vitest';
import {
  BACKING_BPM_MAX,
  BACKING_BPM_MIN,
  GRIDS,
  gridsFor,
  GRID_SCALES,
  GRID_ORDER,
  STYLES,
  STYLE_ORDER,
  bassFor,
  bassMidi,
  clampBackingBpm,
  keysVoicing,
  resolveGrid,
  slotAt,
  stepSeconds,
} from '@/data/backing';
import { SCALES, CHORD_TYPES, COMMON_ROOTS, pitchClass } from '@/theory';

describe('backing — données', () => {
  it('chaque style a des motifs de la bonne longueur et une grille connue', () => {
    for (const id of STYLE_ORDER) {
      const s = STYLES[id];
      for (const p of [s.kick, s.snare, s.hat, s.ride, s.rim, s.clap, s.shaker]) if (p) expect(p).toHaveLength(s.steps);
      for (const h of [...s.bass, ...s.keys]) {
        expect(h.step).toBeGreaterThanOrEqual(0);
        expect(h.step).toBeLessThan(s.steps);
      }
      expect(GRIDS[s.grid]).toBeDefined();
      expect(s.bpm).toBeGreaterThanOrEqual(s.bpmRange[0]);
      expect(s.bpm).toBeLessThanOrEqual(s.bpmRange[1]);
    }
  });
  it('les grilles ont 1 ou 2 accords par mesure et sont toutes listées', () => {
    expect(GRID_ORDER.length).toBe(Object.keys(GRIDS).length);
    for (const id of GRID_ORDER) for (const b of GRIDS[id].bars) expect([1, 2]).toContain(b.length);
    expect(GRIDS.blues12.bars).toHaveLength(12);
  });
});

describe('backing — accords concrets', () => {
  it('transpose et orthographie : blues en Fa♯ → Si7 et Do♯7', () => {
    const bars = resolveGrid(COMMON_ROOTS[6]!, GRIDS.blues12.bars, 'en');
    expect(bars[0]![0]!.symbol).toBe('F♯7');
    expect(bars[1]![0]!.symbol).toBe('B7');
    expect(bars[8]![0]!.symbol).toBe('C♯7');
  });
  it('la basse reste dans son registre pour les 12 tonalités et tous les styles', () => {
    for (const root of COMMON_ROOTS)
      for (const g of GRID_ORDER)
        for (const bar of resolveGrid(root, GRIDS[g].bars))
          for (const slot of bar) for (const m of slot.bass) expect(m >= 31 && m <= 58).toBe(true);
  });
  it('la basse joue la fondamentale et le demi-ton sous l’accord suivant', () => {
    const bars = resolveGrid(COMMON_ROOTS[9]!, GRIDS.iiVI.bars); // La : Si m7 | Mi 7 | La maj7
    const dm = bars[0]![0]!;
    expect(bassFor(dm, 'root') % 12).toBe(pitchClass(dm.root));
    expect(bassFor(dm, 'approach') % 12).toBe((pitchClass(bars[1]![0]!.root) + 11) % 12);
    expect(bassMidi('third', { pc: 0, type: 'minor7' }, { pc: 5 }) - bassMidi('root', { pc: 0, type: 'minor7' }, { pc: 5 })).toBe(3);
  });
  it('le clavier n’a que des notes de l’accord, sans la fondamentale (sauf power chord)', () => {
    for (const type of Object.values(CHORD_TYPES))
      for (let pc = 0; pc < 12; pc++) {
        const v = keysVoicing({ pc, type: type.id });
        const allowed = new Set(type.intervals.map((i) => (pc + i.semitones) % 12));
        for (const m of v) expect(allowed.has(m % 12)).toBe(true);
        expect(Math.max(...v)).toBeLessThanOrEqual(76);
        if (type.intervals.length >= 3 && type.id !== 'power') expect(v.some((m) => m % 12 === pc)).toBe(false);
      }
  });
});

describe('backing — temps', () => {
  it('un pas dure 1/steps de mesure', () => {
    expect(stepSeconds(120, 16) * 16).toBeCloseTo(2);
    expect(stepSeconds(60, 12) * 12).toBeCloseTo(4);
  });
  it('découpe la mesure en parts égales entre les accords', () => {
    expect([0, 7, 8, 15].map((s) => slotAt(2, s, 16))).toEqual([0, 0, 1, 1]);
    expect(slotAt(1, 11, 12)).toBe(0);
  });
  it('borne le tempo', () => {
    expect(clampBackingBpm(5)).toBe(BACKING_BPM_MIN);
    expect(clampBackingBpm(999)).toBe(BACKING_BPM_MAX);
    expect(clampBackingBpm(100.4)).toBe(100);
  });
});

describe('backing — gammes conseillées', () => {
  it('chaque grille a au moins une gamme existante', () => {
    for (const id of GRID_ORDER) {
      expect(GRID_SCALES[id].length).toBeGreaterThan(0);
      for (const tp of GRID_SCALES[id]) expect(SCALES[tp.scale]).toBeDefined();
    }
  });
  it('la première gamme contient toutes les notes des accords (hors blues)', () => {
    for (const id of ['iiVI', 'turnaround', 'pop', 'mixoVamp', 'dorianVamp', 'minorRock', 'oneFourFive', 'fifties', 'lofi', 'lofiMinor', 'aeolianVamp', 'reggaeSkank'] as const) {
      const sc = SCALES[GRID_SCALES[id][0]!.scale];
      const pcs = new Set(sc.intervals.map((i) => i.semitones % 12));
      for (const bar of GRIDS[id].bars)
        for (const slot of bar) for (const iv of CHORD_TYPES[slot.type].intervals) expect(pcs.has((slot.semis + iv.semitones) % 12)).toBe(true);
    }
  });
});

describe('backing — grilles adaptées aux styles', () => {
  it('chaque style a au moins une grille en majeur et une en mineur, sa grille habituelle en tête', () => {
    for (const id of STYLE_ORDER)
      for (const mode of ['major', 'minor'] as const) {
        const list = gridsFor(id, mode);
        expect(list.length, `${id} ${mode}`).toBeGreaterThan(0);
        const own = STYLES[id].grid;
        if (GRIDS[own].mode === mode) expect(list[0]).toBe(own);
      }
  });
  it('la grille habituelle d’un style le déclare parmi ses styles', () => {
    for (const id of STYLE_ORDER) expect(GRIDS[STYLES[id].grid].styles).toContain(id);
  });
  it('toute grille est proposée à au moins un style', () => {
    for (const g of GRID_ORDER) expect(STYLE_ORDER.some((s) => gridsFor(s, GRIDS[g].mode).includes(g))).toBe(true);
  });
});
