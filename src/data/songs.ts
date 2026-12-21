/**
 * Morceaux célèbres, présentés par leur GRILLE D'ACCORDS uniquement (un fait harmonique) :
 * pas de paroles, pas de mélodie, pas de tablature de riff. Les grilles sont des simplifications
 * à jouer, à confirmer à l'oreille — jamais une partition officielle.
 *
 * Les accords sont écrits en notation anglaise, dans la tonalité de l'enregistrement (sonore) :
 * le capodastre éventuel est un conseil de jeu, les formes à jouer sont calculées (`shapeRoot`).
 * Les degrés (chiffres romains) et la transposition sont toujours calculés par la théorie.
 */
import {
  CHORD_TYPES,
  COMMON_ROOTS,
  SCALES,
  type ChordTypeId,
  type KeyMode,
  type Note,
  type Notation,
  chordSymbol,
  diatonicChords,
  mod,
  parseNote,
  pitchClass,
  romanNumeral,
  scaleTones,
  shapeRoot,
  transpose,
} from '@/theory';
import { positionsFor } from './chordPositions';

export type SongLevel = 1 | 2 | 3;

export interface SongSection {
  id: string;
  name: string;
  /** Mesures séparées par « | » ; plusieurs accords dans une mesure = ils se partagent les temps (« G D | Am »). */
  grid: string;
}

export interface Song {
  /** kebab-case, unique : adresse `#/morceaux/<id>`. */
  id: string;
  title: string;
  artist: string;
  year: number;
  level: SongLevel;
  /** Tonalité de l'enregistrement (note + mode). */
  key: { tonic: string; mode: KeyMode };
  /** Capodastre habituel, s'il y en a un (les accords ci-dessous sont les accords SONORES). */
  capo?: number;
  /** Temps par mesure. */
  beats: 3 | 4;
  /** Tempo approximatif du disque, en BPM. */
  bpm: number;
  sections: readonly SongSection[];
  /** Rythmique conseillée pour jouer (un motif de `strumPatterns.ts`) et, éventuellement, un mot. */
  strum: { pattern: string; text?: string };
  /** Cours des Bases à relire. */
  course: string;
  /** Accords simplifiés par rapport au disque (accords de passage omis, variantes ramenées à un accord usuel). */
  simplified?: string;
  /** Honnêteté : ce qui reste approximatif dans la grille. */
  note: string;
  /** Accords hors tonalité (notation anglaise, tonalité d'origine), avec la justification de chacun. */
  exceptions?: Readonly<Record<string, string>>;
}

export const SONGS: readonly Song[] = [
  {
    id: 'no-woman-no-cry',
    title: 'No Woman, No Cry',
    artist: 'Bob Marley & The Wailers',
    year: 1974,
    level: 1,
    key: { tonic: 'C', mode: 'major' },
    beats: 4,
    bpm: 78,
    sections: [{ id: 'loop', name: 'Boucle (couplet et refrain)', grid: 'C | G | Am | F | C | F | C | G' }],
    strum: { pattern: 'reggae', text: 'Les accords tombent sur les contretemps.' },
    course: 'first',
    simplified: 'Le {G}/{B} de passage est joué {G}.',
    note: 'Tout le morceau tourne sur cette boucle ; une mesure par accord, à confirmer à l’oreille.',
  },
  {
    id: 'knockin-on-heavens-door',
    title: 'Knockin’ on Heaven’s Door',
    artist: 'Bob Dylan',
    year: 1973,
    level: 1,
    key: { tonic: 'G', mode: 'major' },
    beats: 4,
    bpm: 70,
    sections: [{ id: 'loop', name: 'Couplet et refrain', grid: 'G D | Am | G D | C | G D | Am | G D | C' }],
    strum: { pattern: 'ballad' },
    course: 'first',
    simplified: 'Le {Am7} est joué {Am}.',
    note: 'Sol et Ré se partagent la première mesure (deux temps chacun) ; la répartition exacte des temps est à confirmer à l’oreille.',
  },
  {
    id: 'zombie',
    title: 'Zombie',
    artist: 'The Cranberries',
    year: 1994,
    level: 1,
    key: { tonic: 'E', mode: 'minor' },
    beats: 4,
    bpm: 84,
    sections: [{ id: 'loop', name: 'Couplet et refrain', grid: 'Em | C | G | D' }],
    strum: { pattern: 'eighths' },
    course: 'first',
    simplified: 'Le {D}/{F#} est joué {D}.',
    note: 'La même boucle de quatre mesures du début à la fin ; un accord par mesure, à confirmer à l’oreille.',
  },
  {
    id: 'a-horse-with-no-name',
    title: 'A Horse with No Name',
    artist: 'America',
    year: 1971,
    level: 1,
    key: { tonic: 'E', mode: 'minor' },
    beats: 4,
    bpm: 120,
    sections: [{ id: 'loop', name: 'Couplet', grid: 'Em | D' }],
    strum: { pattern: 'eighths', text: 'Les graves un peu étouffés avec la paume.' },
    course: 'first',
    simplified:
      'Le second accord, un Ré enrichi avec Fa♯ à la basse, est joué {D} ; les variantes à neuvième du refrain ne sont pas données.',
    note: 'Deux accords en alternance, une mesure chacun ; le refrain n’est pas détaillé.',
  },
  {
    id: 'louie-louie',
    title: 'Louie Louie',
    artist: 'The Kingsmen',
    year: 1963,
    level: 1,
    key: { tonic: 'A', mode: 'major' },
    beats: 4,
    bpm: 120,
    sections: [{ id: 'loop', name: 'Boucle', grid: 'A | D | Em | D' }],
    strum: { pattern: 'driving' },
    course: 'first',
    note: 'La boucle de quatre mesures sert au morceau entier ; une mesure par accord, à confirmer à l’oreille.',
    exceptions: { Em: 'Accord v mineur emprunté au mode parallèle (La mixolydien / mineur) : classique du rock.' },
  },
  {
    id: 'wild-thing',
    title: 'Wild Thing',
    artist: 'The Troggs',
    year: 1966,
    level: 1,
    key: { tonic: 'A', mode: 'major' },
    beats: 4,
    bpm: 104,
    sections: [{ id: 'loop', name: 'Couplet', grid: 'A | D | E | D | A | D | E | D' }],
    strum: { pattern: 'driving' },
    course: 'first',
    note: 'Le riff d’introduction n’est pas donné ; une mesure par accord, à confirmer à l’oreille.',
  },
  {
    id: 'stand-by-me',
    title: 'Stand by Me',
    artist: 'Ben E. King',
    year: 1961,
    level: 1,
    key: { tonic: 'A', mode: 'major' },
    capo: 2,
    beats: 4,
    bpm: 120,
    sections: [{ id: 'loop', name: 'Boucle (tout le morceau)', grid: 'A | F#m | D | E' }],
    strum: { pattern: 'folk' },
    course: 'first',
    note: 'La grille I – vi – IV – V tourne sur tout le morceau ; avec le capo 2, on joue les formes {G}, {Em}, {C}, {D}.',
  },
  {
    id: 'let-it-be',
    title: 'Let It Be',
    artist: 'The Beatles',
    year: 1970,
    level: 2,
    key: { tonic: 'C', mode: 'major' },
    beats: 4,
    bpm: 70,
    sections: [
      { id: 'verse', name: 'Couplet', grid: 'C G | Am F | C G | F C' },
      { id: 'chorus', name: 'Refrain', grid: 'Am G | F C | C G | F C' },
    ],
    strum: { pattern: 'ballad' },
    course: 'song',
    simplified: 'Les accords de passage ({C}/{E}, {Dm7}) et les variantes en septième sont omis ; pont et solo non donnés.',
    note: 'Deux accords par mesure (deux temps chacun) ; les petits ajouts varient selon les versions publiées.',
  },
  {
    id: 'brown-eyed-girl',
    title: 'Brown Eyed Girl',
    artist: 'Van Morrison',
    year: 1967,
    level: 2,
    key: { tonic: 'G', mode: 'major' },
    beats: 4,
    bpm: 150,
    sections: [
      { id: 'verse', name: 'Couplet', grid: 'G | C | G | D | G | C | G | D' },
      { id: 'bridge', name: 'Pont', grid: 'C | D | G | Em | C | D | G | D7' },
      { id: 'chorus', name: 'Refrain', grid: 'G | C | G | D | G | C | G | D' },
    ],
    strum: { pattern: 'folk' },
    course: 'song',
    simplified: 'Le dernier accord du pont est joué {D7} ; selon les versions, c’est un simple {D}.',
    note: 'Chaque partie se répète un nombre de fois variable ; la longueur du Ré7 de transition change selon les versions publiées.',
  },
  {
    id: 'with-or-without-you',
    title: 'With or Without You',
    artist: 'U2',
    year: 1987,
    level: 2,
    key: { tonic: 'D', mode: 'major' },
    beats: 4,
    bpm: 110,
    sections: [{ id: 'loop', name: 'Couplet et refrain', grid: 'D | A | Bm | G' }],
    strum: { pattern: 'eighths' },
    course: 'song',
    simplified: 'Les renversements ({D}/{A}, {G}/{D}) sont joués en accords simples ; le pont n’est pas donné.',
    note: 'Une mesure par accord, à confirmer à l’oreille ; le Si mineur se joue en barré.',
  },
  {
    id: 'creep',
    title: 'Creep',
    artist: 'Radiohead',
    year: 1992,
    level: 2,
    key: { tonic: 'G', mode: 'major' },
    beats: 4,
    bpm: 92,
    sections: [{ id: 'loop', name: 'Couplet', grid: 'G | B | C | Cm' }],
    strum: { pattern: 'eighths' },
    course: 'song',
    simplified: 'Les accords suspendus de passage sont omis ; refrain et pont non détaillés.',
    note: 'La boucle de quatre mesures est la base du couplet ; certaines versions publiées terminent la boucle sur Sol : à confirmer à l’oreille.',
    exceptions: {
      B: 'Dominante secondaire : Si majeur est le V de Mi mineur (le vi), il fait entendre un Ré♯ étranger à la gamme.',
      Cm: 'Emprunt au mode mineur : le iv mineur (Do mineur) remplace le IV majeur, le fameux « virage sombre ».',
    },
  },
  {
    id: 'wonderwall',
    title: 'Wonderwall',
    artist: 'Oasis',
    year: 1995,
    level: 2,
    key: { tonic: 'F#', mode: 'minor' },
    capo: 2,
    beats: 4,
    bpm: 87,
    sections: [{ id: 'loop', name: 'Introduction et couplet', grid: 'F#m7 | A | Esus4 | B7sus4' }],
    strum: { pattern: 'folk' },
    course: 'song',
    simplified: 'Pré-refrain et refrain non donnés (versions publiées divergentes) : seulement la boucle du couplet.',
    note: 'Avec le capo 2, on joue les formes {Em7}, {G}, {Dsus4}, {A7sus4} ; une mesure par accord, à confirmer à l’oreille.',
    exceptions: {
      Esus4: 'Suspension du VII (Mi) : accord de couleur, pas un accord de la gamme.',
      B7sus4: 'Suspension du IV (Si) avec la septième : accord de couleur, pas un accord de la gamme.',
    },
  },
  {
    id: 'hotel-california',
    title: 'Hotel California',
    artist: 'Eagles',
    year: 1976,
    level: 3,
    key: { tonic: 'B', mode: 'minor' },
    capo: 2,
    beats: 4,
    bpm: 74,
    sections: [{ id: 'verse', name: 'Couplet', grid: 'Bm | F#7 | A | E | G | D | Em | F#7' }],
    strum: { pattern: 'ballad' },
    course: 'song',
    simplified: 'Les variantes enrichies ({Aadd9}, {E9}, {Em7}) sont jouées {A}, {E}, {Em} ; refrain et solo non donnés.',
    note: 'Avec le capo 2, on joue les formes {Am}, {E7}, {G}, {D}, {F}, {C}, {Dm}, {E7} ; une mesure par accord, à confirmer à l’oreille.',
    exceptions: {
      'F♯7': 'Dominante (V7) du mineur harmonique : elle mène à Si mineur grâce à la sensible La♯.',
      E: 'Mi majeur à la place du iv mineur (Mi mineur) : couleur dorienne, fréquente dans ce style.',
    },
  },
];

/** Remplace les accords écrits entre accolades (« {Am7} », en notation anglaise) par leur nom dans la notation choisie. */
export const withChords = (text: string, notation: Notation): string =>
  text.replace(/\{([^}]+)\}/g, (_, sym: string) => {
    const c = parseChord(sym);
    return chordSymbol(c.root, CHORD_TYPES[c.type], notation);
  });

export const songById = (id: string): Song | undefined => SONGS.find((s) => s.id === id);

// ---------- Lecture d'une grille ----------
export interface SongChord {
  root: Note;
  type: ChordTypeId;
  /** Symbole en notation anglaise dans la tonalité d'origine (clé des exceptions). */
  symbol: string;
}

export type SongBar = readonly SongChord[];

const SUFFIX_TO_TYPE = new Map<string, ChordTypeId>(Object.values(CHORD_TYPES).map((t) => [t.suffix, t.id]));

/** Lit « F#m7 », « Bb », « Dsus4 », « A7sus4 »… */
export function parseChord(text: string): SongChord {
  const m = /^([A-G][#b]?)(.*)$/.exec(text.trim());
  const type = m ? SUFFIX_TO_TYPE.get(m[2]!) : undefined;
  if (!m || type === undefined) throw new Error(`Accord illisible : « ${text} »`);
  const root = parseNote(m[1]!);
  return { root, type, symbol: chordSymbol(root, CHORD_TYPES[type], 'en') };
}

/** Une mesure = un ou plusieurs accords. */
export function parseGrid(grid: string): SongBar[] {
  return grid.split('|').map((bar) => {
    const chords = bar.trim().split(/\s+/).filter(Boolean).map(parseChord);
    if (chords.length === 0) throw new Error(`Mesure vide dans « ${grid} »`);
    return chords;
  });
}

export const songKeyRoot = (song: Song): Note => parseNote(song.key.tonic);

/** Tous les accords différents d'un morceau, dans l'ordre d'apparition. */
export function distinctChords(song: Song): SongChord[] {
  const seen = new Map<string, SongChord>();
  for (const s of song.sections) for (const bar of parseGrid(s.grid)) for (const c of bar) if (!seen.has(c.symbol)) seen.set(c.symbol, c);
  return [...seen.values()];
}

// ---------- Analyse (via la théorie) ----------
const SEVENTH_TYPES: ReadonlySet<ChordTypeId> = new Set(['dominant7', 'major7', 'minor7', 'halfDiminished']);
const TRIAD_TYPES: ReadonlySet<ChordTypeId> = new Set(['major', 'minor', 'diminished']);
const DECOR_SUFFIX: Partial<Record<ChordTypeId, string>> = {
  sus2: 'sus2',
  sus4: 'sus4',
  add9: 'add9',
  power: '5',
  major6: '6',
  dominant9: '9',
  sus7: '7sus4',
};

interface Placement {
  degree: number;
  /** Écart (demi-tons) entre la fondamentale de l'accord et la note de la gamme à ce degré : 0 = dans la gamme. */
  offset: number;
}

function placeInKey(keyRoot: Note, mode: KeyMode, root: Note): Placement {
  const tones = scaleTones(keyRoot, mode === 'major' ? SCALES.major : SCALES.naturalMinor);
  const degree = mod(root.letter - keyRoot.letter, 7);
  const offset = mod(pitchClass(root) - pitchClass(tones[degree]!.note) + 6, 12) - 6;
  return { degree, offset };
}

/** Vrai si l'accord appartient à la tonalité (triade ou septième de la gamme à son degré). */
export function isDiatonicChord(keyRoot: Note, mode: KeyMode, chord: Pick<SongChord, 'root' | 'type'>): boolean {
  const { degree, offset } = placeInKey(keyRoot, mode, chord.root);
  if (offset !== 0) return false;
  const sevenths = SEVENTH_TYPES.has(chord.type);
  if (!sevenths && !TRIAD_TYPES.has(chord.type)) return false;
  return diatonicChords(keyRoot, mode, sevenths)[degree]!.type === chord.type;
}

/** Chiffrage romain d'un accord dans une tonalité : « I », « vi », « ♭VII », « V7 »… */
export function chordRoman(keyRoot: Note, mode: KeyMode, chord: Pick<SongChord, 'root' | 'type'>): string {
  const { degree, offset } = placeInKey(keyRoot, mode, chord.root);
  const prefix = offset < 0 ? '♭'.repeat(-offset) : offset > 0 ? '♯'.repeat(offset) : '';
  const decor = DECOR_SUFFIX[chord.type];
  if (decor !== undefined) return prefix + romanNumeral(degree, 'major', mode, false) + decor;
  if (chord.type === 'minor6') return prefix + romanNumeral(degree, 'minor', mode, false) + '6';
  return prefix + romanNumeral(degree, chord.type, mode, SEVENTH_TYPES.has(chord.type));
}

// ---------- Transposition et capodastre ----------
const MINOR_KEY_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'] as const;

/** Les 12 tonalités proposées pour un mode (orthographe usuelle : Mi♭ majeur, Sol♯ mineur…). */
export const keysFor = (mode: KeyMode): readonly Note[] => (mode === 'major' ? COMMON_ROOTS : MINOR_KEY_NAMES.map(parseNote));

/** Déplace un accord de la tonalité `from` vers la tonalité `to`, en conservant son rôle et son orthographe. */
export function transposeChord(chord: SongChord, from: Note, to: Note): SongChord {
  const degree = mod(chord.root.letter - from.letter, 7) + 1;
  const semitones = mod(pitchClass(chord.root) - pitchClass(from), 12);
  const root = transpose(to, { degree, semitones });
  return { root, type: chord.type, symbol: chordSymbol(root, CHORD_TYPES[chord.type], 'en') };
}

/** Forme à jouer pour obtenir l'accord sonore avec un capo (capo 0 : l'accord lui-même). */
export const shapeOf = (chord: SongChord, capo: number): SongChord => {
  const root = capo === 0 ? chord.root : shapeRoot(chord.root, capo);
  return { root, type: chord.type, symbol: chordSymbol(root, CHORD_TYPES[chord.type], 'en') };
};

/** Tonalités où tous les accords du morceau s'écrivent sans altération double. */
export function reachableKeys(song: Song): Note[] {
  const from = songKeyRoot(song);
  const chords = distinctChords(song);
  return keysFor(song.key.mode).filter((to) => {
    try {
      chords.forEach((c) => transposeChord(c, from, to));
      return true;
    } catch {
      return false;
    }
  });
}

/** Un accord est « sans barré » si sa position la plus simple est un accord ouvert. */
export const isOpenShape = (chord: SongChord): boolean => positionsFor(chord.root, chord.type)[0]?.kind === 'open';

/** Capos (0 à 7) pour lesquels toutes les formes du morceau sont des accords ouverts, dans la tonalité demandée. */
export function barreFreeCapos(chords: readonly SongChord[], maxCapo = 7): number[] {
  return Array.from({ length: maxCapo + 1 }, (_, capo) => capo).filter((capo) => chords.every((c) => isOpenShape(shapeOf(c, capo))));
}
