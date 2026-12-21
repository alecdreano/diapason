import { type Note, midiToFrequency } from './notes';
import { spellMidi } from './tuning';

/**
 * Accordages de l'accordeur : 6 ou 7 cordes, listées **du grave à l'aigu** (indice 0 = corde la plus grave).
 * Indépendant du modèle `Tuning` du manche (limité à 6 cordes) : l'accordeur n'a besoin que de hauteurs.
 */
export interface TunerPreset {
  readonly id: string;
  readonly midi: readonly number[];
}

export type StringCount = 6 | 7;
export const STRING_COUNTS: readonly StringCount[] = [6, 7];

export const TUNER_PRESETS_6: readonly TunerPreset[] = [
  { id: 'standard', midi: [40, 45, 50, 55, 59, 64] },
  { id: 'dropD', midi: [38, 45, 50, 55, 59, 64] },
  { id: 'doubleDropD', midi: [38, 45, 50, 55, 59, 62] },
  { id: 'dadgad', midi: [38, 45, 50, 55, 57, 62] },
  { id: 'openG', midi: [38, 43, 50, 55, 59, 62] },
  { id: 'openD', midi: [38, 45, 50, 54, 57, 62] },
  { id: 'openE', midi: [40, 47, 52, 56, 59, 64] },
  { id: 'openA', midi: [40, 45, 52, 57, 61, 64] },
  { id: 'openC', midi: [36, 43, 48, 55, 60, 64] },
];

export const TUNER_PRESETS_7: readonly TunerPreset[] = [
  { id: 'standard7', midi: [35, 40, 45, 50, 55, 59, 64] },
  { id: 'dropA7', midi: [33, 40, 45, 50, 55, 59, 64] },
];

export const TUNER_PRESETS_ALL: readonly TunerPreset[] = [...TUNER_PRESETS_6, ...TUNER_PRESETS_7];

export const presetsFor = (count: StringCount): readonly TunerPreset[] => (count === 7 ? TUNER_PRESETS_7 : TUNER_PRESETS_6);
export const findTunerPreset = (id: string): TunerPreset | undefined => TUNER_PRESETS_ALL.find((p) => p.id === id);

/** Plage jouable à l'accordeur : de Mi1 (≈ 41 Hz) à Mi6. */
export const TUNER_MIDI_MIN = 28;
export const TUNER_MIDI_MAX = 88;
/** Transposition maximale d'un accordage : une octave vers le bas ou vers le haut. */
export const MAX_SHIFT = 12;

/** Bornes de transposition (en demi-tons) qui gardent toutes les cordes dans la plage de l'accordeur. */
export function shiftRange(midi: readonly number[]): { min: number; max: number } {
  const lo = Math.min(...midi);
  const hi = Math.max(...midi);
  return {
    min: Math.max(-MAX_SHIFT, TUNER_MIDI_MIN - lo),
    max: Math.min(MAX_SHIFT, TUNER_MIDI_MAX - hi),
  };
}

export function clampShift(midi: readonly number[], shift: number): number {
  const { min, max } = shiftRange(midi);
  return Math.min(max, Math.max(min, Math.round(Number.isFinite(shift) ? shift : 0)));
}

export const transposeMidi = (midi: readonly number[], shift: number): number[] => midi.map((m) => m + shift);

export interface TunerTuning {
  /** Hauteurs MIDI, de la corde la plus grave à la plus aiguë. */
  readonly midi: readonly number[];
  /** Noms orthographiés correspondants. */
  readonly notes: readonly Note[];
}

/** Accordage prêt à afficher. `preferFlat` : bémols plutôt que dièses pour les touches noires. */
export function buildTuning(midi: readonly number[], preferFlat = false): TunerTuning {
  return { midi, notes: midi.map((m) => spellMidi(m, preferFlat)) };
}

/** Numéro de tablature d'une corde : la plus aiguë est la corde 1, la plus grave la corde 6 (ou 7). */
export const tabStringNumber = (index: number, count: number): number => count - index;

/** Accordage de départ du mode personnalisé : standard, avec le Si grave en plus pour 7 cordes. */
export const defaultCustomMidi = (count: StringCount): number[] => [...(count === 7 ? TUNER_PRESETS_7[0]! : TUNER_PRESETS_6[0]!).midi];

export const clampTunerMidi = (m: number): number => Math.min(TUNER_MIDI_MAX, Math.max(TUNER_MIDI_MIN, Math.round(m)));

/** Passe un accordage libre à 6 ou 7 cordes : on ajoute / retire la corde grave (un Si grave, quarte sous la corde la plus grave). */
export function resizeCustom(midi: readonly number[], count: StringCount): number[] {
  if (midi.length === count) return [...midi];
  if (midi.length > count) return midi.slice(midi.length - count);
  return [clampTunerMidi(midi[0]! - 5), ...midi];
}

export interface StringAnalysis {
  /** Indice (0 = grave) de la corde la plus proche de la note jouée. */
  index: number;
  targetFrequency: number;
  /** Écart à la cible, en cents (négatif = trop bas). */
  cents: number;
}

/** Trouve la corde visée parmi un nombre quelconque de cordes. */
export function analyzeAgainstStrings(frequency: number, midi: readonly number[], a4 = 440): StringAnalysis {
  let best: StringAnalysis | null = null;
  midi.forEach((m, index) => {
    const target = midiToFrequency(m, a4);
    const cents = 1200 * Math.log2(frequency / target);
    if (best === null || Math.abs(cents) < Math.abs(best.cents)) best = { index, targetFrequency: target, cents };
  });
  return best!;
}
