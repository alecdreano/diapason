import type { TabNoteSpec, TabStep } from './tablature';

/** Exemples de tablatures du cours « Les bases ». Les airs sont du domaine public ou originaux. */
const n = (string: TabNoteSpec['string'], fret: number, extra: Partial<TabNoteSpec> = {}): TabNoteSpec => ({ string, fret, ...extra });
const one = (note: TabNoteSpec, beats = 1, above?: string): TabStep => ({ notes: [note], beats, above });

/** Les six cordes à vide, de la plus grave à la plus aiguë. */
export const OPEN_STRINGS: TabStep[] = ([6, 5, 4, 3, 2, 1] as const).map((s) => one(n(s, 0)));

/** La même note (La) à six endroits du manche : le même son se lit à des endroits différents. */
export const SAME_NOTE: TabStep[] = [one(n(6, 5)), one(n(5, 0)), one(n(4, 7)), one(n(3, 2)), one(n(2, 10)), one(n(1, 5))];

/** Une montée sur la corde de Sol : une frette = un demi-ton. */
export const CLIMB: TabStep[] = [0, 1, 2, 3, 4, 5].map((f) => one(n(3, f)));

/** Mêmes notes, durées différentes (temps) : la tablature seule ne les donne pas toujours. */
export const DURATIONS: TabStep[] = [
  one(n(5, 0)),
  one(n(5, 2)),
  one(n(5, 3), 2),
  one(n(5, 0), 0.5),
  one(n(5, 2), 0.5),
  one(n(5, 3), 0.5),
  one(n(5, 2), 0.5),
  one(n(5, 0), 2),
];
export const DURATIONS_FOOTER = ['1', '1', '2', '½', '½', '½', '½', '2'];
export const DURATIONS_BARS = [3];

const C_NOTES: TabNoteSpec[] = [n(5, 3), n(4, 2), n(3, 0), n(2, 1), n(1, 0)];
export const CHORD_STRUM: TabStep[] = [{ notes: C_NOTES, beats: 2, above: 'Do' }];
export const CHORD_ARPEGGIO: TabStep[] = [
  ...[...C_NOTES].map((x, i): TabStep => ({ notes: [x], beats: 0.5, above: i === 0 ? 'Do' : undefined })),
  ...[...C_NOTES]
    .slice(1, 4)
    .reverse()
    .map((x): TabStep => ({ notes: [x], beats: 0.5 })),
];

/** Frère Jacques (domaine public), en Do, sur les cordes aiguës. Deux lignes de quatre mesures. */
const C4 = n(2, 1),
  D4 = n(2, 3),
  E4 = n(1, 0),
  F4 = n(1, 1),
  G4 = n(1, 3),
  A4 = n(1, 5),
  G3 = n(3, 0);
export const FRERE_JACQUES_1: TabStep[] = [
  ...[C4, D4, E4, C4, C4, D4, E4, C4].map((x) => one(x)),
  one(E4),
  one(F4),
  one(G4, 2),
  one(E4),
  one(F4),
  one(G4, 2),
];
export const FRERE_JACQUES_2: TabStep[] = [
  ...[0, 1].flatMap(() => [one(G4, 0.5), one(A4, 0.5), one(G4, 0.5), one(F4, 0.5), one(E4), one(C4)]),
  one(C4),
  one(G3),
  one(C4, 2),
  one(C4),
  one(G3),
  one(C4, 2),
];
/** Indices de colonne des barres de mesure (avant la colonne i). */
export const FRERE_JACQUES_1_BARS = [4, 8, 11];
export const FRERE_JACQUES_2_BARS = [6, 12, 15];

export const HAMMER_PULL: TabStep[] = [one(n(2, 5)), one(n(2, 8, { link: 'h' })), one(n(2, 5, { link: 'p' }), 2)];
export const SLIDES: TabStep[] = [one(n(3, 5)), one(n(3, 9, { link: '/' }), 2), one(n(3, 9)), one(n(3, 5, { link: '\\' }), 2)];
export const BEND: TabStep[] = [one(n(2, 7)), one(n(2, 9, { link: 'b' }), 2)];
export const BEND_RELEASE: TabStep[] = [one(n(2, 7)), one(n(2, 9, { link: 'b' })), one(n(2, 7, { link: 'r' }), 2)];
export const VIBRATO: TabStep[] = [one(n(2, 7, { vib: true }), 3)];

export const DEAD_NOTES: TabStep[] = [
  one(n(5, 0)),
  { notes: [n(4, 2, { dead: true }), n(3, 2, { dead: true }), n(2, 2, { dead: true })], beats: 1 },
  one(n(5, 0)),
  { notes: [n(4, 2, { dead: true }), n(3, 2, { dead: true }), n(2, 2, { dead: true })], beats: 1 },
];
export const PALM_MUTE: TabStep[] = [0, 0, 2, 2]
  .map((f, i) => one(n(f === 0 ? 6 : 5, f, { pm: true }), 0.5, i === 0 ? 'P.M.' : undefined))
  .concat([one(n(5, 2), 2)]);
export const GHOST: TabStep[] = [one(n(5, 2)), one(n(5, 2, { ghost: true })), one(n(5, 2)), one(n(5, 2, { ghost: true }))];
export const HARMONICS: TabStep[] = [
  one(n(6, 12, { harmonic: true }), 2),
  one(n(5, 7, { harmonic: true }), 2),
  one(n(4, 5, { harmonic: true }), 2),
];

/** Petit riff original qui réunit plusieurs symboles. */
export const RIFF: TabStep[] = [
  one(n(6, 0, { pm: true }), 0.5, 'P.M.'),
  one(n(6, 0, { pm: true }), 0.5),
  one(n(5, 2, { pm: true }), 0.5),
  one(n(5, 2, { pm: true }), 0.5),
  one(n(4, 2), 0.5),
  one(n(4, 4, { link: 'h' }), 0.5),
  one(n(3, 4), 0.5),
  one(n(3, 2, { link: 'p' }), 0.5),
  one(n(2, 3), 0.5),
  one(n(2, 5, { link: '/' }), 1),
  one(n(1, 0, { vib: false }), 2),
];
export const RIFF_BARS = [4, 8];
