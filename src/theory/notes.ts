/**
 * Notes : le vocabulaire de base du cœur théorique.
 * Une note « orthographiée » = une lettre (Do…Si) + une altération. Cela distingue
 * Fa♯ de Sol♭ (même son, noms différents) et permet d'écrire correctement
 * Mi♯ dans Fa♯ majeur ou Si♭ dans Fa majeur.
 */
export type Letter = 0 | 1 | 2 | 3 | 4 | 5 | 6; // C D E F G A B
export type Accidental = -2 | -1 | 0 | 1 | 2;
export type Notation = 'fr' | 'en';

export interface Note {
  readonly letter: Letter;
  readonly accidental: Accidental;
}

/** Classe de hauteur (0–11) de chaque lettre naturelle. */
export const LETTER_PITCH_CLASS = [0, 2, 4, 5, 7, 9, 11] as const;
const LETTER_EN = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
const LETTER_FR = ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si'] as const;
const ACCIDENTAL_SYMBOL: Record<Accidental, string> = { '-2': '𝄫', '-1': '♭', '0': '', '1': '♯', '2': '𝄪' };

export const mod = (n: number, m: number): number => ((n % m) + m) % m;

export function note(letter: Letter, accidental: Accidental = 0): Note {
  return { letter, accidental };
}

/** Classe de hauteur 0–11 (Do = 0). Fa♯ et Sol♭ donnent tous deux 6. */
export function pitchClass(n: Note): number {
  return mod(LETTER_PITCH_CLASS[n.letter] + n.accidental, 12);
}

export function sameNote(a: Note, b: Note): boolean {
  return a.letter === b.letter && a.accidental === b.accidental;
}

export function formatNote(n: Note, notation: Notation = 'fr'): string {
  const name = notation === 'fr' ? LETTER_FR[n.letter] : LETTER_EN[n.letter];
  return name + ACCIDENTAL_SYMBOL[n.accidental];
}

/** Lit « F#», « Bb », « F♯ », « Do », « Réb »… (notation anglaise ou française). */
export function parseNote(text: string): Note {
  const m = /^(do|re|ré|mi|fa|sol|la|si|[A-Ga-g])([#♯b♭x]{0,2})$/i.exec(text.trim());
  if (!m) throw new Error(`Note illisible : « ${text} »`);
  const base = m[1]!.toLowerCase();
  const fr = ['do', 're', 'ré', 'mi', 'fa', 'sol', 'la', 'si'];
  const letter = (fr.includes(base) ? [0, 1, 1, 2, 3, 4, 5, 6][fr.indexOf(base)] : 'cdefgab'.indexOf(base)) as Letter;
  const acc = [...(m[2] ?? '')].reduce((sum, c) => sum + (c === '#' || c === '♯' ? 1 : c === 'x' ? 2 : -1), 0);
  if (acc < -2 || acc > 2) throw new Error(`Altération trop grande : « ${text} »`);
  return note(letter, acc as Accidental);
}

/**
 * Noms usuels d'une classe de hauteur : une seule note naturelle,
 * ou deux orthographes (dièse puis bémol) pour les touches noires.
 */
export function enharmonicNames(pc: number): Note[] {
  const p = mod(pc, 12);
  const natural = LETTER_PITCH_CLASS.indexOf(p as 0 | 2 | 4 | 5 | 7 | 9 | 11);
  if (natural >= 0) return [note(natural as Letter)];
  const sharp = LETTER_PITCH_CLASS.indexOf(mod(p - 1, 12) as 0 | 2 | 4 | 5 | 7 | 9 | 11);
  const flat = LETTER_PITCH_CLASS.indexOf(mod(p + 1, 12) as 0 | 2 | 4 | 5 | 7 | 9 | 11);
  return [note(sharp as Letter, 1), note(flat as Letter, -1)];
}

/** Fréquence en Hz d'une note MIDI (La4 = 69, diapason réglable, 440 Hz par défaut). */
export function midiToFrequency(midi: number, a4 = 440): number {
  return a4 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Les 12 fondamentales avec l'orthographe la plus courante en guitare
 * (Do, Ré♭, Ré, Mi♭, Mi, Fa, Fa♯, Sol, La♭, La, Si♭, Si). L'index = la classe de hauteur.
 */
export const COMMON_ROOTS: readonly Note[] = [
  note(0),
  note(1, -1),
  note(1),
  note(2, -1),
  note(2),
  note(3),
  note(3, 1),
  note(4),
  note(5, -1),
  note(5),
  note(6, -1),
  note(6),
];

/** Lit une note avec octave (« E2 », « F#4 », « Bb3 ») et renvoie son numéro MIDI (Do central C4 = 60). */
export function parseScientific(text: string): number {
  const m = /^([A-Ga-g][#b♯♭]?)(-?\d)$/.exec(text.trim());
  if (!m) throw new Error(`Note avec octave illisible : « ${text} »`);
  return 12 * (Number(m[2]) + 1) + pitchClass(parseNote(m[1]!));
}
