import { describe, expect, it } from 'vitest';
import {
  A_MINOR_MIDI,
  CHROMATIC_FLATS,
  CHROMATIC_SHARPS,
  CIRCLE_OF_FIFTHS,
  C_MAJOR_MIDI,
  C_MAJOR_TAB_POSITIONS,
  C_MINOR_MIDI,
  KEY_TABLE_ROOTS,
  MAJOR_FORMULA,
  MINOR_FORMULA,
  NATURALS,
  NATURALS_MIDI,
  NATURAL_STEPS,
  ONE_STRING,
  ORDER_OF_SHARPS,
  cMajorTab,
  keySignature,
  naturalsOnString,
  naturalsTab,
  noteMidi,
  relativeMajor,
  relativeMinor,
  scaleSteps,
} from '@/data/courseNotes';
import { SCALES, formatNote, midiAt, note, parseNote, pitchClass, sameNote, scalePitchClasses, scaleTones } from '@/theory';

const fr = (n: Parameters<typeof formatNote>[0]) => formatNote(n, 'fr');
const names = (ns: readonly Parameters<typeof formatNote>[0][]) => ns.map(fr);

describe('les 7 notes', () => {
  it('Do Ré Mi Fa Sol La Si', () => {
    expect(names(NATURALS)).toEqual(['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si']);
    expect(formatNote(NATURALS[4]!, 'en')).toBe('G');
  });
  it('seuls Mi–Fa et Si–Do sont des demi-tons', () => {
    expect(NATURAL_STEPS).toEqual([2, 2, 1, 2, 2, 2, 1]);
    expect(NATURAL_STEPS.reduce((a, b) => a + b, 0)).toBe(12);
  });
  it('Do4 = 60, La4 = 69, Si4 = 71', () => {
    expect(NATURALS_MIDI).toEqual([60, 62, 64, 65, 67, 69, 71]);
    expect(noteMidi(note(5), 4)).toBe(69);
  });
});

describe('dièses et bémols', () => {
  it('Fa♯ et Sol♭ : même touche, noms différents', () => {
    const fs = parseNote('F#');
    const gb = parseNote('Gb');
    expect(pitchClass(fs)).toBe(pitchClass(gb));
    expect(sameNote(fs, gb)).toBe(false);
    expect(noteMidi(fs, 4)).toBe(noteMidi(gb, 4));
    expect(noteMidi(fs, 4)).toBe(66);
  });
  it('les 12 touches en dièses et en bémols', () => {
    expect(names(CHROMATIC_SHARPS)).toEqual(['Do', 'Do♯', 'Ré', 'Ré♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si']);
    expect(names(CHROMATIC_FLATS)).toEqual(['Do', 'Ré♭', 'Ré', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si']);
    CHROMATIC_SHARPS.forEach((n, i) => expect(pitchClass(n)).toBe(i));
    CHROMATIC_FLATS.forEach((n, i) => expect(pitchClass(n)).toBe(i));
  });
});

describe('notes sur les cordes graves', () => {
  it('corde de Mi grave : Mi Fa Sol La Si Do Ré Mi aux frettes 0 1 3 5 7 8 10 12', () => {
    const p = naturalsOnString(6);
    expect(p.map((x) => x.fret)).toEqual([0, 1, 3, 5, 7, 8, 10, 12]);
    expect(names(p.map((x) => x.note))).toEqual(['Mi', 'Fa', 'Sol', 'La', 'Si', 'Do', 'Ré', 'Mi']);
  });
  it('corde de La : La Si Do Ré Mi Fa Sol La aux frettes 0 2 3 5 7 8 10 12', () => {
    const p = naturalsOnString(5);
    expect(p.map((x) => x.fret)).toEqual([0, 2, 3, 5, 7, 8, 10, 12]);
    expect(names(p.map((x) => x.note))).toEqual(['La', 'Si', 'Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La']);
  });
  it('la tablature donne les mêmes hauteurs que la théorie', () => {
    const steps = naturalsTab(6, fr);
    expect(steps.map((s) => s.above)).toEqual(['Mi', 'Fa', 'Sol', 'La', 'Si', 'Do', 'Ré', 'Mi']);
    expect(steps.map((s) => midiAt(s.notes[0]!.string, s.notes[0]!.fret))).toEqual([40, 41, 43, 45, 47, 48, 50, 52]);
  });
});

describe('gamme majeure', () => {
  it('formule T T ½ T T T ½', () => {
    expect(MAJOR_FORMULA).toEqual(['T', 'T', '½', 'T', 'T', 'T', '½']);
    expect(scaleSteps('major').reduce((a, b) => a + b, 0)).toBe(12);
  });
  it('Do majeur = les notes naturelles, de Do3 à Do4', () => {
    expect(C_MAJOR_MIDI).toEqual([48, 50, 52, 53, 55, 57, 59, 60]);
    expect(names(scaleTones(note(0), SCALES.major).map((t) => t.note))).toEqual(['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si']);
  });
  it('une corde (La, frettes 3 à 15) donne les notes de Do majeur', () => {
    const midis = ONE_STRING.frets.map((f) => midiAt(ONE_STRING.string, f));
    expect(midis).toEqual([...C_MAJOR_MIDI]);
  });
  it('la tablature sur trois cordes donne Do majeur', () => {
    expect(C_MAJOR_TAB_POSITIONS.map(([s, f]) => midiAt(s, f))).toEqual([...C_MAJOR_MIDI]);
    const tab = cMajorTab(fr);
    expect(tab.map((s) => s.above)).toEqual(['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do']);
  });
});

describe('autres tonalités', () => {
  const sig = (name: string) => keySignature(parseNote(name));
  it('Sol majeur : un dièse, Fa♯', () => {
    expect(names(sig('G').altered)).toEqual(['Fa♯']);
    expect(names(scaleTones(parseNote('G'), SCALES.major).map((t) => t.note))).toEqual(['Sol', 'La', 'Si', 'Do', 'Ré', 'Mi', 'Fa♯']);
  });
  it('Fa majeur : un bémol, Si♭', () => {
    expect(names(sig('F').altered)).toEqual(['Si♭']);
  });
  it('nombre d’altérations des tonalités du tableau', () => {
    const got = KEY_TABLE_ROOTS.map((r) => {
      const s = keySignature(r);
      return `${fr(r)}:${s.sharps}♯${s.flats}♭`;
    });
    expect(got).toEqual(['Do:0♯0♭', 'Sol:1♯0♭', 'Ré:2♯0♭', 'La:3♯0♭', 'Mi:4♯0♭', 'Fa:0♯1♭', 'Si♭:0♯2♭', 'Mi♭:0♯3♭']);
  });
  it('Fa♯ majeur contient Mi♯ (pas Fa)', () => {
    expect(names(sig('F#').altered).sort()).toEqual(['Do♯', 'Fa♯', 'La♯', 'Mi♯', 'Ré♯', 'Sol♯']);
  });
  it('une tonalité n’a jamais à la fois des dièses et des bémols', () => {
    for (const k of CIRCLE_OF_FIFTHS) expect(k.sharps === 0 || k.flats === 0).toBe(true);
  });
});

describe('cycle des quintes', () => {
  it('ordre : Do Sol Ré La Mi Si Fa♯ Ré♭ La♭ Mi♭ Si♭ Fa', () => {
    expect(names(CIRCLE_OF_FIFTHS.map((k) => k.major))).toEqual([
      'Do',
      'Sol',
      'Ré',
      'La',
      'Mi',
      'Si',
      'Fa♯',
      'Ré♭',
      'La♭',
      'Mi♭',
      'Si♭',
      'Fa',
    ]);
  });
  it('chaque quinte vers la droite ajoute un dièse (0 à 6), puis le décompte de bémols redescend (5 à 1)', () => {
    const sharps = CIRCLE_OF_FIFTHS.slice(0, 7).map((k) => k.sharps);
    expect(sharps).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(CIRCLE_OF_FIFTHS.slice(7).map((k) => k.flats)).toEqual([5, 4, 3, 2, 1]);
  });
  it('le dièse ajouté est la 7ᵉ note de la nouvelle tonalité, et suit l’ordre Fa Do Sol Ré La Mi Si', () => {
    expect(names(ORDER_OF_SHARPS)).toEqual(['Fa♯', 'Do♯', 'Sol♯', 'Ré♯', 'La♯', 'Mi♯', 'Si♯']);
    for (let i = 1; i <= 6; i++) {
      const prev = keySignature(CIRCLE_OF_FIFTHS[i - 1]!.major).altered;
      const cur = keySignature(CIRCLE_OF_FIFTHS[i]!.major).altered;
      const added = cur.filter((n) => !prev.some((p) => sameNote(p, n)));
      expect(added).toHaveLength(1);
      expect(sameNote(added[0]!, scaleTones(CIRCLE_OF_FIFTHS[i]!.major, SCALES.major)[6]!.note)).toBe(true);
      expect(sameNote(added[0]!, ORDER_OF_SHARPS[i - 1]!)).toBe(true);
    }
  });
  it('les tonalités voisines partagent 6 notes sur 7', () => {
    for (let i = 0; i < 12; i++) {
      const a = scalePitchClasses(CIRCLE_OF_FIFTHS[i]!.major, SCALES.major);
      const b = scalePitchClasses(CIRCLE_OF_FIFTHS[(i + 1) % 12]!.major, SCALES.major);
      expect([...a].filter((x) => b.has(x))).toHaveLength(6);
    }
  });
});

describe('gamme mineure naturelle', () => {
  it('formule T ½ T T ½ T T', () => {
    expect(MINOR_FORMULA).toEqual(['T', '½', 'T', 'T', '½', 'T', 'T']);
  });
  it('La mineur = Do majeur (mêmes notes) ; la relative de chaque majeure est une tierce mineure plus bas', () => {
    for (const k of CIRCLE_OF_FIFTHS) {
      const minor = scalePitchClasses(k.minor, SCALES.naturalMinor);
      const major = scalePitchClasses(k.major, SCALES.major);
      expect([...minor].sort()).toEqual([...major].sort());
      expect(sameNote(relativeMajor(k.minor), k.major)).toBe(true);
    }
    expect(fr(relativeMinor(note(0)))).toBe('La');
    expect(fr(relativeMinor(parseNote('G')))).toBe('Mi');
    expect(keySignature(note(5), 'naturalMinor').altered).toHaveLength(0);
  });
  it('relatives mineures du début du cycle', () => {
    expect(names(CIRCLE_OF_FIFTHS.slice(0, 6).map((k) => k.minor))).toEqual(['La', 'Mi', 'Si', 'Fa♯', 'Do♯', 'Sol♯']);
  });
  it('les gammes sonores sont justes', () => {
    expect(A_MINOR_MIDI).toEqual([45, 47, 48, 50, 52, 53, 55, 57]);
    expect(C_MINOR_MIDI).toEqual([48, 50, 51, 53, 55, 56, 58, 60]);
    expect(names(keySignature(note(0), 'naturalMinor').altered)).toEqual(['Mi♭', 'La♭', 'Si♭']);
  });
});
