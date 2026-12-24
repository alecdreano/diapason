/**
 * Logique pure des exercices « Rythme » et « Arpèges » : tirage d'un motif et d'une suite d'accords selon le niveau,
 * motif de batterie d'une mesure. Aucune notation : ce sont des exercices, pas des épreuves.
 */
import type { Voice } from '@/audio/voice';
import { simplestPosition } from '@/data/chordPositions';
import { type FingerPattern, playedStrings } from '@/data/fingerPatterns';
import type { Level } from '@/data/levels';
import { GROOVES, type RhythmPattern, fromStrum } from '@/data/grooves';
import { STRUM_PATTERNS } from '@/data/strumPatterns';
import { type ChordTypeId, type Note, type Voicing, parseNote } from '@/theory';

export type Rand = () => number;

/** Part des tirages pris au niveau de l'utilisateur ; le reste révise un niveau inférieur. Jamais au-dessus. */
export const OWN_LEVEL_SHARE = 0.7;

const pick = <T>(items: readonly T[], rand: Rand): T => items[Math.floor(rand() * items.length)]!;

/** Tire un motif : surtout du niveau demandé, parfois d'en dessous, jamais deux fois de suite le même. */
export function drawPattern<P extends { id: string; level: Level }>(
  patterns: readonly P[],
  level: Level,
  rand: Rand = Math.random,
  previous?: string,
): P {
  const allowed = patterns.filter((p) => p.level <= level && p.id !== previous);
  const own = allowed.filter((p) => p.level === level);
  const lower = allowed.filter((p) => p.level < level);
  if (own.length && (!lower.length || rand() < OWN_LEVEL_SHARE)) return pick(own, rand);
  return pick(lower.length ? lower : patterns.filter((p) => p.level <= level), rand);
}

export interface DrawnChord {
  root: Note;
  type: ChordTypeId;
  voicing: Voicing;
}

/** Suites d'accords par niveau, un accord par mesure (« Am » = La mineur). */
export const CHORD_POOLS: Record<Level, readonly (readonly string[])[]> = {
  1: [['Em'], ['Am'], ['C'], ['G'], ['Em', 'Am'], ['C', 'Am'], ['G', 'Em'], ['A', 'E']],
  2: [
    ['G', 'D', 'Em', 'C'],
    ['Am', 'C', 'G', 'Em'],
    ['C', 'Am', 'Dm', 'G'],
    ['D', 'A', 'G', 'A'],
    ['Em', 'C', 'G', 'D'],
    ['E', 'A', 'D', 'A'],
    ['C', 'G', 'Am', 'Em'],
    ['E', 'A', 'E', 'A'],
  ],
  3: [
    ['C', 'G', 'Am', 'F'],
    ['D', 'A', 'Bm', 'G'],
    ['Am', 'F', 'C', 'G'],
    ['Bm', 'G', 'D', 'A'],
    ['G', 'B7', 'Em', 'C'],
    ['F', 'C', 'Dm', 'Bb'],
    ['C', 'E', 'Am', 'G'],
    ['Em', 'B7', 'C', 'G'],
  ],
};

export function parseChord(symbol: string): DrawnChord {
  const m = /^([A-G][#b]?)(m|7)?$/.exec(symbol)!;
  const root = parseNote(m[1]!);
  const type: ChordTypeId = m[2] === 'm' ? 'minor' : m[2] === '7' ? 'dominant7' : 'major';
  return { root, type, voicing: simplestPosition(root, type)!.voicing };
}

const sameChords = (a: readonly DrawnChord[], b: readonly DrawnChord[]) =>
  a.map((c) => c.voicing.frets.join()).join('|') === b.map((c) => c.voicing.frets.join()).join('|');

/**
 * Tire une suite d'accords du niveau, différente de la précédente. `twoBasses` : le motif alterne deux basses,
 * on écarte les accords à quatre cordes (la seconde basse tomberait sur la corde de l'index).
 */
export function drawChords(level: Level, rand: Rand = Math.random, previous?: readonly DrawnChord[], twoBasses = false): DrawnChord[] {
  const pool = CHORD_POOLS[level]
    .map((set) => set.map(parseChord))
    .filter((set) => !twoBasses || set.every((c) => playedStrings(c.voicing).length >= 5));
  const others = previous ? pool.filter((set) => !sameChords(set, previous)) : pool;
  return pick(others.length ? others : pool, rand);
}

export const usesTwoBasses = (p: FingerPattern): boolean => p.steps.includes('b2');

/** Tempo de départ selon le niveau du motif ; les doubles croches partent plus lentement. */
const START_BPM: Record<Level, number> = { 1: 60, 2: 70, 3: 80 };
const ARPEGGIO_START_BPM: Record<Level, number> = { 1: 50, 2: 60, 3: 70 };
export const strumStartBpm = (p: RhythmPattern): number => p.bpm ?? (p.perBeat === 4 ? 65 : START_BPM[p.level]);

/** Toutes les rythmiques du jeu : les motifs de base et les rythmiques corsées. */
export const RHYTHM_PATTERNS: readonly RhythmPattern[] = [...STRUM_PATTERNS.map(fromStrum), ...GROOVES];
export const arpeggioStartBpm = (p: FingerPattern): number => ARPEGGIO_START_BPM[p.level];

export const BPM_RANGE: readonly [number, number] = [40, 220];

/** Ces exercices se jouent à la guitare : si le son choisi est le piano, on prend la guitare folk ; sinon, le son de l'utilisateur. */
export const guitarVoice = (chosen: Voice): Voice => (chosen === 'concert' ? 'steel' : chosen);

/**
 * Durée (en cases) pendant laquelle un coup résonne : jusqu'au coup suivant, qui reprend les cordes, et jamais au-delà de la
 * mesure, où la main gauche change d'accord. Sans cela les accords se mélangent, surtout à tempo rapide.
 */
export function holdSlots(slots: readonly (string | null)[], at: number, perBar: number): number {
  const barEnd = (Math.floor(at / perBar) + 1) * perBar;
  let next = at + 1;
  while (next < barEnd && !slots[next]) next++;
  return next - at;
}

/** Durée d'une case en millisecondes. */
export const slotMs = (bpm: number, perBeat: number): number => 60000 / bpm / perBeat;

export type DrumHit = { hit: 'kick' | 'snare' | 'hat'; vel: number };

/** Ce que la batterie joue sur la case `step` : charleston régulier, grosse caisse et caisse claire sur les temps. */
export function drumHits(step: number, beats: number, perBeat: number): DrumHit[] {
  const beat = Math.floor(step / perBeat);
  const sub = step % perBeat;
  const out: DrumHit[] = [];
  // En triolets : 1ʳᵉ et 3ᵉ partie (balancement) ; en doubles croches : les croches seulement.
  if (sub === 0) out.push({ hit: 'hat', vel: 0.6 });
  else if ((perBeat === 2 && sub === 1) || (perBeat === 3 && sub === 2) || (perBeat === 4 && sub === 2))
    out.push({ hit: 'hat', vel: 0.35 });
  if (sub !== 0) return out;
  if (beats === 3) out.push(beat === 0 ? { hit: 'kick', vel: 0.85 } : { hit: 'snare', vel: 0.4 });
  else out.push(beat % 2 === 0 ? { hit: 'kick', vel: beat === 0 ? 0.9 : 0.75 } : { hit: 'snare', vel: 0.75 });
  return out;
}
