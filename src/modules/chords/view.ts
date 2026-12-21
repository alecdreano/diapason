import type { ChordPosition } from '@/data/chordPositions';
import {
  type ChordChange,
  type ChordType,
  type Note,
  type SoundingString,
  analyzeVoicing,
  degreeLabel,
  note,
  pitchClass,
  transpose,
} from '@/theory';
import type { DiagramLabel } from '@/ui/ChordDiagram';
import type { FretMark } from '@/ui/Fretboard';

export type LabelMode = 'notes' | 'degrees';

/** Ce qu'il faut pour dessiner un doigté : fondamentales, étiquettes et repères sur le manche. */
export interface PositionView {
  analysis: (SoundingString | null)[];
  roots: boolean[];
  labels: (DiagramLabel | null)[];
  marks: FretMark[];
  /** Dernière frette à afficher sur le manche complet. */
  maxFret: number;
}

export function describePosition(
  root: Note,
  type: ChordType,
  position: ChordPosition,
  mode: LabelMode,
  fmt: (n: Note) => string,
  emphasisDegrees: ReadonlySet<number> = new Set(),
): PositionView {
  const analysis = analyzeVoicing(position.voicing, root, type);
  const rootPc = pitchClass(root);
  const text = (s: SoundingString) => (mode === 'notes' ? fmt(s.note) : degreeLabel(s.interval));
  const frets = analysis.filter((s): s is SoundingString => s !== null).map((s) => s.fret);
  return {
    analysis,
    roots: analysis.map((s) => s !== null && pitchClass(s.note) === rootPc),
    labels: analysis.map((s) => (s ? { text: text(s), emphasis: emphasisDegrees.has(s.interval.degree) } : null)),
    marks: analysis
      .filter((s): s is SoundingString => s !== null)
      .map((s) => ({
        string: s.string,
        fret: s.fret,
        label: text(s),
        variant: pitchClass(s.note) === rootPc ? ('root' as const) : ('note' as const),
      })),
    maxFret: Math.max(12, ...frets) > 12 ? 15 : 12,
  };
}

/** Texte court d'une position : « Position ouverte », « Barré · forme de Mi · frette 5 ». */
export function positionLabel(p: ChordPosition, fmt: (n: Note) => string, short = false): string {
  if (p.kind === 'open') return short ? 'Ouverte' : 'Position ouverte';
  const shape = p.shape === 'E' ? fmt(note(2)) : fmt(note(5));
  const kind = p.kind === 'power' ? 'Power chord' : p.kind === 'shape' ? 'Forme mobile' : 'Barré';
  return short ? `${kind} ${shape} · fr. ${p.fret}` : `${kind} · forme de ${shape} · frette ${p.fret}`;
}

const DEGREE_NAMES: Record<number, string> = {
  1: 'fondamentale',
  2: 'seconde',
  3: 'tierce',
  4: 'quarte',
  5: 'quinte',
  6: 'sixte',
  7: 'septième',
  9: 'neuvième',
};
export const degreeName = (degree: number): string => DEGREE_NAMES[degree] ?? `degré ${degree}`;

/** Phrases lisibles décrivant ce qui change entre deux types d'accord (même fondamentale). */
export function describeChanges(root: Note, changes: readonly ChordChange[], fmt: (n: Note) => string): string[] {
  return changes.map((c) => {
    const name = degreeName(c.degree);
    const from = c.from ? fmt(transpose(root, c.from)) : '';
    const to = c.to ? fmt(transpose(root, c.to)) : '';
    if (c.kind === 'changed') return `La ${name} passe de ${from} à ${to}.`;
    if (c.kind === 'added') return `${name[0]!.toUpperCase()}${name.slice(1)} ajoutée : ${to}.`;
    return `${name[0]!.toUpperCase()}${name.slice(1)} retirée : ${from}.`;
  });
}
