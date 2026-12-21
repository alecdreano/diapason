import { describe, expect, it } from 'vitest';
import { PRACTICE_PROGRESSIONS, candidateGrids, drawGrid, eligiblePositions, isBlues } from '@/modules/chords/practice';
import { parseNote, progressionChords } from '@/theory';

const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

describe('grille d’entraînement', () => {
  it('toutes les progressions ont 4 accords', () => {
    for (const p of PRACTICE_PROGRESSIONS) expect(p.degrees, p.id).toHaveLength(4);
  });
  it('tire une vraie progression : les accords suivent les degrés dans la tonalité', () => {
    for (let s = 1; s <= 80; s++) {
      const g = drawGrid({ style: 'all', barres: true }, seeded(s))!;
      const expected = progressionChords(g.keyRoot, g.progression);
      expect(g.chords.map((c) => c.type)).toEqual(expected.map((c) => c.type));
      expect(g.chords.map((c) => c.roman)).toEqual(expected.map((c) => c.roman));
    }
  });
  it('sans barrés, jamais de position barrée, et seules les tonalités ouvertes sortent', () => {
    for (let s = 1; s <= 100; s++) {
      const g = drawGrid({ style: 'all', barres: false }, seeded(s))!;
      for (const c of g.chords) expect(c.position.kind).not.toBe('barre');
    }
  });
  it('sans barrés, chaque style a au moins une grille ; avec barrés, les 12 tonalités sont possibles', () => {
    for (const style of ['all', 'major', 'minor', 'blues'] as const)
      expect(candidateGrids({ style, barres: false }).length, style).toBeGreaterThan(0);
    const keys = new Set(candidateGrids({ style: 'major', barres: true }).map((g) => g.keyRoot));
    expect(keys.size).toBe(12);
  });
  it('respecte le style choisi', () => {
    for (let s = 1; s <= 40; s++) {
      expect(drawGrid({ style: 'minor', barres: true }, seeded(s))!.progression.mode).toBe('minor');
      expect(isBlues(drawGrid({ style: 'blues', barres: true }, seeded(s))!.progression)).toBe(true);
      expect(isBlues(drawGrid({ style: 'major', barres: true }, seeded(s))!.progression)).toBe(false);
    }
  });
  it('ne redonne pas deux fois la même grille', () => {
    let g = drawGrid({ style: 'all', barres: false }, seeded(1))!;
    for (let s = 2; s < 60; s++) {
      const n = drawGrid({ style: 'all', barres: false }, seeded(s), g)!;
      expect(n.progression.id === g.progression.id && n.keyRoot === g.keyRoot).toBe(false);
      g = n;
    }
  });
  it('les positions admissibles ne contiennent jamais de barré quand on les exclut', () => {
    expect(eligiblePositions(parseNote('F'), 'major', false)).toEqual([]); // Fa majeur : uniquement barré
    expect(eligiblePositions(parseNote('F'), 'major', true).length).toBeGreaterThan(0);
  });
});
