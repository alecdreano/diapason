import { describe, expect, it } from 'vitest';
import {
  INTERVALS,
  STANDARD_TUNING,
  TUNINGS,
  STRING_NUMBERS,
  intervalNameFr,
  midiAt,
  mod,
  parseScientific,
  pitchClass,
  positionsOfMidi,
  openStringMidi,
} from '@/theory';

describe('hauteur scientifique', () => {
  it('lit les notes avec octave', () => {
    expect(parseScientific('C4')).toBe(60);
    expect(parseScientific('A4')).toBe(69);
    expect(parseScientific('E2')).toBe(40);
    expect(parseScientific('F#4')).toBe(66);
    expect(parseScientific('Bb3')).toBe(58);
  });
  it('refuse les textes invalides', () => {
    expect(() => parseScientific('E')).toThrow();
    expect(() => parseScientific('H2')).toThrow();
  });
});

describe("noms d'intervalles en français", () => {
  const n = (k: keyof typeof INTERVALS) => intervalNameFr(INTERVALS[k]);
  it("sait nommer les 13 intervalles de l'octave", () => {
    expect([n('P1'), n('m2'), n('M2'), n('m3'), n('M3'), n('P4'), n('A4'), n('P5'), n('m6'), n('M6'), n('m7'), n('M7'), n('P8')]).toEqual([
      'Unisson',
      'Seconde mineure',
      'Seconde majeure',
      'Tierce mineure',
      'Tierce majeure',
      'Quarte juste',
      'Quarte augmentée',
      'Quinte juste',
      'Sixte mineure',
      'Sixte majeure',
      'Septième mineure',
      'Septième majeure',
      'Octave',
    ]);
    expect(n('d5')).toBe('Quinte diminuée');
  });
});

describe("positions d'une hauteur précise", () => {
  it('Mi4 se joue corde 1 à vide, corde 2 frette 5, corde 3 frette 9, corde 4 frette 14 (hors zone)', () => {
    expect(
      positionsOfMidi(64, 12)
        .map((p) => `${p.string}:${p.fret}`)
        .sort(),
    ).toEqual(['1:0', '2:5', '3:9']);
    expect(positionsOfMidi(64, 15).some((p) => p.string === 4 && p.fret === 14)).toBe(true);
  });
  it('chaque position produit bien la hauteur demandée', () => {
    for (let midi = 40; midi <= 76; midi++) for (const p of positionsOfMidi(midi)) expect(midiAt(p.string, p.fret)).toBe(midi);
  });
  it("une note trop grave ou trop aiguë n'a aucune position", () => {
    expect(positionsOfMidi(39)).toEqual([]);
    expect(positionsOfMidi(77, 12)).toEqual([]);
  });
});

describe('accordages', () => {
  it('le standard correspond aux cordes à vide du reste du code', () => {
    for (const s of STRING_NUMBERS) expect(STANDARD_TUNING.midi[s]).toBe(openStringMidi(s));
  });
  it('le nom de chaque corde est cohérent avec sa hauteur MIDI', () => {
    for (const t of TUNINGS) for (const s of STRING_NUMBERS) expect(pitchClass(t.notes[s]), `${t.id} corde ${s}`).toBe(mod(t.midi[s], 12));
  });
  it('les cordes montent de la 6 à la 1 dans tous les accordages', () => {
    for (const t of TUNINGS)
      for (const s of [6, 5, 4, 3, 2] as const) expect(t.midi[s] <= t.midi[(s - 1) as 1 | 2 | 3 | 4 | 5], t.id).toBe(true);
  });
  it("Drop D : seule la corde 6 baisse d'un ton ; DADGAD ; Mi♭", () => {
    const std = STANDARD_TUNING.midi;
    const drop = TUNINGS.find((t) => t.id === 'dropD')!;
    expect(STRING_NUMBERS.filter((s) => drop.midi[s] !== std[s])).toEqual([6]);
    expect(drop.midi[6]).toBe(std[6] - 2);
    const half = TUNINGS.find((t) => t.id === 'halfDown')!;
    for (const s of STRING_NUMBERS) expect(half.midi[s]).toBe(std[s] - 1);
    const dadgad = TUNINGS.find((t) => t.id === 'dadgad')!;
    // cordes 1 → 6 : Ré La Sol Ré La Ré
    expect(STRING_NUMBERS.map((s) => mod(dadgad.midi[s], 12))).toEqual([2, 9, 7, 2, 9, 2]);
  });
});
