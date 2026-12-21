import { INTERVALS as I, type Interval, transpose } from './intervals';
import { type Note, type Notation, formatNote, mod, pitchClass } from './notes';
import { type StringNumber, type Tuning, midiAt } from './tuning';

export type ChordTypeId =
  | 'major'
  | 'minor'
  | 'dominant7'
  | 'major7'
  | 'minor7'
  | 'sus2'
  | 'sus4'
  | 'add9'
  | 'power'
  | 'diminished'
  | 'halfDiminished'
  | 'major6'
  | 'minor6'
  | 'dominant9'
  | 'sus7';

export interface ChordType {
  readonly id: ChordTypeId;
  readonly name: string;
  /** Suffixe de notation (« m », « 7 », « maj7 »…). */
  readonly suffix: string;
  readonly intervals: readonly Interval[];
}

export const CHORD_TYPES: Record<ChordTypeId, ChordType> = {
  major: { id: 'major', name: 'majeur', suffix: '', intervals: [I.P1, I.M3, I.P5] },
  minor: { id: 'minor', name: 'mineur', suffix: 'm', intervals: [I.P1, I.m3, I.P5] },
  dominant7: { id: 'dominant7', name: 'septième', suffix: '7', intervals: [I.P1, I.M3, I.P5, I.m7] },
  major7: { id: 'major7', name: 'majeur septième', suffix: 'maj7', intervals: [I.P1, I.M3, I.P5, I.M7] },
  minor7: { id: 'minor7', name: 'mineur septième', suffix: 'm7', intervals: [I.P1, I.m3, I.P5, I.m7] },
  sus2: { id: 'sus2', name: 'sus2', suffix: 'sus2', intervals: [I.P1, I.M2, I.P5] },
  sus4: { id: 'sus4', name: 'sus4', suffix: 'sus4', intervals: [I.P1, I.P4, I.P5] },
  add9: { id: 'add9', name: 'add9', suffix: 'add9', intervals: [I.P1, I.M3, I.P5, I.M9] },
  power: { id: 'power', name: 'power chord', suffix: '5', intervals: [I.P1, I.P5] },
  diminished: { id: 'diminished', name: 'diminué', suffix: '°', intervals: [I.P1, I.m3, I.d5] },
  halfDiminished: { id: 'halfDiminished', name: 'demi-diminué', suffix: 'm7♭5', intervals: [I.P1, I.m3, I.d5, I.m7] },
  major6: { id: 'major6', name: 'sixte', suffix: '6', intervals: [I.P1, I.M3, I.P5, I.M6] },
  minor6: { id: 'minor6', name: 'mineur sixte', suffix: 'm6', intervals: [I.P1, I.m3, I.P5, I.M6] },
  dominant9: { id: 'dominant9', name: 'neuvième', suffix: '9', intervals: [I.P1, I.M3, I.P5, I.m7, I.M9] },
  sus7: { id: 'sus7', name: '7sus4', suffix: '7sus4', intervals: [I.P1, I.P4, I.P5, I.m7] },
};

/** Ordre d'affichage des types d'accords dans l'interface. */
export const CHORD_TYPE_ORDER: readonly ChordTypeId[] = [
  'major',
  'minor',
  'dominant7',
  'major7',
  'minor7',
  'sus2',
  'sus4',
  'add9',
  'power',
  'major6',
  'minor6',
  'dominant9',
  'sus7',
  'diminished',
  'halfDiminished',
];

/** Symbole de l'accord : « Do », « Lam », « Sol7 », « Fa♯maj7 »… (ou C, Am, G7 en notation anglaise). */
export const chordSymbol = (root: Note, type: ChordType, notation: Notation = 'fr'): string => formatNote(root, notation) + type.suffix;

/** Nom en toutes lettres : « La mineur », « Do septième ». */
export const chordFullName = (root: Note, type: ChordType, notation: Notation = 'fr'): string =>
  `${formatNote(root, notation)} ${type.name}`;

export function chordNotes(root: Note, type: ChordType): Note[] {
  return type.intervals.map((iv) => transpose(root, iv));
}

/**
 * Doigté d'un accord. `frets` est donné de la corde 6 à la corde 1 (comme on lit un diagramme
 * de gauche à droite) : `null` = corde étouffée (non jouée), `0` = corde à vide.
 */
export interface Voicing {
  readonly frets: readonly [Fret, Fret, Fret, Fret, Fret, Fret];
  /** Doigts de la main gauche (1 = index … 4 = auriculaire), 0 ou null = aucun. */
  readonly fingers?: readonly (number | null)[];
  readonly barre?: { readonly fret: number; readonly fromString: StringNumber; readonly toString: StringNumber };
}
type Fret = number | null;

const STRING_BY_INDEX: readonly StringNumber[] = [6, 5, 4, 3, 2, 1];

/** Notes (MIDI) réellement produites par le doigté, de la plus grave à la plus aiguë. */
export function voicingMidi(v: Voicing, tuning?: Tuning): number[] {
  const out: number[] = [];
  v.frets.forEach((fret, idx) => {
    if (fret !== null) out.push(midiAt(STRING_BY_INDEX[idx]!, fret, tuning));
  });
  return out;
}

/**
 * Vérifie qu'un doigté joue les bonnes notes : aucune note étrangère à l'accord, et toutes les notes
 * essentielles présentes. Seule exception, usuelle à la guitare : la quinte juste peut être omise
 * dans un accord de 4 notes ou plus (ex. Do7 en x32310). Les triades et les power chords sont complets.
 */
export function voicingMatches(v: Voicing, root: Note, type: ChordType, tuning?: Tuning): boolean {
  const tones = type.intervals.map((iv) => ({ iv, pc: pitchClass(transpose(root, iv)) }));
  const allowed = new Set(tones.map((t) => t.pc));
  const required = tones.filter((t) => !(type.intervals.length >= 4 && t.iv.degree === 5 && t.iv.semitones === 7)).map((t) => t.pc);
  const played = new Set(voicingMidi(v, tuning).map((m) => mod(m, 12)));
  return [...played].every((pc) => allowed.has(pc)) && required.every((pc) => played.has(pc));
}

/** Note la plus grave jouée (la basse de l'accord). */
export const voicingBassPitchClass = (v: Voicing, tuning?: Tuning): number | undefined => {
  const lowest = voicingMidi(v, tuning)[0];
  return lowest === undefined ? undefined : mod(lowest, 12);
};

/** Ce que joue réellement une corde d'un doigté : sa note orthographiée et son rôle dans l'accord. */
export interface SoundingString {
  readonly string: StringNumber;
  readonly fret: number;
  readonly midi: number;
  readonly note: Note;
  readonly interval: Interval;
}

/**
 * Analyse un doigté : pour chaque corde (ordre 6 → 1), `null` si étouffée, sinon la note jouée
 * et l'intervalle qu'elle forme avec la fondamentale. Lève une erreur si une note n'appartient pas à l'accord.
 */
export function analyzeVoicing(v: Voicing, root: Note, type: ChordType, tuning?: Tuning): (SoundingString | null)[] {
  const tones = type.intervals.map((interval) => ({ interval, note: transpose(root, interval) }));
  return v.frets.map((fret, idx) => {
    if (fret === null) return null;
    const string = STRING_BY_INDEX[idx]!;
    const midi = midiAt(string, fret, tuning);
    const tone = tones.find((t) => pitchClass(t.note) === mod(midi, 12));
    if (!tone) throw new Error(`La corde ${string} (frette ${fret}) joue une note étrangère à l'accord`);
    return { string, fret, midi, note: tone.note, interval: tone.interval };
  });
}

export interface ChordChange {
  readonly kind: 'changed' | 'added' | 'removed';
  readonly degree: number;
  readonly from?: Interval;
  readonly to?: Interval;
}

/** Compare deux types d'accord (même fondamentale) degré par degré : ce qui change, ce qui est ajouté ou retiré. */
export function compareChordTypes(from: ChordType, to: ChordType): ChordChange[] {
  const degrees = [...new Set([...from.intervals, ...to.intervals].map((iv) => iv.degree))].sort((a, b) => a - b);
  const out: ChordChange[] = [];
  for (const degree of degrees) {
    const a = from.intervals.find((iv) => iv.degree === degree);
    const b = to.intervals.find((iv) => iv.degree === degree);
    if (a && b) {
      if (a.semitones !== b.semitones) out.push({ kind: 'changed', degree, from: a, to: b });
    } else if (b) out.push({ kind: 'added', degree, to: b });
    else if (a) out.push({ kind: 'removed', degree, from: a });
  }
  return out;
}
