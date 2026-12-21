import { PROGRESSIONS, type ProgressionChord, parseNote, progressionChords } from '@/theory';

/** Suites d'accords proposées pour s'exercer (rythme, arpèges). */
export interface ChordSet {
  id: string;
  label: string;
  chords: () => ProgressionChord[];
}

const pop = (key: string) =>
  progressionChords(
    parseNote(key),
    PROGRESSIONS.find((p) => p.id === 'pop')!,
  );
const single = (root: string, type: 'major' | 'minor'): ProgressionChord[] => [{ root: parseNote(root), type, roman: '', symbol: '' }];

export const CHORD_SETS: readonly ChordSet[] = [
  { id: 'em', label: 'Un seul accord (Mi mineur)', chords: () => single('E', 'minor') },
  { id: 'am', label: 'Un seul accord (La mineur)', chords: () => single('A', 'minor') },
  { id: 'pop-g', label: 'Sol – Ré – Mi m – Do', chords: () => pop('G') },
  { id: 'pop-c', label: 'Do – Sol – La m – Fa', chords: () => pop('C') },
  { id: 'pop-d', label: 'Ré – La – Si m – Sol', chords: () => pop('D') },
];
