import { SCALES, scaleTones } from './scales';
import { type ChordTypeId, CHORD_TYPES, chordSymbol } from './chords';
import { COMMON_ROOTS, type Note, type Notation, mod, pitchClass } from './notes';

export type KeyMode = 'major' | 'minor';
export type Quality = ChordTypeId;
export type HarmonicFunction = 'tonic' | 'subdominant' | 'dominant';

export interface DiatonicChord {
  /** 0 à 6. */
  degree: number;
  roman: string;
  root: Note;
  quality: Quality;
  type: ChordTypeId;
  fn: HarmonicFunction;
}

const MAJOR_TRIADS: Quality[] = ['major', 'minor', 'minor', 'major', 'major', 'minor', 'diminished'];
const MAJOR_SEVENTHS: Quality[] = ['major7', 'minor7', 'minor7', 'major7', 'dominant7', 'minor7', 'halfDiminished'];
const MINOR_TRIADS: Quality[] = ['minor', 'diminished', 'major', 'minor', 'minor', 'major', 'major'];
const MINOR_SEVENTHS: Quality[] = ['minor7', 'halfDiminished', 'major7', 'minor7', 'minor7', 'major7', 'dominant7'];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const FUNCTIONS: Record<KeyMode, HarmonicFunction[]> = {
  major: ['tonic', 'subdominant', 'tonic', 'subdominant', 'dominant', 'tonic', 'dominant'],
  minor: ['tonic', 'subdominant', 'tonic', 'subdominant', 'dominant', 'subdominant', 'dominant'],
};

const isMinorish = (q: Quality) => q === 'minor' || q === 'minor7' || q === 'diminished' || q === 'halfDiminished';
const SUFFIX_ROMAN: Partial<Record<Quality, string>> = {
  diminished: '°',
  halfDiminished: 'ø',
  dominant7: '7',
  major7: 'maj7',
  minor7: '7',
};

export function romanNumeral(degree: number, quality: Quality, mode: KeyMode, sevenths: boolean): string {
  const base = isMinorish(quality) ? ROMAN[degree]!.toLowerCase() : ROMAN[degree]!;
  // Les triades ne portent que le « ° » ; en septièmes, le suffixe complet.
  if (!sevenths) return quality === 'diminished' ? base + '°' : base;
  void mode;
  return base + (SUFFIX_ROMAN[quality] ?? '');
}

/** Les 7 accords d'une tonalité (triades ou accords de septième), orthographiés selon la gamme. */
export function diatonicChords(keyRoot: Note, mode: KeyMode, sevenths = false): DiatonicChord[] {
  const tones = scaleTones(keyRoot, mode === 'major' ? SCALES.major : SCALES.naturalMinor);
  const qualities = mode === 'major' ? (sevenths ? MAJOR_SEVENTHS : MAJOR_TRIADS) : sevenths ? MINOR_SEVENTHS : MINOR_TRIADS;
  return tones.map((t, degree) => {
    const quality = qualities[degree]!;
    return {
      degree,
      roman: romanNumeral(degree, quality, mode, sevenths),
      root: t.note,
      quality,
      type: quality,
      fn: FUNCTIONS[mode][degree]!,
    };
  });
}

export function diatonicSymbol(c: DiatonicChord, notation: Notation = 'fr'): string {
  return chordSymbol(c.root, CHORD_TYPES[c.type], notation);
}

export const FUNCTION_NAME: Record<HarmonicFunction, string> = {
  tonic: 'Repos (tonique)',
  subdominant: 'Mouvement (sous-dominante)',
  dominant: 'Tension (dominante)',
};

// ---------- Progressions classiques ----------
export interface Progression {
  id: string;
  name: string;
  mode: KeyMode;
  /** Degrés (0 = I) mesure par mesure. */
  degrees: readonly number[];
  /** Impose ce type à tous les accords (blues : tout en septième). */
  forceType?: ChordTypeId;
  /** Remplace le type d'accord de certains degrés (cadence andalouse : V majeur au lieu de v mineur). */
  overrides?: Partial<Record<number, ChordTypeId>>;
  note: string;
}

export const PROGRESSIONS: readonly Progression[] = [
  {
    id: 'pop',
    name: 'I – V – vi – IV',
    mode: 'major',
    degrees: [0, 4, 5, 3],
    note: 'La grille pop par excellence : des centaines de tubes tiennent dessus.',
  },
  {
    id: 'three',
    name: 'I – IV – V',
    mode: 'major',
    degrees: [0, 3, 4, 0],
    note: 'Les trois accords de base du folk, du rock et du blues.',
  },
  {
    id: 'fifties',
    name: 'I – vi – IV – V',
    mode: 'major',
    degrees: [0, 5, 3, 4],
    note: 'La grille des années 50 : doo-wop et rock’n’roll.',
  },
  {
    id: 'iivi',
    name: 'ii – V – I',
    mode: 'major',
    degrees: [1, 4, 0, 0],
    note: 'L’enchaînement du jazz : sous-dominante, tension, résolution.',
  },
  {
    id: 'blues',
    name: 'Blues en 12 mesures',
    mode: 'major',
    degrees: [0, 0, 0, 0, 3, 3, 0, 0, 4, 3, 0, 4],
    forceType: 'dominant7',
    note: 'La forme de base du blues, ici avec des accords de septième.',
  },
  {
    id: 'minor-pop',
    name: 'i – VI – III – VII',
    mode: 'minor',
    degrees: [0, 5, 2, 6],
    note: 'La grille pop/rock en mineur, dramatique et ample.',
  },
  {
    id: 'andalusian',
    name: 'i – VII – VI – V',
    mode: 'minor',
    degrees: [0, 6, 5, 4],
    overrides: { 4: 'major' },
    note: 'La cadence andalouse : flamenco et rock sombre.',
  },
  { id: 'minor-three', name: 'i – iv – v – i', mode: 'minor', degrees: [0, 3, 4, 0], note: 'Les trois accords du mineur naturel.' },
];

export interface ProgressionChord {
  root: Note;
  type: ChordTypeId;
  roman: string;
  symbol: string;
}

export function progressionChords(keyRoot: Note, prog: Progression, notation: Notation = 'fr'): ProgressionChord[] {
  const diatonic = diatonicChords(keyRoot, prog.mode, false);
  return prog.degrees.map((d) => {
    const c = diatonic[d]!;
    const type = prog.forceType ?? prog.overrides?.[d] ?? c.type;
    const roman = prog.forceType ? ROMAN[d]! + '7' : prog.overrides?.[d] === 'major' ? ROMAN[d]! : c.roman;
    const symbol = chordSymbol(c.root, CHORD_TYPES[type], notation);
    return { root: c.root, type, roman, symbol };
  });
}

// ---------- Capodastre ----------
/** Fondamentale de la forme à jouer pour sonner `soundingRoot` avec un capo à la frette `capo`. */
export function shapeRoot(soundingRoot: Note, capo: number): Note {
  return COMMON_ROOTS[mod(pitchClass(soundingRoot) - capo, 12)]!;
}

/** Formes « faciles » (accords ouverts) pour chaque mode : on cherche à y retomber avec un capo. */
const EASY_SHAPE_ROOTS: Record<KeyMode, readonly number[]> = {
  major: [0, 7, 2, 9, 4], // Do, Sol, Ré, La, Mi
  minor: [9, 4, 2], // La m, Mi m, Ré m
};

export interface CapoOption {
  capo: number;
  /** Tonalité à jouer (formes). */
  shapeKey: Note;
  easy: boolean;
}

/** Positions de capo de 0 à 7 pour jouer dans la tonalité demandée, en indiquant celles qui donnent des formes ouvertes. */
export function capoOptions(keyRoot: Note, mode: KeyMode, maxCapo = 7): CapoOption[] {
  return Array.from({ length: maxCapo + 1 }, (_, capo) => {
    const shapeKey = shapeRoot(keyRoot, capo);
    return { capo, shapeKey, easy: EASY_SHAPE_ROOTS[mode].includes(pitchClass(shapeKey)) };
  });
}
