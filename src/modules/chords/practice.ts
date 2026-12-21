import { type ChordPosition, positionsFor } from '@/data/chordPositions';
import { COMMON_ROOTS, type ChordTypeId, type KeyMode, type Note, PROGRESSIONS, type Progression, progressionChords } from '@/theory';

/**
 * Grille d'entraînement : une vraie progression de 4 accords, dans une tonalité tirée au hasard.
 * Logique pure et testable.
 */
export type PracticeStyle = 'all' | KeyMode | 'blues';

export interface PracticeSettings {
  style: PracticeStyle;
  /** false = accords ouverts uniquement (power chords décalés autorisés, pas de barré) : seules les tonalités faciles sortent. */
  barres: boolean;
}

export interface PracticeChord {
  root: Note;
  type: ChordTypeId;
  roman: string;
  position: ChordPosition;
}

export interface PracticeGrid {
  progression: Progression;
  keyRoot: Note;
  chords: PracticeChord[];
}

const fromTheory = (id: string): Progression => PROGRESSIONS.find((p) => p.id === id)!;

/** Progressions de 4 accords, toutes classiques (grilles de la pop, du folk, du blues, du flamenco…). */
export const PRACTICE_PROGRESSIONS: readonly Progression[] = [
  fromTheory('pop'),
  fromTheory('fifties'),
  fromTheory('three'),
  {
    id: 'axis-minor-first',
    name: 'vi – IV – I – V',
    mode: 'major',
    degrees: [5, 3, 0, 4],
    note: 'La grille pop, commencée sur le relatif mineur.',
  },
  {
    id: 'turnaround',
    name: 'I – vi – ii – V',
    mode: 'major',
    degrees: [0, 5, 1, 4],
    note: 'Le « turnaround » : il ramène toujours au début.',
  },
  { id: 'folk', name: 'I – IV – I – V', mode: 'major', degrees: [0, 3, 0, 4], note: 'Le folk et la country : du simple, qui marche.' },
  {
    id: 'blues-quick',
    name: 'Blues : I7 – IV7 – I7 – V7',
    mode: 'major',
    degrees: [0, 3, 0, 4],
    forceType: 'dominant7',
    note: 'Les quatre accords clés du blues, en septièmes.',
  },
  fromTheory('minor-pop'),
  fromTheory('andalusian'),
  fromTheory('minor-three'),
  {
    id: 'minor-iv-vii-iii',
    name: 'i – iv – VII – III',
    mode: 'minor',
    degrees: [0, 3, 6, 2],
    note: 'Mineur : Lam – Rém – Sol – Do, un classique du rock et de la chanson.',
  },
  {
    id: 'minor-vii-vi',
    name: 'i – VII – VI – VII',
    mode: 'minor',
    degrees: [0, 6, 5, 6],
    note: 'Un va-et-vient en mineur, très utilisé en rock.',
  },
];

export const isBlues = (p: Progression): boolean => p.forceType === 'dominant7';

const matches = (p: Progression, style: PracticeStyle): boolean =>
  style === 'all' ? true : style === 'blues' ? isBlues(p) : !isBlues(p) && p.mode === style;

export function eligiblePositions(root: Note, type: ChordTypeId, barres: boolean): ChordPosition[] {
  return positionsFor(root, type).filter((p) => barres || p.kind === 'open' || p.kind === 'power');
}

/** Toutes les (progression, tonalité) jouables avec les réglages donnés. */
export function candidateGrids(
  s: PracticeSettings,
): { progression: Progression; keyRoot: Note; chords: ReturnType<typeof progressionChords> }[] {
  const out: { progression: Progression; keyRoot: Note; chords: ReturnType<typeof progressionChords> }[] = [];
  for (const progression of PRACTICE_PROGRESSIONS.filter((p) => matches(p, s.style))) {
    for (const keyRoot of COMMON_ROOTS) {
      const chords = progressionChords(keyRoot, progression);
      if (chords.every((c) => eligiblePositions(c.root, c.type, s.barres).length > 0)) out.push({ progression, keyRoot, chords });
    }
  }
  return out;
}

/** Tire une progression et une tonalité ; chaque accord reçoit une position admissible. */
export function drawGrid(s: PracticeSettings, rng: () => number = Math.random, previous?: PracticeGrid): PracticeGrid | null {
  let pool = candidateGrids(s);
  // Pas deux fois de suite la même grille.
  if (previous && pool.length > 1)
    pool = pool.filter((g) => !(g.progression.id === previous.progression.id && g.keyRoot === previous.keyRoot));
  const pick = pool[Math.floor(rng() * pool.length)];
  if (!pick) return null;
  return {
    progression: pick.progression,
    keyRoot: pick.keyRoot,
    chords: pick.chords.map((c) => {
      const positions = eligiblePositions(c.root, c.type, s.barres);
      return { root: c.root, type: c.type, roman: c.roman, position: positions[Math.floor(rng() * positions.length)]! };
    }),
  };
}
