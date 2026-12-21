import { describe, expect, it } from 'vitest';
import {
  INTERVAL_BY_SEMITONES,
  NAMING_EXAMPLES,
  SELECTOR_START,
  SHAPE_EXAMPLES,
  TRIAD_AM,
  TRIAD_C,
  intervalForSemitones,
  intervalPosition,
  intervalSteps,
  targetNote,
  triadSteps,
} from '@/data/courseIntervals';
import { INTERVAL_LESSONS } from '@/data/intervalLessons';
import { MAX_FRET, STRING_NUMBERS, formatNote, intervalName, intervalNameFr, midiAt, note, pitchClass, transpose } from '@/theory';

describe('INTERVAL_BY_SEMITONES', () => {
  it('chaque intervalle porte le bon nombre de demi-tons', () => {
    INTERVAL_BY_SEMITONES.forEach((iv, i) => expect(iv.semitones).toBe(i));
    expect(INTERVAL_BY_SEMITONES).toHaveLength(13);
  });
  it('noms attendus', () => {
    expect(INTERVAL_BY_SEMITONES.map(intervalName)).toEqual(['P1', 'm2', 'M2', 'm3', 'M3', 'P4', 'A4', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8']);
    expect(intervalNameFr(intervalForSemitones(4))).toBe('Tierce majeure');
  });
  it('refuse hors 0–12', () => {
    expect(() => intervalForSemitones(13)).toThrow();
  });
});

describe('intervalPosition', () => {
  it('hauteur exacte, frette 0..12 et nom correct depuis chaque case de départ', () => {
    for (const s of STRING_NUMBERS) {
      for (let f = 0; f <= MAX_FRET; f++) {
        for (let semi = 0; semi <= 12; semi++) {
          const p = intervalPosition({ string: s, fret: f }, semi);
          if (!p) continue;
          expect(midiAt(p.target.string, p.target.fret)).toBe(midiAt(s, f) + semi);
          expect(p.targetMidi).toBe(p.startMidi + semi);
          expect(p.target.fret).toBeGreaterThanOrEqual(0);
          expect(p.target.fret).toBeLessThanOrEqual(MAX_FRET);
          expect(p.interval.semitones).toBe(semi);
          expect(p.name).toBe(intervalName(INTERVAL_BY_SEMITONES[semi]!));
        }
      }
    }
  });
  it('reste sur la même corde quand c’est possible', () => {
    const p = intervalPosition({ string: 5, fret: 3 }, 4)!;
    expect(p.target).toEqual({ string: 5, fret: 7 });
    expect(p.name).toBe('M3');
  });
  it('change de corde quand la frette dépasserait 12', () => {
    const p = intervalPosition({ string: 5, fret: 10 }, 7)!;
    expect(p.target.string).toBe(4);
    expect(p.targetMidi).toBe(midiAt(5, 10) + 7);
  });
  it('renvoie null si la note est hors du manche', () => {
    expect(intervalPosition({ string: 1, fret: 12 }, 5)).toBeNull();
  });
  it('le sélecteur (Ré à vide) reste sur la corde 4, frette = demi-tons', () => {
    for (let semi = 0; semi <= 12; semi++) {
      const p = intervalPosition(SELECTOR_START, semi)!;
      expect(p.target).toEqual({ string: 4, fret: semi });
    }
  });
  it('orthographe de la note d’arrivée', () => {
    const re = note(1);
    expect(formatNote(targetNote(re, 4))).toBe('Fa♯');
    expect(formatNote(targetNote(re, 3))).toBe('Fa');
    expect(formatNote(targetNote(re, 7))).toBe('La');
    expect(formatNote(targetNote(re, 10))).toBe('Do');
  });
});

describe('formes sur le manche', () => {
  it('chaque exemple tombe sur la corde annoncée avec la bonne hauteur', () => {
    for (const ex of SHAPE_EXAMPLES) {
      const p = intervalPosition(ex.start, ex.semitones, { string: ex.string })!;
      expect(p).not.toBeNull();
      expect(p.target.string).toBe(ex.string);
      expect(p.targetMidi - p.startMidi).toBe(ex.semitones);
    }
  });
  it('cordes voisines : 5 demi-tons à même frette, sauf Sol→Si (4 demi-tons)', () => {
    for (const s of [6, 5, 4, 2] as const) {
      expect(midiAt((s - 1) as 5, 0) - midiAt(s, 0)).toBe(5);
    }
    expect(midiAt(2, 0) - midiAt(3, 0)).toBe(4);
  });
  it('octave : même nom de note ; quinte et quarte ont l’intervalle attendu', () => {
    const oct = intervalPosition({ string: 6, fret: 0 }, 12, { string: 4 })!;
    expect(oct.target).toEqual({ string: 4, fret: 2 });
    expect(oct.name).toBe('P8');
    const fifth = intervalPosition({ string: 6, fret: 0 }, 7, { string: 5 })!;
    expect(fifth.target).toEqual({ string: 5, fret: 2 });
  });
});

describe('intervalSteps', () => {
  it('mélodique : deux colonnes ; harmonique : une colonne à deux notes', () => {
    const p = intervalPosition({ string: 4, fret: 0 }, 7)!;
    expect(intervalSteps(p, 'melodic').map((s) => s.notes.length)).toEqual([1, 1]);
    expect(intervalSteps(p, 'harmonic').map((s) => s.notes.length)).toEqual([2]);
  });
});

describe('tierces superposées', () => {
  const midis = (t: typeof TRIAD_C) => t.map((p) => midiAt(p.string, p.fret));
  it('Do majeur = tierce majeure puis tierce mineure', () => {
    const [a, b, c] = midis(TRIAD_C) as [number, number, number];
    expect([b - a, c - b]).toEqual([4, 3]);
    expect(c - a).toBe(7);
    expect(pitchClass(note(0))).toBe(a % 12);
  });
  it('La mineur = tierce mineure puis tierce majeure', () => {
    const [a, b, c] = midis(TRIAD_AM) as [number, number, number];
    expect([b - a, c - b]).toEqual([3, 4]);
    expect(a % 12).toBe(pitchClass(note(5)));
  });
  it('arpège puis accord plaqué', () => {
    expect(triadSteps(TRIAD_C).map((s) => s.notes.length)).toEqual([1, 1, 1, 3]);
  });
});

describe('comptage des degrés', () => {
  it('la lettre d’arrivée correspond au degré compté', () => {
    for (const ex of NAMING_EXAMPLES) {
      expect(transpose(ex.from, { degree: ex.degree, semitones: ex.semitones }).letter).toBe(ex.to.letter);
    }
  });
});

describe('Mi–Fa et Si–Do', () => {
  it('sont des demi-tons', () => {
    expect(midiAt(1, 1) - midiAt(1, 0)).toBe(1); // Mi4 → Fa4
    expect(midiAt(2, 1) - midiAt(2, 0)).toBe(1); // Si3 → Do4
  });
});

describe('INTERVAL_LESSONS (leçon « à l’oreille »)', () => {
  it('couvre les intervalles de 1 à 12 demi-tons avec au moins un morceau-repère', () => {
    const semis = new Set(INTERVAL_LESSONS.map((l) => l.interval.semitones));
    for (let s = 1; s <= 12; s++) expect(semis.has(s)).toBe(true);
    for (const l of INTERVAL_LESSONS) expect(l.examples.length).toBeGreaterThan(0);
  });
});
