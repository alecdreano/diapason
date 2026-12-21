/**
 * « Retrouver la hauteur » : logique pure (aucun React, DOM ni audio).
 *
 * Principe : on écoute cinq sons d'affilée, puis on les recrée de mémoire un par un en faisant glisser une hauteur.
 * Les hauteurs sont des « demi-tons flottants » (échelle MIDI continue : 69 = La4 = 440 Hz) ; l'écart se mesure en cents.
 */
import { midiToFrequency, enharmonicNames, type Note } from '@/theory';
import type { Level } from '@/data/levels';

export const ROUNDS = 5;
/** Durée d'écoute de chaque son et silence entre deux sons (ms). */
export const LISTEN_MS = 2600;
export const GAP_MS = 700;

export type Rng = () => number;
export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
export const round1 = (v: number): number => Math.round(v * 10) / 10;

// --- Niveaux -----------------------------------------------------------------------------------------------

export interface LevelDef {
  /** Plage des sons à retrouver (demi-tons MIDI, bornes comprises). */
  low: number;
  high: number;
  /** Écart (cents) qui rapporte environ 37 % des points : plus il est grand, plus le niveau est indulgent. */
  decay: number;
}

/** Débutant : une octave (Sol3–Sol4) ; intermédiaire : Do3–Do5 ; avancé : Sol2–Sol5. */
export const LEVELS: Record<Level, LevelDef> = {
  1: { low: 55, high: 67, decay: 70 },
  2: { low: 48, high: 72, decay: 50 },
  3: { low: 43, high: 79, decay: 35 },
};

/** Marge (demi-tons) laissée de part et d'autre de la plage des sons : la plage réglable reste plus large que les cibles. */
export const MARGIN_ST = 4;
export const windowOf = (level: Level): { min: number; max: number } => ({
  min: LEVELS[level].low - MARGIN_ST,
  max: LEVELS[level].high + MARGIN_ST,
});

// --- Fréquences --------------------------------------------------------------------------------------------

export const pitchToHz = (pitch: number): number => midiToFrequency(pitch);
export const hzToPitch = (hz: number): number => 69 + 12 * Math.log2(hz / 440);
/** Écart en cents entre deux hauteurs. */
export const centsBetween = (a: number, b: number): number => (a - b) * 100;
export const centsToFrequency = (baseHz: number, cents: number): number => baseHz * Math.pow(2, cents / 1200);

/** Fréquence affichée : 2 décimales, point ou virgule selon la langue. */
export function formatHz(hz: number, locale: 'fr' | 'en' = 'fr'): string {
  const s = hz.toFixed(2);
  return locale === 'fr' ? s.replace('.', ',') : s;
}

// --- Tirage ------------------------------------------------------------------------------------------------

export interface RoundSpec {
  /** Hauteur à retrouver. */
  target: number;
  /** Hauteur de départ du curseur. */
  start: number;
}

/** Écart minimal entre deux sons d'une série (demi-tons), tant que la plage le permet. */
export const MIN_SPACING_ST = 2.5;
/** Écart de départ entre le curseur et la cible (demi-tons). */
export const START_GAP: readonly [number, number] = [4, 9];

/** Tire une série : 5 sons continus (pas de notes entières), distincts, et un point de départ éloigné de chaque cible. */
export function drawSeries(level: Level, rng: Rng = Math.random, count: number = ROUNDS): RoundSpec[] {
  const { low, high } = LEVELS[level];
  const win = windowOf(level);
  // n valeurs triées à au moins MIN_SPACING_ST les unes des autres (on répartit au hasard la marge restante), puis mélangées.
  const spacing = Math.min(MIN_SPACING_ST, (high - low) / Math.max(1, count - 1));
  const slack = high - low - (count - 1) * spacing;
  const offsets = Array.from({ length: count }, () => rng() * slack).sort((x, y) => x - y);
  const targets = offsets.map((o, i) => low + o + i * spacing);
  for (let i = targets.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(rng() * (i + 1)));
    [targets[i], targets[j]] = [targets[j]!, targets[i]!];
  }
  return targets.map((target) => {
    const gap = START_GAP[0] + rng() * (START_GAP[1] - START_GAP[0]);
    let sign = rng() < 0.5 ? -1 : 1;
    const fits = (v: number): boolean => v >= win.min && v <= win.max;
    if (!fits(target + sign * gap)) sign = -sign;
    return { target, start: clamp(target + sign * gap, win.min, win.max) };
  });
}

// --- Geste -------------------------------------------------------------------------------------------------

/**
 * Glisser de bas en haut monte la hauteur. Le gain dépend de la vitesse du doigt : lent = réglage fin (≈ 0,4 cent/px),
 * rapide = grands déplacements (jusqu'à 10 cents/px). Retourne la variation de hauteur en demi-tons.
 */
export function dragDelta(dyPx: number, dtMs: number): number {
  const speed = Math.abs(dyPx) / Math.max(1, dtMs); // px/ms
  const gain = clamp(0.4 + speed * 8, 0.4, 10); // cents par pixel
  return (-dyPx * gain) / 100;
}

// --- Notation ----------------------------------------------------------------------------------------------

/** Score d'une manche, de 0 à 100 : décroissance exponentielle de l'écart (en cents). */
export function scoreFor(errorCents: number, level: Level): number {
  return round1(100 * Math.exp(-Math.abs(errorCents) / LEVELS[level].decay));
}

export interface RoundScore {
  /** Écart signé (cents) : > 0 = trop aigu. */
  signed: number;
  error: number;
  score: number;
}

export function scoreRound(answer: number, target: number, level: Level): RoundScore {
  const signed = round1(centsBetween(answer, target)) + 0; // + 0 : évite -0
  return { signed, error: Math.abs(signed), score: scoreFor(signed, level) };
}

export const seriesScore = (scores: readonly number[]): number =>
  scores.length === 0 ? 0 : round1(scores.reduce((s, v) => s + v, 0) / scores.length);

export type Tier = 'perfect' | 'superb' | 'great' | 'good' | 'meh' | 'far' | 'lost';
export const TIERS: readonly Tier[] = ['perfect', 'superb', 'great', 'good', 'meh', 'far', 'lost'];

/** Palier d'appréciation d'un score (manche ou série). */
export function tierFor(score: number): Tier {
  if (score >= 97) return 'perfect';
  if (score >= 88) return 'superb';
  if (score >= 72) return 'great';
  if (score >= 50) return 'good';
  if (score >= 28) return 'meh';
  if (score >= 8) return 'far';
  return 'lost';
}

/** Palier de couleur du retour : juste (vert), moyen (neutre), faux (rouge). */
export const feedbackFor = (score: number): 'ok' | 'mid' | 'ko' => (score >= 72 ? 'ok' : score >= 28 ? 'mid' : 'ko');

/** Meilleur score : plus grand = meilleur, par niveau. */
export const bestKey = (level: Level): string => `game.pitch.best.${level}`;
export const isBetter = (score: number, best: number | undefined): boolean => best === undefined || score > best;

// --- Noms de notes -----------------------------------------------------------------------------------------

/** Note la plus proche d'une hauteur flottante, avec l'écart restant en cents (−50 à +50). */
export function nearestNote(pitch: number): { note: Note; octave: number; cents: number } {
  const midi = Math.round(pitch);
  return {
    note: enharmonicNames(((midi % 12) + 12) % 12)[0]!,
    octave: Math.floor(midi / 12) - 1,
    cents: round1((pitch - midi) * 100) + 0,
  };
}

/** « +3,2 cents » / « −3,2 cents » / « 0 cent ». */
export function formatSignedCents(value: number, locale: 'fr' | 'en' = 'fr'): string {
  const r = round1(value);
  const abs = Math.abs(r);
  const text = locale === 'fr' ? String(abs).replace('.', ',') : String(abs);
  const singular = locale === 'fr' ? abs < 2 : abs === 1;
  return `${r > 0 ? '+' : r < 0 ? '−' : ''}${text} ${singular ? 'cent' : 'cents'}`;
}

/** Score affiché : un chiffre après la virgule, jamais plus de 100. */
export function formatScore(score: number, locale: 'fr' | 'en' = 'fr'): string {
  const s = clamp(score, 0, 100).toFixed(1);
  return locale === 'fr' ? s.replace('.', ',') : s;
}

// --- Visualisation -----------------------------------------------------------------------------------------

/** Longueur d'onde dessinée (px) pour une fréquence : échelle logarithmique, une octave = un rapport de 2. */
export function wavelengthFor(hz: number, height: number): number {
  const octaves = Math.log2(clamp(hz, 60, 1600) / 110); // 0 à ~3,9
  return (height / 4.2) * Math.pow(2, -octaves * 0.9);
}
