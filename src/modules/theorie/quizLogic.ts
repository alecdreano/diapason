import { COMMON_ROOTS, INTERVALS, type Note, mod, midiAt, pitchClass, transpose, type FretPosition } from '@/theory';

/** Logique pure des exercices du module Théorie. */
export type Quality = 'major' | 'minor';

export interface EarRound {
  root: Note;
  quality: Quality;
}

export const EAR_ROUNDS = 5;
export const EAR_PASS = 4;

/** `rounds` accords à reconnaître : les deux qualités sont toujours présentes, l'ordre et les fondamentales tirés au sort. */
export function makeEarRounds(rounds = EAR_ROUNDS, rng: () => number = Math.random): EarRound[] {
  const qualities: Quality[] = Array.from({ length: rounds }, () => (rng() < 0.5 ? 'major' : 'minor'));
  if (rounds > 1 && qualities.every((q) => q === qualities[0])) {
    qualities[Math.floor(rng() * rounds)] = qualities[0] === 'major' ? 'minor' : 'major';
  }
  return qualities.map((quality) => ({ quality, root: COMMON_ROOTS[Math.floor(rng() * COMMON_ROOTS.length)]! }));
}

export const minorThirdOf = (root: Note): Note => transpose(root, INTERVALS.m3);

/** La case touchée donne-t-elle la tierce mineure de `root` (à n'importe quelle octave) ? */
export const isMinorThird = (pos: FretPosition, root: Note): boolean =>
  mod(midiAt(pos.string, pos.fret), 12) === pitchClass(minorThirdOf(root));
