import { PROGRESSIONS, type ProgressionChord, parseNote, progressionChords } from '@/theory';

/** Suites d'accords proposées pour s'exercer (rythme, arpèges). */
export interface ChordSet {
  id: string;
  /** Libellé français (défaut) ; la version anglaise est dans `labelEn` (voir `chordSetLabel`). */
  label: string;
  labelEn: string;
  chords: () => ProgressionChord[];
}

const pop = (key: string) =>
  progressionChords(
    parseNote(key),
    PROGRESSIONS.find((p) => p.id === 'pop')!,
  );
const single = (root: string, type: 'major' | 'minor'): ProgressionChord[] => [{ root: parseNote(root), type, roman: '', symbol: '' }];

export const CHORD_SETS: readonly ChordSet[] = [
  { id: 'em', label: 'Un seul accord (Mi mineur)', labelEn: 'A single chord (E minor)', chords: () => single('E', 'minor') },
  { id: 'am', label: 'Un seul accord (La mineur)', labelEn: 'A single chord (A minor)', chords: () => single('A', 'minor') },
  { id: 'pop-g', label: 'Sol – Ré – Mi m – Do', labelEn: 'G – D – Em – C', chords: () => pop('G') },
  { id: 'pop-c', label: 'Do – Sol – La m – Fa', labelEn: 'C – G – Am – F', chords: () => pop('C') },
  { id: 'pop-d', label: 'Ré – La – Si m – Sol', labelEn: 'D – A – Bm – G', chords: () => pop('D') },
];

/** Libellé d'une suite d'accords dans la langue donnée. */
export const chordSetLabel = (set: ChordSet, locale: 'fr' | 'en'): string => (locale === 'en' ? set.labelEn : set.label);
