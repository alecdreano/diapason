/**
 * Statistiques de réussite et tirage pondéré, partagés par les quiz (manche, oreille…).
 * Plus un élément est raté, plus il revient souvent (répétition espacée simplifiée).
 */
export interface Stat {
  seen: number;
  wrong: number;
}
export type StatMap = Record<string, Stat>;

/** Poids de tirage : jamais vu = 2, souvent raté = jusqu'à 7, bien maîtrisé = 0,6. */
export function statWeight(stat: Stat | undefined): number {
  if (!stat || stat.seen === 0) return 2;
  if (stat.seen >= 3 && stat.wrong === 0) return 0.6;
  return 1 + 6 * (stat.wrong / stat.seen);
}

export function recordStat(stats: StatMap, key: string, correct: boolean): StatMap {
  const cur = stats[key] ?? { seen: 0, wrong: 0 };
  return { ...stats, [key]: { seen: cur.seen + 1, wrong: cur.wrong + (correct ? 0 : 1) } };
}

/** Tire un élément selon ses poids, en évitant de répéter `previousKey` quand il y a le choix. */
export function pickWeighted<T>(
  items: readonly T[],
  keyOf: (t: T) => string,
  stats: StatMap,
  previousKey: string | null,
  rng: () => number = Math.random,
): T {
  if (items.length === 0) throw new Error('Rien à tirer');
  const pool = items.length > 1 && previousKey !== null ? items.filter((t) => keyOf(t) !== previousKey) : items;
  const weights = pool.map((t) => statWeight(stats[keyOf(t)]));
  let r = rng() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i]!;
    if (r < 0) return pool[i]!;
  }
  return pool[pool.length - 1]!;
}
