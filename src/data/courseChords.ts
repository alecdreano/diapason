import { type ChordTypeId, type Note, type Voicing, note } from '@/theory';

/** Accords utilisés comme exemples dans « Les bases ». Chaque doigté est vérifié par test contre la théorie. */
export interface CourseChord {
  id: string;
  root: Note;
  type: ChordTypeId;
  voicing: Voicing;
  /** Basse attendue (classe de hauteur), si ce n'est pas la fondamentale : accords renversés. */
  bass?: Note;
}

const C = note(0),
  D = note(1),
  E = note(2),
  F = note(3),
  G = note(4),
  A = note(5);

export const COURSE_CHORDS = {
  G: { id: 'G', root: G, type: 'major', voicing: { frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, null, null, null, 3] } },
  D: { id: 'D', root: D, type: 'major', voicing: { frets: [null, null, 0, 2, 3, 2], fingers: [null, null, null, 1, 3, 2] } },
  Em: { id: 'Em', root: E, type: 'minor', voicing: { frets: [0, 2, 2, 0, 0, 0], fingers: [null, 2, 3, null, null, null] } },
  Am: { id: 'Am', root: A, type: 'minor', voicing: { frets: [null, 0, 2, 2, 1, 0], fingers: [null, null, 2, 3, 1, null] } },
  A: { id: 'A', root: A, type: 'major', voicing: { frets: [null, 0, 2, 2, 2, 0], fingers: [null, null, 1, 2, 3, null] } },
  C: { id: 'C', root: C, type: 'major', voicing: { frets: [null, 3, 2, 0, 1, 0], fingers: [null, 3, 2, null, 1, null] } },
  C7: { id: 'C7', root: C, type: 'dominant7', voicing: { frets: [null, 3, 2, 3, 1, 0], fingers: [null, 3, 2, 4, 1, null] } },
  Cmaj7: { id: 'Cmaj7', root: C, type: 'major7', voicing: { frets: [null, 3, 2, 0, 0, 0], fingers: [null, 3, 2, null, null, null] } },
  Cm: {
    id: 'Cm',
    root: C,
    type: 'minor',
    voicing: { frets: [null, 3, 5, 5, 4, 3], fingers: [null, 1, 3, 4, 2, 1], barre: { fret: 3, fromString: 5, toString: 1 } },
  },
  F: {
    id: 'F',
    root: F,
    type: 'major',
    voicing: { frets: [1, 3, 3, 2, 1, 1], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 1, fromString: 6, toString: 1 } },
  },
  /** Do majeur barré, forme de Mi à la frette 8 : le diagramme n'affiche que la zone utile, avec « 8fr ». */
  C8: {
    id: 'C8',
    root: C,
    type: 'major',
    voicing: { frets: [8, 10, 10, 9, 8, 8], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 8, fromString: 6, toString: 1 } },
  },
  CoverE: {
    id: 'CoverE',
    root: C,
    type: 'major',
    bass: E,
    voicing: { frets: [0, 3, 2, 0, 1, 0], fingers: [null, 3, 2, null, 1, null] },
  },
  CoverG: {
    id: 'CoverG',
    root: C,
    type: 'major',
    bass: G,
    voicing: { frets: [3, 3, 2, 0, 1, 0], fingers: [4, 3, 2, null, 1, null] },
  },
  GoverB: {
    id: 'GoverB',
    root: G,
    type: 'major',
    bass: note(6),
    voicing: { frets: [null, 2, 0, 0, 0, 3], fingers: [null, 1, null, null, null, 2] },
  },
  DoverFs: {
    id: 'DoverFs',
    root: D,
    type: 'major',
    bass: note(3, 1),
    voicing: { frets: [2, 0, 0, 2, 3, 2] },
  },
} as const satisfies Record<string, CourseChord>;

export type CourseChordId = keyof typeof COURSE_CHORDS;
