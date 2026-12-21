import { type Accidental, type Letter, type Note, LETTER_PITCH_CLASS, mod, pitchClass } from './notes';

/**
 * Un intervalle = un numéro (degré, 1 = unisson … 8 = octave) + un nombre de demi-tons.
 * Les deux ensemble donnent sa qualité (juste, majeur, mineur, augmenté, diminué)
 * et permettent d'orthographier correctement la note d'arrivée.
 */
export interface Interval {
  readonly degree: number;
  readonly semitones: number;
}
const i = (degree: number, semitones: number): Interval => ({ degree, semitones });

export const INTERVALS = {
  P1: i(1, 0),
  m2: i(2, 1),
  M2: i(2, 2),
  A2: i(2, 3),
  m3: i(3, 3),
  M3: i(3, 4),
  P4: i(4, 5),
  A4: i(4, 6),
  d5: i(5, 6),
  P5: i(5, 7),
  A5: i(5, 8),
  m6: i(6, 8),
  M6: i(6, 9),
  d7: i(7, 9),
  m7: i(7, 10),
  M7: i(7, 11),
  P8: i(8, 12),
  m9: i(9, 13),
  M9: i(9, 14),
} as const;

const MAJOR_SCALE_SEMITONES = [0, 2, 4, 5, 7, 9, 11];
const PERFECT_DEGREES = new Set([1, 4, 5]);

/** Écart (en demi-tons) entre l'intervalle et le même degré de la gamme majeure — gère les degrés > 7 (9 = 2 + octave). */
function offsetFromMajor(iv: Interval): { diff: number; simpleDegree: number } {
  if (!Number.isInteger(iv.degree) || iv.degree < 1) throw new Error(`Degré hors limites : ${iv.degree}`);
  const simpleDegree = ((iv.degree - 1) % 7) + 1;
  const octaves = Math.floor((iv.degree - 1) / 7);
  return { diff: iv.semitones - (MAJOR_SCALE_SEMITONES[simpleDegree - 1]! + 12 * octaves), simpleDegree };
}

/** Note atteinte en montant de `interval` depuis `root`, avec l'orthographe correcte. */
export function transpose(root: Note, interval: Interval): Note {
  const letter = ((root.letter + interval.degree - 1) % 7) as Letter;
  const target = mod(pitchClass(root) + interval.semitones, 12);
  const accidental = mod(target - LETTER_PITCH_CLASS[letter] + 6, 12) - 6;
  if (accidental < -2 || accidental > 2) throw new Error('Altération au-delà du double dièse/bémol');
  return { letter, accidental: accidental as Accidental };
}

export type IntervalQuality = 'perfect' | 'major' | 'minor' | 'augmented' | 'diminished';

export function intervalQuality(iv: Interval): IntervalQuality {
  const { diff, simpleDegree } = offsetFromMajor(iv);
  if (PERFECT_DEGREES.has(simpleDegree)) return diff === 0 ? 'perfect' : diff > 0 ? 'augmented' : 'diminished';
  return diff === 0 ? 'major' : diff === -1 ? 'minor' : diff > 0 ? 'augmented' : 'diminished';
}

const QUALITY_SYMBOL: Record<IntervalQuality, string> = { perfect: 'P', major: 'M', minor: 'm', augmented: 'A', diminished: 'd' };
/** Nom court : « P5 », « m3 », « M7 », « d5 »… */
export const intervalName = (iv: Interval): string => `${QUALITY_SYMBOL[intervalQuality(iv)]}${iv.degree}`;

/** Degré tel qu'on le lit dans une gamme : « 1 », « ♭3 », « ♭5 », « 7 »… (par rapport à la gamme majeure). */
export function degreeLabel(iv: Interval): string {
  const { diff } = offsetFromMajor(iv);
  return (diff < 0 ? '♭'.repeat(-diff) : diff > 0 ? '♯'.repeat(diff) : '') + iv.degree;
}

/** Degré « simple » d'un intervalle, de 1 (fondamentale) à 7 : la neuvième compte pour une seconde, la onzième pour une quarte, la treizième pour une sixte, l'octave pour une fondamentale. Sert à colorer les notes. */
export function simpleDegree(iv: Interval): number {
  if (!Number.isInteger(iv.degree) || iv.degree < 1) throw new Error(`Degré hors limites : ${iv.degree}`);
  return ((iv.degree - 1) % 7) + 1;
}

const DEGREE_NAME_FR: Record<number, string> = {
  1: 'Unisson',
  2: 'Seconde',
  3: 'Tierce',
  4: 'Quarte',
  5: 'Quinte',
  6: 'Sixte',
  7: 'Septième',
  8: 'Octave',
  9: 'Neuvième',
};
const QUALITY_FR: Record<IntervalQuality, string> = {
  perfect: 'juste',
  major: 'majeure',
  minor: 'mineure',
  augmented: 'augmentée',
  diminished: 'diminuée',
};

/** Nom complet en français : « Tierce mineure », « Quinte juste », « Octave », « Quarte augmentée »… */
export function intervalNameFr(iv: Interval): string {
  const degree = DEGREE_NAME_FR[iv.degree];
  if (!degree) throw new Error(`Degré sans nom : ${iv.degree}`);
  const quality = intervalQuality(iv);
  return quality === 'perfect' && (iv.degree === 1 || iv.degree === 8) ? degree : `${degree} ${QUALITY_FR[quality]}`;
}

/** Note atteinte en DESCENDANT de `interval` depuis `root` (ex. Do moins une tierce majeure = La♭). */
export function transposeDown(root: Note, interval: Interval): Note {
  const letter = mod(root.letter - (interval.degree - 1), 7) as Letter;
  const target = mod(pitchClass(root) - interval.semitones, 12);
  const accidental = mod(target - LETTER_PITCH_CLASS[letter] + 6, 12) - 6;
  if (accidental < -2 || accidental > 2) throw new Error('Altération au-delà du double dièse/bémol');
  return { letter, accidental: accidental as Accidental };
}
