import { TECHNIQUES } from '@/data/exercises/types';
import type { Locale } from '@/i18n/locale';
import { translate } from '@/i18n/translate';

/**
 * Renvois des cours vers les modules de l'application (bloc `GoTo`).
 * Chaque cible est déclarée ici une seule fois, avec son adresse : le test `tests/course-links.test.ts`
 * vérifie que chacune correspond à une page qui existe.
 */
export interface GoTarget {
  path: string;
  label: string;
}

/** Entraînement de l'oreille : les intervalles ont leur module ; le reste vit sur l'accueil (jeux d'oreille). */
const EAR_SECTIONS = {
  intervals: ['/intervalles', 'Intervalles'],
  chords: ['/', 'Accueil · jeu « Reconnaître » (accords)'],
  scales: ['/', 'Accueil · jeu « Reconnaître » (gammes)'],
  progressions: ['/', 'Accueil · jeu « Reconnaître » (progressions)'],
  melody: ['/', 'Accueil · dictée mélodique'],
  pitch: ['/', 'Accueil · retrouver la hauteur'],
  tempo: ['/', 'Accueil · le bon tempo'],
} as const;

const techniqueTargets = Object.fromEntries(
  TECHNIQUES.map((t) => [`technique-${t.id}`, { path: `/technique/${t.id}`, label: `Technique · ${t.title}` }]),
);
const earTargets = Object.fromEntries(Object.entries(EAR_SECTIONS).map(([k, [path, label]]) => [`ear-${k}`, { path, label }]));

export const GO_TARGETS = {
  home: { path: '/', label: 'Accueil · accordeur et métronome' },
  chords: { path: '/accords', label: 'Accords' },
  keys: { path: '/tonalites', label: 'Accords · Tonalités et capo' },
  scales: { path: '/gammes', label: 'Gammes' },
  fretboard: { path: '/manche', label: 'Le manche' },
  songs: { path: '/morceaux', label: 'Morceaux' },
  rhythm: { path: '/technique/strumming', label: 'Technique · Strumming' },
  technique: { path: '/technique', label: 'Technique' },
  ear: { path: '/intervalles', label: 'Intervalles' },
  'theory-intervals': { path: '/theorie/intervalles', label: 'Théorie · Les intervalles' },
  'theory-chords': { path: '/theorie/accords', label: 'Théorie · Les accords' },
  'theory-degrees': { path: '/theorie/degres', label: 'Théorie · Les degrés' },
  ...techniqueTargets,
  ...earTargets,
} as const satisfies Record<string, GoTarget>;

export type GoToId =
  | 'home'
  | 'chords'
  | 'keys'
  | 'scales'
  | 'fretboard'
  | 'songs'
  | 'rhythm'
  | 'technique'
  | 'ear'
  | 'theory-intervals'
  | 'theory-chords'
  | 'theory-degrees'
  | `technique-${(typeof TECHNIQUES)[number]['id']}`
  | `ear-${keyof typeof EAR_SECTIONS}`;

/** Libellé d'un renvoi dans la langue donnée (dictionnaire `learn.goto.<id>` ; repli sur le libellé français). */
export const goLabel = (id: GoToId, locale: Locale): string => {
  const key = `learn.goto.${id}`;
  const text = translate(locale, key);
  return text === key ? goTarget(id).label : text;
};

export const goTarget = (id: GoToId): GoTarget => (GO_TARGETS as Record<string, GoTarget>)[id]!;

/** Pages de l'application qui existent (hors cours : `/bases/<cours>[/<leçon>]` se vérifie contre le catalogue). */
const STATIC_PATHS = new Set([
  '/',
  '/bases',
  '/accords',
  '/dictionnaires',
  '/lecons',
  '/accords/explorer',
  '/accords/changements',
  '/tonalites',
  '/gammes',
  '/manche',
  '/morceaux',
  '/rythme',
  '/technique',
  '/intervalles',
]);
const THEORY_PATHS = new Set(['/theorie', '/theorie/intervalles', '/theorie/accords', '/theorie/gammes', '/theorie/degres']);
const TECHNIQUE_IDS: ReadonlySet<string> = new Set(TECHNIQUES.map((t) => t.id));

/** Vrai si l'adresse (sans « # ») ouvre une page existante. `lessons` donne, pour un cours, la liste de ses leçons (null si le cours n'existe pas). */
/** Entrées du volet « Travaille ton jeu » de l'accueil (adresses `/jouer/<id>`). */
const PLAY_IDS = new Set(['chord-practice', 'fret-quiz', 'rhythm', 'arpeggio', 'improvise', 'fretboard']);
const TECHNIQUE_SECTIONS = new Set(['strumming', 'fingerpicking']);

export function isValidPath(path: string, lessons: (courseId: string) => readonly string[] | null): boolean {
  if (STATIC_PATHS.has(path) || THEORY_PATHS.has(path)) return true;
  const [, root, a, b, extra] = path.split('/');
  if (extra !== undefined) return false;
  if (root === 'technique') return b === undefined && a !== undefined && (TECHNIQUE_IDS.has(a) || TECHNIQUE_SECTIONS.has(a));
  if (root === 'jouer') return b === undefined && a !== undefined && PLAY_IDS.has(a);
  if (root === 'bases' && a !== undefined) {
    const l = lessons(a);
    return l !== null && (b === undefined || l.includes(b));
  }
  return false;
}
