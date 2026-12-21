import type { Locale } from '@/i18n/locale';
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
  simpleDegree,
  transpose,
} from '@/theory';
import type { DiagramLabel } from '@/ui/ChordDiagram';
import type { FretMark } from '@/ui/Fretboard';

/** Degrés simples (1 à 7) des cordes d'un doigté, `null` pour une corde étouffée. */
export const voicingDegrees = (v: Parameters<typeof analyzeVoicing>[0], root: Note, type: ChordType): (number | null)[] =>
  analyzeVoicing(v, root, type).map((s) => (s ? simpleDegree(s.interval) : null));

export type LabelMode = 'notes' | 'degrees';

/** Ce qu'il faut pour dessiner un doigté : fondamentales, étiquettes et repères sur le manche. */
export interface PositionView {
  analysis: (SoundingString | null)[];
  roots: boolean[];
  /** Degré simple (1 à 7) de chaque corde jouée : sert au code couleur des degrés. */
  degrees: (number | null)[];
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
    degrees: analysis.map((s) => (s ? simpleDegree(s.interval) : null)),
    labels: analysis.map((s) => (s ? { text: text(s), emphasis: emphasisDegrees.has(s.interval.degree) } : null)),
    marks: analysis
      .filter((s): s is SoundingString => s !== null)
      .map((s) => ({
        string: s.string,
        fret: s.fret,
        label: text(s),
        variant: pitchClass(s.note) === rootPc ? ('root' as const) : ('note' as const),
        degree: simpleDegree(s.interval),
      })),
    maxFret: Math.max(12, ...frets) > 12 ? 15 : 12,
  };
}

/** Texte court d'une position : « Position ouverte », « Barré · forme de Mi · frette 5 » (ou « Open position », « Barre · E shape · fret 5 »). */
export function positionLabel(p: ChordPosition, fmt: (n: Note) => string, short = false, locale: Locale = 'fr'): string {
  const en = locale === 'en';
  if (p.kind === 'open') return short ? (en ? 'Open' : 'Ouverte') : en ? 'Open position' : 'Position ouverte';
  const shape = p.shape === 'E' ? fmt(note(2)) : fmt(note(5));
  const kind = p.kind === 'power' ? 'Power chord' : p.kind === 'shape' ? (en ? 'Moveable shape' : 'Forme mobile') : en ? 'Barre' : 'Barré';
  if (en) return short ? `${kind} ${shape} · fr. ${p.fret}` : `${kind} · ${shape} shape · fret ${p.fret}`;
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
const DEGREE_NAMES_EN: Record<number, string> = {
  1: 'root',
  2: 'second',
  3: 'third',
  4: 'fourth',
  5: 'fifth',
  6: 'sixth',
  7: 'seventh',
  9: 'ninth',
};
export const degreeName = (degree: number, locale: Locale = 'fr'): string =>
  (locale === 'en' ? DEGREE_NAMES_EN : DEGREE_NAMES)[degree] ?? (locale === 'en' ? `degree ${degree}` : `degré ${degree}`);

/** Phrases lisibles décrivant ce qui change entre deux types d'accord (même fondamentale). */
export function describeChanges(root: Note, changes: readonly ChordChange[], fmt: (n: Note) => string, locale: Locale = 'fr'): string[] {
  const en = locale === 'en';
  return changes.map((c) => {
    const name = degreeName(c.degree, locale);
    const cap = `${name[0]!.toUpperCase()}${name.slice(1)}`;
    const from = c.from ? fmt(transpose(root, c.from)) : '';
    const to = c.to ? fmt(transpose(root, c.to)) : '';
    if (c.kind === 'changed') return en ? `The ${name} changes from ${from} to ${to}.` : `La ${name} passe de ${from} à ${to}.`;
    if (c.kind === 'added') return en ? `${cap} added: ${to}.` : `${cap} ajoutée : ${to}.`;
    return en ? `${cap} removed: ${from}.` : `${cap} retirée : ${from}.`;
  });
}
