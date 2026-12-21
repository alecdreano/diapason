import type { CourseChordId } from '@/data/courseChords';
import type { RhythmPattern } from '@/data/courseRhythm';

/**
 * Grille d'accords ORIGINALE composée pour le cours « Accompagner une chanson » (aucun emprunt à une œuvre existante).
 * Tonalité de Sol majeur, 4/4. Une mesure = une liste d'accords avec leur durée en temps, ou « % » (répéter la mesure précédente).
 */
export interface GridChord {
  id: CourseChordId;
  beats: number;
}
export type GridBar = { chords: readonly GridChord[] } | { repeat: true };

export interface GridSection {
  id: 'intro' | 'verse' | 'chorus' | 'outro';
  name: string;
  bars: readonly GridBar[];
}

export const BEATS_PER_BAR = 4;

const one = (id: CourseChordId): GridBar => ({ chords: [{ id, beats: BEATS_PER_BAR }] });
const two = (a: CourseChordId, b: CourseChordId): GridBar => ({
  chords: [
    { id: a, beats: 2 },
    { id: b, beats: 2 },
  ],
});
const PCT: GridBar = { repeat: true };

export const SONG_GRID: readonly GridSection[] = [
  { id: 'intro', name: 'Intro', bars: [one('G'), PCT, one('C'), one('D')] },
  { id: 'verse', name: 'Couplet', bars: [one('G'), PCT, one('Em'), PCT, one('C'), one('G'), two('Am', 'D'), one('G')] },
  { id: 'chorus', name: 'Refrain', bars: [one('C'), one('G'), one('D'), PCT, one('C'), one('G'), two('D', 'G'), one('G')] },
  { id: 'outro', name: 'Fin', bars: [one('C'), one('D'), one('G'), PCT] },
];

/** Plan d'exécution de la chanson : l'ordre dans lequel on joue les sections. */
export const SONG_FORM: readonly GridSection['id'][] = ['intro', 'verse', 'chorus', 'verse', 'chorus', 'outro'];

export interface ResolvedBar {
  chords: readonly GridChord[];
  /** Vrai si la mesure s'écrit « % » dans la grille. */
  repeated: boolean;
}

/** Remplace chaque « % » par la mesure qui précède. Une grille ne peut pas commencer par « % ». */
export function resolveBars(bars: readonly GridBar[]): ResolvedBar[] {
  const out: ResolvedBar[] = [];
  for (const b of bars) {
    if ('repeat' in b) {
      const prev = out[out.length - 1];
      if (!prev) throw new Error('« % » au début d’une grille : rien à répéter');
      out.push({ chords: prev.chords, repeated: true });
    } else out.push({ chords: b.chords, repeated: false });
  }
  return out;
}

export const barBeats = (bar: ResolvedBar): number => bar.chords.reduce((n, c) => n + c.beats, 0);

export interface ChordEvent {
  id: CourseChordId;
  /** Début, en ms depuis le début de l'extrait. */
  timeMs: number;
  beats: number;
  bar: number;
}

/** Les changements d'accord à jouer, à un tempo donné. */
export function scheduleGrid(bars: readonly GridBar[], bpm: number): ChordEvent[] {
  const beatMs = 60000 / bpm;
  const out: ChordEvent[] = [];
  let beat = 0;
  resolveBars(bars).forEach((bar, i) => {
    for (const c of bar.chords) {
      out.push({ id: c.id, timeMs: beat * beatMs, beats: c.beats, bar: i });
      beat += c.beats;
    }
  });
  return out;
}

export const gridDurationMs = (bars: readonly GridBar[], bpm: number): number =>
  resolveBars(bars).reduce((n, b) => n + barBeats(b), 0) * (60000 / bpm);

/** Extrait court utilisé dans la leçon « lire une grille » : le couplet entier. */
export const VERSE_BARS = SONG_GRID.find((s) => s.id === 'verse')!.bars;

/** Rythmes complémentaires (les autres viennent de `R` dans courseRhythm). */
const h = (at: number, beats: number, dir: 'D' | 'U', accent?: boolean) => ({ at, beats, dir, accent });
export const SONG_RHYTHMS = {
  /** Couplet doux : peu de coups, une pulsation calme. */
  verse: {
    beatsPerBar: 4,
    sub: 2,
    bars: 2,
    hits: [h(0, 1, 'D', true), h(1, 1, 'D'), h(2, 0.5, 'D'), h(2.5, 0.5, 'U'), h(3, 1, 'D')],
  } satisfies RhythmPattern,
  /** Refrain plein : croches continues, accent sur les temps 1 et 3. */
  chorus: {
    beatsPerBar: 4,
    sub: 2,
    bars: 2,
    hits: Array.from({ length: 8 }, (_, i) => h(i * 0.5, 0.5, i % 2 === 0 ? 'D' : 'U', i === 0 || i === 4)),
  } satisfies RhythmPattern,
} as const;

/** Chansons « faciles » à ajouter à un petit répertoire : on ne cite que des gabarits d'accords, pas d'œuvres. */
export const REPERTOIRE_TEMPLATES = [
  { name: 'Une chanson lente', chords: ['G', 'Em', 'C', 'D'] as const, rhythm: 'noires ou blanches douces' },
  { name: 'Une chanson moyenne', chords: ['G', 'C', 'D'] as const, rhythm: 'le rythme folk' },
  { name: 'Une chanson mineure', chords: ['Am', 'C', 'G', 'D'] as const, rhythm: 'croches régulières' },
] satisfies readonly { name: string; chords: readonly CourseChordId[]; rhythm: string }[];
