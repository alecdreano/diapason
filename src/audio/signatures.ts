/**
 * Signatures rythmiques, accents par temps et accélération progressive du métronome.
 * Fonctions pures (testées sans navigateur) : l'interface et le moteur audio s'appuient dessus.
 */

/** Force d'un temps : 3 fort, 2 moyen, 1 faible, 0 muet. */
export type AccentLevel = 0 | 1 | 2 | 3;
export type BeatUnit = 4 | 8;

export interface TimeSignature {
  /** Nombre de temps par mesure (numérateur). */
  beats: number;
  /** Valeur du temps : 4 = noire, 8 = croche (dénominateur). Le tempo compte cette note. */
  unit: BeatUnit;
}

export const BEATS_MIN = 1;
export const BEATS_MAX = 12;

/** Signatures proposées d'un geste ; les autres se règlent avec le numérateur et le dénominateur. */
export const SIGNATURE_PRESETS: readonly TimeSignature[] = [
  { beats: 2, unit: 4 },
  { beats: 3, unit: 4 },
  { beats: 4, unit: 4 },
  { beats: 5, unit: 4 },
  { beats: 6, unit: 8 },
  { beats: 7, unit: 8 },
  { beats: 9, unit: 8 },
  { beats: 12, unit: 8 },
];

export const signatureLabel = (s: TimeSignature): string => `${s.beats}/${s.unit}`;
export const sameSignature = (a: TimeSignature, b: TimeSignature): boolean => a.beats === b.beats && a.unit === b.unit;

export function clampBeats(n: number): number {
  return Math.min(BEATS_MAX, Math.max(BEATS_MIN, Math.round(Number.isFinite(n) ? n : 4)));
}

/** Découpage usuel de la mesure en groupes de temps ; le premier temps de chaque groupe est accentué. */
const GROUPINGS: Record<string, readonly number[]> = {
  '2/4': [2],
  '3/4': [3],
  '4/4': [2, 2],
  '5/4': [3, 2],
  '6/8': [3, 3],
  '7/8': [2, 2, 3],
  '9/8': [3, 3, 3],
  '12/8': [3, 3, 3, 3],
};

export function groupingFor(s: TimeSignature): number[] {
  const known = GROUPINGS[signatureLabel(s)];
  if (known) return [...known];
  const n = clampBeats(s.beats);
  if (n <= 3) return [n];
  if (s.unit === 8) {
    // Croches : des groupes de trois, complétés par des groupes de deux.
    const twos = (3 - (n % 3)) % 3 === 0 ? 0 : n % 3 === 1 ? 2 : 1;
    const threes = (n - twos * 2) / 3;
    return [...Array<number>(threes).fill(3), ...Array<number>(twos).fill(2)];
  }
  // Noires : des paires, avec un groupe de trois en tête si le nombre est impair.
  return n % 2 === 0 ? Array<number>(n / 2).fill(2) : [3, ...Array<number>((n - 3) / 2).fill(2)];
}

/** Accents par défaut : fort sur le premier temps, moyen au début des autres groupes, faible ailleurs. */
export function defaultAccents(s: TimeSignature): AccentLevel[] {
  const out: AccentLevel[] = [];
  groupingFor(s).forEach((size, g) => {
    for (let i = 0; i < size; i++) out.push(i === 0 ? (g === 0 ? 3 : 2) : 1);
  });
  return out;
}

/** Fort → moyen → faible → muet → fort… */
export const nextAccent = (l: AccentLevel): AccentLevel => (l === 0 ? 3 : ((l - 1) as AccentLevel));

/** Accents valides pour `beats` temps : complète ou tronque une liste (réglages sauvegardés, changement de signature). */
export function fitAccents(accents: readonly number[] | undefined, s: TimeSignature): AccentLevel[] {
  const base = defaultAccents(s);
  if (!accents || accents.length !== s.beats) return base;
  return accents.map((a, i) => (a === 0 || a === 1 || a === 2 || a === 3 ? a : base[i]!));
}

/* ---------- Accélération progressive ---------- */

export interface Trainer {
  on: boolean;
  /** BPM ajoutés à chaque palier. */
  step: number;
  /** Nombre de mesures entre deux paliers. */
  bars: number;
  /** Tempo à ne pas dépasser. */
  max: number;
}

export const DEFAULT_TRAINER: Trainer = { on: false, step: 5, bars: 4, max: 140 };

export function clampTrainer(t: Partial<Trainer> | undefined): Trainer {
  const n = (v: unknown, lo: number, hi: number, d: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : d;
  return {
    on: t?.on === true,
    step: n(t?.step, 1, 20, DEFAULT_TRAINER.step),
    bars: n(t?.bars, 1, 16, DEFAULT_TRAINER.bars),
    max: n(t?.max, 40, 240, DEFAULT_TRAINER.max),
  };
}

/**
 * Tempo à appliquer au début de la mesure numéro `barsPlayed` (nombre de mesures déjà jouées).
 * Renvoie `bpm` inchangé hors palier, et ne dépasse jamais `trainer.max`.
 */
export function trainedBpm(bpm: number, barsPlayed: number, trainer: Trainer): number {
  if (!trainer.on || barsPlayed <= 0 || barsPlayed % trainer.bars !== 0) return bpm;
  return Math.min(Math.max(bpm, Math.min(trainer.max, bpm + trainer.step)), Math.max(bpm, trainer.max));
}
