/** Logique pure du jeu « Le bon tempo » : tirage, écarts, notation, mesure des tapotements. */

export type RangeId = 'slow' | 'mid' | 'fast' | 'all';

export const TEMPO_RANGES: Record<RangeId, { min: number; max: number; label: string }> = {
  slow: { min: 50, max: 80, label: 'Lent' },
  mid: { min: 80, max: 120, label: 'Moyen' },
  fast: { min: 120, max: 180, label: 'Rapide' },
  all: { min: 50, max: 180, label: 'Tout' },
};

export const SERIES_LENGTH = 5;
/** Bornes de la saisie du joueur (plus larges que les tempos tirés, pour pouvoir se tromper d'octave). */
export const GUESS_MIN = 30;
export const GUESS_MAX = 240;
export const JUST_PCT = 3;
export const CLOSE_PCT = 6;
/** Une pause plus longue que cela (ms) fait repartir les tapotements de zéro. */
export const TAP_GAP_MS = 2000;
export const TAP_WINDOW_TAPS = 8;
export const TAP_WINDOW_MS = 6000;
export const TAP_MAX_KEPT = 32;

export type Rng = () => number;

export const clampGuess = (bpm: number): number => Math.min(GUESS_MAX, Math.max(GUESS_MIN, Math.round(bpm)));

/** Tempo entier tiré dans la plage, jamais identique au précédent. */
export function pickTempo(range: RangeId, previous: number | null, rng: Rng = Math.random): number {
  const { min, max } = TEMPO_RANGES[range];
  const count = max - min + 1;
  const draw = (r: number) => min + Math.min(count - 1, Math.floor(r * count));
  const first = draw(rng());
  if (first !== previous) return first;
  // On retombe sur le même : on décale d'un pas aléatoire (au moins 1) en restant dans la plage.
  const shift = 1 + Math.min(count - 2, Math.floor(rng() * (count - 1)));
  return min + ((first - min + shift) % count);
}

/** Écart signé en % du tempo réel (positif = trop rapide). */
export function deviationPct(guess: number, truth: number): number {
  return ((guess - truth) / truth) * 100;
}

export type Verdict = 'just' | 'close' | 'far';

export function verdictOf(pct: number): Verdict {
  const a = Math.abs(pct);
  if (a <= JUST_PCT) return 'just';
  if (a <= CLOSE_PCT) return 'close';
  return 'far';
}

export const VERDICT_LABEL: Record<Verdict, string> = {
  just: 'Juste !',
  close: 'Proche',
  far: 'Loin',
};

/** Points (0 à 100) selon l'écart de tempo : 100 à l'écart nul, 0 à 20 % et au-delà ; « juste » (±3 %) donne au moins 85. */
export function tempoPoints(pct: number): number {
  return Math.round(100 * Math.max(0, 1 - Math.abs(pct) / 20));
}

/* ---------- Tapotements ---------- */

/** Ajoute un tap ; une pause de plus de 2 s fait repartir de zéro. */
export function appendTap(taps: readonly number[], t: number): number[] {
  const last = taps[taps.length - 1];
  if (last !== undefined && t - last > TAP_GAP_MS) return [t];
  return [...taps, t].slice(-TAP_MAX_KEPT);
}

export interface TapEstimate {
  /** Tempo mesuré, borné à 30–240, une décimale. */
  bpm: number;
  /** Nombre d'intervalles utilisés. */
  intervals: number;
  /** Coefficient de variation des intervalles, en % (gigue). */
  cv: number;
}

/**
 * Tempo mesuré sur une fenêtre glissante : les 8 derniers taps au plus, sur ~6 s, en ignorant le premier tap
 * quand il y en a assez (le tout premier est souvent hésitant). Moins de 3 taps : pas d'estimation.
 */
export function tapEstimate(taps: readonly number[]): TapEstimate | null {
  if (taps.length < 3) return null;
  let seg = taps.slice(taps.length >= 6 ? 1 : 0).slice(-TAP_WINDOW_TAPS);
  const last = seg[seg.length - 1]!;
  while (seg.length > 3 && last - seg[0]! > TAP_WINDOW_MS) seg = seg.slice(1);
  const ivs: number[] = [];
  for (let i = 1; i < seg.length; i++) ivs.push(seg[i]! - seg[i - 1]!);
  const mean = (last - seg[0]!) / ivs.length;
  if (!(mean > 0)) return null;
  const bpm = Math.min(GUESS_MAX, Math.max(GUESS_MIN, 60000 / mean));
  return { bpm: Math.round(bpm * 10) / 10, intervals: ivs.length, cv: jitterCv(ivs) };
}

/** Gigue : écart-type des intervalles rapporté à leur moyenne, en %. */
export function jitterCv(intervals: readonly number[]): number {
  if (intervals.length < 2) return 0;
  const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  if (!(mean > 0)) return 0;
  const variance = intervals.reduce((a, b) => a + (b - mean) ** 2, 0) / intervals.length;
  return (Math.sqrt(variance) / mean) * 100;
}

/** Régularité de 0 à 100 : 100 pour une gigue nulle, 0 à 12 % et au-delà. */
export function regularityPoints(cv: number): number {
  return Math.round(100 * Math.max(0, 1 - cv / 12));
}

export type Steadiness = 'great' | 'good' | 'shaky' | 'wild';

export function steadinessOf(cv: number): Steadiness {
  if (cv <= 3) return 'great';
  if (cv <= 6) return 'good';
  if (cv <= 10) return 'shaky';
  return 'wild';
}

export const STEADINESS_LABEL: Record<Steadiness, string> = {
  great: 'Très régulier',
  good: 'Régulier',
  shaky: 'Irrégulier',
  wild: 'Instable',
};

/**
 * Écart (ms) de chaque tap à la grille idéale du tempo demandé. La grille est calée au mieux (la phase est
 * libre : il n'y a pas de « premier temps » à viser), donc une dérive se voit comme une pente : avance ou retard qui s'accumulent.
 * Valeur négative = en avance sur la grille, positive = en retard.
 */
export function tapDeviations(taps: readonly number[], bpm: number): number[] {
  if (taps.length === 0) return [];
  const period = 60000 / bpm;
  const t0 = taps[0]!;
  const raw = taps.map((t, i) => t - t0 - i * period);
  const offset = raw.reduce((a, b) => a + b, 0) / raw.length;
  return raw.map((r) => r - offset);
}

/** Note d'une manche « Tape le tempo » : 60 % précision du tempo, 40 % régularité. */
export function tapPoints(measuredBpm: number, targetBpm: number, cv: number): number {
  return Math.round(0.6 * tempoPoints(deviationPct(measuredBpm, targetBpm)) + 0.4 * regularityPoints(cv));
}

/* ---------- Série ---------- */

export const seriesTotal = (points: readonly number[]): number => points.reduce((a, b) => a + b, 0);

export function seriesGrade(total: number, rounds = SERIES_LENGTH): string {
  const avg = total / rounds;
  if (avg >= 90) return 'Métronome humain';
  if (avg >= 75) return 'Pulsation solide';
  if (avg >= 55) return 'Bon sens du temps';
  if (avg >= 30) return 'En progrès';
  return 'À affiner';
}
