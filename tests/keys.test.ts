import { describe, expect, it } from 'vitest';
import {
  COMMON_ROOTS,
  PROGRESSIONS,
  capoOptions,
  diatonicChords,
  diatonicSymbol,
  formatNote,
  mod,
  parseNote,
  pitchClass,
  progressionChords,
  shapeRoot,
} from '@/theory';
import { simplestPosition } from '@/data/chordPositions';

const names = (root: string, mode: 'major' | 'minor', sev = false) =>
  diatonicChords(parseNote(root), mode, sev).map((c) => diatonicSymbol(c, 'en'));

describe("accords d'une tonalité", () => {
  it('Do majeur : C Dm Em F G Am B°', () => expect(names('C', 'major')).toEqual(['C', 'Dm', 'Em', 'F', 'G', 'Am', 'B°']));
  it('Sol majeur : G Am Bm C D Em F♯°', () => expect(names('G', 'major')).toEqual(['G', 'Am', 'Bm', 'C', 'D', 'Em', 'F♯°']));
  it('La mineur : Am B° C Dm Em F G', () => expect(names('A', 'minor')).toEqual(['Am', 'B°', 'C', 'Dm', 'Em', 'F', 'G']));
  it('Do majeur en septièmes : Cmaj7 Dm7 Em7 Fmaj7 G7 Am7 Bm7♭5', () =>
    expect(names('C', 'major', true)).toEqual(['Cmaj7', 'Dm7', 'Em7', 'Fmaj7', 'G7', 'Am7', 'Bm7♭5']));
  it('Fa♯ majeur : le 7ᵉ degré est Mi♯ (orthographe)', () => expect(names('F#', 'major')[6]).toBe('E♯°'));
  it('chiffrage romain', () => {
    expect(diatonicChords(parseNote('C'), 'major').map((c) => c.roman)).toEqual(['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']);
    expect(diatonicChords(parseNote('A'), 'minor').map((c) => c.roman)).toEqual(['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII']);
  });
  it('la relative mineure partage exactement les accords de la majeure', () => {
    for (const r of COMMON_ROOTS) {
      const maj = diatonicChords(r, 'major')
        .map((c) => pitchClass(c.root) + ':' + c.quality)
        .sort();
      const rel = COMMON_ROOTS[mod(pitchClass(r) + 9, 12)]!;
      const min = diatonicChords(rel, 'minor')
        .map((c) => pitchClass(c.root) + ':' + c.quality)
        .sort();
      expect(min).toEqual(maj);
    }
  });
  it('chaque accord avec un type possède un doigté dans toutes les tonalités', () => {
    for (const r of COMMON_ROOTS)
      for (const mode of ['major', 'minor'] as const)
        for (const sev of [false, true])
          for (const c of diatonicChords(r, mode, sev))
            if (c.type) expect(simplestPosition(c.root, c.type), `${formatNote(r, 'en')} ${mode} ${c.roman}`).toBeDefined();
  });
});

describe('progressions', () => {
  it('I–V–vi–IV en Sol : G D Em C', () => {
    const p = PROGRESSIONS.find((x) => x.id === 'pop')!;
    expect(progressionChords(parseNote('G'), p, 'en').map((c) => c.symbol)).toEqual(['G', 'D', 'Em', 'C']);
  });
  it('blues en La : A7 D7 E7', () => {
    const p = PROGRESSIONS.find((x) => x.id === 'blues')!;
    const syms = progressionChords(parseNote('A'), p, 'en').map((c) => c.symbol);
    expect(p.degrees).toHaveLength(12);
    expect([...new Set(syms)]).toEqual(['A7', 'D7', 'E7']);
  });
  it('cadence andalouse en La mineur : Am G F E', () => {
    const p = PROGRESSIONS.find((x) => x.id === 'andalusian')!;
    expect(progressionChords(parseNote('A'), p, 'en').map((c) => c.symbol)).toEqual(['Am', 'G', 'F', 'E']);
  });
});

describe('capodastre', () => {
  it('la forme jouée + capo redonne la tonalité sonore', () => {
    for (const r of COMMON_ROOTS)
      for (let capo = 0; capo <= 7; capo++) expect(mod(pitchClass(shapeRoot(r, capo)) + capo, 12)).toBe(pitchClass(r));
  });
  it('Si♭ majeur avec capo 3 se joue en formes de Sol', () => expect(formatNote(shapeRoot(parseNote('Bb'), 3), 'en')).toBe('G'));
  it("capo 0 = tonalité d'origine ; Mi majeur est facile sans capo", () => {
    const opts = capoOptions(parseNote('E'), 'major');
    expect(opts[0]).toMatchObject({ capo: 0, easy: true });
    expect(opts).toHaveLength(8);
  });
  it('Fa majeur : capo 5 donne des formes de Do (facile)', () => {
    const opts = capoOptions(parseNote('F'), 'major');
    expect(opts[5]!.easy).toBe(true);
    expect(formatNote(opts[5]!.shapeKey, 'en')).toBe('C');
  });
});
