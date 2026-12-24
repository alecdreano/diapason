/**
 * Accords de style des jeux « Rythme » et « Arpèges » : les positions réellement jouées en funk, jazz, soul, bossa et swing
 * manouche (accords à 4 ou 5 notes, cordes étouffées comprises), et les enchaînements typiques de chaque genre.
 * Chaque position est mobile, écrite par rapport à la case de la fondamentale ; les tests vérifient ses notes.
 */
import { type Note, type Voicing, mod, parseNote } from '@/theory';

export type GenreStyle = 'funk' | 'jazz' | 'soul' | 'latin' | 'gypsy';

interface Shape {
  /** Corde de la fondamentale : 6 (Mi grave) ou 5 (La). */
  root: 6 | 5;
  /** Cases relatives à la fondamentale, de la corde 6 à la corde 1 ; `null` = étouffée. */
  offsets: readonly (number | null)[];
}

const x = null;
const E = (...offsets: (number | null)[]): Shape => ({ root: 6, offsets });
const A = (...offsets: (number | null)[]): Shape => ({ root: 5, offsets });

export const GENRE_SHAPES: Record<string, readonly Shape[]> = {
  '7': [E(0, x, 0, 1, 0, x), A(x, 0, 2, 0, 2, x)],
  '9': [A(x, 0, -1, 0, 0, x)],
  '13': [E(0, x, 0, 1, 2, x), A(x, 0, -1, 0, 0, 2)],
  '7#9': [A(x, 0, -1, 0, 1, x)],
  '7b9': [A(x, 0, -1, 0, -1, x)],
  maj7: [E(0, x, 1, 1, 0, x), A(x, 0, 2, 1, 2, x)],
  maj9: [A(x, 0, -1, 1, 0, x)],
  m7: [E(0, x, 0, 0, 0, x), A(x, 0, 2, 0, 1, x)],
  m9: [A(x, 0, -2, 0, 0, x)],
  m7b5: [A(x, 0, 1, 0, 1, x)],
  '6': [E(0, x, -1, 1, 0, x)],
  m6: [E(0, x, -1, 0, 0, x)],
  '6/9': [A(x, 0, -1, -1, 0, 0)],
};

/** Intervalles (en demi-tons depuis la fondamentale) que la position peut contenir. */
export const GENRE_INTERVALS: Record<string, readonly number[]> = {
  '7': [0, 4, 7, 10],
  '9': [0, 2, 4, 7, 10],
  '13': [0, 2, 4, 7, 9, 10],
  '7#9': [0, 3, 4, 7, 10],
  '7b9': [0, 1, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  maj9: [0, 2, 4, 7, 11],
  m7: [0, 3, 7, 10],
  m9: [0, 2, 3, 7, 10],
  m7b5: [0, 3, 6, 10],
  '6': [0, 4, 7, 9],
  m6: [0, 3, 7, 9],
  '6/9': [0, 2, 4, 7, 9],
};

/** Classe de hauteur des cordes à vide 6 et 5. */
const OPEN_PC = { 6: 4, 5: 9 } as const;

export interface GenreChord {
  root: Note;
  suffix: string;
  voicing: Voicing;
}

/** `'E:9'` → la position la plus basse du manche pour cet accord. */
export function genreChord(spec: string): GenreChord {
  const [name, suffix] = spec.split(':') as [string, string];
  const root = parseNote(name);
  const letterPc = [0, 2, 4, 5, 7, 9, 11][root.letter]!;
  const pc = mod(letterPc + root.accidental, 12);
  const placed = GENRE_SHAPES[suffix]!.map((shape) => {
    const lowest = Math.min(...shape.offsets.filter((o): o is number => o !== null));
    let fret = mod(pc - OPEN_PC[shape.root], 12);
    if (fret + lowest < 0) fret += 12;
    return { fret, frets: shape.offsets.map((o) => (o === null ? null : fret + o)) };
  }).sort((a, b) => a.fret - b.fret)[0]!;
  return { root, suffix, voicing: { frets: placed.frets as unknown as Voicing['frets'] } };
}

/** Enchaînements par genre et par niveau, un accord par mesure. */
export const GENRE_PROGRESSIONS: Record<GenreStyle, Record<2 | 3, readonly (readonly string[])[]>> = {
  funk: {
    2: [
      ['E:9', 'E:9', 'A:9', 'A:9'],
      ['D:m7', 'G:7', 'D:m7', 'G:7'],
      ['C:9', 'C:9', 'F:9', 'F:9'],
    ],
    3: [
      ['E:9', 'E:9', 'A:13', 'A:13'],
      ['E:7#9', 'G:13', 'A:9', 'E:7#9'],
      ['E:m9', 'A:13', 'E:m9', 'A:13'],
      ['C:9', 'F:13', 'C:9', 'G:7#9'],
    ],
  },
  soul: {
    2: [
      ['F:maj7', 'E:m7', 'D:m7', 'C:maj7'],
      ['C:maj7', 'A:m7', 'D:m7', 'G:7'],
      ['A:m7', 'D:9', 'A:m7', 'D:9'],
    ],
    3: [
      ['Eb:maj9', 'D:m7', 'G:m9', 'C:9'],
      ['F:maj9', 'E:m7', 'A:m9', 'D:9'],
      ['Bb:maj9', 'A:m7', 'D:m9', 'G:13'],
      ['C:maj9', 'B:m7b5', 'E:7b9', 'A:m9'],
    ],
  },
  jazz: {
    2: [
      ['D:m7', 'G:7', 'C:maj7', 'C:maj7'],
      ['G:m7', 'C:7', 'F:maj7', 'F:maj7'],
      ['C:maj7', 'A:m7', 'D:m7', 'G:7'],
    ],
    3: [
      ['D:m7', 'G:13', 'C:maj9', 'A:7b9'],
      ['B:m7b5', 'E:7b9', 'A:m6', 'A:m6'],
      ['G:m9', 'C:13', 'F:maj7', 'D:7#9'],
      ['C:6/9', 'A:7#9', 'D:m9', 'G:13'],
    ],
  },
  latin: {
    2: [
      ['D:m7', 'G:7', 'C:maj7', 'C:maj7'],
      ['A:m7', 'D:7', 'A:m7', 'D:7'],
      ['F:maj7', 'G:7', 'C:maj7', 'C:maj7'],
    ],
    3: [
      ['D:m9', 'G:13', 'C:maj9', 'A:7b9'],
      ['F:maj9', 'G:13', 'G:m9', 'C:7b9'],
      ['C:6/9', 'C:6/9', 'D:13', 'D:13'],
    ],
  },
  gypsy: {
    2: [
      ['A:m6', 'A:m6', 'E:7', 'A:m6'],
      ['D:m6', 'A:m6', 'E:7', 'A:m6'],
      ['G:6', 'G:6', 'D:7', 'G:6'],
    ],
    3: [
      ['A:m6', 'D:m6', 'E:7b9', 'A:m6'],
      ['G:6', 'E:7b9', 'A:m7', 'D:13'],
      ['D:m6', 'A:7b9', 'D:m6', 'E:7#9'],
    ],
  },
};
