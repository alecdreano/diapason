import { CHORD_LEVEL, type Level, forLevel } from '@/data/levels';
import type { Locale } from '@/i18n/locale';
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
const TYPE_LABELS_EN: Record<ChordTypeId, string> = {
  major: 'Major',
  minor: 'Minor',
  dominant7: 'Seventh',
  major7: 'Major seventh',
  minor7: 'Minor seventh',
  sus2: 'sus2',
  sus4: 'sus4',
  add9: 'add9',
  power: 'Power chord',
  diminished: 'Diminished',
  halfDiminished: 'Half-diminished',
  major6: 'Sixth',
  minor6: 'Minor sixth',
  dominant9: 'Ninth',
  sus7: '7sus4',
};
export const typeLabel = (t: ChordTypeId, locale: Locale = 'fr'): string =>
  (locale === 'en' ? TYPE_LABELS_EN[t] : TYPE_LABELS[t]) ?? CHORD_TYPES[t].name;

/** Types d'accords disponibles au niveau donné (voir `CHORD_LEVEL`), dans l'ordre d'affichage. */
export const availableTypes = (level: Level): readonly ChordTypeId[] => forLevel(CHORD_TYPE_ORDER, (t) => CHORD_LEVEL[t], level);
