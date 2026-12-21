import { describe, expect, it } from 'vitest';
import {
  CHORD_TYPES,
  COMMON_ROOTS,
  INTERVALS,
  analyzeVoicing,
  chordFullName,
  chordNotes,
  chordSymbol,
  compareChordTypes,
  degreeLabel,
  formatNote,
  intervalName,
  parseNote,
  pitchClass,
  type Voicing,
} from '@/theory';

const en = (n: Parameters<typeof formatNote>[0]) => formatNote(n, 'en');

describe('accords étendus', () => {
  it('sus2, sus4, add9', () => {
    const n = (r: string, t: keyof typeof CHORD_TYPES) => chordNotes(parseNote(r), CHORD_TYPES[t]).map(en).join(' ');
    expect(n('D', 'sus2')).toBe('D E A');
    expect(n('D', 'sus4')).toBe('D G A');
    expect(n('C', 'add9')).toBe('C E G D');
    expect(n('F#', 'add9')).toBe('F♯ A♯ C♯ G♯');
    expect(n('B♭'.replace('♭', 'b'), 'sus4')).toBe('B♭ E♭ F');
  });
  it('intervalles composés : la neuvième', () => {
    expect(intervalName(INTERVALS.M9)).toBe('M9');
    expect(intervalName(INTERVALS.m9)).toBe('m9');
    expect(intervalName(INTERVALS.P8)).toBe('P8');
    expect(degreeLabel(INTERVALS.M9)).toBe('9');
    expect(degreeLabel(INTERVALS.m9)).toBe('♭9');
  });
  it('symboles et noms, en français et en anglais', () => {
    const am = CHORD_TYPES.minor;
    expect(chordSymbol(parseNote('A'), am, 'fr')).toBe('Lam');
    expect(chordSymbol(parseNote('A'), am, 'en')).toBe('Am');
    expect(chordSymbol(parseNote('C'), CHORD_TYPES.major7, 'fr')).toBe('Domaj7');
    expect(chordSymbol(parseNote('G'), CHORD_TYPES.dominant7, 'en')).toBe('G7');
    expect(chordFullName(parseNote('A'), am, 'fr')).toBe('La mineur');
    expect(chordFullName(parseNote('C'), CHORD_TYPES.dominant7, 'fr')).toBe('Do septième');
  });
  it("les 12 fondamentales courantes couvrent chaque classe de hauteur dans l'ordre", () => {
    expect(COMMON_ROOTS.map(pitchClass)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(COMMON_ROOTS.map(en).join(' ')).toBe('C D♭ D E♭ E F F♯ G A♭ A B♭ B');
  });
});

describe("analyse d'un doigté", () => {
  const cMajor: Voicing = { frets: [null, 3, 2, 0, 1, 0] };
  it('donne la note et le rôle de chaque corde, null pour une corde étouffée', () => {
    const a = analyzeVoicing(cMajor, parseNote('C'), CHORD_TYPES.major);
    expect(a.map((s) => (s ? en(s.note) : null))).toEqual([null, 'C', 'E', 'G', 'C', 'E']);
    expect(a.map((s) => (s ? degreeLabel(s.interval) : null))).toEqual([null, '1', '3', '5', '1', '3']);
  });
  it('orthographie selon la fondamentale (Mi♭ et non Ré♯ dans Do mineur)', () => {
    const cm: Voicing = { frets: [null, 3, 5, 5, 4, 3] };
    const a = analyzeVoicing(cm, parseNote('C'), CHORD_TYPES.minor);
    expect(a.filter(Boolean).map((s) => en(s!.note))).toEqual(['C', 'G', 'C', 'E♭', 'G']);
  });
  it('refuse un doigté qui joue une note étrangère', () => {
    expect(() => analyzeVoicing({ frets: [null, 3, 2, 0, 1, 1] }, parseNote('C'), CHORD_TYPES.major)).toThrow();
  });
});

describe('ce qui change entre deux types', () => {
  const sym = (c: ReturnType<typeof compareChordTypes>) => c.map((x) => `${x.kind}:${x.degree}`);
  it('majeur → mineur : la tierce change', () => {
    expect(sym(compareChordTypes(CHORD_TYPES.major, CHORD_TYPES.minor))).toEqual(['changed:3']);
  });
  it('majeur → septième : la septième est ajoutée', () => {
    expect(sym(compareChordTypes(CHORD_TYPES.major, CHORD_TYPES.dominant7))).toEqual(['added:7']);
  });
  it('septième → majeur septième : la septième change', () => {
    expect(sym(compareChordTypes(CHORD_TYPES.dominant7, CHORD_TYPES.major7))).toEqual(['changed:7']);
  });
  it('majeur → sus2 : tierce retirée, seconde ajoutée', () => {
    expect(sym(compareChordTypes(CHORD_TYPES.major, CHORD_TYPES.sus2))).toEqual(['added:2', 'removed:3']);
  });
  it('même type : rien ne change', () => {
    expect(compareChordTypes(CHORD_TYPES.minor, CHORD_TYPES.minor)).toEqual([]);
  });
});
