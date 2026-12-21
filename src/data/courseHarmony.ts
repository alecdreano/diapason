import {
  type ChordTypeId,
  type KeyMode,
  type Note,
  type Voicing,
  PROGRESSIONS,
  capoOptions,
  diatonicChords,
  note,
  progressionChords,
  shapeRoot,
  voicingMidi,
} from '@/theory';
import { simplestPosition } from './chordPositions';

/** Données du cours « Tonalités, degrés et capo » : tout vient de `src/theory/keys.ts`, rien n'est recalculé ici. */

export const DO = note(0);
export const SOL = note(4);
export const RE = note(1);
export const LA = note(5);
export const MI = note(2);
export const FA = note(3);

/** Tonalités affichées dans les tableaux de transposition. */
export const TRANSPOSE_KEYS: readonly Note[] = [DO, SOL, RE, LA, MI];

export const progression = (id: string) => {
  const p = PROGRESSIONS.find((x) => x.id === id);
  if (!p) throw new Error(`Grille inconnue : ${id}`);
  return p;
};

/** Les 7 accords (triades) d'une tonalité majeure. */
export const majorFamily = (key: Note) => diatonicChords(key, 'major', false);

/** Les 12 mesures du blues : accord de chaque mesure, dans la tonalité donnée. */
export const bluesBars = (key: Note) => progressionChords(key, progression('blues'));

/** Doigté le plus simple d'un accord, ou une erreur si le cours en promet un qui n'existe pas. */
export function playableVoicing(root: Note, type: ChordTypeId): Voicing {
  const p = simplestPosition(root, type);
  if (!p) throw new Error('Pas de doigté pour cet accord');
  return p.voicing;
}

export interface PlayedChord {
  /** Accord qui sonne (dans la tonalité demandée). */
  sounding: Note;
  /** Forme jouée à la main (avec capo : plus bas que ce qui sonne). */
  shape: Note;
  type: ChordTypeId;
  roman: string;
  midis: number[];
}

/** Chaque accord d'une grille avec les doigtés les plus simples ; avec un capo à la frette `capo`, on joue les formes de la tonalité `key - capo`. */
export function progressionMidis(key: Note, id: string, capo = 0): PlayedChord[] {
  const prog = progression(id);
  const sounding = progressionChords(key, prog);
  const shapes = progressionChords(shapeRoot(key, capo), prog);
  return shapes.map((c, i) => ({
    sounding: sounding[i]!.root,
    shape: c.root,
    type: c.type,
    roman: c.roman,
    midis: voicingMidi(playableVoicing(c.root, c.type)).map((m) => m + capo),
  }));
}

/** Pour la leçon sur le capo : sonner en La en jouant des formes de Sol avec un capo en case 2. */
export const CAPO_EXAMPLE = { sounding: LA, capo: 2, mode: 'major' as KeyMode };

export const capoFor = (key: Note, mode: KeyMode) => capoOptions(key, mode);

/** Emprunts : ♭VII (issu du mineur naturel) et V/V (dominante de la dominante). */
export function borrowedChords(key: Note) {
  const flatSeven = diatonicChords(key, 'minor', false)[6]!;
  const dominant = diatonicChords(key, 'major', false)[4]!;
  const vOfV = diatonicChords(dominant.root, 'major', true)[4]!;
  return { flatSeven: { root: flatSeven.root, type: flatSeven.type }, vOfV: { root: vOfV.root, type: vOfV.type } };
}

/** Grille libre (exemples d'emprunts) : chaque accord avec son doigté le plus simple et son chiffre romain. */
export function customChords(items: readonly { root: Note; type: ChordTypeId; roman: string }[]): PlayedChord[] {
  return items.map((c) => ({
    sounding: c.root,
    shape: c.root,
    type: c.type,
    roman: c.roman,
    midis: voicingMidi(playableVoicing(c.root, c.type)),
  }));
}

/** Exemples d'emprunts en Do majeur : Do – ♭VII – Fa – Do, et Do – V/V – Sol – Do. */
export function borrowedExamples(key: Note) {
  const { flatSeven, vOfV } = borrowedChords(key);
  const d = majorFamily(key);
  return {
    flatSeven: customChords([
      { root: d[0]!.root, type: 'major', roman: 'I' },
      { root: flatSeven.root, type: flatSeven.type, roman: '♭VII' },
      { root: d[3]!.root, type: 'major', roman: 'IV' },
      { root: d[0]!.root, type: 'major', roman: 'I' },
    ]),
    vOfV: customChords([
      { root: d[0]!.root, type: 'major', roman: 'I' },
      { root: vOfV.root, type: vOfV.type, roman: 'V/V' },
      { root: d[4]!.root, type: 'major', roman: 'V' },
      { root: d[0]!.root, type: 'major', roman: 'I' },
    ]),
  };
}
