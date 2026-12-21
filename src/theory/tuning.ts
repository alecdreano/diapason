import { type Note, enharmonicNames, mod, note, pitchClass } from './notes';

/**
 * Accordage standard. Cordes numérotées comme sur une tablature :
 * corde 1 = Mi aigu (la plus fine, en haut), corde 6 = Mi grave.
 * Les hauteurs sont des numéros MIDI (Do central = 60, La4 = 69).
 */
export type StringNumber = 1 | 2 | 3 | 4 | 5 | 6;
export const STRING_NUMBERS: readonly StringNumber[] = [1, 2, 3, 4, 5, 6];
export const MAX_FRET = 12;
/** Longueur totale du manche proposée à l'écran (frettes 0 à 24) : on en voit 12 à la fois et on fait glisser la fenêtre vers l'aigu. */
export const NECK_FRETS = 24;
/** Nombre de frettes visibles à la fois (frettes 0 à 12 au départ). */
export const VIEW_FRETS = 12;

const OPEN_MIDI: Record<StringNumber, number> = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 };

/** Hauteur (MIDI) de la corde à vide `s` ; accordage standard par défaut. */
export const openStringMidi = (s: StringNumber, tuning?: Tuning): number => (tuning ? tuning.midi[s] : OPEN_MIDI[s]);

/** Hauteur (MIDI) de la note jouée sur la corde `s`, à la frette `fret` (0 = corde à vide). Accordage standard par défaut. */
export function midiAt(s: StringNumber, fret: number, tuning?: Tuning): number {
  if (!Number.isInteger(fret) || fret < 0) throw new Error(`Frette invalide : ${fret}`);
  return openStringMidi(s, tuning) + fret;
}

export interface FretPosition {
  readonly string: StringNumber;
  readonly fret: number;
}

/** Toutes les positions d'une même classe de hauteur sur le manche (frettes 0 à maxFret). */
export function positionsOfPitchClass(pc: number, maxFret: number = MAX_FRET, tuning?: Tuning): FretPosition[] {
  const out: FretPosition[] = [];
  for (const s of STRING_NUMBERS) {
    for (let fret = 0; fret <= maxFret; fret++) {
      if (mod(midiAt(s, fret, tuning), 12) === mod(pc, 12)) out.push({ string: s, fret });
    }
  }
  return out;
}

export const positionsOfNote = (n: Note, maxFret: number = MAX_FRET, tuning?: Tuning): FretPosition[] =>
  positionsOfPitchClass(pitchClass(n), maxFret, tuning);

/** Toutes les positions (corde, frette 0 → maxFret) qui produisent exactement cette hauteur MIDI (octave comprise). */
export function positionsOfMidi(midi: number, maxFret: number = MAX_FRET, tuning?: Tuning): FretPosition[] {
  const out: FretPosition[] = [];
  for (const s of STRING_NUMBERS) {
    const fret = midi - openStringMidi(s, tuning);
    if (fret >= 0 && fret <= maxFret) out.push({ string: s, fret });
  }
  return out;
}

/** Un accordage : hauteur MIDI et nom orthographié de chaque corde à vide. */
export interface Tuning {
  readonly id: string;
  readonly name: string;
  readonly midi: Readonly<Record<StringNumber, number>>;
  readonly notes: Readonly<Record<StringNumber, Note>>;
}

const E = note(2),
  A = note(5),
  D = note(1),
  G = note(4),
  B = note(6);
const flat = (n: Note): Note => ({ letter: n.letter, accidental: -1 });

export const TUNINGS: readonly Tuning[] = [
  { id: 'standard', name: 'Standard', midi: { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 }, notes: { 6: E, 5: A, 4: D, 3: G, 2: B, 1: E } },
  { id: 'dropD', name: 'Drop D', midi: { 6: 38, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 }, notes: { 6: D, 5: A, 4: D, 3: G, 2: B, 1: E } },
  { id: 'dadgad', name: 'DADGAD', midi: { 6: 38, 5: 45, 4: 50, 3: 55, 2: 57, 1: 62 }, notes: { 6: D, 5: A, 4: D, 3: G, 2: A, 1: D } },
  {
    id: 'openG',
    name: 'Sol ouvert (open G)',
    midi: { 6: 38, 5: 43, 4: 50, 3: 55, 2: 59, 1: 62 },
    notes: { 6: D, 5: G, 4: D, 3: G, 2: B, 1: D },
  },
  {
    id: 'openD',
    name: 'Ré ouvert (open D)',
    midi: { 6: 38, 5: 45, 4: 50, 3: 54, 2: 57, 1: 62 },
    notes: { 6: D, 5: A, 4: D, 3: note(3, 1), 2: A, 1: D },
  },
  {
    id: 'halfDown',
    name: 'Un demi-ton plus bas',
    midi: { 6: 39, 5: 44, 4: 49, 3: 54, 2: 58, 1: 63 },
    notes: { 6: flat(E), 5: flat(A), 4: flat(D), 3: flat(G), 2: flat(B), 1: flat(E) },
  },
];

export const STANDARD_TUNING: Tuning = TUNINGS[0]!;

/** Orthographie d'une hauteur MIDI (dièse ou bémol pour les touches noires). */
export function spellMidi(midi: number, preferFlat = false): Note {
  const names = enharmonicNames(midi);
  return names.length === 1 ? names[0]! : names[preferFlat ? 1 : 0]!;
}

/** Octave scientifique d'une hauteur MIDI (Do central = Do4, La4 = 440 Hz). */
export const midiOctave = (midi: number): number => Math.floor(midi / 12) - 1;

/** Construit un accordage à partir de six hauteurs MIDI (corde 6 → corde 1). */
export function tuningFromMidi(id: string, name: string, midiLowToHigh: readonly number[], preferFlat = false): Tuning {
  if (midiLowToHigh.length !== 6) throw new Error('Un accordage compte six cordes');
  const midi = {} as Record<StringNumber, number>;
  const notes = {} as Record<StringNumber, Note>;
  midiLowToHigh.forEach((m, i) => {
    const s = (6 - i) as StringNumber;
    midi[s] = m;
    notes[s] = spellMidi(m, preferFlat);
  });
  return { id, name, midi, notes };
}

/** Plage d'une corde dans l'éditeur d'accordage personnalisé (≈ Do1 … Do6). */
export const CUSTOM_MIDI_MIN = 24;
export const CUSTOM_MIDI_MAX = 84;

/** Accordages proposés par l'accordeur : les classiques d'abord. */
export const TUNER_PRESETS: readonly Tuning[] = [
  ...TUNINGS,
  tuningFromMidi('dStandard', 'Ré standard (un ton plus bas)', [38, 43, 48, 53, 57, 62]),
  tuningFromMidi('doubleDropD', 'Double Drop D', [38, 45, 50, 55, 59, 62]),
  tuningFromMidi('dropC', 'Drop C', [36, 43, 48, 53, 57, 62]),
  tuningFromMidi('openE', 'Mi ouvert (open E)', [40, 47, 52, 56, 59, 64]),
  tuningFromMidi('openA', 'La ouvert (open A)', [40, 45, 52, 57, 61, 64]),
  tuningFromMidi('openC', 'Do ouvert (open C)', [36, 43, 48, 55, 60, 64]),
];

export const CUSTOM_TUNING_ID = 'custom';
export const DEFAULT_CUSTOM_MIDI: readonly number[] = [40, 45, 50, 55, 59, 64];

/** Accordage libre : chaque corde peut être réglée indépendamment. */
export const customTuning = (midiLowToHigh: readonly number[], preferFlat = false): Tuning =>
  tuningFromMidi(
    CUSTOM_TUNING_ID,
    'Personnalisé',
    midiLowToHigh.map((m) => Math.min(CUSTOM_MIDI_MAX, Math.max(CUSTOM_MIDI_MIN, Math.round(m)))),
    preferFlat,
  );

/** Nom lisible d'un accordage : ses six notes, de la corde 6 à la corde 1. */
export const tuningSpelling = (t: Tuning, fmt: (n: Note) => string): string =>
  ([6, 5, 4, 3, 2, 1] as StringNumber[]).map((s) => fmt(t.notes[s])).join(' ');
