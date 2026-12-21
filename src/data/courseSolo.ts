import { COURSE_CHORDS } from './courseChords';
import type { TabNoteSpec, TabStep } from './tablature';
import {
  type FretPosition,
  type Note,
  type ScaleDefinition,
  type StringNumber,
  SCALES,
  STRING_NUMBERS,
  chordNotes,
  CHORD_TYPES,
  degreeLabel,
  INTERVALS,
  midiAt,
  mod,
  note,
  pitchClass,
  scalePitchClasses,
  transpose,
  voicingMidi,
} from '@/theory';

/**
 * Données du cours « La pentatonique et les premiers solos ».
 * Tout est calculé à partir de `src/theory` ; seules les phrases musicales (motifs) sont écrites à la main, puis vérifiées par test.
 */

/** Tonalité de travail du cours : La (Am, ou La blues). */
export const ROOT: Note = note(5);

// ───────────────────────── Boîtes ─────────────────────────

/** Les cinq boîtes de la pentatonique, en La : fenêtres de frettes. La boîte 3 est un peu plus large (5 frettes). */
export interface PentaBox {
  n: 1 | 2 | 3 | 4 | 5;
  from: number;
  to: number;
}
export const PENTA_BOXES: readonly PentaBox[] = [
  { n: 1, from: 5, to: 8 },
  { n: 2, from: 7, to: 10 },
  { n: 3, from: 9, to: 13 },
  { n: 4, from: 12, to: 15 },
  { n: 5, from: 14, to: 17 },
];

/** Positions d'une gamme (pentatonique, blues…) dans une fenêtre de frettes, de la fondamentale `root`. */
export function windowPositions(scale: ScaleDefinition, root: Note, from: number, to: number): FretPosition[] {
  const pcs = scalePitchClasses(root, scale);
  const out: FretPosition[] = [];
  for (const string of STRING_NUMBERS) {
    for (let fret = from; fret <= to; fret++) if (pcs.has(mod(midiAt(string, fret), 12))) out.push({ string, fret });
  }
  return out;
}

/** Les notes d'une fenêtre, de la plus grave à la plus aiguë (une seule position par hauteur). */
export function ascending(positions: readonly FretPosition[]): FretPosition[] {
  const byMidi = new Map<number, FretPosition>();
  for (const p of positions) {
    const m = midiAt(p.string, p.fret);
    const old = byMidi.get(m);
    if (!old || p.string > old.string) byMidi.set(m, p);
  }
  return [...byMidi.entries()].sort((a, b) => a[0] - b[0]).map(([, p]) => p);
}

/** Frette de la fondamentale sur la corde 6 (0 à 11) : c'est elle qui place la boîte 1 dans n'importe quelle tonalité. */
export const rootFretOnLowE = (root: Note): number => mod(pitchClass(root) - mod(midiAt(6, 0), 12), 12);

/** La boîte 1 de la pentatonique mineure dans une tonalité quelconque : la forme glisse avec la fondamentale. */
export const boxOneAt = (root: Note): FretPosition[] => {
  const f = rootFretOnLowE(root);
  return windowPositions(SCALES.pentatonicMinor, root, f, f + 3);
};

// ───────────────────────── Tablatures ─────────────────────────

const n = (string: StringNumber, fret: number, extra: Partial<TabNoteSpec> = {}): TabNoteSpec => ({ string, fret, ...extra });
const one = (string: StringNumber, fret: number, beats = 1, extra: Partial<TabNoteSpec> = {}): TabStep => ({
  notes: [n(string, fret, extra)],
  beats,
});
/** Silence : une colonne vide. */
export const rest = (beats: number): TabStep => ({ notes: [], beats });

/** Étiquette de degré (« 1 », « ♭3 »…) d'une hauteur par rapport à une gamme de fondamentale `root`, ou null si elle n'en fait pas partie. */
export function degreeOf(midi: number, root: Note, scale: ScaleDefinition): string | null {
  const semis = mod(midi - pitchClass(root), 12);
  const iv = scale.intervals.find((i) => i.semitones === semis);
  return iv ? degreeLabel(iv) : null;
}

/** Ajoute au-dessus de chaque note son degré dans la gamme (les silences et accords sont laissés tels quels). */
export function withDegrees(steps: readonly TabStep[], root: Note, scale: ScaleDefinition): TabStep[] {
  return steps.map((s) => {
    if (s.notes.length !== 1) return s;
    const only = s.notes[0]!;
    const d = degreeOf(midiAt(only.string, only.fret), root, scale);
    return d ? { ...s, above: d } : s;
  });
}

/** Colonnes devant lesquelles tracer une barre de mesure (hors début et fin). */
export function barLines(steps: readonly TabStep[], beatsPerBar = 4): number[] {
  const out: number[] = [];
  let t = 0;
  steps.forEach((s, i) => {
    if (i > 0 && t > 0 && Math.abs(t / beatsPerBar - Math.round(t / beatsPerBar)) < 1e-9) out.push(i);
    t += s.beats ?? 1;
  });
  return out;
}

export const totalBeats = (steps: readonly TabStep[]): number => steps.reduce((sum, s) => sum + (s.beats ?? 1), 0);

const toSteps = (positions: readonly FretPosition[], beats: number): TabStep[] => positions.map((p) => one(p.string, p.fret, beats));

const PENTA_MINOR = SCALES.pentatonicMinor;
const BOX_1 = PENTA_BOXES[0]!;

/** Boîte 1 : montée puis descente, notes de la plus grave à la plus aiguë. */
export const BOX1_NOTES: FretPosition[] = ascending(windowPositions(PENTA_MINOR, ROOT, BOX_1.from, BOX_1.to));
export const BOX1_UP: TabStep[] = withDegrees(toSteps(BOX1_NOTES, 1), ROOT, PENTA_MINOR);
export const BOX1_DOWN: TabStep[] = withDegrees(toSteps([...BOX1_NOTES].reverse(), 1), ROOT, PENTA_MINOR);

/** Pentatonique majeure de La, boîte à la frette 2 (même forme que la boîte 1 de Fa♯ mineur). */
export const MAJOR_BOX = { from: 2, to: 5 } as const;
export const MAJOR_A_NOTES: FretPosition[] = ascending(windowPositions(SCALES.pentatonicMajor, ROOT, MAJOR_BOX.from, MAJOR_BOX.to));
export const MAJOR_A_UP: TabStep[] = withDegrees(toSteps(MAJOR_A_NOTES, 1), ROOT, SCALES.pentatonicMajor);

/** Les mêmes notes que la boîte 1 de La mineur, mais de Do à Do : c'est du Do majeur pentatonique (la « relative »). */
export const RELATIVE_C = note(0);
export const C_TO_C_NOTES: FretPosition[] = (() => {
  const run = BOX1_NOTES.map((p) => ({ p, m: midiAt(p.string, p.fret) }));
  const first = run.findIndex((x) => mod(x.m, 12) === pitchClass(RELATIVE_C));
  const last = run.findIndex((x, i) => i > first && mod(x.m, 12) === pitchClass(RELATIVE_C));
  return run.slice(first, last + 1).map((x) => x.p);
})();
export const C_TO_C_UP: TabStep[] = withDegrees(toSteps(C_TO_C_NOTES, 1), RELATIVE_C, SCALES.pentatonicMajor);

/** Une première idée : une question (mesure 1) et une réponse (mesure 2), cinq notes de la gamme. */
export const FIRST_IDEA: TabStep[] = withDegrees(
  [one(2, 5, 1), one(2, 8, 1), one(1, 5, 2), one(3, 5, 1), one(3, 7, 1), one(4, 7, 2)],
  ROOT,
  PENTA_MINOR,
);

/**
 * Phrase d'exemple en 4 mesures (boîte 1) : un motif de trois notes, répété, légèrement varié,
 * puis une réponse qui descend et finit sur la tonique. Des silences entre les idées.
 */
export const PHRASE: TabStep[] = withDegrees(
  [
    // Mesure 1 : le motif, puis un silence.
    one(2, 5, 0.5),
    one(2, 8, 0.5),
    one(1, 5, 1),
    rest(2),
    // Mesure 2 : le même motif.
    one(2, 5, 0.5),
    one(2, 8, 0.5),
    one(1, 5, 1),
    rest(2),
    // Mesure 3 : variation (la dernière note monte d'un cran).
    one(2, 5, 0.5),
    one(2, 8, 0.5),
    one(1, 8, 1),
    rest(2),
    // Mesure 4 : la réponse, qui descend et se pose sur la tonique.
    one(2, 8, 0.5),
    one(2, 5, 0.5),
    one(3, 7, 0.5),
    one(3, 5, 0.5),
    one(4, 7, 2),
  ],
  ROOT,
  PENTA_MINOR,
);

// ───────────────────────── Blues ─────────────────────────

/** La gamme blues en La, boîte 1 : la pentatonique + la note bleue (Mi♭ = ♭5). */
export const BLUES = SCALES.blues;
export const BLUE_NOTE: Note = transpose(ROOT, INTERVALS.d5);
export const BLUES_BOX_NOTES: FretPosition[] = ascending(windowPositions(BLUES, ROOT, BOX_1.from, BOX_1.to));
export const BLUES_UP: TabStep[] = withDegrees(toSteps(BLUES_BOX_NOTES, 1), ROOT, BLUES);

/** Un trait de blues : on glisse de Ré à Mi en passant par la note bleue, et on redescend sur la tonique. */
export const BLUES_LICK: TabStep[] = withDegrees(
  [
    one(6, 5, 0.5),
    one(6, 8, 0.5),
    one(5, 5, 0.5),
    one(5, 6, 0.5, { link: 'h' }),
    one(5, 7, 1, { link: 'h' }),
    one(5, 6, 0.5, { link: 'p' }),
    one(5, 5, 0.5, { link: 'p' }),
    one(6, 8, 0.5),
    one(6, 5, 1.5),
    rest(2),
  ],
  ROOT,
  BLUES,
);

// ───────────────────────── Accompagnement ─────────────────────────

const chordStep = (id: 'Am' | 'G' | 'F', beats: number, above: string): TabStep => {
  const v = COURSE_CHORDS[id].voicing;
  const stringsTopDown: StringNumber[] = [6, 5, 4, 3, 2, 1];
  const notes: TabNoteSpec[] = [];
  v.frets.forEach((fret, i) => {
    if (fret !== null) notes.push(n(stringsTopDown[i]!, fret));
  });
  return { notes, beats, above };
};

/** La grille Am – G – F – G, un accord par mesure (écoute-la, puis joue-la toi-même). */
export const GRID_AM: readonly { id: 'Am' | 'G' | 'F'; label: string }[] = [
  { id: 'Am', label: 'Am' },
  { id: 'G', label: 'G' },
  { id: 'F', label: 'F' },
  { id: 'G', label: 'G' },
];
export const gridSteps = (fmtName: (id: 'Am' | 'G' | 'F') => string): TabStep[] => GRID_AM.map((c) => chordStep(c.id, 4, fmtName(c.id)));

/** Notes de la gamme pentatonique de La mineur qui sont aussi des notes de l'accord : les « notes sûres » sur cet accord. */
export function safeNotes(id: 'Am' | 'G' | 'F', scale: ScaleDefinition = PENTA_MINOR, root: Note = ROOT): Note[] {
  const chord = COURSE_CHORDS[id];
  const pcs = scalePitchClasses(root, scale);
  return chordNotes(chord.root, CHORD_TYPES[chord.type]).filter((x) => pcs.has(pitchClass(x)));
}

export const chordMidis = (id: 'Am' | 'G' | 'F'): number[] => voicingMidi(COURSE_CHORDS[id].voicing);

/** Les 12 mesures du blues : degrés de l'accord à chaque mesure (I = La7, IV = Ré7, V = Mi7). */
export type BluesDegree = 'I' | 'IV' | 'V';
export const BLUES_12: readonly BluesDegree[] = ['I', 'I', 'I', 'I', 'IV', 'IV', 'I', 'I', 'V', 'IV', 'I', 'V'];
export const BLUES_DEGREE_INTERVAL = { I: INTERVALS.P1, IV: INTERVALS.P4, V: INTERVALS.P5 } as const;
export const bluesRoot = (d: BluesDegree, tonic: Note = ROOT): Note => transpose(tonic, BLUES_DEGREE_INTERVAL[d]);

// ───────────────────────── Autres boîtes ─────────────────────────

export const boxPositions = (box: PentaBox, root: Note = ROOT): FretPosition[] => windowPositions(PENTA_MINOR, root, box.from, box.to);

/** Positions de la fondamentale (La) dans une boîte : ce sont les repères pour s'y retrouver. */
export const rootPositions = (positions: readonly FretPosition[], root: Note = ROOT): FretPosition[] =>
  positions.filter((p) => mod(midiAt(p.string, p.fret), 12) === pitchClass(root));

/** Tonalités mineures usuelles et frette de la corde 6 où poser la boîte 1. */
export const KEY_SHIFTS: readonly Note[] = [note(2), note(4), note(5), note(6), note(0), note(1)];
