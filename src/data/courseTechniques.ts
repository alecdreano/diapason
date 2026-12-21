import type { TabNoteSpec, TabStep } from './tablature';

/** Exemples de tablatures du cours « Les techniques de guitare ». Tous originaux. */
const n = (string: TabNoteSpec['string'], fret: number, extra: Partial<TabNoteSpec> = {}): TabNoteSpec => ({ string, fret, ...extra });
const one = (note: TabNoteSpec, beats = 1, above?: string): TabStep => ({ notes: [note], beats, above });
const withAbove = (notes: TabNoteSpec[], above: (string | undefined)[], beats = 0.5): TabStep[] =>
  notes.map((x, i) => ({ notes: [x], beats, above: above[i] }));

const D = '↓';
const U = '↑';

/** Allers-retours sur une corde à vide : ↓ ↑ ↓ ↑, croches régulières. */
export const ALT_OPEN: TabStep[] = withAbove(
  Array.from({ length: 8 }, () => n(3, 0)),
  [D, U, D, U, D, U, D, U],
);

/** Allers-retours sur quatre frettes (1-2-3-4), corde de La puis corde de Mi grave. */
export const ALT_CHROMATIC: TabStep[] = [
  ...withAbove(
    [1, 2, 3, 4, 4, 3, 2, 1].map((f) => n(5, f)),
    [D, U, D, U, D, U, D, U],
  ),
  ...withAbove(
    [1, 2, 3, 4, 4, 3, 2, 1].map((f) => n(6, f)),
    [D, U, D, U, D, U, D, U],
  ),
];

/** Gamme de Sol majeur (ré-mi-fa♯ / sol-la-si) : alternance stricte puis économie de médiator. */
export const ALT_STRICT: TabStep[] = withAbove([n(4, 0), n(4, 2), n(4, 4), n(3, 0), n(3, 2), n(3, 4)], [D, U, D, U, D, U]);
export const ECONOMY: TabStep[] = withAbove([n(4, 0), n(4, 2), n(4, 4), n(3, 0), n(3, 2), n(3, 4)], [D, U, D, D, U, D]);

/** Un grattage de Do : ↓ sur les six cordes utiles, ↑ sur les cordes aiguës seulement. */
const C_ALL = [n(5, 3), n(4, 2), n(3, 0), n(2, 1), n(1, 0)];
const C_TREBLE = [n(3, 0), n(2, 1), n(1, 0)];
export const STRUM_C: TabStep[] = [
  { notes: C_ALL, beats: 1, above: `Do ${D}` },
  { notes: C_ALL, beats: 0.5, above: D },
  { notes: C_TREBLE, beats: 0.5, above: U },
  { notes: C_TREBLE, beats: 0.5, above: U },
  { notes: C_ALL, beats: 0.5, above: D },
  { notes: C_TREBLE, beats: 0.5, above: U },
  { notes: C_ALL, beats: 0.5, above: D },
];

/** Arpège p-i-m-a sur Do : le pouce prend la basse, les trois autres doigts les cordes 3, 2 et 1. */
export const ARPEGGIO_PIMA: TabStep[] = withAbove(
  [n(5, 3), n(3, 0), n(2, 1), n(1, 0), n(2, 1), n(3, 0), n(5, 3), n(3, 0), n(2, 1), n(1, 0), n(2, 1), n(3, 0)],
  ['p', 'i', 'm', 'a', 'm', 'i', 'p', 'i', 'm', 'a', 'm', 'i'],
);

/** Un motif « Travis » original : le pouce alterne deux basses sans s'arrêter, les doigts jouent la mélodie au-dessus. Do puis Sol. */
export const TRAVIS: TabStep[] = [
  ...withAbove([n(5, 3), n(1, 0), n(4, 2), n(2, 1), n(5, 3), n(1, 0), n(4, 2), n(2, 1)], ['p', 'i', 'p', 'm', 'p', 'i', 'p', 'm']),
  ...withAbove([n(6, 3), n(1, 3), n(4, 0), n(2, 0), n(6, 3), n(1, 3), n(4, 0), n(2, 0)], ['p', 'i', 'p', 'm', 'p', 'i', 'p', 'm']),
];
export const TRAVIS_BARS = [8];

/** Palm mute : la même note grave, d'abord étouffée (P.M.), puis libre. */
export const PALM_MUTE: TabStep[] = [
  ...[0, 1, 2, 3].map((i) => one(n(6, 0, { pm: true }), 0.5, i === 0 ? 'P.M.' : undefined)),
  ...[0, 1, 2, 3].map((i) => one(n(6, 0), 0.5, i === 0 ? 'libre' : undefined)),
];

/** Notes mortes : le « clac » sur les temps 2 et 4 (comme un coup de caisse claire). */
const DEAD_ALL = [n(5, 3, { dead: true }), n(4, 2, { dead: true }), n(3, 0, { dead: true }), n(2, 1, { dead: true })];
export const DEAD_CHUCK: TabStep[] = [
  { notes: C_ALL, beats: 1, above: `Do ${D}` },
  { notes: DEAD_ALL, beats: 1, above: 'clac' },
  { notes: C_ALL, beats: 1, above: D },
  { notes: DEAD_ALL, beats: 1, above: 'clac' },
];

/** Hammer-on : on pince la corde à vide, puis un doigt « tombe » sur la frette 2 sans nouvelle attaque. */
export const HAMMER_ON: TabStep[] = [one(n(2, 0), 1), one(n(2, 2, { link: 'h' }), 1), one(n(2, 0), 1), one(n(2, 2, { link: 'h' }), 1)];
/** Pull-off : on appuie sur deux frettes, on pince la plus haute, puis on « arrache » le doigt vers le bas. */
export const PULL_OFF: TabStep[] = [one(n(2, 3), 1), one(n(2, 0, { link: 'p' }), 1), one(n(2, 3), 1), one(n(2, 0, { link: 'p' }), 1)];
/** Trille : une seule attaque, puis hammer-on / pull-off en alternance, en doubles croches. */
export const TRILL: TabStep[] = [
  one(n(2, 5), 0.25),
  ...[0, 1, 2, 3, 4, 5].map((i) => one(n(2, i % 2 === 0 ? 7 : 5, { link: i % 2 === 0 ? 'h' : 'p' }), i === 5 ? 1 : 0.25)),
];

/** Glissés : montant, descendant, puis enchaînés. */
export const SLIDES: TabStep[] = [
  one(n(3, 2), 1),
  one(n(3, 5, { link: '/' }), 1),
  one(n(3, 2, { link: '\\' }), 1),
  one(n(2, 5), 1),
  one(n(2, 7, { link: '/' }), 1),
  one(n(2, 9, { link: '/' }), 2),
];

/** Bends : un ton (frette 8 poussée jusqu'à la hauteur de la frette 10), un demi-ton, avec relâché. */
export const BENDS: TabStep[] = [
  one(n(2, 8), 1, undefined),
  one(n(2, 10, { link: 'b' }), 1.5, 'bend 1 ton'),
  one(n(2, 8, { link: 'r' }), 1),
  one(n(2, 8), 1, undefined),
  one(n(2, 9, { link: 'b' }), 1.5, 'bend ½ ton'),
  one(n(2, 8, { link: 'r' }), 1),
];
export const VIBRATO: TabStep[] = [one(n(2, 8, { vib: true }), 2, 'vibrato'), one(n(1, 5, { vib: true }), 2)];

/** Harmoniques naturelles : frette 12, puis 7, puis 5, sur la corde de Mi grave. */
export const HARMONICS_NATURAL: TabStep[] = [12, 7, 5].map((f) => one(n(6, f, { harmonic: true }), 2, `frette ${f}`));
/** Harmoniques naturelles de plusieurs cordes à la frette 12 : l'octave de chaque corde. */
export const HARMONICS_ARPEGGIO: TabStep[] = [6, 5, 4, 3, 2, 1].map((s) => one(n(s as TabNoteSpec['string'], 12, { harmonic: true }), 1));
/** Harmoniques artificielles : note appuyée, sonne une octave plus haut (le chiffre entre chevrons est la frette « effleurée »). */
export const HARMONICS_ARTIFICIAL: TabStep[] = [
  one(n(3, 2, { pinch: true }), 2, 'A.H.'),
  one(n(2, 3, { pinch: true }), 2),
  one(n(1, 0, { pinch: true }), 2),
];

/** Sweep picking : arpège de La mineur (La Mi La Do Mi) sur cinq cordes, montée ↓ puis descente ↑. */
export const SWEEP_AM: TabStep[] = withAbove(
  [n(5, 12), n(4, 14), n(3, 14), n(2, 13), n(1, 12), n(2, 13), n(3, 14), n(4, 14), n(5, 12)],
  [D, D, D, D, D, U, U, U, U],
  0.25,
);

/** Tremolo picking : une seule note, répétée très vite en allers-retours. */
export const TREMOLO: TabStep[] = withAbove(
  Array.from({ length: 16 }, () => n(2, 5)),
  Array.from({ length: 16 }, (_, i) => (i % 2 === 0 ? D : U)),
  0.125,
);

/** Mots de la tablature écrits en français dans les exemples ci-dessus, et leur équivalent anglais (les autres sont universels : ↓, ↑, P.M., A.H., p, i, m, a…). */
const ABOVE_EN: ReadonlyArray<readonly [RegExp, string]> = [
  [/^libre$/, 'open'],
  [/^frette (\d+)$/, 'fret $1'],
  [/^bend 1 ton$/, 'bend 1 step'],
  [/^bend ½ ton$/, 'bend ½ step'],
];

/** Version anglaise des textes écrits au-dessus des notes (« libre » → « open », « frette 12 » → « fret 12 »…). Les pas eux-mêmes ne changent pas. */
export const englishAbove = (steps: readonly TabStep[]): TabStep[] =>
  steps.map((s) => {
    if (!s.above) return s;
    const hit = ABOVE_EN.find(([re]) => re.test(s.above!));
    return hit ? { ...s, above: s.above.replace(hit[0], hit[1]) } : s;
  });
