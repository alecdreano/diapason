import { describe, expect, it } from 'vitest';
import {
  COMMON_ROOTS,
  SCALES,
  formatNote,
  midiAt,
  mod,
  parseNote,
  pitchClass,
  scaleBoxes,
  scalePitchClasses,
  scaleRunMidi,
  scaleTones,
} from '@/theory';

const scaleIds = Object.keys(SCALES) as (keyof typeof SCALES)[];

describe('gammes', () => {
  it('La pentatonique mineure = La Do Ré Mi Sol', () => {
    const names = scaleTones(parseNote('A'), SCALES.pentatonicMinor).map((t) => formatNote(t.note, 'en'));
    expect(names).toEqual(['A', 'C', 'D', 'E', 'G']);
  });
  it('Fa♯ majeur contient Mi♯ (orthographe)', () => {
    const names = scaleTones(parseNote('F#'), SCALES.major).map((t) => formatNote(t.note, 'en'));
    expect(names).toEqual(['F♯', 'G♯', 'A♯', 'B', 'C♯', 'D♯', 'E♯']);
  });
  it('la pentatonique mineure est la relative de la pentatonique majeure (mêmes notes, 3 demi-tons plus bas)', () => {
    for (const r of COMMON_ROOTS) {
      const minor = scalePitchClasses(r, SCALES.pentatonicMinor);
      const rel = COMMON_ROOTS[mod(pitchClass(r) + 3, 12)]!;
      expect([...scalePitchClasses(rel, SCALES.pentatonicMajor)].sort()).toEqual([...minor].sort());
    }
  });
  it("la gamme jouée monte d'une octave exactement", () => {
    for (const id of scaleIds) {
      const run = scaleRunMidi(60, SCALES[id]);
      expect(run[0]).toBe(60);
      expect(run[run.length - 1]).toBe(72);
      expect(run.length).toBe(SCALES[id].intervals.length + 1);
      expect([...run].sort((a, b) => a - b)).toEqual(run);
    }
  });
});

describe('modes', () => {
  it('Ré dorien contient exactement les notes de Do majeur', () => {
    expect([...scalePitchClasses(parseNote('D'), SCALES.dorian)].sort((a, b) => a - b)).toEqual(
      [...scalePitchClasses(parseNote('C'), SCALES.major)].sort((a, b) => a - b),
    );
  });
  it("chaque mode est la gamme majeure d'une note parente (mêmes notes que la majeure à n demi-tons plus bas)", () => {
    const offsets: Record<string, number> = { dorian: 2, phrygian: 4, lydian: 5, mixolydian: 7, locrian: 11 };
    for (const [id, off] of Object.entries(offsets))
      for (const r of COMMON_ROOTS) {
        const parent = COMMON_ROOTS[mod(pitchClass(r) - off, 12)]!;
        expect(
          [...scalePitchClasses(r, SCALES[id as keyof typeof SCALES])].sort((a, b) => a - b),
          `${id} ${formatNote(r, 'en')}`,
        ).toEqual([...scalePitchClasses(parent, SCALES.major)].sort((a, b) => a - b));
      }
  });
  it('Fa lydien = Fa Sol La Si Do Ré Mi (quarte augmentée orthographiée Si)', () => {
    expect(scaleTones(parseNote('F'), SCALES.lydian).map((t) => formatNote(t.note, 'en'))).toEqual(['F', 'G', 'A', 'B', 'C', 'D', 'E']);
  });
  it('La mineure harmonique contient Sol♯', () => {
    expect(scaleTones(parseNote('A'), SCALES.harmonicMinor).map((t) => formatNote(t.note, 'en'))).toEqual([
      'A',
      'B',
      'C',
      'D',
      'E',
      'F',
      'G♯',
    ]);
  });
});

describe('boîtes de gammes', () => {
  it('existent pour toutes les gammes et toutes les fondamentales (au moins 3 boîtes)', () => {
    for (const id of scaleIds)
      for (const r of COMMON_ROOTS) expect(scaleBoxes(r, SCALES[id]).length, `${id} ${formatNote(r, 'en')}`).toBeGreaterThanOrEqual(3);
  });
  it('contiennent uniquement des notes de la gamme, dans la fenêtre, avec ≥ 2 notes par corde', () => {
    for (const id of scaleIds)
      for (const r of COMMON_ROOTS) {
        const pcs = scalePitchClasses(r, SCALES[id]);
        for (const box of scaleBoxes(r, SCALES[id])) {
          for (const p of box.positions) {
            expect(pcs.has(mod(midiAt(p.string, p.fret), 12))).toBe(true);
            expect(p.fret >= box.from && p.fret <= box.to).toBe(true);
          }
          for (let s = 1; s <= 6; s++) expect(box.positions.filter((p) => p.string === s).length).toBeGreaterThanOrEqual(2);
        }
      }
  });
  it('la boîte 1 de La pentatonique mineure est bien frettes 5-8', () => {
    const box = scaleBoxes(parseNote('A'), SCALES.pentatonicMinor).find((b) => b.from === 5)!;
    expect(box).toBeDefined();
    expect(box.positions.filter((p) => p.string === 6).map((p) => p.fret)).toEqual([5, 8]);
  });
});
