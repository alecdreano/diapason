import { type KeyMode, type Note, note } from '@/theory';
import { COURSE_CHORDS, type CourseChord } from './courseChords';

/** Accords et progressions du cours « Tes premiers accords ». Tout est vérifié par `tests/course-first.test.ts`. */

const E = note(2),
  F = note(3);

/** Accords qui manquent à `COURSE_CHORDS` (Mi majeur, Fa mini-barré, Fa maj7 sans barré). */
const EXTRA = {
  E: { id: 'E', root: E, type: 'major', voicing: { frets: [0, 2, 2, 1, 0, 0], fingers: [null, 2, 3, 1, null, null] } },
  /** Fa « mini-barré » : l'index couvre seulement les deux cordes aiguës. */
  Fmini: {
    id: 'Fmini',
    root: F,
    type: 'major',
    voicing: { frets: [null, null, 3, 2, 1, 1], fingers: [null, null, 3, 2, 1, 1], barre: { fret: 1, fromString: 2, toString: 1 } },
  },
  /** Fa maj7 : la version sans barré, un très bon palier. */
  Fmaj7: {
    id: 'Fmaj7',
    root: F,
    type: 'major7',
    voicing: { frets: [null, null, 3, 2, 1, 0], fingers: [null, null, 3, 2, 1, null] },
  },
} as const satisfies Record<string, CourseChord>;

export const FIRST_CHORDS = { ...COURSE_CHORDS, ...EXTRA } as const;
export type FirstChordId = keyof typeof FIRST_CHORDS;

export interface FirstProgression {
  id: string;
  /** Tonalité dans laquelle tous les accords sont diatoniques. */
  key: Note;
  mode: KeyMode;
  /** Un accord par mesure. */
  chords: readonly FirstChordId[];
  /** Degrés (chiffres romains) affichés. */
  romans: readonly string[];
  bpm: number;
}

const G = note(4),
  A = note(5);

export const FIRST_PROGRESSIONS: readonly FirstProgression[] = [
  { id: 'em-am', key: E, mode: 'minor', chords: ['Em', 'Am'], romans: ['i', 'iv'], bpm: 60 },
  { id: 'g-c', key: G, mode: 'major', chords: ['G', 'C'], romans: ['I', 'IV'], bpm: 60 },
  { id: 'g-c-d', key: G, mode: 'major', chords: ['G', 'C', 'G', 'D'], romans: ['I', 'IV', 'I', 'V'], bpm: 70 },
  { id: 'a-d-e', key: A, mode: 'major', chords: ['A', 'D', 'A', 'E'], romans: ['I', 'IV', 'I', 'V'], bpm: 70 },
  { id: 'g-d-em-c', key: G, mode: 'major', chords: ['G', 'D', 'Em', 'C'], romans: ['I', 'V', 'vi', 'IV'], bpm: 70 },
  { id: 'em-c-g-d', key: G, mode: 'major', chords: ['Em', 'C', 'G', 'D'], romans: ['vi', 'IV', 'I', 'V'], bpm: 70 },
];

export const progressionById = (id: string): FirstProgression => FIRST_PROGRESSIONS.find((p) => p.id === id)!;
