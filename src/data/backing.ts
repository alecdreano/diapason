import {
  CHORD_TYPES,
  type ChordTypeId,
  INTERVALS,
  type Interval,
  type Note,
  chordSymbol,
  mod,
  pitchClass,
  transpose,
  type Notation,
  type ScaleId,
} from '@/theory';

/**
 * Backing track : données et logique pures (aucun son, aucun DOM).
 * Une grille = des mesures à 4 temps ; une mesure = 1 accord (4 temps) ou 2 accords (2 temps chacun).
 * Les accords sont écrits en demi-tons depuis la tonalité, donc transposables sans rien recalculer.
 */
export type StyleId = 'blues' | 'rock' | 'country' | 'reggae' | 'funk' | 'soul' | 'bossa' | 'jazz' | 'lofi' | 'ballad' | 'drone';
export type KeysTimbre = 'pad' | 'epiano';
export type BassKind = 'root' | 'third' | 'fifth' | 'sixth' | 'seventh' | 'octave' | 'approach';

export interface BassHit {
  step: number;
  kind: BassKind;
  /** Durée en pas. */
  len: number;
  vel: number;
}
export interface KeyHit {
  step: number;
  len: number;
  vel: number;
}

/** Un motif d'une mesure : `steps` pas (12 = triolets de croches, feeling swing ; 16 = doubles croches, feeling droit). */
export interface StyleDef {
  id: StyleId;
  steps: 12 | 16;
  bpm: number;
  bpmRange: readonly [number, number];
  /** Vélocités 0–1 par pas (0 = silence), tableaux de `steps` éléments ; absents = pas de cet instrument. */
  kick: readonly number[];
  snare: readonly number[];
  hat: readonly number[];
  ride?: readonly number[];
  rim?: readonly number[];
  /** Petites percussions : claquement de mains et shaker (même format que les autres motifs). */
  clap?: readonly number[];
  shaker?: readonly number[];
  bass: readonly BassHit[];
  keys: readonly KeyHit[];
  timbre: KeysTimbre;
  grid: GridId;
}

const z = (n: number, hits: Record<number, number>): number[] => Array.from({ length: n }, (_, i) => hits[i] ?? 0);

export const STYLES: Record<StyleId, StyleDef> = {
  blues: {
    id: 'blues',
    steps: 12,
    bpm: 84,
    bpmRange: [60, 130],
    kick: z(12, { 0: 0.8, 6: 0.7 }),
    snare: z(12, { 3: 0.7, 9: 0.7 }),
    hat: z(12, { 0: 0.5, 2: 0.3, 3: 0.5, 5: 0.3, 6: 0.5, 8: 0.3, 9: 0.5, 11: 0.3 }),
    bass: [
      { step: 0, kind: 'root', len: 3, vel: 0.9 },
      { step: 3, kind: 'third', len: 3, vel: 0.7 },
      { step: 6, kind: 'fifth', len: 3, vel: 0.75 },
      { step: 9, kind: 'sixth', len: 3, vel: 0.7 },
    ],
    keys: [{ step: 0, len: 12, vel: 0.7 }],
    timbre: 'epiano',
    grid: 'blues12',
  },
  rock: {
    id: 'rock',
    steps: 16,
    bpm: 100,
    bpmRange: [70, 160],
    kick: z(16, { 0: 0.9, 8: 0.8, 10: 0.5 }),
    snare: z(16, { 4: 0.8, 12: 0.8 }),
    hat: z(16, { 0: 0.5, 2: 0.35, 4: 0.5, 6: 0.35, 8: 0.5, 10: 0.35, 12: 0.5, 14: 0.35 }),
    bass: [0, 2, 4, 6, 8, 10, 12, 14].map((step) => ({ step, kind: 'root' as const, len: 2, vel: step % 4 === 0 ? 0.85 : 0.6 })),
    keys: [{ step: 0, len: 16, vel: 0.6 }],
    timbre: 'pad',
    grid: 'minorRock',
  },
  bossa: {
    id: 'bossa',
    steps: 16,
    bpm: 120,
    bpmRange: [80, 150],
    kick: z(16, { 0: 0.6, 6: 0.5, 8: 0.6, 14: 0.5 }),
    snare: z(16, {}),
    hat: z(16, { 0: 0.3, 2: 0.2, 4: 0.3, 6: 0.2, 8: 0.3, 10: 0.2, 12: 0.3, 14: 0.2 }),
    rim: z(16, { 0: 0.5, 3: 0.45, 6: 0.5, 10: 0.45, 12: 0.5 }),
    shaker: Array.from({ length: 16 }, (_, i) => (i % 4 === 0 ? 0.45 : i % 2 === 0 ? 0.3 : 0.2)),
    bass: [
      { step: 0, kind: 'root', len: 6, vel: 0.85 },
      { step: 6, kind: 'fifth', len: 2, vel: 0.65 },
      { step: 8, kind: 'root', len: 6, vel: 0.8 },
      { step: 14, kind: 'fifth', len: 2, vel: 0.6 },
    ],
    keys: [
      { step: 0, len: 2, vel: 0.6 },
      { step: 3, len: 2, vel: 0.5 },
      { step: 6, len: 2, vel: 0.5 },
      { step: 10, len: 2, vel: 0.55 },
      { step: 12, len: 2, vel: 0.5 },
    ],
    timbre: 'epiano',
    grid: 'iiVI',
  },
  jazz: {
    id: 'jazz',
    steps: 12,
    bpm: 120,
    bpmRange: [70, 220],
    kick: z(12, { 0: 0.18, 3: 0.18, 6: 0.18, 9: 0.18 }),
    snare: z(12, {}),
    hat: z(12, { 3: 0.35, 9: 0.35 }),
    ride: z(12, { 0: 0.6, 3: 0.55, 5: 0.35, 6: 0.6, 9: 0.55, 11: 0.35 }),
    bass: [
      { step: 0, kind: 'root', len: 3, vel: 0.85 },
      { step: 3, kind: 'third', len: 3, vel: 0.7 },
      { step: 6, kind: 'fifth', len: 3, vel: 0.7 },
      { step: 9, kind: 'approach', len: 3, vel: 0.7 },
    ],
    keys: [
      { step: 0, len: 3, vel: 0.6 },
      { step: 5, len: 3, vel: 0.5 },
    ],
    timbre: 'epiano',
    grid: 'iiVI',
  },
  funk: {
    id: 'funk',
    steps: 16,
    bpm: 98,
    bpmRange: [70, 130],
    kick: z(16, { 0: 0.9, 7: 0.6, 10: 0.7 }),
    snare: z(16, { 4: 0.8, 12: 0.8, 15: 0.25 }),
    shaker: Array.from({ length: 16 }, (_, i) => (i % 2 === 0 ? 0.3 : 0.2)),
    hat: z(16, {
      0: 0.5,
      1: 0.2,
      2: 0.4,
      3: 0.2,
      4: 0.5,
      5: 0.2,
      6: 0.4,
      7: 0.2,
      8: 0.5,
      9: 0.2,
      10: 0.4,
      11: 0.2,
      12: 0.5,
      13: 0.2,
      14: 0.4,
      15: 0.2,
    }),
    bass: [
      { step: 0, kind: 'root', len: 2, vel: 0.9 },
      { step: 3, kind: 'root', len: 1, vel: 0.6 },
      { step: 6, kind: 'fifth', len: 2, vel: 0.7 },
      { step: 10, kind: 'root', len: 2, vel: 0.8 },
      { step: 14, kind: 'seventh', len: 2, vel: 0.65 },
    ],
    keys: [
      { step: 2, len: 1, vel: 0.5 },
      { step: 6, len: 1, vel: 0.5 },
      { step: 11, len: 1, vel: 0.5 },
      { step: 14, len: 1, vel: 0.45 },
    ],
    timbre: 'epiano',
    grid: 'dorianVamp',
  },
  ballad: {
    id: 'ballad',
    steps: 16,
    bpm: 66,
    bpmRange: [48, 96],
    kick: z(16, { 0: 0.5, 10: 0.35 }),
    snare: z(16, {}),
    hat: z(16, { 0: 0.25, 2: 0.15, 4: 0.25, 6: 0.15, 8: 0.25, 10: 0.15, 12: 0.25, 14: 0.15 }),
    rim: z(16, { 12: 0.4 }),
    bass: [
      { step: 0, kind: 'root', len: 10, vel: 0.8 },
      { step: 10, kind: 'fifth', len: 6, vel: 0.55 },
    ],
    keys: [{ step: 0, len: 16, vel: 0.7 }],
    timbre: 'pad',
    grid: 'pop',
  },
  country: {
    id: 'country',
    steps: 16,
    bpm: 112,
    bpmRange: [80, 160],
    kick: z(16, { 0: 0.8, 8: 0.8 }),
    snare: z(16, { 4: 0.45, 12: 0.45 }),
    hat: z(16, { 0: 0.3, 2: 0.25, 4: 0.3, 6: 0.25, 8: 0.3, 10: 0.25, 12: 0.3, 14: 0.25 }),
    bass: [
      { step: 0, kind: 'root', len: 3, vel: 0.85 },
      { step: 4, kind: 'fifth', len: 3, vel: 0.65 },
      { step: 8, kind: 'root', len: 3, vel: 0.8 },
      { step: 12, kind: 'fifth', len: 3, vel: 0.65 },
    ],
    keys: [
      { step: 4, len: 2, vel: 0.55 },
      { step: 12, len: 2, vel: 0.55 },
    ],
    timbre: 'epiano',
    grid: 'oneFourFive',
  },
  reggae: {
    id: 'reggae',
    steps: 16,
    bpm: 76,
    bpmRange: [60, 100],
    kick: z(16, { 8: 0.8 }),
    snare: z(16, {}),
    hat: z(16, { 0: 0.3, 2: 0.2, 4: 0.3, 6: 0.2, 8: 0.3, 10: 0.2, 12: 0.3, 14: 0.2 }),
    rim: z(16, { 8: 0.55 }),
    shaker: Array.from({ length: 16 }, (_, i) => (i % 4 === 2 ? 0.5 : i % 2 === 0 ? 0.3 : 0)),
    bass: [
      { step: 0, kind: 'root', len: 5, vel: 0.85 },
      { step: 6, kind: 'root', len: 2, vel: 0.6 },
      { step: 8, kind: 'fifth', len: 3, vel: 0.7 },
      { step: 12, kind: 'root', len: 3, vel: 0.7 },
    ],
    keys: [2, 6, 10, 14].map((step) => ({ step, len: 1, vel: 0.6 })),
    timbre: 'epiano',
    grid: 'reggaeSkank',
  },
  soul: {
    id: 'soul',
    steps: 12,
    bpm: 62,
    bpmRange: [50, 84],
    kick: z(12, { 0: 0.7, 6: 0.55 }),
    snare: z(12, { 3: 0.55, 9: 0.55 }),
    clap: z(12, { 3: 0.4, 9: 0.4 }),
    hat: z(12, { 0: 0.3, 1: 0.12, 2: 0.12, 3: 0.3, 4: 0.12, 5: 0.12, 6: 0.3, 7: 0.12, 8: 0.12, 9: 0.3, 10: 0.12, 11: 0.12 }),
    bass: [
      { step: 0, kind: 'root', len: 5, vel: 0.85 },
      { step: 6, kind: 'root', len: 3, vel: 0.6 },
      { step: 9, kind: 'fifth', len: 3, vel: 0.65 },
    ],
    keys: [0, 3, 6, 9].map((step) => ({ step, len: 3, vel: 0.55 })),
    timbre: 'epiano',
    grid: 'fifties',
  },
  lofi: {
    id: 'lofi',
    steps: 16,
    bpm: 75,
    bpmRange: [60, 95],
    kick: z(16, { 0: 0.75, 7: 0.45, 10: 0.6 }),
    snare: z(16, { 4: 0.35, 12: 0.35 }),
    clap: z(16, { 4: 0.5, 12: 0.5 }),
    hat: z(16, { 0: 0.25, 2: 0.18, 4: 0.25, 6: 0.18, 8: 0.25, 10: 0.18, 12: 0.25, 14: 0.18 }),
    bass: [
      { step: 0, kind: 'root', len: 6, vel: 0.8 },
      { step: 10, kind: 'fifth', len: 4, vel: 0.6 },
    ],
    keys: [
      { step: 0, len: 6, vel: 0.7 },
      { step: 8, len: 8, vel: 0.5 },
    ],
    timbre: 'epiano',
    grid: 'lofi',
  },
  drone: {
    id: 'drone',
    steps: 16,
    bpm: 70,
    bpmRange: [40, 120],
    kick: z(16, {}),
    snare: z(16, {}),
    hat: z(16, {}),
    bass: [{ step: 0, kind: 'root', len: 16, vel: 0.75 }],
    keys: [{ step: 0, len: 16, vel: 0.75 }],
    timbre: 'pad',
    grid: 'droneMinor',
  },
};

export const STYLE_ORDER: readonly StyleId[] = [
  'blues',
  'rock',
  'country',
  'reggae',
  'funk',
  'soul',
  'bossa',
  'jazz',
  'lofi',
  'ballad',
  'drone',
];

export interface ChordSlot {
  /** Demi-tons au-dessus de la tonalité (0 = tonique). */
  semis: number;
  type: ChordTypeId;
}
/** 1 accord (4 temps) ou 2 accords (2 temps chacun). */
export type Bar = readonly ChordSlot[];

export type GridId =
  | 'blues12'
  | 'minorBlues'
  | 'iiVI'
  | 'turnaround'
  | 'minorIiVI'
  | 'andalusian'
  | 'dorianVamp'
  | 'mixoVamp'
  | 'pop'
  | 'minorRock'
  | 'droneMinor'
  | 'droneMajor'
  | 'blues8'
  | 'jazzBlues'
  | 'circle'
  | 'minorCircle'
  | 'oneFourFive'
  | 'fifties'
  | 'lofi'
  | 'lofiMinor'
  | 'reggaeSkank'
  | 'reggaeMinor'
  | 'funkDom'
  | 'aeolianVamp';

export interface GridDef {
  id: GridId;
  bars: readonly Bar[];
  /** Pour l'affichage et pour les conseils de gamme (plus tard) : la couleur générale de la grille. */
  mode: 'major' | 'minor';
  /** Les styles pour lesquels cette grille sonne juste (elle n'est proposée que pour eux). */
  styles: readonly StyleId[];
}

const c = (semis: number, type: ChordTypeId): ChordSlot => ({ semis, type });
const one = (semis: number, type: ChordTypeId): Bar => [c(semis, type)];

export const GRIDS: Record<GridId, GridDef> = {
  blues12: {
    id: 'blues12',
    mode: 'major',
    styles: ['blues', 'rock', 'country', 'soul', 'funk'],
    bars: [
      one(0, 'dominant7'),
      one(5, 'dominant7'),
      one(0, 'dominant7'),
      one(0, 'dominant7'),
      one(5, 'dominant7'),
      one(5, 'dominant7'),
      one(0, 'dominant7'),
      one(0, 'dominant7'),
      one(7, 'dominant7'),
      one(5, 'dominant7'),
      one(0, 'dominant7'),
      [c(0, 'dominant7'), c(7, 'dominant7')],
    ],
  },
  minorBlues: {
    id: 'minorBlues',
    mode: 'minor',
    styles: ['blues', 'rock', 'soul', 'funk', 'jazz', 'ballad'],
    bars: [
      one(0, 'minor7'),
      one(0, 'minor7'),
      one(0, 'minor7'),
      one(0, 'minor7'),
      one(5, 'minor7'),
      one(5, 'minor7'),
      one(0, 'minor7'),
      one(0, 'minor7'),
      one(8, 'dominant7'),
      one(7, 'dominant7'),
      one(0, 'minor7'),
      [c(0, 'minor7'), c(7, 'dominant7')],
    ],
  },
  iiVI: {
    id: 'iiVI',
    mode: 'major',
    styles: ['jazz', 'bossa', 'lofi', 'ballad'],
    bars: [one(2, 'minor7'), one(7, 'dominant7'), one(0, 'major7'), one(0, 'major7')],
  },
  turnaround: {
    id: 'turnaround',
    mode: 'major',
    styles: ['jazz', 'bossa', 'lofi', 'soul', 'ballad'],
    bars: [
      [c(0, 'major7'), c(9, 'minor7')],
      [c(2, 'minor7'), c(7, 'dominant7')],
      [c(0, 'major7'), c(9, 'minor7')],
      [c(2, 'minor7'), c(7, 'dominant7')],
    ],
  },
  minorIiVI: {
    id: 'minorIiVI',
    mode: 'minor',
    styles: ['jazz', 'bossa', 'lofi'],
    bars: [one(2, 'halfDiminished'), one(7, 'dominant7'), one(0, 'minor7'), one(0, 'minor7')],
  },
  andalusian: {
    id: 'andalusian',
    mode: 'minor',
    styles: ['rock', 'ballad', 'bossa', 'lofi', 'country', 'reggae'],
    bars: [one(0, 'minor'), one(10, 'major'), one(8, 'major'), one(7, 'major')],
  },
  dorianVamp: {
    id: 'dorianVamp',
    mode: 'minor',
    styles: ['funk', 'rock', 'soul', 'jazz', 'lofi'],
    bars: [one(0, 'minor7'), one(0, 'minor7'), one(5, 'dominant7'), one(0, 'minor7')],
  },
  mixoVamp: {
    id: 'mixoVamp',
    mode: 'major',
    styles: ['rock', 'country', 'reggae', 'blues'],
    bars: [one(0, 'major'), one(10, 'major'), one(5, 'major'), one(0, 'major')],
  },
  pop: {
    id: 'pop',
    mode: 'major',
    styles: ['rock', 'country', 'reggae', 'ballad'],
    bars: [one(0, 'major'), one(7, 'major'), one(9, 'minor'), one(5, 'major')],
  },
  minorRock: {
    id: 'minorRock',
    mode: 'minor',
    styles: ['rock', 'ballad', 'lofi'],
    bars: [one(0, 'minor'), one(8, 'major'), one(3, 'major'), one(10, 'major')],
  },
  blues8: {
    id: 'blues8',
    mode: 'major',
    styles: ['blues', 'country', 'soul'],
    bars: [
      one(0, 'dominant7'),
      one(7, 'dominant7'),
      one(5, 'dominant7'),
      one(5, 'dominant7'),
      one(0, 'dominant7'),
      one(7, 'dominant7'),
      one(0, 'dominant7'),
      one(7, 'dominant7'),
    ],
  },
  jazzBlues: {
    id: 'jazzBlues',
    mode: 'major',
    styles: ['jazz', 'blues'],
    bars: [
      one(0, 'dominant7'),
      one(5, 'dominant7'),
      one(0, 'dominant7'),
      one(0, 'dominant7'),
      one(5, 'dominant7'),
      one(5, 'dominant7'),
      one(0, 'dominant7'),
      [c(4, 'minor7'), c(9, 'dominant7')],
      one(2, 'minor7'),
      one(7, 'dominant7'),
      [c(0, 'dominant7'), c(9, 'dominant7')],
      [c(2, 'minor7'), c(7, 'dominant7')],
    ],
  },
  circle: {
    id: 'circle',
    mode: 'major',
    styles: ['jazz', 'bossa'],
    bars: [
      one(2, 'minor7'),
      one(7, 'dominant7'),
      one(0, 'major7'),
      one(5, 'major7'),
      one(11, 'halfDiminished'),
      one(4, 'dominant7'),
      one(9, 'minor7'),
      one(9, 'minor7'),
    ],
  },
  minorCircle: {
    id: 'minorCircle',
    mode: 'minor',
    styles: ['jazz', 'bossa'],
    bars: [
      one(0, 'minor7'),
      one(5, 'minor7'),
      one(10, 'dominant7'),
      one(3, 'major7'),
      one(8, 'major7'),
      one(2, 'halfDiminished'),
      one(7, 'dominant7'),
      one(0, 'minor7'),
    ],
  },
  oneFourFive: {
    id: 'oneFourFive',
    mode: 'major',
    styles: ['country', 'rock', 'reggae', 'blues'],
    bars: [one(0, 'major'), one(5, 'major'), one(0, 'major'), one(7, 'dominant7')],
  },
  fifties: {
    id: 'fifties',
    mode: 'major',
    styles: ['soul', 'ballad', 'country', 'rock'],
    bars: [one(0, 'major'), one(9, 'minor'), one(5, 'major'), one(7, 'major')],
  },
  lofi: {
    id: 'lofi',
    mode: 'major',
    styles: ['lofi', 'ballad', 'soul'],
    bars: [one(0, 'major7'), one(5, 'major7'), one(4, 'minor7'), one(9, 'minor7')],
  },
  lofiMinor: {
    id: 'lofiMinor',
    mode: 'minor',
    styles: ['lofi', 'ballad', 'soul'],
    bars: [one(0, 'minor7'), one(8, 'major7'), one(3, 'major7'), one(10, 'dominant7')],
  },
  reggaeSkank: {
    id: 'reggaeSkank',
    mode: 'major',
    styles: ['reggae'],
    bars: [one(0, 'major'), one(0, 'major'), one(5, 'major'), one(5, 'major')],
  },
  reggaeMinor: {
    id: 'reggaeMinor',
    mode: 'minor',
    styles: ['reggae'],
    bars: [one(0, 'minor'), one(0, 'minor'), one(5, 'minor'), one(7, 'dominant7')],
  },
  funkDom: {
    id: 'funkDom',
    mode: 'major',
    styles: ['funk', 'soul', 'blues'],
    bars: [one(0, 'dominant9'), one(0, 'dominant9'), one(5, 'dominant9'), one(0, 'dominant9')],
  },
  aeolianVamp: {
    id: 'aeolianVamp',
    mode: 'minor',
    styles: ['rock', 'ballad', 'lofi', 'soul', 'reggae', 'country'],
    bars: [one(0, 'minor'), one(10, 'major'), one(8, 'major'), one(10, 'major')],
  },
  droneMinor: { id: 'droneMinor', mode: 'minor', styles: ['drone', 'ballad'], bars: [one(0, 'minor7')] },
  droneMajor: { id: 'droneMajor', mode: 'major', styles: ['drone', 'ballad'], bars: [one(0, 'major7')] },
};

export const GRID_ORDER: readonly GridId[] = [
  'blues12',
  'blues8',
  'jazzBlues',
  'minorBlues',
  'oneFourFive',
  'fifties',
  'pop',
  'mixoVamp',
  'reggaeSkank',
  'reggaeMinor',
  'funkDom',
  'dorianVamp',
  'iiVI',
  'turnaround',
  'circle',
  'minorIiVI',
  'minorCircle',
  'lofi',
  'lofiMinor',
  'andalusian',
  'aeolianVamp',
  'minorRock',
  'droneMinor',
  'droneMajor',
];

/** Grilles proposées pour un style et un mode (de la plus emblématique à la plus rare), la grille habituelle du style d'abord. */
export function gridsFor(style: StyleId, mode: 'major' | 'minor'): GridId[] {
  const own = STYLES[style].grid;
  const list = GRID_ORDER.filter((g) => GRIDS[g].mode === mode && GRIDS[g].styles.includes(style));
  return list.sort((a, b) => Number(b === own) - Number(a === own));
}

/** Gammes conseillées par grille (la première est la plus sûre) : fondamentale en demi-tons depuis la tonalité. */
export interface ScaleTip {
  semis: number;
  scale: ScaleId;
}
const tip = (scale: ScaleId, semis = 0): ScaleTip => ({ semis, scale });
export const GRID_SCALES: Record<GridId, readonly ScaleTip[]> = {
  blues12: [tip('pentatonicMinor'), tip('blues'), tip('pentatonicMajor'), tip('mixolydian')],
  minorBlues: [tip('pentatonicMinor'), tip('blues'), tip('dorian'), tip('naturalMinor')],
  iiVI: [tip('major'), tip('pentatonicMajor')],
  turnaround: [tip('major'), tip('pentatonicMajor')],
  minorIiVI: [tip('harmonicMinor'), tip('naturalMinor')],
  andalusian: [tip('naturalMinor'), tip('pentatonicMinor'), tip('harmonicMinor')],
  dorianVamp: [tip('dorian'), tip('pentatonicMinor')],
  mixoVamp: [tip('mixolydian'), tip('pentatonicMajor')],
  pop: [tip('major'), tip('pentatonicMajor')],
  minorRock: [tip('naturalMinor'), tip('pentatonicMinor')],
  blues8: [tip('pentatonicMinor'), tip('blues'), tip('pentatonicMajor'), tip('mixolydian')],
  jazzBlues: [tip('blues'), tip('mixolydian'), tip('pentatonicMajor')],
  circle: [tip('major'), tip('pentatonicMajor')],
  minorCircle: [tip('naturalMinor'), tip('harmonicMinor'), tip('dorian')],
  oneFourFive: [tip('major'), tip('pentatonicMajor'), tip('mixolydian')],
  fifties: [tip('major'), tip('pentatonicMajor')],
  lofi: [tip('major'), tip('pentatonicMajor'), tip('lydian')],
  lofiMinor: [tip('naturalMinor'), tip('dorian'), tip('pentatonicMinor')],
  reggaeSkank: [tip('major'), tip('pentatonicMajor')],
  reggaeMinor: [tip('pentatonicMinor'), tip('naturalMinor'), tip('dorian')],
  funkDom: [tip('mixolydian'), tip('blues'), tip('pentatonicMajor')],
  aeolianVamp: [tip('naturalMinor'), tip('pentatonicMinor'), tip('dorian')],
  droneMinor: [tip('dorian'), tip('naturalMinor'), tip('pentatonicMinor'), tip('blues'), tip('phrygian')],
  droneMajor: [tip('major'), tip('lydian'), tip('pentatonicMajor'), tip('mixolydian')],
};

/** Bornes de tempo de l'outil (au-delà de la plage « jolie » du style : on laisse le choix). */
export const BACKING_BPM_MIN = 40;
export const BACKING_BPM_MAX = 220;
export const clampBackingBpm = (bpm: number): number => Math.min(BACKING_BPM_MAX, Math.max(BACKING_BPM_MIN, Math.round(bpm)));

// ───────────────────────────── Accords concrets ─────────────────────────────

const SEMIS_TO_INTERVAL: readonly Interval[] = [
  INTERVALS.P1,
  INTERVALS.m2,
  INTERVALS.M2,
  INTERVALS.m3,
  INTERVALS.M3,
  INTERVALS.P4,
  INTERVALS.d5,
  INTERVALS.P5,
  INTERVALS.m6,
  INTERVALS.M6,
  INTERVALS.m7,
  INTERVALS.M7,
];

/** Fondamentale d'un accord de la grille dans la tonalité donnée, orthographiée (Fa♯ pas Sol♭ si la tonalité est Si, etc.). */
export function slotRoot(key: Note, semis: number): Note {
  const root = transpose(key, SEMIS_TO_INTERVAL[mod(semis, 12)]!);
  return root;
}

export interface ConcreteChord {
  root: Note;
  pc: number;
  type: ChordTypeId;
  symbol: string;
}

export function concreteChord(key: Note, slot: ChordSlot, notation: Notation = 'fr'): ConcreteChord {
  const root = slotRoot(key, slot.semis);
  return { root, pc: pitchClass(root), type: slot.type, symbol: chordSymbol(root, CHORD_TYPES[slot.type], notation) };
}

/** Registre de la basse : de La1 (33) à Sol♯2 (44). */
const BASS_LOW = 33;
export const bassBase = (pc: number): number => BASS_LOW + mod(pc - BASS_LOW, 12);

/** Hauteur MIDI d'une note de basse ; « approach » = demi-ton sous la fondamentale de l'accord suivant. */
export function bassMidi(kind: BassKind, chord: { pc: number; type: ChordTypeId }, next: { pc: number }): number {
  const base = bassBase(chord.pc);
  const semis = CHORD_TYPES[chord.type].intervals.map((iv) => iv.semitones);
  const third = semis.find((s) => s === 3 || s === 4) ?? 0;
  const seventh = semis.find((s) => s === 10 || s === 11) ?? 12;
  switch (kind) {
    case 'root':
      return base;
    case 'third':
      return base + third;
    case 'fifth':
      return base + (semis.includes(6) && !semis.includes(7) ? 6 : 7);
    case 'sixth':
      return base + 9;
    case 'seventh':
      return base + seventh;
    case 'octave':
      return base + 12;
    case 'approach': {
      // demi-ton sous la fondamentale suivante, dans le registre de la basse
      const target = bassBase(next.pc) - 1;
      return target < BASS_LOW - 1 ? target + 12 : target;
    }
  }
}

/** Voicing du clavier : sans la fondamentale (la basse la joue), serré, entre Mi3 et Mi5. */
export function keysVoicing(chord: { pc: number; type: ChordTypeId }): number[] {
  const semis = CHORD_TYPES[chord.type].intervals.map((iv) => iv.semitones);
  const rootMidi = 48 + mod(chord.pc - 48, 12);
  let tones = semis.filter((s) => s !== 0);
  if (tones.length < 2) tones = semis; // power chord : on garde la fondamentale
  const midis = tones.map((s) => rootMidi + s);
  while (Math.max(...midis) > 76) midis.splice(0, midis.length, ...midis.map((m) => m - 12));
  return midis.sort((a, b) => a - b);
}

// ───────────────────────────── Plan de lecture ─────────────────────────────

export interface ResolvedSlot extends ConcreteChord {
  bass: readonly number[];
  keys: readonly number[];
}
export type ResolvedBar = readonly ResolvedSlot[];

/** Toutes les données utiles à la lecture, calculées une fois (le moteur ne connaît pas la théorie). */
export function resolveGrid(key: Note, bars: readonly Bar[], notation: Notation = 'fr'): ResolvedBar[] {
  const flat: ConcreteChord[] = bars.flatMap((b) => b.map((s) => concreteChord(key, s, notation)));
  let i = 0;
  return bars.map((b) =>
    b.map(() => {
      const chord = flat[i]!;
      const next = flat[(i + 1) % flat.length]!;
      i++;
      return { ...chord, bass: BASS_KINDS.map((k) => bassMidi(k, chord, next)), keys: keysVoicing(chord) };
    }),
  );
}

export const BASS_KINDS: readonly BassKind[] = ['root', 'third', 'fifth', 'sixth', 'seventh', 'octave', 'approach'];
export const bassFor = (slot: ResolvedSlot, kind: BassKind): number => slot.bass[BASS_KINDS.indexOf(kind)]!;

/** Quel accord (indice dans la mesure) sonne au pas donné. */
export const slotAt = (slots: number, step: number, steps: number): number => Math.min(slots - 1, Math.floor((step * slots) / steps));

/** Durée d'un pas en secondes. */
export const stepSeconds = (bpm: number, steps: number): number => (4 * 60) / bpm / steps;
