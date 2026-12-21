import type { TabNoteSpec, TabStep } from './tablature';
import {
  COMMON_ROOTS,
  INTERVALS as I,
  LETTER_PITCH_CLASS,
  SCALES,
  type Note,
  type ScaleId,
  type StringNumber,
  enharmonicNames,
  midiAt,
  mod,
  note,
  pitchClass,
  scaleRunMidi,
  scaleTones,
  transpose,
  transposeDown,
} from '@/theory';

/** Données du cours « Les notes et la gamme majeure ». Tout est calculé par `src/theory` ; rien n'est tapé « à la main ». */

/** Les 7 notes naturelles : Do Ré Mi Fa Sol La Si. */
export const NATURALS: readonly Note[] = ([0, 1, 2, 3, 4, 5, 6] as const).map((l) => note(l));

/** Distance en demi-tons entre chaque note naturelle et la suivante (Si → Do compris). */
export const NATURAL_STEPS: readonly number[] = NATURALS.map((n, i) => mod(pitchClass(NATURALS[(i + 1) % 7]!) - pitchClass(n), 12));

/** Numéro MIDI d'une note orthographiée dans une octave (Do central = Do4 = 60). Fa♯4 = Sol♭4 = 66. */
export const noteMidi = (n: Note, octave: number): number => 12 * (octave + 1) + LETTER_PITCH_CLASS[n.letter] + n.accidental;

/** Les 12 touches d'une octave de Do à Si, écrites avec des dièses (une seule orthographe par touche). */
export const CHROMATIC_SHARPS: readonly Note[] = Array.from({ length: 12 }, (_, pc) => enharmonicNames(pc)[0]!);
/** Les mêmes 12 touches, écrites avec des bémols. */
export const CHROMATIC_FLATS: readonly Note[] = Array.from({ length: 12 }, (_, pc) => {
  const names = enharmonicNames(pc);
  return names[1] ?? names[0]!;
});
/** Do4 à Do5 : les 13 notes montantes, de demi-ton en demi-ton. */
export const CHROMATIC_MIDI: readonly number[] = Array.from({ length: 13 }, (_, i) => 60 + i);

/** Do4 à Si4 : les sept notes naturelles. */
export const NATURALS_MIDI: readonly number[] = NATURALS.map((n) => noteMidi(n, 4));
/** Do4 à Do5 : les sept notes puis l'octave. */
export const OCTAVE_MIDI: readonly number[] = [...NATURALS_MIDI, 72];

/** Formules : tons et demi-tons entre les degrés successifs d'une gamme à 7 notes. */
export function scaleSteps(id: ScaleId): number[] {
  const iv = SCALES[id].intervals.map((x) => x.semitones);
  return iv.map((s, i) => (i + 1 < iv.length ? iv[i + 1]! : 12) - s);
}
export const stepLabel = (semitones: number): string => (semitones === 2 ? 'T' : semitones === 1 ? '½' : String(semitones));
export const MAJOR_FORMULA: readonly string[] = scaleSteps('major').map(stepLabel);
export const MINOR_FORMULA: readonly string[] = scaleSteps('naturalMinor').map(stepLabel);

/** Do majeur, de Do3 à Do4 (numéros MIDI). */
export const C_MAJOR_MIDI: readonly number[] = scaleRunMidi(48, SCALES.major);
/** La mineur naturel, de La2 à La3. */
export const A_MINOR_MIDI: readonly number[] = scaleRunMidi(45, SCALES.naturalMinor);
/** Do mineur naturel, de Do3 à Do4. */
export const C_MINOR_MIDI: readonly number[] = scaleRunMidi(48, SCALES.naturalMinor);

/** Do majeur sur une seule corde (la corde de La, frettes 3 à 15) : une frette = un demi-ton. */
export const ONE_STRING = { string: 5 as StringNumber, frets: [3, 5, 7, 8, 10, 12, 14, 15] as const };

/** Do majeur sur trois cordes, une octave : (corde, frette). */
export const C_MAJOR_TAB_POSITIONS: readonly (readonly [StringNumber, number])[] = [
  [5, 3],
  [4, 0],
  [4, 2],
  [4, 3],
  [3, 0],
  [3, 2],
  [2, 0],
  [2, 1],
];

const spec = (string: StringNumber, fret: number): TabNoteSpec => ({ string, fret });

/** Tablature de Do majeur ; `label(i)` donne le texte au-dessus de chaque note (nom de la note, selon la notation choisie). */
export function cMajorTab(label: (note: Note) => string): TabStep[] {
  const tones = scaleTones(note(0), SCALES.major).map((t) => t.note);
  return C_MAJOR_TAB_POSITIONS.map(([s, f], i) => ({ notes: [spec(s, f)], beats: 1, above: label(tones[i % 7]!) }));
}

/** Frettes (0 à `maxFret`) d'une corde qui donnent une note naturelle, avec la note. */
export function naturalsOnString(string: StringNumber, maxFret = 12): { fret: number; note: Note }[] {
  const out: { fret: number; note: Note }[] = [];
  for (let fret = 0; fret <= maxFret; fret++) {
    const names = enharmonicNames(midiAt(string, fret));
    if (names.length === 1) out.push({ fret, note: names[0]! });
  }
  return out;
}

/** Tablature des notes naturelles d'une corde, de la frette 0 à la frette 12. */
export function naturalsTab(string: StringNumber, label: (note: Note) => string): TabStep[] {
  return naturalsOnString(string).map((p) => ({ notes: [spec(string, p.fret)], beats: 1, above: label(p.note) }));
}

/** Armure d'une tonalité : les notes altérées de sa gamme. */
export interface KeySignature {
  sharps: number;
  flats: number;
  altered: Note[];
}

export function keySignature(root: Note, scale: 'major' | 'naturalMinor' = 'major'): KeySignature {
  const altered = scaleTones(root, SCALES[scale])
    .map((t) => t.note)
    .filter((n) => n.accidental !== 0);
  return {
    sharps: altered.filter((n) => n.accidental > 0).length,
    flats: altered.filter((n) => n.accidental < 0).length,
    altered,
  };
}

/** Tonique relative mineure : une tierce mineure sous la tonique majeure (Do → La). */
export const relativeMinor = (majorRoot: Note): Note => transposeDown(majorRoot, I.m3);

/** Tonique relative majeure : une tierce mineure au-dessus de la tonique mineure (La → Do). */
export const relativeMajor = (minorRoot: Note): Note => transpose(minorRoot, I.m3);

/** Quelques tonalités majeures courantes en guitare folk, du moins altéré au plus altéré. */
export const KEY_TABLE_ROOTS: readonly Note[] = [0, 7, 2, 9, 4, 5, 10, 3].map((pc) => COMMON_ROOTS[pc]!);

export interface CircleKey {
  major: Note;
  minor: Note;
  sharps: number;
  flats: number;
}

/**
 * Le cycle des quintes : 12 tonalités majeures, en montant d'une quinte juste à chaque pas (Do, Sol, Ré, La, Mi, Si, Fa♯, Ré♭, La♭, Mi♭, Si♭, Fa).
 * Le 7ᵉ pas (Fa♯ / Sol♭) est l'endroit où dièses et bémols se rejoignent.
 */
export const CIRCLE_OF_FIFTHS: readonly CircleKey[] = Array.from({ length: 12 }, (_, i) => {
  const major = COMMON_ROOTS[(i * 7) % 12]!;
  const sig = keySignature(major);
  return { major, minor: relativeMinor(major), sharps: sig.sharps, flats: sig.flats };
});

/** Ordre dans lequel les dièses apparaissent en montant le cycle : Fa Do Sol Ré La Mi Si. */
export const ORDER_OF_SHARPS: readonly Note[] = [3, 0, 4, 1, 5, 2, 6].map((l) => note(l as Note['letter'], 1));
