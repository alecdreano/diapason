import { type StatMap, pickWeighted } from '@/app/adaptive';
import { type Direction as SongDirection, type IntervalLesson, INTERVAL_LESSONS } from '@/data/intervalLessons';
import { positionsFor } from '@/data/chordPositions';
import { COMMON_ROOTS, type ChordTypeId, voicingMidi } from '@/theory';

/** Logique pure des exercices d'oreille (tirage des questions). Testée en Node. */
export type PlayMode = SongDirection | 'together';

/** Registre de jeu : les deux notes tiennent toujours entre La2 et Do5 (confortable sur une guitare). */
export const EAR_LOW = 45;
export const EAR_HIGH = 72;

export interface IntervalQuestion {
  lessonId: string;
  mode: PlayMode;
  /** Note de départ (jouée en premier ; la plus grave si « ensemble »). */
  rootMidi: number;
  /** Deuxième note. */
  secondMidi: number;
}

export interface IntervalSettings {
  intervals: readonly string[];
  modes: readonly PlayMode[];
}

const lessonSemitones = (l: IntervalLesson): number => l.interval.semitones;

/** Plage de notes de départ possibles pour qu'une paire (départ, arrivée) reste dans le registre. */
export function rootRange(semitones: number, mode: PlayMode): { low: number; high: number } {
  return mode === 'down' ? { low: EAR_LOW + semitones, high: EAR_HIGH } : { low: EAR_LOW, high: EAR_HIGH - semitones };
}

export function drawIntervalQuestion(
  s: IntervalSettings,
  stats: StatMap,
  previousLessonId: string | null,
  rng: () => number = Math.random,
  /** Classe de hauteur imposée pour la note de départ (0 à 11), ou null pour un tirage libre. */
  fixedPc: number | null = null,
): IntervalQuestion {
  const pool = INTERVAL_LESSONS.filter((l) => s.intervals.includes(l.id));
  if (pool.length === 0 || s.modes.length === 0) throw new Error('Aucun intervalle ou sens de lecture sélectionné');
  const lesson = pickWeighted(pool, (l) => l.id, stats, previousLessonId, rng);
  // L'unisson n'a pas de sens montant ou descendant : on le joue toujours « montant ».
  const mode = lesson.interval.semitones === 0 ? 'up' : s.modes[Math.floor(rng() * s.modes.length)]!;
  const n = lessonSemitones(lesson);
  const { low, high } = rootRange(n, mode);
  const candidates = Array.from({ length: high - low + 1 }, (_, i) => low + i).filter(
    (m) => fixedPc === null || ((m % 12) + 12) % 12 === fixedPc,
  );
  const rootMidi = candidates[Math.floor(rng() * candidates.length)]!;
  const secondMidi = mode === 'down' ? rootMidi - n : rootMidi + n;
  return { lessonId: lesson.id, mode, rootMidi, secondMidi };
}

// ---------- Qualité d'accords ----------
export const EAR_CHORD_TYPES: readonly ChordTypeId[] = ['major', 'minor', 'dominant7', 'major7', 'minor7'];

export interface ChordQuestion {
  pc: number;
  type: ChordTypeId;
  midis: number[];
}

/** Tire un accord (fondamentale au hasard, type pondéré par les erreurs) et les notes réelles de son doigté. */
export function drawChordQuestion(
  types: readonly ChordTypeId[],
  stats: StatMap,
  previousType: ChordTypeId | null,
  rng: () => number = Math.random,
  /** Fondamentale imposée (classe de hauteur 0 à 11), ou null pour un tirage libre. */
  fixedPc: number | null = null,
): ChordQuestion {
  if (types.length === 0) throw new Error("Aucun type d'accord sélectionné");
  const type = pickWeighted(types, (t) => t, stats, previousType, rng);
  for (let attempt = 0; attempt < 24; attempt++) {
    const pc = fixedPc ?? Math.floor(rng() * 12);
    const position = positionsFor(COMMON_ROOTS[pc]!, type)[0];
    if (position) return { pc, type, midis: voicingMidi(position.voicing) };
  }
  throw new Error(`Aucun doigté disponible pour ${type}`);
}
