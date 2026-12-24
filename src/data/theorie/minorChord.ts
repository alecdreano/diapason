import { type ChordTypeId, type Note, type Voicing, note } from '@/theory';

/** Leçon témoin « L'accord mineur » (module Théorie). Doigtés ouverts vérifiés par test (`tests/theorie.test.ts`). */
export interface LessonChord {
  root: Note;
  type: ChordTypeId;
  voicing: Voicing;
}

const D = note(1),
  E = note(2),
  A = note(5);

export const MINOR_LESSON_CHORDS = {
  A: { root: A, type: 'major', voicing: { frets: [null, 0, 2, 2, 2, 0], fingers: [null, null, 1, 2, 3, null] } },
  Am: { root: A, type: 'minor', voicing: { frets: [null, 0, 2, 2, 1, 0], fingers: [null, null, 2, 3, 1, null] } },
  Em: { root: E, type: 'minor', voicing: { frets: [0, 2, 2, 0, 0, 0], fingers: [null, 2, 3, null, null, null] } },
  Dm: { root: D, type: 'minor', voicing: { frets: [null, null, 0, 2, 3, 1], fingers: [null, null, null, 2, 3, 1] } },
} as const satisfies Record<string, LessonChord>;

/** Fondamentale jouée par le schéma « recette » : La grave (La2). */
export const RECIPE_ROOT = A;
export const RECIPE_ROOT_MIDI = 45;

/** Questions « sur le manche » : trouver la tierce mineure de ces fondamentales. */
export const THIRD_ROOTS: readonly Note[] = [A, E, D];
