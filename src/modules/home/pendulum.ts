/** Géométrie du poids du balancier : plus il est haut sur la tige, plus le tempo est lent (comme un vrai métronome). */
export const WEIGHT_FAR = 196; // distance au pivot à 30 BPM
export const WEIGHT_NEAR = 76; // distance au pivot à 240 BPM
const BPM_LO = 30;
const BPM_HI = 240;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export function weightDistance(bpm: number): number {
  const t = clamp01((bpm - BPM_LO) / (BPM_HI - BPM_LO));
  return WEIGHT_FAR - t * (WEIGHT_FAR - WEIGHT_NEAR);
}

/** Tempo correspondant à une distance du pivot (l'inverse de `weightDistance`), arrondi au BPM. */
export function bpmFromWeight(distance: number): number {
  const t = clamp01((WEIGHT_FAR - distance) / (WEIGHT_FAR - WEIGHT_NEAR));
  return Math.round(BPM_LO + t * (BPM_HI - BPM_LO));
}
