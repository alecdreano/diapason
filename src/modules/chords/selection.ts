import { CHORD_TYPES, CHORD_TYPE_ORDER, type ChordTypeId, type Note, note } from '@/theory';

/** Accord actuellement consulté, partagé entre l'explorateur et la galerie. */
export interface Selection {
  /** Fondamentale, orthographiée (Do♯ ≠ Ré♭). */
  root: Note;
  type: ChordTypeId;
  /** Position choisie (`null` = la première disponible). */
  positionId: string | null;
  /** Type consulté juste avant, pour « ce qui change ». */
  from: ChordTypeId | null;
}

export const INITIAL_SELECTION: Selection = { root: note(0), type: 'major', positionId: null, from: null };

const TYPE_LABELS: Record<ChordTypeId, string> = {
  major: 'Majeur',
  minor: 'Mineur',
  dominant7: 'Septième',
  major7: 'Majeur septième',
  minor7: 'Mineur septième',
  sus2: 'sus2',
  sus4: 'sus4',
  add9: 'add9',
  power: 'Power chord',
  diminished: 'Diminué',
  halfDiminished: 'Demi-diminué',
  major6: 'Sixte',
  minor6: 'Mineur sixte',
  dominant9: 'Neuvième',
  sus7: '7sus4',
};
export const typeLabel = (t: ChordTypeId): string => TYPE_LABELS[t] ?? CHORD_TYPES[t].name;

/** Types proposés par défaut : les accords du quotidien. Les autres demandent le mode expert. */
export const SIMPLE_TYPES: readonly ChordTypeId[] = ['major', 'minor', 'dominant7', 'major7', 'minor7', 'power'];

/** Types d'accords disponibles selon le mode (simple ou expert), dans l'ordre d'affichage. */
export const availableTypes = (expert: boolean): readonly ChordTypeId[] => (expert ? CHORD_TYPE_ORDER : SIMPLE_TYPES);
