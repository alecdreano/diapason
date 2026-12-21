import { type Accidental, type Letter, type Note, note } from '@/theory';

/** Fondamentales choisissables : une lettre (Do… Si) et une altération (♭, ♮, ♯). */
export const LETTERS: readonly Letter[] = [0, 1, 2, 3, 4, 5, 6];

/** Altérations proposées par lettre : on évite Do♭, Mi♯, Fa♭ et Si♯ (noms rares de notes déjà existantes). */
const ALLOWED: Record<Letter, readonly Accidental[]> = {
  0: [0, 1],
  1: [-1, 0, 1],
  2: [-1, 0],
  3: [0, 1],
  4: [-1, 0, 1],
  5: [-1, 0, 1],
  6: [-1, 0],
};

export const allowedAccidentals = (letter: Letter): readonly Accidental[] => ALLOWED[letter];

/** Fondamentale pour une lettre et une altération ; retombe sur le naturel si la combinaison n'est pas proposée. */
export function rootFor(letter: Letter, accidental: Accidental): Note {
  return note(letter, ALLOWED[letter].includes(accidental) ? accidental : 0);
}
