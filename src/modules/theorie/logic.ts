import { positionsFor, type ChordPosition } from '@/data/chordPositions';
import type { EarOption, Iv, ProgressionStep, ShapeRef } from '@/data/theorie/types';
import {
  CHORD_TYPES,
  type ChordTypeId,
  COMMON_ROOTS,
  INTERVALS,
  type FretPosition,
  type Note,
  type Notation,
  type Voicing,
  chordSymbol,
  diatonicChords,
  enharmonicNames,
  formatNote,
  midiAt,
  mod,
  parseNote,
  pitchClass,
  transpose,
} from '@/theory';

/** Logique pure du module Théorie (testée sans React). */

/** `{C}`, `{F#m7}`, `{C}/{E}` → « Do », « Fa♯m7 », « Do/Mi » selon la notation. */
export const noteText = (text: string, notation: Notation): string =>
  text.replace(/\{([A-G][#b]?)([^}]*)\}/g, (_, root: string, suffix: string) => formatNote(parseNote(root), notation) + suffix);

/** Fondamentale placée entre La2 et Sol♯3 : grave, mais lisible à l'oreille. */
export const rootMidi = (root: Note): number => 45 + mod(pitchClass(root) - 9, 12);

export const intervalsOf = (ids: readonly Iv[]) => ids.map((id) => INTERVALS[id]);

export const midisOf = (root: Note, ids: readonly Iv[]): number[] => intervalsOf(ids).map((iv) => rootMidi(root) + iv.semitones);

/** Position demandée d'un accord ; `undefined` si aucun doigté de référence ne correspond. */
export function shapeFor(ref: ShapeRef): { root: Note; type: ChordTypeId; voicing: Voicing } | undefined {
  const root = parseNote(ref.root);
  if (ref.voicing) return { root, type: ref.type, voicing: ref.voicing };
  const all: ChordPosition[] = positionsFor(root, ref.type);
  const hit = ref.form === 'E' || ref.form === 'A' ? all.find((p) => p.shape === ref.form) : all[0];
  return hit ? { root, type: ref.type, voicing: hit.voicing } : undefined;
}

export interface ProgChord {
  roman: string;
  root: Note;
  type: ChordTypeId;
  symbol: string;
  midis: number[];
}

export function progression(
  keyName: string,
  steps: readonly ProgressionStep[],
  notation: Notation,
  { mode = 'major', sevenths = false }: { mode?: 'major' | 'minor'; sevenths?: boolean } = {},
): ProgChord[] {
  const diatonic = diatonicChords(parseNote(keyName), mode, sevenths);
  return steps.map((s) => {
    const base = diatonic[s.degree]!;
    const root = s.flat ? transpose(base.root, { degree: 1, semitones: -1 }) : base.root;
    const type = s.type ?? base.type;
    let roman = base.roman;
    if (s.type) {
      const upper = !['minor', 'minor7', 'diminished', 'halfDiminished'].includes(s.type);
      const bare = base.roman.replace(/(maj7|7|°|ø)$/, '');
      const suffix = s.type === 'dominant7' || s.type === 'minor7' ? '7' : '';
      roman = (upper ? bare.toUpperCase() : bare.toLowerCase()) + suffix;
    }
    if (s.flat) roman = '♭' + roman;
    return {
      roman,
      root,
      type,
      symbol: chordSymbol(root, CHORD_TYPES[type], notation),
      midis: chordMidis(root, type),
    };
  });
}

/** Accord plaqué pour l'écoute : fondamentale grave, puis les notes empilées au-dessus. */
export function chordMidis(root: Note, type: ChordTypeId): number[] {
  const base = 40 + mod(pitchClass(root) - 4, 12);
  return [base, ...CHORD_TYPES[type].intervals.slice(1).map((iv) => base + iv.semitones), base + 12];
}

// ---------- Exercices ----------
export const ROUNDS = 5;
export const PASS = 4;

export interface EarRound {
  option: EarOption;
  root: Note;
}

/** Questions d'oreille : chaque réponse possible revient avant de se répéter, fondamentales tirées au sort. */
export function makeEarRounds(options: readonly EarOption[], rng: () => number = Math.random, rounds = ROUNDS): EarRound[] {
  let bag: EarOption[] = [];
  return Array.from({ length: rounds }, () => {
    if (!bag.length) bag = [...options];
    const [option] = bag.splice(Math.floor(rng() * bag.length), 1);
    return { option: option!, root: COMMON_ROOTS[Math.floor(rng() * COMMON_ROOTS.length)]! };
  });
}

/** La case touchée donne-t-elle la note attendue (à n'importe quelle octave) ? */
export const isTarget = (pos: FretPosition, root: Note, iv: Iv): boolean =>
  mod(midiAt(pos.string, pos.fret), 12) === pitchClass(transpose(root, INTERVALS[iv]));

/** Les 12 cases à cocher d'un exercice « construis-le » : les notes attendues avec leur orthographe exacte, les autres au plus simple. */
export function buildChoices(root: Note, ids: readonly Iv[]): { notes: Note[]; answer: Set<number> } {
  const expected = intervalsOf(ids).map((iv) => transpose(root, iv));
  const preferFlat = root.accidental < 0 || expected.some((n) => n.accidental < 0);
  const answer = new Set(expected.map(pitchClass));
  const notes = Array.from({ length: 12 }, (_, i) => {
    const pc = mod(pitchClass(root) + i, 12);
    const names = enharmonicNames(pc);
    return expected.find((n) => pitchClass(n) === pc) ?? (preferFlat ? names[names.length - 1]! : names[0]!);
  });
  return { notes, answer };
}

export const sameSet = (a: ReadonlySet<number>, b: ReadonlySet<number>): boolean => a.size === b.size && [...a].every((x) => b.has(x));

// ---------- Progression ----------
export interface TheoryProgress {
  done: string[];
  passed: string[];
}

export const progressKey = (courseId: string): string => `theorie.${courseId}`;

export const addTo = (list: readonly string[] | undefined, id: string): string[] =>
  list?.includes(id) ? [...list] : [...(list ?? []), id];
