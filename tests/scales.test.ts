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
  scalePositions,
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

describe('positions de gammes (schémas partant du Mi grave)', () => {
  it('une position par note de la gamme, de la fondamentale vers l’aigu', () => {
    for (const id of scaleIds)
      for (const r of COMMON_ROOTS) {
        const ps = scalePositions(r, SCALES[id]);
        expect(ps).toHaveLength(SCALES[id].intervals.length);
        expect(ps.map((p) => p.number)).toEqual(ps.map((_, i) => i + 1));
        for (let i = 1; i < ps.length; i++) expect(ps[i]!.from, `${id} ${formatNote(r, 'en')}`).toBeGreaterThanOrEqual(ps[i - 1]!.from);
      }
  });
  it('chaque position ne contient que des notes de la gamme, au moins 2 par corde, et part du bon degré sur le Mi grave', () => {
    for (const id of scaleIds)
      for (const r of COMMON_ROOTS) {
        const pcs = scalePitchClasses(r, SCALES[id]);
        const rootFret = mod(pitchClass(r) - 4, 12);
        scalePositions(r, SCALES[id]).forEach((pos) => {
          const label = `${id} ${formatNote(r, 'en')} pos ${pos.number}`;
          for (const p of pos.positions) expect(pcs.has(mod(midiAt(p.string, p.fret), 12)), label).toBe(true);
          // la première occurrence peut dépasser le manche (frette > 24) : on regarde alors celle 12 frettes plus bas
          const shift = pos.to > 24 ? 12 : 0;
          const primary = pos.positions.filter((p) => p.fret >= pos.from - shift && p.fret <= pos.to - shift);
          for (let s = 1; s <= 6; s++) expect(primary.filter((p) => p.string === s).length, label).toBeGreaterThanOrEqual(2);
          const lowest = Math.min(...primary.filter((p) => p.string === 6).map((p) => p.fret));
          expect(lowest, label).toBe(rootFret + SCALES[id].intervals[pos.degreeIndex]!.semitones - shift);
        });
      }
  });
  it('Sol majeur, position 1 : 3-5-7 / 3-5-7 / 4-5-7 / 4-5-7 / 5-7-8 / 5-7-8 (trois notes par corde)', () => {
    const p1 = scalePositions(parseNote('G'), SCALES.major)[0]!;
    const frets = (s: number) =>
      p1.positions
        .filter((p) => p.string === s && p.fret <= 12)
        .map((p) => p.fret)
        .sort((a, b) => a - b);
    expect([6, 5, 4, 3, 2, 1].map(frets)).toEqual([
      [3, 5, 7],
      [3, 5, 7],
      [4, 5, 7],
      [4, 5, 7],
      [5, 7, 8],
      [5, 7, 8],
    ]);
  });
  it('gammes à 7 notes : exactement 3 notes consécutives de la gamme par corde, dans chaque position', () => {
    for (const id of scaleIds)
      if (SCALES[id].intervals.length === 7)
        for (const r of COMMON_ROOTS)
          scalePositions(r, SCALES[id]).forEach((pos) => {
            const shift = pos.to > 24 ? 12 : 0;
            const primary = pos.positions.filter((p) => p.fret >= pos.from - shift && p.fret <= pos.to - shift);
            for (let s = 1; s <= 6; s++)
              expect(
                primary.filter((p) => p.string === s),
                `${id} ${formatNote(r, 'en')} ${pos.number}`,
              ).toHaveLength(3);
          });
  });
  it('La pentatonique mineure : position 1 = frettes 5–8, position 2 = frettes 7–10', () => {
    const ps = scalePositions(parseNote('A'), SCALES.pentatonicMinor);
    expect([ps[0]!.from, ps[0]!.to]).toEqual([5, 8]);
    expect([ps[1]!.from, ps[1]!.to]).toEqual([7, 10]);
    expect(ps[0]!.positions.filter((p) => p.string === 6 && p.fret <= 12).map((p) => p.fret)).toEqual([5, 8]);
  });
  it('plus la fondamentale est haute sur le Mi grave, plus le schéma est haut', () => {
    const f = (n: string) => scalePositions(parseNote(n), SCALES.pentatonicMinor)[0]!.from;
    expect(f('E')).toBe(0);
    expect(f('G')).toBe(3);
    expect(f('B')).toBe(7);
  });
});
