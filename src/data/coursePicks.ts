import type { TabNoteSpec, TabStep } from './tablature';

/** Exemples de tablatures du cours « Le médiator ». Au-dessus de chaque note : ↓ = coup descendant, ↑ = coup montant. */
const n = (string: TabNoteSpec['string'], fret: number): TabNoteSpec => ({ string, fret });
const step = (note: TabNoteSpec, above: string, beats = 0.5): TabStep => ({ notes: [note], beats, above });

export const DOWN = '↓';
export const UP = '↑';

/** Tout en descendant : quatre noires sur la corde de La. */
export const ALL_DOWN: TabStep[] = [0, 2, 3, 2].map((f) => step(n(5, f), DOWN, 1));

/** Coups alternés : huit croches, ↓ sur le temps, ↑ sur le contretemps (le « et »). */
export const ALTERNATE: TabStep[] = [0, 2, 3, 2, 0, 2, 3, 2].map((f, i) => step(n(5, f), i % 2 === 0 ? DOWN : UP));

/** Coups alternés sur deux cordes voisines (Sol puis Si) : La Do Ré Mi, puis le retour. */
export const TWO_STRINGS: TabStep[] = [n(3, 2), n(3, 5), n(2, 3), n(2, 5), n(2, 3), n(3, 5), n(3, 2), n(3, 5)].map((x, i) =>
  step(x, i % 2 === 0 ? DOWN : UP),
);

/** Économie de médiator : arpège de La mineur, ↓↓↓ en descendant de corde en corde, ↑↑↑ en remontant. */
export const ECONOMY: TabStep[] = [
  step(n(3, 2), DOWN),
  step(n(2, 1), DOWN),
  step(n(1, 0), DOWN),
  step(n(1, 0), UP),
  step(n(2, 1), UP),
  step(n(3, 2), UP),
];

/** Hybrid picking : la basse au médiator (↓), les notes aiguës aux doigts (m = majeur, a = annulaire). Accord de Do. */
export const HYBRID: TabStep[] = [
  { notes: [n(5, 3)], beats: 1, above: '↓' },
  { notes: [n(2, 1), n(1, 0)], beats: 1, above: 'm+a' },
  { notes: [n(4, 2)], beats: 1, above: '↓' },
  { notes: [n(2, 1), n(1, 0)], beats: 1, above: 'm+a' },
];

/** Tremolo picking : coups alternés très rapides sur la même note (ici huit doubles croches, soit deux temps). */
export const TREMOLO: TabStep[] = Array.from({ length: 8 }, (_, i) => step(n(1, 0), i % 2 === 0 ? DOWN : UP, 0.25));

/** Routine : la même cellule en doubles croches (quatre notes par temps), toujours ↓↑ alternés. */
export const SIXTEENTHS: TabStep[] = [0, 2, 3, 2, 0, 2, 3, 2].map((f, i) => step(n(5, f), i % 2 === 0 ? DOWN : UP, 0.25));

/** Grattage de médiator sur la corde de Mi grave (étouffé, « clac ») puis une note : raclement. */
export const SCRAPE: TabStep[] = [
  { notes: [{ string: 6, fret: 0, dead: true }], beats: 1, above: 'grat.' },
  { notes: [n(6, 0)], beats: 1, above: '↓' },
  { notes: [{ string: 6, fret: 0, dead: true }], beats: 1, above: 'grat.' },
  { notes: [n(6, 0)], beats: 1, above: '↓' },
];

/** Version anglaise de `SCRAPE` (seule l'indication au-dessus de la note change). */
export const SCRAPE_EN: TabStep[] = SCRAPE.map((st) => (st.above === 'grat.' ? { ...st, above: 'scrape' } : st));
