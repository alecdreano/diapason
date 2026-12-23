/** Animation de fin de visite : six cordes pincées l'une après l'autre (arpège de Sol), dont les vibrations libèrent des étoiles reliées en constellation. Partie pure. */
export const CELEBRATION_MS = 2800;
export const PLUCK_GAP_MS = 80;
/** Sol majeur, de la corde grave à la corde aiguë (même accord que les Réglages). */
export const CELEBRATION_CHORD = [43, 47, 50, 55, 59, 67] as const;

/** Écart vertical (px) d'une corde pincée à l'instant `t` (ms depuis son pincement), à la position `u` ∈ [0, 1] sur sa longueur. */
export function stringOffset(t: number, u: number, amplitude = 9): number {
  if (t < 0) return 0;
  const s = t / 1000;
  return amplitude * Math.exp(-s * 2.6) * Math.sin(Math.PI * u) * Math.sin(2 * Math.PI * 7 * s);
}

export interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  born: number;
  life: number;
  size: number;
  kind: 'star' | 'note';
  tone: 0 | 1 | 2;
}

/** Étincelles nées d'un pincement : elles montent, ralentissent et s'éteignent. `rand` injectable pour les tests. */
export function spawnSparks(x0: number, width: number, y: number, now: number, count: number, rand: () => number = Math.random): Spark[] {
  return Array.from({ length: count }, () => {
    const note = rand() < 0.22;
    return {
      x: x0 + rand() * width,
      y,
      vx: (rand() - 0.5) * 24,
      vy: -(36 + rand() * 70),
      born: now,
      life: 1300 + rand() * 900,
      size: note ? 15 + rand() * 7 : 1.6 + rand() * 2.4,
      kind: note ? 'note' : 'star',
      tone: Math.floor(rand() * 3) as 0 | 1 | 2,
    };
  });
}

/** Opacité d'une étincelle (0 → 1 → 0) selon son âge. */
export function sparkAlpha(age: number, life: number): number {
  if (age < 0 || age > life) return 0;
  const k = age / life;
  return k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85;
}
