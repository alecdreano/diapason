/**
 * Logique pure des exercices « Rythme » et « Arpèges » : tirage d'un motif et d'une suite d'accords selon le niveau,
 * motif de batterie d'une mesure. Aucune notation : ce sont des exercices, pas des épreuves.
 */
import type { Voice } from '@/audio/voice';
import { ADVANCED_ARPEGGIOS, type ArpeggioPattern, fromFinger } from '@/data/arpeggios';
import { simplestPosition } from '@/data/chordPositions';
import { GENRE_PROGRESSIONS, type GenreStyle, genreChord } from '@/data/genreChords';
import { FINGER_PATTERNS, type Role, playedStrings } from '@/data/fingerPatterns';
import type { Level } from '@/data/levels';
import { GROOVES, type RhythmPattern, fromStrum } from '@/data/grooves';
import { STRUM_PATTERNS } from '@/data/strumPatterns';
import { type ChordTypeId, type Note, type StringNumber, type Voicing, parseNote } from '@/theory';

export type Rand = () => number;

const pick = <T>(items: readonly T[], rand: Rand): T => items[Math.floor(rand() * items.length)]!;

/** Tire un motif du niveau demandé, ni en dessous ni au-dessus, et jamais deux fois de suite le même. */
export function drawPattern<P extends { id: string; level: Level }>(
  patterns: readonly P[],
  level: Level,
  rand: Rand = Math.random,
  previous?: string,
): P {
  const own = patterns.filter((p) => p.level === level);
  const others = own.filter((p) => p.id !== previous);
  return pick(others.length ? others : own, rand);
}

export interface DrawnChord {
  root: Note;
  /** Accord courant (dictionnaire)… */
  type?: ChordTypeId;
  /** … ou accord de style : son suffixe (« 9 », « m7b5 »…). */
  suffix?: string;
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

const SUFFIX: Record<string, ChordTypeId> = {
  '': 'major',
  m: 'minor',
  '7': 'dominant7',
  maj7: 'major7',
  m7: 'minor7',
  m7b5: 'halfDiminished',
  sus2: 'sus2',
  sus4: 'sus4',
  add9: 'add9',
};

/** Arpèges : un seul accord en débutant, des suites en intermédiaire, des accords enrichis et barrés en avancé. */
export const ARPEGGIO_POOLS: Record<Level, readonly (readonly string[])[]> = {
  1: [['Em'], ['Am'], ['C'], ['G'], ['D'], ['A'], ['E'], ['Dm']],
  2: CHORD_POOLS[2],
  // Avancé : les enchaînements jazz, soul et bossa, avec leurs vrais voicings.
  3: [...GENRE_PROGRESSIONS.jazz[3], ...GENRE_PROGRESSIONS.soul[3], ...GENRE_PROGRESSIONS.latin[3]],
};

export function parseChord(symbol: string): DrawnChord {
  if (symbol.includes(':')) return genreChord(symbol); // accord de style (« E:9 »)
  const m = /^([A-G][#b]?)(maj7|m7b5|m7|m|7|sus2|sus4|add9)?$/.exec(symbol)!;
  const root = parseNote(m[1]!);
  const type = SUFFIX[m[2] ?? '']!;
  return { root, type, voicing: simplestPosition(root, type)!.voicing };
}

const sameChords = (a: readonly DrawnChord[], b: readonly DrawnChord[]) =>
  a.map((c) => c.voicing.frets.join()).join('|') === b.map((c) => c.voicing.frets.join()).join('|');

/**
 * Tire une suite d'accords du niveau, différente de la précédente. `twoBasses` : le motif alterne deux basses,
 * on écarte les accords à quatre cordes (la seconde basse tomberait sur la corde de l'index).
 */
export function drawChords(
  level: Level,
  rand: Rand = Math.random,
  previous?: readonly DrawnChord[],
  twoBasses = false,
  pools: typeof CHORD_POOLS = CHORD_POOLS,
): DrawnChord[] {
  const pool = pools[level]
    .map((set) => set.map(parseChord))
    .filter((set) => !twoBasses || level === 3 || set.every((c) => playedStrings(c.voicing).length >= 5));
  const others = previous ? pool.filter((set) => !sameChords(set, previous)) : pool;
  return pick(others.length ? others : pool, rand);
}

/** Accords d'une rythmique : ceux de son genre (funk, jazz, soul…), sinon les accords ouverts du niveau. */
export function drawStyleChords(
  level: Level,
  style: GenreStyle | undefined,
  rand: Rand = Math.random,
  previous?: readonly DrawnChord[],
): DrawnChord[] {
  if (!style || level === 1) return drawChords(level, rand, previous);
  return drawChords(level, rand, previous, false, { ...CHORD_POOLS, [level]: GENRE_PROGRESSIONS[style][level] });
}

export const usesTwoBasses = (p: ArpeggioPattern): boolean => p.steps.some((cell) => cell.includes('b2' as Role));

/** Tous les motifs du jeu « Arpèges ». */
export const ARPEGGIO_PATTERNS: readonly ArpeggioPattern[] = [...FINGER_PATTERNS.map(fromFinger), ...ADVANCED_ARPEGGIOS];

/** Tempo de départ selon le niveau du motif ; les doubles croches partent plus lentement. */
const START_BPM: Record<Level, number> = { 1: 60, 2: 70, 3: 80 };
const ARPEGGIO_START_BPM: Record<Level, number> = { 1: 50, 2: 60, 3: 70 };
export const strumStartBpm = (p: RhythmPattern): number => p.bpm ?? (p.perBeat === 4 ? 65 : START_BPM[p.level]);

const TOO_PLAIN_FOR_ADVANCED: ReadonlySet<string> = new Set([
  'driving',
  'shuffle',
  'triplets',
  'sixteenths',
  'syncopated',
  'gallop',
  'double-folk',
]);

/** Toutes les rythmiques du jeu : les motifs de base et les rythmiques corsées. */
export const RHYTHM_PATTERNS: readonly RhythmPattern[] = [
  // Motifs réguliers classés « avancé » dans Technique : trop simples ici, où chaque niveau ne tire que dans sa catégorie.
  ...STRUM_PATTERNS.map(fromStrum).map((p) => (TOO_PLAIN_FOR_ADVANCED.has(p.id) ? { ...p, level: 2 as const } : p)),
  ...GROOVES,
];
export const arpeggioStartBpm = (p: ArpeggioPattern): number => p.bpm ?? ARPEGGIO_START_BPM[p.level];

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

const STRINGS: readonly StringNumber[] = [6, 5, 4, 3, 2, 1];

/** Notes (corde et frette) de chaque case du motif sur ce doigté ; une corde non jouée ou déjà prise est ignorée. */
export function arpeggioColumns(pattern: ArpeggioPattern, voicing: Voicing): { string: StringNumber; fret: number }[][] {
  const played = playedStrings(voicing);
  return pattern.steps.map((cell) => {
    // Index, majeur et annulaire prennent les trois cordes jouées les plus aiguës (la chanterelle est parfois étouffée).
    const treble = played.slice(-3);
    // La seconde basse ne doit pas tomber sur une corde des doigts : sur un accord à 4 cordes, le pouce reste sur la basse.
    const b2 = played[1] !== undefined && treble.includes(played[1]) ? played[0] : played[1];
    const strings = cell.map((role) => (role === 'b1' ? played[0] : role === 'b2' ? b2 : treble[3 - role]));
    return [...new Set(strings)].flatMap((s) => {
      const fret = s === undefined ? null : voicing.frets[STRINGS.indexOf(s)];
      return s === undefined || fret === null || fret === undefined ? [] : [{ string: s, fret }];
    });
  });
}
