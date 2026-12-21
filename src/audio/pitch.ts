import { type StringNumber, type Tuning, STRING_NUMBERS, midiToFrequency } from '@/theory';

/**
 * Détection de hauteur (algorithme YIN) et analyse d'accordage. Fonctions pures :
 * elles travaillent sur un tableau d'échantillons, donc se testent en Node sans micro.
 */
export interface PitchResult {
  /** Fréquence fondamentale estimée, en Hz. */
  frequency: number;
  /** Confiance de 0 à 1 (1 = signal parfaitement périodique). */
  clarity: number;
}

export interface DetectOptions {
  minFrequency?: number;
  maxFrequency?: number;
  /** Seuil YIN : plus il est bas, plus la détection est stricte. */
  threshold?: number;
  /** En dessous de ce niveau (RMS), on considère que c'est du silence. */
  minRms?: number;
}

export function detectPitch(samples: Float32Array, sampleRate: number, opts: DetectOptions = {}): PitchResult | null {
  const { minFrequency = 60, maxFrequency = 1400, threshold = 0.15, minRms = 0.004 } = opts;
  const n = samples.length;
  let energy = 0;
  for (let i = 0; i < n; i++) energy += samples[i]! * samples[i]!;
  if (Math.sqrt(energy / n) < minRms) return null;

  const tauMin = Math.max(2, Math.floor(sampleRate / maxFrequency));
  const tauMax = Math.min(Math.floor(n / 2) - 1, Math.ceil(sampleRate / minFrequency));
  const window = Math.floor(n / 2);
  if (tauMax <= tauMin) return null;

  // 1. Différence cumulée d(τ), 2. normalisation par la moyenne cumulée (d′).
  const cmnd = new Float32Array(tauMax + 1);
  cmnd[0] = 1;
  let running = 0;
  for (let tau = 1; tau <= tauMax; tau++) {
    let sum = 0;
    for (let j = 0; j < window; j++) {
      const d = samples[j]! - samples[j + tau]!;
      sum += d * d;
    }
    running += sum;
    cmnd[tau] = running === 0 ? 1 : (sum * tau) / running;
  }

  // 3. Premier minimum local sous le seuil (évite les erreurs d'octave).
  let tau = -1;
  for (let t = tauMin; t <= tauMax; t++) {
    if (cmnd[t]! < threshold) {
      while (t + 1 <= tauMax && cmnd[t + 1]! < cmnd[t]!) t++;
      tau = t;
      break;
    }
  }
  if (tau < 0) return null;

  // 4. Interpolation parabolique pour une précision inférieure à l'échantillon.
  let refined = tau;
  if (tau > 1 && tau < tauMax) {
    const a = cmnd[tau - 1]!,
      b = cmnd[tau]!,
      c = cmnd[tau + 1]!;
    const denom = a - 2 * b + c;
    if (denom !== 0) refined = tau + (a - c) / (2 * denom);
  }
  return { frequency: sampleRate / refined, clarity: Math.max(0, Math.min(1, 1 - cmnd[tau]!)) };
}

/** Écart en cents entre deux fréquences (positif = `frequency` est plus aiguë que `reference`). */
export const centsBetween = (frequency: number, reference: number): number => 1200 * Math.log2(frequency / reference);

export interface TuningAnalysis {
  /** Corde de l'accordage la plus proche de la note jouée. */
  string: StringNumber;
  /** Fréquence cible de cette corde. */
  targetFrequency: number;
  /** Écart à la cible, en cents (négatif = trop bas, positif = trop haut). */
  cents: number;
}

/** Trouve la corde que l'on cherche vraisemblablement à accorder et l'écart en cents. */
export function analyzeAgainstTuning(frequency: number, tuning: Tuning, a4 = 440): TuningAnalysis {
  let best: TuningAnalysis | null = null;
  for (const s of STRING_NUMBERS) {
    const target = midiToFrequency(tuning.midi[s], a4);
    const cents = centsBetween(frequency, target);
    if (best === null || Math.abs(cents) < Math.abs(best.cents)) best = { string: s, targetFrequency: target, cents };
  }
  return best!;
}

/** Note chromatique la plus proche d'une fréquence : numéro MIDI et écart en cents. */
export function nearestNote(frequency: number, a4 = 440): { midi: number; cents: number } {
  const exact = 69 + 12 * Math.log2(frequency / a4);
  const midi = Math.round(exact);
  return { midi, cents: (exact - midi) * 100 };
}

/** « Juste » : à moins de 5 cents de la cible (imperceptible à l'oreille). */
export const IN_TUNE_CENTS = 5;
