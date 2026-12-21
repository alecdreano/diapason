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
import { type L10n } from '@/i18n/locale';
import { positionsFor } from './chordPositions';
import { SONGS_EN } from './songsEn';

export type SongLevel = 1 | 2 | 3;

/** Style : sert de filtre dans la liste. */
export type SongStyle = 'folk' | 'pop-rock' | 'blues' | 'reggae' | 'chanson' | 'jazz' | 'bossa';

export const STYLE_NAME: Record<SongStyle, L10n> = {
  folk: { fr: 'Folk et country', en: 'Folk and country' },
  'pop-rock': { fr: 'Pop-rock', en: 'Pop-rock' },
  blues: { fr: 'Blues et rock’n’roll', en: 'Blues and rock ’n’ roll' },
  reggae: { fr: 'Reggae', en: 'Reggae' },
  chanson: { fr: 'Chanson', en: 'French chanson' },
  jazz: { fr: 'Jazz', en: 'Jazz' },
  bossa: { fr: 'Bossa', en: 'Bossa nova' },
};

export interface SongSection {
  id: string;
  name: L10n;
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
  style: SongStyle;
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
  strum: { pattern: string; text?: L10n };
  /** Cours des Bases à relire. */
  course: string;
  /** Accords simplifiés par rapport au disque (accords de passage omis, variantes ramenées à un accord usuel). */
  simplified?: L10n;
  /** Honnêteté : ce qui reste approximatif dans la grille. */
  note: L10n;
  /** Accords hors tonalité (notation anglaise, tonalité d'origine), avec la justification de chacun. */
  exceptions?: Readonly<Record<string, L10n>>;
}

/** Un morceau tel qu'il est écrit dans ce fichier : textes en français ; la version anglaise vient de `songsEn.ts`. */
type SongFr = Omit<Song, 'sections' | 'strum' | 'simplified' | 'note' | 'exceptions'> & {
  sections: readonly { id: string; name: string; grid: string }[];
  strum: { pattern: string; text?: string };
  simplified?: string;
  note: string;
  exceptions?: Readonly<Record<string, string>>;
};

const SONGS_FR: readonly SongFr[] = [
  {
    id: 'no-woman-no-cry',
    title: 'No Woman, No Cry',
    artist: 'Bob Marley & The Wailers',
    year: 1974,
    level: 1,
    style: 'reggae',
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
    style: 'folk',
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
    style: 'pop-rock',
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
    style: 'folk',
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
    style: 'pop-rock',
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
    style: 'pop-rock',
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
    style: 'pop-rock',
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
    style: 'pop-rock',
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
    style: 'pop-rock',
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
    style: 'pop-rock',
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
    style: 'pop-rock',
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
    style: 'pop-rock',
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
    style: 'pop-rock',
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
  // ---------- Folk, pop-rock, country ----------
  {
    id: 'country-roads',
    title: 'Take Me Home, Country Roads',
    artist: 'John Denver',
    year: 1971,
    level: 1,
    style: 'folk',
    key: { tonic: 'A', mode: 'major' },
    capo: 2,
    beats: 4,
    bpm: 82,
    sections: [
      { id: 'verse', name: 'Couplet', grid: 'A | F#m | E | D | A | F#m | E | D' },
      { id: 'chorus', name: 'Refrain', grid: 'A | E | F#m | D | A | E | D | A' },
    ],
    strum: { pattern: 'folk' },
    course: 'first',
    simplified: 'Les variantes (renversements, septièmes) ne sont pas données ; pont non détaillé.',
    note: 'Avec le capo 2, on joue les formes {G}, {Em}, {D}, {C} au couplet et {G}, {D}, {Em}, {C} au refrain ; une mesure par accord, à confirmer à l’oreille.',
  },
  {
    id: 'bad-moon-rising',
    title: 'Bad Moon Rising',
    artist: 'Creedence Clearwater Revival',
    year: 1969,
    level: 1,
    style: 'pop-rock',
    key: { tonic: 'D', mode: 'major' },
    beats: 4,
    bpm: 180,
    sections: [
      { id: 'verse', name: 'Couplet', grid: 'D | A G | D | D | D | A G | D | D' },
      { id: 'chorus', name: 'Refrain', grid: 'G | D | A G | D' },
    ],
    strum: { pattern: 'driving' },
    course: 'first',
    simplified: 'Le septième accord éventuel du La est joué en accord simple.',
    note: 'Le La et le Sol se partagent une mesure (deux temps chacun) ; la longueur du refrain varie selon les versions publiées.',
  },
  {
    id: 'gloria',
    title: 'Gloria',
    artist: 'Them',
    year: 1964,
    level: 1,
    style: 'pop-rock',
    key: { tonic: 'E', mode: 'major' },
    beats: 4,
    bpm: 130,
    sections: [{ id: 'loop', name: 'Boucle', grid: 'E | E | D | A | E | E | D | A' }],
    strum: { pattern: 'driving' },
    course: 'first',
    note: 'Trois accords en boucle ; certaines versions publiées ajoutent un {Em} passager, ici ignoré. À confirmer à l’oreille.',
    exceptions: { D: 'Accord de ♭VII (Ré) : le Ré majeur n’appartient pas à Mi majeur, couleur mixolydienne classique du rock.' },
  },
  {
    id: 'hey-jude',
    title: 'Hey Jude',
    artist: 'The Beatles',
    year: 1968,
    level: 2,
    style: 'pop-rock',
    key: { tonic: 'F', mode: 'major' },
    beats: 4,
    bpm: 74,
    sections: [{ id: 'verse', name: 'Couplet', grid: 'F | C | C7 | F | B♭ | F | C7 | F' }],
    strum: { pattern: 'ballad' },
    course: 'song',
    simplified: 'Les accords de passage et les suspensions sont omis ; pont et finale non donnés.',
    note: 'Le septième accord se joue {C} ou {C7} selon les versions publiées ; une mesure par accord, à confirmer à l’oreille.',
  },
  // ---------- Blues et rock’n’roll ----------
  {
    id: 'rock-around-the-clock',
    title: 'Rock Around the Clock',
    artist: 'Bill Haley & His Comets',
    year: 1954,
    level: 1,
    style: 'blues',
    key: { tonic: 'A', mode: 'major' },
    beats: 4,
    bpm: 170,
    sections: [{ id: 'blues', name: 'Blues de 12 mesures', grid: 'A | A | A | A | D | D | A | A | E | D | A | A' }],
    strum: { pattern: 'shuffle' },
    course: 'first',
    note: 'Blues de 12 mesures classique (I – IV – V) ; tempo approximatif, à confirmer à l’oreille.',
  },
  {
    id: 'johnny-b-goode',
    title: 'Johnny B. Goode',
    artist: 'Chuck Berry',
    year: 1958,
    level: 2,
    style: 'blues',
    key: { tonic: 'B♭', mode: 'major' },
    capo: 1,
    beats: 4,
    bpm: 165,
    sections: [{ id: 'blues', name: 'Blues de 12 mesures', grid: 'B♭ | B♭ | B♭ | B♭ | E♭ | E♭ | B♭ | B♭ | F | E♭ | B♭ | B♭' }],
    strum: { pattern: 'driving' },
    course: 'first',
    note: 'Blues de 12 mesures en Si♭ : avec le capo 1, on joue les formes {A}, {D}, {E}. Le riff d’introduction n’est pas donné ; tempo approximatif.',
  },
  {
    id: 'hound-dog',
    title: 'Hound Dog',
    artist: 'Elvis Presley',
    year: 1956,
    level: 1,
    style: 'blues',
    key: { tonic: 'C', mode: 'major' },
    beats: 4,
    bpm: 175,
    sections: [{ id: 'blues', name: 'Blues de 12 mesures', grid: 'C | C | C | C | F | F | C | C | G | F | C | C' }],
    strum: { pattern: 'driving' },
    course: 'first',
    simplified: 'Les accords de septième du blues (I7, IV7, V7) sont joués en accords simples.',
    note: 'Blues de 12 mesures classique ; certaines éditions écrivent tous les accords en septième. Tempo approximatif, à confirmer à l’oreille.',
  },
  {
    id: 'sweet-home-chicago',
    title: 'Sweet Home Chicago',
    artist: 'Robert Johnson',
    year: 1936,
    level: 2,
    style: 'blues',
    key: { tonic: 'E', mode: 'major' },
    beats: 4,
    bpm: 110,
    sections: [{ id: 'blues', name: 'Blues de 12 mesures', grid: 'E | E | E | E | A | A | E | E | B | A | E | E B' }],
    strum: { pattern: 'shuffle' },
    course: 'song',
    simplified: 'Les accords de septième du blues (I7, IV7, V7) sont joués en accords simples.',
    note: 'Blues de 12 mesures ; la dernière mesure (turnaround sur {B}) varie selon les versions. Tonalité usuelle des reprises, tempo approximatif.',
  },
  // ---------- Jazz et bossa ----------
  {
    id: 'so-what',
    title: 'So What',
    artist: 'Miles Davis',
    year: 1959,
    level: 3,
    style: 'jazz',
    key: { tonic: 'D', mode: 'minor' },
    beats: 4,
    bpm: 136,
    sections: [
      { id: 'a', name: 'A (jouée deux fois)', grid: 'Dm7 | % | % | % | % | % | % | %' },
      { id: 'b', name: 'B', grid: 'E♭m7 | % | % | % | % | % | % | %' },
      { id: 'a2', name: 'A (retour)', grid: 'Dm7 | % | % | % | % | % | % | %' },
    ],
    strum: { pattern: 'quarters', text: 'Accords plaqués, sur les temps, très aérés.' },
    course: 'harmony',
    note: 'Forme AABA de 32 mesures : 16 mesures de {Dm7}, 8 de {E♭m7}, 8 de {Dm7} (mode dorien). Tempo indicatif.',
    exceptions: { 'E♭m7': 'Accord à un demi-ton au-dessus de la tonique (♭II) : le glissement qui fait la signature du morceau.' },
  },
  {
    id: 'autumn-leaves',
    title: 'Autumn Leaves (Les feuilles mortes)',
    artist: 'Joseph Kosma',
    year: 1945,
    level: 3,
    style: 'jazz',
    key: { tonic: 'G', mode: 'minor' },
    beats: 4,
    bpm: 120,
    sections: [{ id: 'a', name: 'Partie A (jouée deux fois)', grid: 'Cm7 | F7 | B♭maj7 | E♭maj7 | Am7♭5 | D7 | Gm | Gm' }],
    strum: { pattern: 'quarters', text: 'Accords plaqués sur les temps, façon comping.' },
    course: 'harmony',
    simplified: 'Les dominantes altérées (7♭9) sont jouées en septième simple.',
    note: 'Seule la partie A est donnée (suite de ii – V – I en Si♭ majeur puis en Sol mineur) ; le pont suit selon les éditions. Tonalité usuelle des jazzmen ; tempo indicatif.',
    exceptions: {
      D7: 'Dominante (V7) du mineur harmonique : elle mène à Sol mineur grâce à la sensible Fa♯.',
    },
  },
  {
    id: 'blue-bossa',
    title: 'Blue Bossa',
    artist: 'Kenny Dorham',
    year: 1963,
    level: 3,
    style: 'bossa',
    key: { tonic: 'C', mode: 'minor' },
    beats: 4,
    bpm: 140,
    sections: [
      {
        id: 'theme',
        name: 'Thème (16 mesures)',
        grid: 'Cm7 | % | Fm7 | % | Dm7♭5 | G7 | Cm7 | % | E♭m7 | A♭7 | D♭maj7 | % | Dm7♭5 | G7 | Cm7 | Dm7♭5 G7',
      },
    ],
    strum: { pattern: 'eighths', text: 'Bossa : basse sur les temps, accords sur les contretemps.' },
    course: 'harmony',
    simplified: 'Les dominantes altérées (7♭9) sont jouées en septième simple.',
    note: 'La dernière mesure est un turnaround ({Dm7♭5} {G7}) pour reprendre le thème ; certaines éditions écrivent {Cm7} sur les deux dernières mesures. Tempo indicatif.',
    exceptions: {
      G7: 'Dominante (V7) du mineur harmonique : elle mène à Do mineur grâce à la sensible Si♮.',
      'E♭m7': 'ii du ii – V – I passager en Ré♭ majeur : accord étranger à Do mineur.',
      'A♭7': 'V7 du ii – V – I passager en Ré♭ majeur : dominante étrangère à Do mineur.',
      'D♭maj7': 'Accord de ♭II majeur, point d’arrivée du ii – V – I passager en Ré♭ : couleur typique de la bossa.',
    },
  },
  {
    id: 'all-of-me',
    title: 'All of Me',
    artist: 'Gerald Marks et Seymour Simons',
    year: 1931,
    level: 3,
    style: 'jazz',
    key: { tonic: 'C', mode: 'major' },
    beats: 4,
    bpm: 130,
    sections: [
      { id: 'a', name: 'Première moitié (16 mesures)', grid: 'Cmaj7 | % | E7 | % | A7 | % | Dm | % | E7 | % | Am | % | D7 | % | Dm7 | G7' },
    ],
    strum: { pattern: 'quarters', text: 'Accords plaqués sur les temps, un accord par deux mesures.' },
    course: 'harmony',
    note: 'Seule la première moitié (16 mesures) est donnée : les accords durent le plus souvent deux mesures. La seconde moitié varie selon les éditions. Tempo indicatif.',
    exceptions: {
      E7: 'Dominante secondaire (V de La mineur) : le Sol♯ qu’elle contient est étranger à Do majeur.',
      A7: 'Dominante secondaire (V de Ré mineur) : le Do♯ qu’elle contient est étranger à Do majeur.',
      D7: 'Dominante secondaire (V de Sol) : le Fa♯ qu’elle contient est étranger à Do majeur.',
    },
  },
  {
    id: 'take-the-a-train',
    title: 'Take the “A” Train',
    artist: 'Billy Strayhorn',
    year: 1941,
    level: 3,
    style: 'jazz',
    key: { tonic: 'C', mode: 'major' },
    beats: 4,
    bpm: 170,
    sections: [{ id: 'a', name: 'Partie A (jouée trois fois)', grid: 'C6 | % | D7 | % | Dm7 | G7 | C6 | %' }],
    strum: { pattern: 'quarters', text: 'Accords plaqués sur les temps.' },
    course: 'harmony',
    simplified: 'Le D7♭5 (ou 7♯11) d’origine est joué en septième simple.',
    note: 'Seule la partie A est donnée (forme AABA de 32 mesures) ; le pont est omis. Tempo indicatif.',
    exceptions: {
      C6: 'Accord de sixte (I6) : il remplace le I majeur ; la sixte (La) est une couleur de l’accord, pas un accord étranger.',
      D7: 'Accord II7 (dominante secondaire de Sol) : son Fa♯ est la signature lydienne du morceau.',
    },
  },
  {
    id: 'fly-me-to-the-moon',
    title: 'Fly Me to the Moon',
    artist: 'Bart Howard',
    year: 1954,
    level: 3,
    style: 'jazz',
    key: { tonic: 'A', mode: 'minor' },
    beats: 4,
    bpm: 120,
    sections: [{ id: 'a', name: 'Début (8 mesures)', grid: 'Am7 | Dm7 | G7 | Cmaj7 | Fmaj7 | Bm7♭5 | E7 | Am7' }],
    strum: { pattern: 'quarters', text: 'Accords plaqués sur les temps, ou bossa légère.' },
    course: 'harmony',
    simplified: 'Les dominantes altérées (7♭9) sont jouées en septième simple ; le turnaround de reprise est omis.',
    note: 'Seules les huit premières mesures (la célèbre chaîne de quintes) sont données ; la suite varie selon les éditions. Tempo indicatif.',
    exceptions: {
      E7: 'Dominante (V7) de La mineur : elle contient le Sol♯, sensible du mineur harmonique.',
    },
  },
  {
    id: 'tune-up',
    title: 'Tune Up',
    artist: 'Miles Davis',
    year: 1953,
    level: 3,
    style: 'jazz',
    key: { tonic: 'D', mode: 'major' },
    beats: 4,
    bpm: 190,
    sections: [
      {
        id: 'theme',
        name: 'Thème (16 mesures)',
        grid: 'Em7 | A7 | Dmaj7 | % | Dm7 | G7 | Cmaj7 | % | Cm7 | F7 | B♭maj7 | % | Em7 | A7 | Dmaj7 | %',
      },
    ],
    strum: { pattern: 'quarters', text: 'Accords plaqués sur les temps.' },
    course: 'harmony',
    note: 'Trois ii – V – I qui descendent d’un ton (Ré, Do, Si♭) ; la fin du thème (reprise ou turnaround) varie selon les éditions. Tempo indicatif.',
    exceptions: {
      Cmaj7: 'ii – V – I passager en Do : modulation descendante d’un ton, hors de Ré majeur.',
      Dm7: 'ii de la cadence passagère en Do : accord étranger à Ré majeur.',
      G7: 'V de la cadence passagère en Do : dominante étrangère à Ré majeur.',
      Cm7: 'ii de la cadence passagère en Si♭ : accord étranger à Ré majeur.',
      F7: 'V de la cadence passagère en Si♭ : dominante étrangère à Ré majeur.',
      'B♭maj7': 'I passager en Si♭ : modulation descendante d’un ton, hors de Ré majeur.',
    },
  },
  {
    id: 'satin-doll',
    title: 'Satin Doll',
    artist: 'Duke Ellington',
    year: 1953,
    level: 3,
    style: 'jazz',
    key: { tonic: 'C', mode: 'major' },
    beats: 4,
    bpm: 120,
    sections: [{ id: 'a', name: 'Partie A (jouée deux fois)', grid: 'Dm7 G7 | % | Em7 A7 | % | Am7 D7 | A♭m7 D♭7 | C6 | %' }],
    strum: { pattern: 'quarters', text: 'Accords plaqués, deux accords par mesure.' },
    course: 'harmony',
    simplified: 'Les accords de neuvième éventuels sont joués en septième.',
    note: 'Seule la partie A est donnée (forme AABA) ; deux accords se partagent chaque mesure. Tempo indicatif.',
    exceptions: {
      A7: 'Dominante secondaire (V de Ré mineur) : le Do♯ qu’elle contient est étranger à Do majeur.',
      D7: 'Dominante secondaire (V de Sol) : le Fa♯ qu’elle contient est étranger à Do majeur.',
      'A♭m7': 'Accord emprunté (ii de Sol♭) : l’approche chromatique qui descend vers le Do.',
      'D♭7': 'Substitution de triton de G7 : Ré♭7 remplace Sol7 et descend d’un demi-ton vers Do.',
      C6: 'Accord de sixte (I6) : il remplace le I majeur ; la sixte est une couleur, pas un accord étranger.',
    },
  },
  {
    id: 'misty',
    title: 'Misty',
    artist: 'Erroll Garner',
    year: 1954,
    level: 3,
    style: 'jazz',
    key: { tonic: 'E♭', mode: 'major' },
    beats: 4,
    bpm: 70,
    sections: [
      { id: 'a', name: 'Partie A (8 mesures)', grid: 'E♭maj7 | B♭m7 E♭7 | A♭maj7 | A♭m7 D♭7 | E♭maj7 Cm7 | Fm7 B♭7 | Gm7 C7 | Fm7 B♭7' },
    ],
    strum: { pattern: 'ballad', text: 'Ballade : accords tenus, un ou deux par mesure.' },
    course: 'harmony',
    note: 'Seule la partie A est donnée ; le pont et la fin varient selon les éditions. Tonalité d’origine (Mi♭), tempo de ballade indicatif.',
    exceptions: {
      'A♭m7': 'Accord emprunté au mineur (iv mineur) : couleur mélancolique typique du morceau.',
      'B♭m7': 'Accord ii de Lab : début d’un ii – V qui sort de la tonalité de Mi♭ majeur.',
      C7: 'Dominante secondaire (V de Fa mineur) : le Mi♮ qu’elle contient est étranger à Mi♭ majeur.',
      'D♭7': 'Dominante « porte dérobée » (♭VII7) : elle résout d’un ton vers Mi♭ majeur.',
      'E♭7': 'Dominante secondaire (V de La♭) : la septième mineure (Ré♭) est étrangère à Mi♭ majeur.',
    },
  },
  {
    id: 'girl-from-ipanema',
    title: 'The Girl from Ipanema',
    artist: 'Antônio Carlos Jobim',
    year: 1962,
    level: 3,
    style: 'bossa',
    key: { tonic: 'F', mode: 'major' },
    beats: 4,
    bpm: 120,
    sections: [{ id: 'a', name: 'Partie A (8 mesures)', grid: 'Fmaj7 | % | G7 | % | Gm7 | G♭7 | Fmaj7 | G♭7' }],
    strum: { pattern: 'eighths', text: 'Bossa : basse sur les temps, accords sur les contretemps.' },
    course: 'harmony',
    note: 'Seule la partie A est donnée (la dernière mesure reprend sur {G♭7} avant la répétition) ; le pont modulant est omis. Tempo indicatif.',
    exceptions: {
      G7: 'Dominante secondaire (II7, V de Do) : le Si♮ qu’elle contient est étranger à Fa majeur.',
      'G♭7': 'Accord chromatique de passage (♭II7) : il glisse d’un demi-ton vers Fa, couleur signature de la bossa.',
    },
  },
];

const need = <T>(value: T | undefined, what: string): T => {
  if (value === undefined) throw new Error(`Traduction anglaise manquante : ${what}`);
  return value;
};

/** Associe à chaque morceau sa version anglaise (une traduction manquante fait échouer le chargement, donc les tests). */
export const SONGS: readonly Song[] = SONGS_FR.map((s): Song => {
  const en = need(SONGS_EN[s.id], s.id);
  const { sections, strum, simplified, note, exceptions, ...rest } = s;
  return {
    ...rest,
    sections: sections.map((sec) => ({
      ...sec,
      name: { fr: sec.name, en: need(en.sections[sec.id], `${s.id}/${sec.id}`) },
    })),
    strum: {
      pattern: strum.pattern,
      ...(strum.text !== undefined && { text: { fr: strum.text, en: need(en.strumText, `${s.id}/strum`) } }),
    },
    ...(simplified !== undefined && { simplified: { fr: simplified, en: need(en.simplified, `${s.id}/simplified`) } }),
    note: { fr: note, en: en.note },
    ...(exceptions !== undefined && {
      exceptions: Object.fromEntries(
        Object.entries(exceptions).map(([sym, fr]) => [sym, { fr, en: need(en.exceptions?.[sym], `${s.id}/${sym}`) }]),
      ),
    }),
  };
});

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
  const m = /^([A-G][#b♯♭]?)(.*)$/.exec(text.trim());
  // Écritures usuelles au clavier : « m7b5 » pour m7♭5, « dim » pour °.
  const suffix = m ? m[2]!.replace('b5', '♭5').replace(/^dim$/, '°') : '';
  const type = m ? SUFFIX_TO_TYPE.get(suffix) : undefined;
  if (!m || type === undefined) throw new Error(`Accord illisible : « ${text} »`);
  const root = parseNote(m[1]!.replace('♯', '#').replace('♭', 'b'));
  return { root, type, symbol: chordSymbol(root, CHORD_TYPES[type], 'en') };
}

/** Une mesure = un ou plusieurs accords ; « % » répète la mesure précédente. */
export function parseGrid(grid: string): SongBar[] {
  const bars: SongBar[] = [];
  for (const raw of grid.split('|')) {
    const text = raw.trim();
    if (text === '%') {
      const previous = bars[bars.length - 1];
      if (!previous) throw new Error(`« % » sans mesure précédente dans « ${grid} »`);
      bars.push(previous);
      continue;
    }
    const chords = text.split(/\s+/).filter(Boolean).map(parseChord);
    if (chords.length === 0) throw new Error(`Mesure vide dans « ${grid} »`);
    bars.push(chords);
  }
  return bars;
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
