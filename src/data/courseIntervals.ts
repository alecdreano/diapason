import {
  INTERVALS,
  type FretPosition,
  type Interval,
  type Note,
  type StringNumber,
  intervalName,
  intervalNameFr,
  midiAt,
  note,
  positionsOfMidi,
  transpose,
} from '@/theory';
import type { TabStep } from './tablature';
import type { L10n } from '@/i18n/locale';

/**
 * Données et calculs du cours « Les intervalles ». Tout vient de `src/theory` : ici, on ne fait que choisir
 * où jouer l'intervalle sur le manche.
 */

/** L'intervalle « de référence » choisi pour chaque nombre de demi-tons (0 à 12). 6 = triton (quarte augmentée). */
export const INTERVAL_BY_SEMITONES: readonly Interval[] = [
  INTERVALS.P1,
  INTERVALS.m2,
  INTERVALS.M2,
  INTERVALS.m3,
  INTERVALS.M3,
  INTERVALS.P4,
  INTERVALS.A4,
  INTERVALS.P5,
  INTERVALS.m6,
  INTERVALS.M6,
  INTERVALS.m7,
  INTERVALS.M7,
  INTERVALS.P8,
];

export const intervalForSemitones = (semitones: number): Interval => {
  const iv = INTERVAL_BY_SEMITONES[semitones];
  if (!iv) throw new Error(`Intervalle hors 0 à 12 demi-tons : ${semitones}`);
  return iv;
};

/** Où tombe la note d'arrivée, et comment s'appelle l'intervalle. */
export interface IntervalPosition {
  /** Note de départ. */
  start: FretPosition;
  startMidi: number;
  /** Note d'arrivée sur le manche. */
  target: FretPosition;
  targetMidi: number;
  interval: Interval;
  /** « M3 », « P5 »… */
  name: string;
  /** « Tierce majeure »… */
  nameFr: string;
}

/**
 * Position de la note située `semitones` demi-tons au-dessus de `start`.
 * Par défaut on choisit la corde la plus proche de celle de départ (la même si la frette reste ≤ 12),
 * puis la frette la plus basse ; `string` force la corde d'arrivée. Renvoie `null` si aucune position n'existe (frettes 0 à 12).
 */
export function intervalPosition(start: FretPosition, semitones: number, opts: { string?: StringNumber } = {}): IntervalPosition | null {
  const interval = intervalForSemitones(semitones);
  const startMidi = midiAt(start.string, start.fret);
  const targetMidi = startMidi + semitones;
  const candidates = positionsOfMidi(targetMidi).filter((p) => opts.string === undefined || p.string === opts.string);
  candidates.sort((a, b) => Math.abs(a.string - start.string) - Math.abs(b.string - start.string) || a.fret - b.fret);
  const target = candidates[0];
  if (!target) return null;
  return { start, startMidi, target, targetMidi, interval, name: intervalName(interval), nameFr: intervalNameFr(interval) };
}

/** Note d'arrivée, correctement orthographiée (Do + tierce majeure = Mi ; Do + tierce mineure = Mi♭). */
export const targetNote = (root: Note, semitones: number): Note => transpose(root, intervalForSemitones(semitones));

export type PlayMode = 'melodic' | 'harmonic';

/** Tablature d'un intervalle : deux colonnes (mélodique) ou une colonne à deux notes (harmonique). */
export function intervalSteps(pos: IntervalPosition, mode: PlayMode): TabStep[] {
  const a = { string: pos.start.string, fret: pos.start.fret };
  const b = { string: pos.target.string, fret: pos.target.fret };
  return mode === 'melodic'
    ? [
        { notes: [a], beats: 1 },
        { notes: [b], beats: 1 },
      ]
    : [{ notes: [a, b], beats: 2 }];
}

/** Départ du sélecteur de la leçon 4 : Ré3 à vide (corde 4) ; tous les intervalles de 0 à 12 demi-tons tombent alors sur la même corde. */
export const SELECTOR_START: FretPosition = { string: 4, fret: 0 };
export const SELECTOR_ROOT: Note = note(1); // Ré

/** Exemples de la leçon « formes sur le manche » : départ, demi-tons, corde d'arrivée forcée. */
export interface ShapeExample {
  id: string;
  label: L10n;
  start: FretPosition;
  semitones: number;
  string: StringNumber;
}
export const SHAPE_EXAMPLES: readonly ShapeExample[] = [
  {
    id: 'fourth',
    label: { fr: 'Quarte juste : La → Ré, à vide', en: 'Perfect fourth: A → D, open strings' },
    start: { string: 5, fret: 0 },
    semitones: 5,
    string: 4,
  },
  {
    id: 'fourth-gb',
    label: { fr: 'Quarte juste : Ré → Sol, à vide', en: 'Perfect fourth: D → G, open strings' },
    start: { string: 4, fret: 0 },
    semitones: 5,
    string: 3,
  },
  {
    id: 'third-gb',
    label: { fr: 'Tierce majeure : Sol → Si, 4 demi-tons', en: 'Major third: G → B, 4 semitones' },
    start: { string: 3, fret: 0 },
    semitones: 4,
    string: 2,
  },
  {
    id: 'fifth',
    label: { fr: 'Quinte juste : corde voisine, deux frettes plus haut', en: 'Perfect fifth: next string, two frets higher' },
    start: { string: 6, fret: 0 },
    semitones: 7,
    string: 5,
  },
  {
    id: 'octave',
    label: { fr: 'Octave : deux cordes plus loin, deux frettes plus haut', en: 'Octave: two strings over, two frets higher' },
    start: { string: 6, fret: 0 },
    semitones: 12,
    string: 4,
  },
];

/** Superposition de tierces : Do majeur (Do-Mi-Sol) et La mineur (La-Do-Mi), hauteurs MIDI de la tablature de la leçon 6. */
export const TRIAD_C: readonly FretPosition[] = [
  { string: 5, fret: 3 },
  { string: 4, fret: 2 },
  { string: 3, fret: 0 },
];
export const TRIAD_AM: readonly FretPosition[] = [
  { string: 3, fret: 2 },
  { string: 2, fret: 1 },
  { string: 1, fret: 0 },
];

/** Arpège montant puis accord plaqué à partir de positions. */
export function triadSteps(triad: readonly FretPosition[]): TabStep[] {
  return [
    ...triad.map((p): TabStep => ({ notes: [{ string: p.string, fret: p.fret }], beats: 1 })),
    { notes: triad.map((p) => ({ string: p.string, fret: p.fret })), beats: 2 },
  ];
}

/** Exemples de comptage des degrés (leçon 3) : lettre de départ + degré → lettre d'arrivée. */
export const NAMING_EXAMPLES: readonly { from: Note; degree: number; semitones: number; to: Note }[] = [
  { from: note(0), degree: 3, semitones: 4, to: note(2) },
  { from: note(0), degree: 5, semitones: 7, to: note(4) },
  { from: note(0), degree: 4, semitones: 5, to: note(3) },
  { from: note(0), degree: 6, semitones: 9, to: note(5) },
];
