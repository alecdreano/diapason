import { INTERVALS as I, type Interval, transpose } from './intervals';
import { type Note, type Notation, COMMON_ROOTS, formatNote, mod, pitchClass } from './notes';

/**
 * Grille de jazz infinie : une suite d'accords qui évolue sans fin (cellules ii–V–I, turnarounds, substitutions,
 * accords empruntés, changements de tonalité). TypeScript pur, aucune dépendance à l'audio ni au DOM.
 * Tout le hasard passe par une fonction `rng` (0 ≤ x < 1) : avec un tirage fixe, la suite est reproductible (tests).
 */

/** Durée de chaque accord, en temps : toujours la même (la vitesse, elle, se règle). */
export const CHORD_BEATS = 4;

export type Rng = () => number;

const iv = (degree: number, semitones: number): Interval => ({ degree, semitones });
const A4_11 = iv(11, 18); // onzième augmentée
const P11 = iv(11, 17);
const M13 = iv(13, 21);
const m13 = iv(13, 20);
const A9 = iv(9, 15);

export type JazzKindId =
  | 'maj7'
  | 'maj9'
  | 'six9'
  | 'maj7s11'
  | 'm7'
  | 'm9'
  | 'm11'
  | 'm6'
  | 'mMaj7'
  | 'm7b5'
  | 'dom9'
  | 'dom13'
  | 'dom7b9'
  | 'dom7s11'
  | 'dom7alt'
  | 'dom7sus4';

export interface JazzKind {
  readonly id: JazzKindId;
  /** Suffixe écrit après le nom de la fondamentale. */
  readonly suffix: string;
  /** Toutes les notes de l'accord, fondamentale comprise. */
  readonly intervals: readonly Interval[];
  /** Notes de la main droite (indices de `intervals`) : les notes qui colorent l'accord d'abord. */
  readonly rh: readonly number[];
}

export const JAZZ_KINDS: Record<JazzKindId, JazzKind> = {
  maj7: { id: 'maj7', suffix: 'maj7', intervals: [I.P1, I.M3, I.P5, I.M7], rh: [1, 3, 2] },
  maj9: { id: 'maj9', suffix: 'maj9', intervals: [I.P1, I.M3, I.P5, I.M7, I.M9], rh: [1, 2, 3, 4] },
  six9: { id: 'six9', suffix: '6/9', intervals: [I.P1, I.M3, I.P5, I.M6, I.M9], rh: [1, 3, 4, 2] },
  maj7s11: { id: 'maj7s11', suffix: 'maj7♯11', intervals: [I.P1, I.M3, I.M7, A4_11, I.P5], rh: [1, 2, 3, 4] },
  m7: { id: 'm7', suffix: 'm7', intervals: [I.P1, I.m3, I.P5, I.m7], rh: [1, 3, 2] },
  m9: { id: 'm9', suffix: 'm9', intervals: [I.P1, I.m3, I.P5, I.m7, I.M9], rh: [1, 2, 3, 4] },
  m11: { id: 'm11', suffix: 'm11', intervals: [I.P1, I.m3, I.m7, I.M9, P11], rh: [1, 2, 3, 4] },
  m6: { id: 'm6', suffix: 'm6', intervals: [I.P1, I.m3, I.P5, I.M6, I.M9], rh: [1, 2, 3, 4] },
  mMaj7: { id: 'mMaj7', suffix: 'm(maj7)', intervals: [I.P1, I.m3, I.P5, I.M7], rh: [1, 2, 3] },
  m7b5: { id: 'm7b5', suffix: 'm7♭5', intervals: [I.P1, I.m3, I.d5, I.m7], rh: [1, 2, 3] },
  dom9: { id: 'dom9', suffix: '9', intervals: [I.P1, I.M3, I.P5, I.m7, I.M9], rh: [1, 3, 4, 2] },
  dom13: { id: 'dom13', suffix: '13', intervals: [I.P1, I.M3, I.m7, I.M9, M13], rh: [1, 2, 4, 3] },
  dom7b9: { id: 'dom7b9', suffix: '7♭9', intervals: [I.P1, I.M3, I.P5, I.m7, I.m9], rh: [1, 3, 4, 2] },
  dom7s11: { id: 'dom7s11', suffix: '7♯11', intervals: [I.P1, I.M3, I.m7, I.M9, A4_11], rh: [1, 2, 4, 3] },
  dom7alt: { id: 'dom7alt', suffix: '7alt', intervals: [I.P1, I.M3, I.m7, I.m9, m13, A9], rh: [1, 2, 4, 3] },
  dom7sus4: { id: 'dom7sus4', suffix: '7sus4', intervals: [I.P1, I.P4, I.m7, I.M9, I.P5], rh: [1, 2, 3, 4] },
};

export interface JazzChord {
  readonly root: Note;
  readonly kind: JazzKind;
}

/** Notes de l'accord, fondamentale d'abord (orthographiées). */
export function jazzChordNotes(chord: JazzChord): Note[] {
  return chord.kind.intervals.map((interval) => transpose(chord.root, interval));
}

export function jazzSymbol(chord: JazzChord, notation: Notation = 'fr'): string {
  return formatNote(chord.root, notation) + chord.kind.suffix;
}

/** Le chiffrage romain n'est pas utile ici : on décrit juste chaque accord (fondamentale, type). */
export interface JazzSlot {
  readonly chord: JazzChord;
  /** Durée en temps. */
  readonly beats: number;
}

// ───── cellules harmoniques ─────

interface Step {
  /** Intervalle depuis la tonique de la cellule. */
  readonly at: Interval;
  /** Un type, ou plusieurs (un est tiré au hasard). */
  readonly kind: JazzKindId | readonly JazzKindId[];
  readonly beats?: number;
}
interface Cell {
  readonly id: string;
  readonly weight: number;
  readonly steps: readonly Step[];
}

const s = (at: Interval, kind: Step['kind'], beats = 4): Step => ({ at, kind, beats });
const DOM_V: readonly JazzKindId[] = ['dom13', 'dom13', 'dom9', 'dom7sus4', 'dom7alt'];

export const MAJOR_CELLS: readonly Cell[] = [
  { id: 'ii-V-I', weight: 5, steps: [s(I.M2, ['m9', 'm7']), s(I.P5, DOM_V), s(I.P1, ['maj9', 'six9'], 8)] },
  { id: 'ii-V-I-tritone', weight: 2, steps: [s(I.M2, 'm9'), s(I.m2, ['dom13', 'dom7s11']), s(I.P1, 'maj9', 8)] },
  { id: 'turnaround', weight: 4, steps: [s(I.P1, 'maj9'), s(I.M6, ['m9', 'm7']), s(I.M2, 'm9'), s(I.P5, DOM_V)] },
  { id: 'iii-VI-ii-V', weight: 3, steps: [s(I.M3, 'm7'), s(I.M6, ['dom7b9', 'dom7alt']), s(I.M2, 'm9'), s(I.P5, DOM_V)] },
  { id: 'backdoor', weight: 2, steps: [s(I.P4, 'm9'), s(I.m7, ['dom13', 'dom9']), s(I.P1, 'maj9', 8)] },
  { id: 'descente', weight: 3, steps: [s(I.P4, 'maj7s11'), s(I.M3, 'm7'), s(I.M2, 'm9'), s(I.P5, DOM_V)] },
  { id: 'lydien', weight: 2, steps: [s(I.P1, 'maj9', 8), s(I.P4, 'maj7s11', 8)] },
  { id: 'emprunt-mineur', weight: 2, steps: [s(I.P1, 'maj9'), s(I.P4, 'm6'), s(I.M3, 'm7'), s(I.m3, 'dom9')] },
  { id: 'emprunt-bVI', weight: 1.5, steps: [s(I.P1, 'maj9'), s(I.m7, 'maj7s11'), s(I.m6, 'maj7'), s(I.P5, ['dom7sus4', 'dom13'])] },
  { id: 'vi-ii-V', weight: 2, steps: [s(I.M6, 'm9'), s(I.M2, 'm9'), s(I.P5, DOM_V), s(I.P1, 'six9', 8)] },
];

export const MINOR_CELLS: readonly Cell[] = [
  { id: 'ii-V-i', weight: 5, steps: [s(I.M2, 'm7b5'), s(I.P5, ['dom7b9', 'dom7alt']), s(I.P1, ['m9', 'm6'], 8)] },
  { id: 'i-VI-ii-V', weight: 4, steps: [s(I.P1, 'm9'), s(I.m6, 'maj7'), s(I.M2, 'm7b5'), s(I.P5, ['dom7b9', 'dom7alt'])] },
  { id: 'i-iv-ii-V', weight: 3, steps: [s(I.P1, 'm7'), s(I.P4, 'm9'), s(I.M2, 'm7b5'), s(I.P5, ['dom7b9', 'dom7alt'])] },
  { id: 'III-VI-ii-V', weight: 2.5, steps: [s(I.m3, 'maj9'), s(I.m6, 'maj7s11'), s(I.M2, 'm7b5'), s(I.P5, 'dom7alt')] },
  { id: 'feuilles', weight: 2.5, steps: [s(I.P1, 'm6'), s(I.P4, 'm7'), s(I.m7, ['dom13', 'dom9']), s(I.m3, 'maj9')] },
  { id: 'cliche', weight: 1.5, steps: [s(I.P1, 'm7'), s(I.P1, 'mMaj7'), s(I.P1, 'm7'), s(I.P1, 'm6')] },
  { id: 'dorien', weight: 2, steps: [s(I.P1, 'm9', 8), s(I.P4, 'dom13', 8)] },
];

/** Tonalités proposées, avec une orthographe usuelle (Ré♭ plutôt que Do♯ en majeur ; Do♯ plutôt que Ré♭ en mineur). */
const MAJOR_TONICS = COMMON_ROOTS;
const MINOR_TONICS = [...COMMON_ROOTS].map((n) =>
  pitchClass(n) === 1 ? ({ letter: 0, accidental: 1 } as const) : pitchClass(n) === 8 ? ({ letter: 4, accidental: 1 } as const) : n,
);

/** Note de la tonalité (sans double altération) pour une classe de hauteur. */
export function tonicFor(pc: number, minor: boolean): Note {
  const list = minor ? MINOR_TONICS : MAJOR_TONICS;
  return list.find((n) => pitchClass(n) === mod(pc, 12))!;
}

/** Changements de tonalité possibles depuis une tonalité : (demi-tons, mode d'arrivée, poids). */
interface Move {
  readonly semis: number;
  readonly minor: boolean;
  readonly weight: number;
}
const MOVES_FROM_MAJOR: readonly Move[] = [
  { semis: 0, minor: false, weight: 2 }, // on reste : une nouvelle cellule dans la même tonalité
  { semis: 5, minor: false, weight: 2 }, // sous-dominante
  { semis: 7, minor: false, weight: 1.5 }, // dominante
  { semis: 9, minor: true, weight: 3 }, // relatif mineur
  { semis: 10, minor: false, weight: 1 }, // ♭VII
  { semis: 2, minor: true, weight: 1 }, // ii mineur comme nouvelle maison
  { semis: 4, minor: true, weight: 1 }, // iii mineur
  { semis: 3, minor: false, weight: 0.8 }, // ♭III
  { semis: 8, minor: false, weight: 0.8 }, // ♭VI
];
const MOVES_FROM_MINOR: readonly Move[] = [
  { semis: 0, minor: true, weight: 2 },
  { semis: 3, minor: false, weight: 3 }, // relatif majeur
  { semis: 5, minor: true, weight: 2 }, // iv
  { semis: 7, minor: true, weight: 1.2 }, // v
  { semis: 5, minor: false, weight: 1 }, // IV majeur
  { semis: 10, minor: false, weight: 1 }, // ♭VII
  { semis: 8, minor: false, weight: 1 }, // ♭VI
  { semis: 2, minor: true, weight: 0.8 },
];

function weighted<T extends { weight: number }>(items: readonly T[], rng: Rng, skip?: (x: T) => boolean): T {
  const list = skip ? items.filter((x) => !skip(x)) : items;
  const pool = list.length > 0 ? list : items;
  let r = rng() * pool.reduce((sum, x) => sum + x.weight, 0);
  for (const x of pool) {
    r -= x.weight;
    if (r < 0) return x;
  }
  return pool[pool.length - 1]!;
}
const pick = <T>(items: readonly T[], rng: Rng): T => items[Math.min(items.length - 1, Math.floor(rng() * items.length))]!;

/**
 * Flux infini de `JazzSlot`. Chaque appel à `next()` renvoie l'accord suivant : on enchaîne des cellules
 * (ii–V–I et variantes), puis on change de tonalité (sous-dominante, relatif, ♭VII…) sans jamais répéter deux fois la même cellule.
 */
export interface JazzStream {
  next(): JazzSlot;
}

export function createJazzStream(rng: Rng = Math.random, start?: { pc: number; minor: boolean }): JazzStream {
  let minor = start?.minor ?? rng() < 0.35;
  let tonic = tonicFor(start?.pc ?? Math.floor(rng() * 12), minor);
  let lastCell = '';
  let queue: JazzSlot[] = [];
  let last: JazzChord | null = null;

  function fill(): void {
    const cell = weighted(minor ? MINOR_CELLS : MAJOR_CELLS, rng, (c) => c.id === lastCell);
    lastCell = cell.id;
    const slots = cell.steps.map((st) => {
      const kindId = Array.isArray(st.kind) ? pick(st.kind as readonly JazzKindId[], rng) : (st.kind as JazzKindId);
      const beats = CHORD_BEATS; // tous les accords durent pareil : le rythme se règle avec la jauge d'Alex's mode
      return { chord: { root: transpose(tonic, st.at), kind: JAZZ_KINDS[kindId] }, beats };
    });
    // une cellule qui commencerait par l'accord qu'on vient de jouer : on saute ce premier accord (pas deux fois le même d'affilée)
    if (last && slots.length > 1 && pitchClass(slots[0]!.chord.root) === pitchClass(last.root) && slots[0]!.chord.kind.id === last.kind.id)
      slots.shift();
    queue = slots;
    last = slots[slots.length - 1]!.chord;
    // prochaine tonalité : on privilégie un vrai changement
    const move = weighted(minor ? MOVES_FROM_MINOR : MOVES_FROM_MAJOR, rng, (m) => m.semis === 0 && rng() < 0.5);
    minor = move.minor;
    tonic = tonicFor(pitchClass(tonic) + move.semis, minor);
  }

  return {
    next() {
      if (queue.length === 0) fill();
      return queue.shift()!;
    },
  };
}

// ───── voicings de piano ─────

/** Un voicing : la basse (main gauche) et les notes de la main droite, en numéros MIDI. */
export interface PianoVoicing {
  readonly bass: readonly number[];
  readonly hand: readonly number[];
}

const HAND_LOW = 55; // Sol3
const HAND_HIGH = 76; // Mi5
const BASS_LOW = 36; // Do2
const BASS_HIGH = 47; // Si2

/** Notes MIDI de la classe de hauteur `pc` dans [low, high]. */
function midisOf(pc: number, low: number, high: number): number[] {
  const out: number[] = [];
  for (let m = low; m <= high; m++) if (mod(m, 12) === pc) out.push(m);
  return out;
}

/**
 * Voicing de piano doux et lié : la fondamentale à la main gauche, la tierce, la septième et les couleurs (9, 13, ♯11…) à la main droite,
 * en choisissant à chaque accord les octaves qui bougent le moins depuis l'accord précédent (conduite des voix).
 */
export function pianoVoicing(chord: JazzChord, previous?: PianoVoicing): PianoVoicing {
  const rootPc = pitchClass(chord.root);
  const bassOpts = midisOf(rootPc, BASS_LOW, BASS_HIGH);
  const prevBass = previous?.bass[0] ?? 43;
  const bass = bassOpts.reduce((best, m) => (Math.abs(m - prevBass) < Math.abs(best - prevBass) ? m : best), bassOpts[0]!);

  const prev = previous ? [...previous.hand].sort((a, b) => a - b) : null;
  const solve = (indices: readonly number[]): { notes: number[]; cost: number } | null => {
    const tones = indices.map((i) => mod(rootPc + chord.kind.intervals[i]!.semitones, 12));
    const options = tones.map((pc) => midisOf(pc, HAND_LOW, HAND_HIGH));
    let best: number[] | null = null;
    let bestCost = Infinity;
    const pickAt = (k: number, cur: number[]): void => {
      if (k === options.length) {
        const sorted = [...cur].sort((a, b) => a - b);
        const spread = sorted[sorted.length - 1]! - sorted[0]!;
        if (spread > 12) return;
        // deux notes à un demi-ton : dur dans un voicing doux, on évite
        for (let i = 1; i < sorted.length; i++) if (sorted[i]! - sorted[i - 1]! < 2) return;
        const centre = sorted.reduce((a, b) => a + b, 0) / sorted.length;
        let cost = Math.abs(centre - 66) * 0.6 + spread * 0.15;
        if (prev) for (let i = 0; i < sorted.length; i++) cost += Math.abs(sorted[i]! - prev[Math.min(i, prev.length - 1)]!);
        if (cost < bestCost) {
          bestCost = cost;
          best = sorted;
        }
        return;
      }
      for (const m of options[k]!) pickAt(k + 1, [...cur, m]);
    };
    pickAt(0, []);
    return best ? { notes: best, cost: bestCost } : null;
  };
  /** Toutes les façons de garder `count` notes parmi celles de la main droite (l'ordre de priorité est conservé). */
  const subsets = (count: number): number[][] => {
    const all = chord.kind.rh;
    const out: number[][] = [];
    const rec = (from: number, cur: number[]): void => {
      if (cur.length === count) return void out.push(cur);
      for (let i = from; i < all.length; i++) rec(i + 1, [...cur, all[i]!]);
    };
    rec(0, []);
    return out;
  };
  // Si la couleur de fin crée un frottement (ex. ♯11 contre la quinte), on la retire : un voicing doux vaut mieux qu'un voicing complet.
  let hand: number[] | null = null;
  for (let count = chord.kind.rh.length; count >= 3 && !hand; count--) {
    let bestCost = Infinity;
    for (const sub of subsets(count)) {
      const r = solve(sub);
      if (r && r.cost < bestCost) {
        bestCost = r.cost;
        hand = r.notes;
      }
    }
  }
  hand ??= [64, 67, 71];
  return { bass: [bass], hand };
}
