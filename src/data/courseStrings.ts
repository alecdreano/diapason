/**
 * Jeux de cordes typiques (cours « Les cordes »).
 * Diamètres en millièmes de pouce (« .010 » = 10), de la corde 1 (Mi aigu) à la corde 6 (Mi grave).
 * Valeurs courantes, un peu variables d'une marque à l'autre : à présenter comme des ordres de grandeur.
 * Les cordes en nylon (classique) ne sont pas listées : leurs diamètres varient trop selon les fabricants.
 */

export type StringFamily = 'acoustic' | 'electric';

export interface GaugeSet {
  id: string;
  family: StringFamily;
  /** Nom usuel (souvent en anglais sur les paquets). */
  name: string;
  /** Diamètres en millièmes de pouce, corde 1 → corde 6. */
  mils: readonly [number, number, number, number, number, number];
}

export const GAUGE_SETS: readonly GaugeSet[] = [
  { id: 'ac-extra-light', family: 'acoustic', name: 'Extra-light', mils: [10, 14, 23, 30, 39, 47] },
  { id: 'ac-custom-light', family: 'acoustic', name: 'Custom light', mils: [11, 15, 22, 32, 42, 52] },
  { id: 'ac-light', family: 'acoustic', name: 'Light', mils: [12, 16, 24, 32, 42, 53] },
  { id: 'ac-medium', family: 'acoustic', name: 'Medium', mils: [13, 17, 26, 35, 45, 56] },
  { id: 'el-9', family: 'electric', name: '.009 (super light)', mils: [9, 11, 16, 24, 32, 42] },
  { id: 'el-10', family: 'electric', name: '.010 (regular light)', mils: [10, 13, 17, 26, 36, 46] },
  { id: 'el-11', family: 'electric', name: '.011 (medium)', mils: [11, 14, 18, 28, 38, 49] },
];

export const MM_PER_INCH = 25.4;

/** Millièmes de pouce → millimètres. */
export const milsToMm = (mils: number): number => (mils * MM_PER_INCH) / 1000;

/** Écriture usuelle « .010–.046 » (première et dernière corde). */
export function gaugeLabel(set: GaugeSet): string {
  const f = (m: number) => `.${String(m).padStart(3, '0')}`;
  return `${f(set.mils[0])}–${f(set.mils[5])}`;
}

/** Somme des diamètres : indicateur grossier de la « lourdeur » d'un jeu (même famille). */
export const totalMils = (set: GaugeSet): number => set.mils.reduce((a, b) => a + b, 0);

export const setsOf = (family: StringFamily): readonly GaugeSet[] => GAUGE_SETS.filter((s) => s.family === family);
