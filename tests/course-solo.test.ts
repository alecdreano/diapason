import { describe, expect, it } from 'vitest';
import * as S from '@/data/courseSolo';
import { COURSE_CHORDS } from '@/data/courseChords';
import { type TabStep, scheduleTab, tabDurationMs } from '@/data/tablature';
import {
  CHORD_TYPES,
  SCALES,
  STRING_NUMBERS,
  chordNotes,
  degreeLabel,
  formatNote,
  midiAt,
  mod,
  note,
  pitchClass,
  scaleBoxes,
  scalePitchClasses,
  scaleTones,
  voicingMatches,
  voicingMidi,
} from '@/theory';

const A = S.ROOT;
const names = (root: typeof A, id: keyof typeof SCALES) => scaleTones(root, SCALES[id]).map((t) => formatNote(t.note));
const midis = (steps: readonly TabStep[]) => steps.flatMap((s) => s.notes.map((x) => midiAt(x.string, x.fret)));
const pcsOf = (steps: readonly TabStep[]) => new Set(midis(steps).map((m) => mod(m, 12)));
const lastMidi = (steps: readonly TabStep[]) => midis(steps).at(-1)!;

describe('la pentatonique mineure', () => {
  it('La mineur pentatonique : La Do Ré Mi Sol, formule 1 ♭3 4 5 ♭7', () => {
    expect(names(A, 'pentatonicMinor')).toEqual(['La', 'Do', 'Ré', 'Mi', 'Sol']);
    expect(scaleTones(A, SCALES.pentatonicMinor).map((t) => degreeLabel(t.interval))).toEqual(['1', '♭3', '4', '5', '♭7']);
  });

  it('écarts en demi-tons : 3 2 2 3 2, donc aucun demi-ton entre deux notes voisines', () => {
    const semis = SCALES.pentatonicMinor.intervals.map((i) => i.semitones);
    const gaps = semis.map((s, i) => (i + 1 < semis.length ? semis[i + 1]! : 12) - s);
    expect(gaps).toEqual([3, 2, 2, 3, 2]);
  });

  it('c’est la mineure naturelle privée de sa 2de et de sa 6te', () => {
    const minor = scalePitchClasses(A, SCALES.naturalMinor);
    const penta = scalePitchClasses(A, SCALES.pentatonicMinor);
    expect([...penta].every((pc) => minor.has(pc))).toBe(true);
    expect(penta.size).toBe(5);
    expect(minor.size).toBe(7);
    expect(names(A, 'naturalMinor').filter((x) => !names(A, 'pentatonicMinor').includes(x))).toEqual(['Si', 'Fa']);
  });

  it('La mineur pentatonique = Do majeur pentatonique (relative) = Fa♯ mineur pentatonique est la majeure de La', () => {
    const same = (a: Set<number>, b: Set<number>) => a.size === b.size && [...a].every((x) => b.has(x));
    expect(same(scalePitchClasses(A, SCALES.pentatonicMinor), scalePitchClasses(S.RELATIVE_C, SCALES.pentatonicMajor))).toBe(true);
    const fSharp = note(3, 1);
    expect(same(scalePitchClasses(A, SCALES.pentatonicMajor), scalePitchClasses(fSharp, SCALES.pentatonicMinor))).toBe(true);
    expect(names(A, 'pentatonicMajor')).toEqual(['La', 'Si', 'Do♯', 'Mi', 'Fa♯']);
  });
});

describe('les boîtes', () => {
  it('chaque boîte porte exactement 2 notes par corde (12 positions)', () => {
    for (const b of S.PENTA_BOXES) {
      const pos = S.boxPositions(b);
      expect(pos, `boîte ${b.n}`).toHaveLength(12);
      for (const s of STRING_NUMBERS)
        expect(
          pos.filter((p) => p.string === s),
          `boîte ${b.n} corde ${s}`,
        ).toHaveLength(2);
    }
  });

  it('boîte 1 : frettes 5-8 (corde 1 à 6 : 5/8, 5/8, 5/7, 5/7, 5/7, 5/8)', () => {
    const b1 = S.boxPositions(S.PENTA_BOXES[0]!);
    const byString = STRING_NUMBERS.map((s) => b1.filter((p) => p.string === s).map((p) => p.fret));
    expect(byString).toEqual([
      [5, 8],
      [5, 8],
      [5, 7],
      [5, 7],
      [5, 7],
      [5, 8],
    ]);
  });

  it('les boîtes de 4 frettes sont celles que calcule scaleBoxes (outil Gammes)', () => {
    const calc = scaleBoxes(A, SCALES.pentatonicMinor, 17);
    for (const b of S.PENTA_BOXES.filter((x) => x.to - x.from === 3)) {
      const c = calc.find((x) => x.from === b.from)!;
      expect(c, `boîte ${b.n}`).toBeDefined();
      const key = (p: { string: number; fret: number }) => `${p.string}:${p.fret}`;
      expect(S.boxPositions(b).map(key).sort()).toEqual(c.positions.map(key).sort());
    }
  });

  it('les boîtes se suivent et se recouvrent, et couvrent toutes les notes des frettes 5 à 17', () => {
    const boxes = S.PENTA_BOXES;
    const key = (p: { string: number; fret: number }) => `${p.string}:${p.fret}`;
    for (let i = 0; i + 1 < boxes.length; i++) {
      const a = new Set(S.boxPositions(boxes[i]!).map(key));
      const shared = S.boxPositions(boxes[i + 1]!).filter((p) => a.has(key(p)));
      expect(shared.length, `boîtes ${i + 1}-${i + 2}`).toBeGreaterThanOrEqual(4);
    }
    const covered = new Set(boxes.flatMap((b) => S.boxPositions(b).map(key)));
    const all = S.windowPositions(SCALES.pentatonicMinor, A, 5, 17);
    expect(all.filter((p) => !covered.has(key(p)))).toEqual([]);
  });

  it('la fondamentale est repérable : dans la boîte 1, La aux cordes 6 et 1 (frette 5) et à la corde 4 (frette 7)', () => {
    const roots = S.rootPositions(S.boxPositions(S.PENTA_BOXES[0]!)).map((p) => `${p.string}:${p.fret}`);
    expect(roots.sort()).toEqual(['1:5', '4:7', '6:5']);
  });

  it('la forme de la boîte 1 glisse avec la fondamentale (Mi, Sol, La, Si, Do, Ré)', () => {
    const base = S.boxOneAt(A).map((p) => ({ string: p.string, fret: p.fret - 5 }));
    for (const root of S.KEY_SHIFTS) {
      const f = S.rootFretOnLowE(root);
      const shifted = S.boxOneAt(root)
        .map((p) => ({ string: p.string, fret: p.fret - f }))
        .sort((a, b) => a.string - b.string || a.fret - b.fret);
      expect(shifted, formatNote(root)).toEqual([...base].sort((a, b) => a.string - b.string || a.fret - b.fret));
    }
    expect(S.rootFretOnLowE(note(1))).toBe(10); // Ré : frette 10
    expect(S.rootFretOnLowE(note(2))).toBe(0); // Mi : à vide
    expect(S.rootFretOnLowE(note(4))).toBe(3); // Sol : frette 3
  });
});

describe('tablatures de gamme', () => {
  it('boîte 1 : 12 notes, de La2 à Do5, strictement montantes, degrés 1 ♭3 4 5 ♭7…', () => {
    expect(S.BOX1_UP).toHaveLength(12);
    const m = midis(S.BOX1_UP);
    expect(m[0]).toBe(45); // La2 = corde 6 frette 5
    expect(m.at(-1)).toBe(72); // Do5 = corde 1 frette 8
    for (let i = 1; i < m.length; i++) expect(m[i]!).toBeGreaterThan(m[i - 1]!);
    expect(S.BOX1_UP.map((s) => s.above)).toEqual(['1', '♭3', '4', '5', '♭7', '1', '♭3', '4', '5', '♭7', '1', '♭3']);
  });

  it('la descente est la montée à l’envers', () => {
    expect(midis(S.BOX1_DOWN)).toEqual(midis(S.BOX1_UP).reverse());
  });

  it('de Do à Do dans la même boîte : Do majeur pentatonique (1 2 3 5 6 1)', () => {
    expect(S.C_TO_C_UP.map((s) => s.above)).toEqual(['1', '2', '3', '5', '6', '1']);
    expect(midis(S.C_TO_C_UP)[0]! % 12).toBe(0);
    expect(lastMidi(S.C_TO_C_UP) % 12).toBe(0);
    expect(lastMidi(S.C_TO_C_UP) - midis(S.C_TO_C_UP)[0]!).toBe(12);
  });

  it('La majeur pentatonique, frettes 2 à 5 : 1 2 3 5 6, même forme que la boîte 1 de Fa♯ mineur', () => {
    expect(S.MAJOR_A_UP).toHaveLength(12);
    expect(S.MAJOR_A_UP.slice(0, 5).map((s) => s.above)).toEqual(['6', '1', '2', '3', '5']);
    const fSharp = note(3, 1);
    const key = (p: { string: number; fret: number }) => `${p.string}:${p.fret}`;
    expect(S.MAJOR_A_NOTES.map(key).sort()).toEqual(S.boxOneAt(fSharp).map(key).sort());
  });

  it('la première idée reste dans la gamme et finit sur la tonique', () => {
    const allowed = scalePitchClasses(A, SCALES.pentatonicMinor);
    for (const pc of pcsOf(S.FIRST_IDEA)) expect(allowed.has(pc)).toBe(true);
    expect(lastMidi(S.FIRST_IDEA) % 12).toBe(pitchClass(A));
  });
});

describe('la phrase d’exemple', () => {
  const allowed = scalePitchClasses(A, SCALES.pentatonicMinor);

  it('toutes ses notes sont dans la pentatonique mineure de La, dans la boîte 1', () => {
    for (const pc of pcsOf(S.PHRASE)) expect(allowed.has(pc)).toBe(true);
    for (const s of S.PHRASE)
      for (const x of s.notes) {
        expect(x.fret).toBeGreaterThanOrEqual(5);
        expect(x.fret).toBeLessThanOrEqual(8);
      }
  });

  it('4 mesures de 4 temps, barres de mesure aux bons endroits', () => {
    expect(S.totalBeats(S.PHRASE)).toBe(16);
    const bars = S.barLines(S.PHRASE, 4);
    expect(bars).toHaveLength(3);
    for (const [k, idx] of bars.entries()) expect(S.totalBeats(S.PHRASE.slice(0, idx))).toBe((k + 1) * 4);
  });

  it('finit sur la tonique (La), avec une note longue', () => {
    expect(lastMidi(S.PHRASE) % 12).toBe(pitchClass(A));
    expect(S.PHRASE.at(-1)!.beats).toBeGreaterThanOrEqual(2);
    expect(S.PHRASE.at(-1)!.above).toBe('1');
  });

  it('contient des silences (au moins 3 fois 2 temps) et répète son motif', () => {
    const rests = S.PHRASE.filter((s) => s.notes.length === 0);
    expect(rests).toHaveLength(3);
    expect(rests.every((r) => r.beats === 2)).toBe(true);
    const bar = (k: number) => {
      const out: number[] = [];
      let t = 0;
      for (const s of S.PHRASE) {
        if (t >= k * 4 && t < (k + 1) * 4) out.push(...s.notes.map((x) => midiAt(x.string, x.fret)));
        t += s.beats ?? 1;
      }
      return out;
    };
    expect(bar(0)).toEqual(bar(1));
    expect(bar(2)).not.toEqual(bar(1));
    expect(bar(2).slice(0, 2)).toEqual(bar(1).slice(0, 2));
  });

  it('la lecture saute les silences mais respecte la durée totale', () => {
    const played = scheduleTab(S.PHRASE, 80);
    expect(played).toHaveLength(midis(S.PHRASE).length);
    expect(tabDurationMs(S.PHRASE, 80)).toBeCloseTo(16 * 750);
  });
});

describe('le blues et la note bleue', () => {
  it('la note bleue est la quinte diminuée : Mi♭ en La, 6 demi-tons au-dessus de la tonique', () => {
    expect(formatNote(S.BLUE_NOTE)).toBe('Mi♭');
    expect(mod(pitchClass(S.BLUE_NOTE) - pitchClass(A), 12)).toBe(6);
    expect(names(A, 'blues')).toEqual(['La', 'Do', 'Ré', 'Mi♭', 'Mi', 'Sol']);
    expect(scaleTones(A, SCALES.blues).map((t) => degreeLabel(t.interval))).toEqual(['1', '♭3', '4', '♭5', '5', '♭7']);
  });

  it('la gamme blues = pentatonique mineure + une seule note', () => {
    const blues = scalePitchClasses(A, SCALES.blues);
    const penta = scalePitchClasses(A, SCALES.pentatonicMinor);
    expect([...penta].every((p) => blues.has(p))).toBe(true);
    expect([...blues].filter((p) => !penta.has(p))).toEqual([pitchClass(S.BLUE_NOTE)]);
  });

  it('la boîte blues (5-8) ajoute Mi♭ aux cordes 5 (frette 6) et 3 (frette 8)', () => {
    const blue = S.BLUES_BOX_NOTES.filter((p) => mod(midiAt(p.string, p.fret), 12) === pitchClass(S.BLUE_NOTE)).map(
      (p) => `${p.string}:${p.fret}`,
    );
    expect(blue.sort()).toEqual(['3:8', '5:6']);
    expect(S.BLUES_UP).toHaveLength(14);
  });

  it('le trait de blues passe par la note bleue, reste dans la gamme blues et finit sur la tonique', () => {
    const blues = scalePitchClasses(A, SCALES.blues);
    for (const pc of pcsOf(S.BLUES_LICK)) expect(blues.has(pc)).toBe(true);
    expect(pcsOf(S.BLUES_LICK).has(pitchClass(S.BLUE_NOTE))).toBe(true);
    expect(lastMidi(S.BLUES_LICK) % 12).toBe(pitchClass(A));
    expect(S.totalBeats(S.BLUES_LICK)).toBe(8);
    expect(S.barLines(S.BLUES_LICK, 4)).toHaveLength(1);
  });

  it('les 12 mesures du blues : I I I I IV IV I I V IV I V = La La La La Ré Ré La La Mi Ré La Mi', () => {
    expect(S.BLUES_12).toHaveLength(12);
    expect(S.BLUES_12.map((d) => formatNote(S.bluesRoot(d)))).toEqual([
      'La',
      'La',
      'La',
      'La',
      'Ré',
      'Ré',
      'La',
      'La',
      'Mi',
      'Ré',
      'La',
      'Mi',
    ]);
  });
});

describe('la grille Am – G – F – G', () => {
  it('les accords sont ceux de La mineur naturelle', () => {
    const minor = scalePitchClasses(A, SCALES.naturalMinor);
    for (const { id } of S.GRID_AM) {
      const c = COURSE_CHORDS[id];
      for (const x of chordNotes(c.root, CHORD_TYPES[c.type])) expect(minor.has(pitchClass(x)), `${id}`).toBe(true);
      expect(voicingMatches(c.voicing, c.root, CHORD_TYPES[c.type])).toBe(true);
    }
  });

  it('les notes de la gamme qui sont aussi dans l’accord : Am La-Do-Mi, G Sol-Ré, F La-Do', () => {
    expect(S.safeNotes('Am').map((x) => formatNote(x))).toEqual(['La', 'Do', 'Mi']);
    expect(S.safeNotes('G').map((x) => formatNote(x))).toEqual(['Sol', 'Ré']);
    expect(S.safeNotes('F').map((x) => formatNote(x))).toEqual(['La', 'Do']);
  });

  it('la piste d’écoute joue les notes exactes des doigtés, une mesure par accord', () => {
    const steps = S.gridSteps((id) => id);
    expect(steps).toHaveLength(4);
    expect(steps.map((s) => s.above)).toEqual(['Am', 'G', 'F', 'G']);
    expect(S.totalBeats(steps)).toBe(16);
    steps.forEach((s, i) => {
      const id = S.GRID_AM[i]!.id;
      expect(midis([s]).sort((a, b) => a - b)).toEqual(voicingMidi(COURSE_CHORDS[id].voicing));
    });
  });
});
