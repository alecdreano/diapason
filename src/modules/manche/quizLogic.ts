import { pickWeighted, recordStat, statWeight, type StatMap } from '@/app/adaptive';
import { type FretPosition, type StringNumber, type Tuning, STRING_NUMBERS, midiAt, mod } from '@/theory';

/**
 * Logique du quiz « quelle est cette note ? » — pure et testable (aucune dépendance à l'interface).
 * Le tirage favorise les positions où l'utilisateur se trompe (répétition espacée simplifiée).
 */
export interface QuizSettings {
  /** Première frette incluse (0 par défaut). */
  minFret?: number;
  maxFret: number;
  strings: readonly StringNumber[];
  /** false = notes naturelles seulement (Do Ré Mi Fa Sol La Si). */
  accidentals: boolean;
  /** Accordage (standard par défaut). */
  tuning?: Tuning;
}

export type PositionStats = StatMap;

export const NATURAL_PITCH_CLASSES: readonly number[] = [0, 2, 4, 5, 7, 9, 11];
export const ALL_PITCH_CLASSES: readonly number[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

export const positionKey = (p: FretPosition): string => `${p.string}:${p.fret}`;
export const pitchClassAt = (p: FretPosition, tuning?: Tuning): number => mod(midiAt(p.string, p.fret, tuning), 12);

export function answerChoices(accidentals: boolean): readonly number[] {
  return accidentals ? ALL_PITCH_CLASSES : NATURAL_PITCH_CLASSES;
}

export function candidatePositions(s: QuizSettings): FretPosition[] {
  const out: FretPosition[] = [];
  for (const string of STRING_NUMBERS) {
    if (!s.strings.includes(string)) continue;
    for (let fret = s.minFret ?? 0; fret <= s.maxFret; fret++) {
      const pos = { string, fret };
      if (s.accidentals || NATURAL_PITCH_CLASSES.includes(pitchClassAt(pos, s.tuning))) out.push(pos);
    }
  }
  return out;
}

export const positionWeight = statWeight;

export function pickNext(
  candidates: readonly FretPosition[],
  stats: PositionStats,
  previous: FretPosition | null,
  rng: () => number = Math.random,
): FretPosition {
  if (candidates.length === 0) throw new Error('Aucune position candidate pour le quiz');
  return pickWeighted(candidates, positionKey, stats, previous ? positionKey(previous) : null, rng);
}

export const recordAnswer = (stats: PositionStats, pos: FretPosition, correct: boolean): PositionStats =>
  recordStat(stats, positionKey(pos), correct);
