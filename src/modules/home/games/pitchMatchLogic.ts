/**
 * « Retrouver la hauteur » : logique pure (aucun React, DOM ni audio).
 *
 * Convention : toutes les hauteurs réglables sont des écarts en cents PAR RAPPORT À LA CIBLE (la cible = 0).
 * L'interface n'affiche jamais ces valeurs pendant l'ajustement ; la « fenêtre » du ruban est placée au hasard
 * autour de la cible pour que la position de la poignée ne trahisse pas la réponse.
 */
import { enharmonicNames, openStringMidi, type Note, type StringNumber } from '@/theory';

export type Difficulty = 'easy' | 'medium' | 'expert';
export type Register = 'low' | 'mid' | 'high' | 'any';
export type NoteSet = 'chromatic' | 'open';
export type Distance = 'near' | 'mid' | 'far' | 'any';

export interface DifficultyDef {
  label: string;
  /** Tolérance (cents) : en deçà, la manche est réussie. */
  tolerance: number;
  /** Pas des flèches du clavier, de la molette et des boutons (cents). */
  step: number;
  /** Résolution du glissement (cents). */
  resolution: number;
}

export const DIFFICULTIES: Record<Difficulty, DifficultyDef> = {
  easy: { label: 'Facile', tolerance: 25, step: 5, resolution: 1 },
  medium: { label: 'Moyen', tolerance: 10, step: 2, resolution: 0.5 },
  expert: { label: 'Avancé', tolerance: 5, step: 1, resolution: 0.25 },
};

/** Registres (numéros MIDI) : toute la guitare va de Mi2 (40) à Mi5 (76). */
export const REGISTERS: Record<Register, { label: string; min: number; max: number }> = {
  low: { label: 'Grave', min: 40, max: 52 },
  mid: { label: 'Médium', min: 52, max: 64 },
  high: { label: 'Aigu', min: 64, max: 76 },
  any: { label: 'Tout le manche', min: 40, max: 76 },
};

/** Écart de départ du curseur, en cents (de la cible), tiré entre `min` et `max`. */
export const DISTANCES: Record<Distance, { label: string; min: number; max: number }> = {
  near: { label: 'Proche', min: 80, max: 200 },
  mid: { label: 'Moyen', min: 200, max: 320 },
  far: { label: 'Loin', min: 320, max: 450 },
  any: { label: 'Variable', min: 80, max: 450 },
};

export const ROUNDS = 5;
export const MEMORY_MS = 3000;
/** Largeur de la fenêtre du ruban (cents) : ±7 demi-tons en tout. */
export const WINDOW_CENTS = 1400;
/** Marge minimale entre le point de départ et le bord de la fenêtre (cents). */
const EDGE_MARGIN = 40;

export interface PitchSettings {
  difficulty: Difficulty;
  register: Register;
  noteSet: NoteSet;
  distance: Distance;
  /** Mode mémoire : la référence se tait après 3 secondes et ne peut plus être réécoutée. */
  memory: boolean;
  /** Aide visuelle : ondes et battements. Désactivée = oreille pure. */
  aid: boolean;
}

export const DEFAULT_SETTINGS: PitchSettings = {
  difficulty: 'medium',
  register: 'any',
  noteSet: 'chromatic',
  distance: 'any',
  memory: true,
  aid: false,
};

/** Relit des réglages sauvegardés en écartant toute valeur inconnue. */
export function sanitizeSettings(raw: unknown): PitchSettings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const pick = <T extends string>(v: unknown, allowed: readonly string[], fallback: T): T =>
    typeof v === 'string' && allowed.includes(v) ? (v as T) : fallback;
  return {
    difficulty: pick(r.difficulty, Object.keys(DIFFICULTIES), DEFAULT_SETTINGS.difficulty),
    register: pick(r.register, Object.keys(REGISTERS), DEFAULT_SETTINGS.register),
    noteSet: pick(r.noteSet, ['chromatic', 'open'], DEFAULT_SETTINGS.noteSet),
    distance: pick(r.distance, Object.keys(DISTANCES), DEFAULT_SETTINGS.distance),
    memory: typeof r.memory === 'boolean' ? r.memory : DEFAULT_SETTINGS.memory,
    aid: typeof r.aid === 'boolean' ? r.aid : DEFAULT_SETTINGS.aid,
  };
}

// --- Cents et fréquences -----------------------------------------------------------------------------------

export const centsToRatio = (cents: number): number => Math.pow(2, cents / 1200);

/** Fréquence obtenue en décalant `baseHz` de `cents` (échelle logarithmique). */
export const centsToFrequency = (baseHz: number, cents: number): number => baseHz * centsToRatio(cents);

export const frequencyToCents = (frequency: number, baseHz: number): number => 1200 * Math.log2(frequency / baseHz);

/** Fréquence des battements (Hz) entre la référence et un son décalé de `cents` : |f2 − f1|. */
export const beatFrequency = (baseHz: number, cents: number): number => Math.abs(centsToFrequency(baseHz, cents) - baseHz);

// --- Tirage -------------------------------------------------------------------------------------------------

export type Rng = () => number;

/** Notes candidates : toute la gamme chromatique du registre, ou les six cordes à vide (registre ignoré). */
export function candidatePool(noteSet: NoteSet, register: Register): number[] {
  if (noteSet === 'open') {
    return ([6, 5, 4, 3, 2, 1] as StringNumber[]).map((s) => openStringMidi(s));
  }
  const { min, max } = REGISTERS[register];
  return Array.from({ length: max - min + 1 }, (_, i) => min + i);
}

export interface RoundSpec {
  /** Note de référence (MIDI). */
  midi: number;
  /** Fenêtre du ruban, en cents par rapport à la cible. */
  windowMin: number;
  windowMax: number;
  /** Position de départ de la poignée, en cents par rapport à la cible. */
  start: number;
}

/**
 * Tire une manche. `exclude` : notes déjà jouées dans la série (ignorées tant qu'il reste d'autres choix).
 * Garanties : |start| > 3 × tolérance (jamais « déjà juste »), start dans la fenêtre avec marge, cible dans la fenêtre,
 * cible jamais au centre exact (fraction de fenêtre tirée dans [0,35 ; 0,65]).
 */
export function drawRound(settings: PitchSettings, rng: Rng = Math.random, exclude: readonly number[] = []): RoundSpec {
  const pool = candidatePool(settings.noteSet, settings.register);
  const fresh = pool.filter((m) => !exclude.includes(m));
  const choices = fresh.length > 0 ? fresh : pool;
  const midi = choices[Math.min(choices.length - 1, Math.floor(rng() * choices.length))]!;

  const { tolerance } = DIFFICULTIES[settings.difficulty];
  const { min, max } = DISTANCES[settings.distance];
  const magnitude = Math.max(min + rng() * (max - min), tolerance * 3 + 1);

  const fraction = 0.35 + 0.3 * rng();
  const windowMin = -fraction * WINDOW_CENTS;
  const windowMax = windowMin + WINDOW_CENTS;

  let sign = rng() < 0.5 ? -1 : 1;
  const fits = (v: number): boolean => v >= windowMin + EDGE_MARGIN && v <= windowMax - EDGE_MARGIN;
  if (!fits(sign * magnitude)) sign = -sign;
  const start = clamp(sign * magnitude, windowMin + EDGE_MARGIN, windowMax - EDGE_MARGIN);
  return { midi, windowMin, windowMax, start };
}

export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** Arrondit `v` au multiple de `resolution` le plus proche. */
export const quantize = (v: number, resolution: number): number => Math.round(v / resolution) * resolution;

// --- Notation -----------------------------------------------------------------------------------------------

export const round1 = (v: number): number => Math.round(v * 10) / 10;

export interface RoundScore {
  /** Écart signé arrondi au dixième de cent : > 0 = trop aigu. */
  signed: number;
  /** Écart absolu arrondi au dixième de cent. */
  error: number;
  /** 0 à 3 étoiles. */
  stars: 0 | 1 | 2 | 3;
  hit: boolean;
  direction: 'high' | 'low' | 'exact';
}

/** Étoiles : 3 si l'écart ≤ moitié de la tolérance, 2 si ≤ tolérance, 1 si ≤ double, sinon 0. */
export function starsFor(errorCents: number, tolerance: number): 0 | 1 | 2 | 3 {
  const e = Math.abs(errorCents);
  if (e <= tolerance / 2) return 3;
  if (e <= tolerance) return 2;
  if (e <= tolerance * 2) return 1;
  return 0;
}

export function scoreRound(offsetCents: number, tolerance: number): RoundScore {
  const signed = round1(offsetCents) + 0; // + 0 : évite -0
  const error = Math.abs(signed);
  const stars = starsFor(error, tolerance);
  return {
    signed,
    error,
    stars,
    hit: error <= tolerance,
    direction: error < 0.5 ? 'exact' : signed > 0 ? 'high' : 'low',
  };
}

/** « 3,2 cents », « 1 cent », « 12 cents » (virgule française, sans zéro inutile). */
export function formatCents(value: number, locale: 'fr' | 'en' = 'fr'): string {
  const abs = Math.abs(round1(value));
  const text = locale === 'fr' ? String(abs).replace('.', ',') : String(abs);
  const singular = locale === 'fr' ? abs < 2 : abs === 1;
  return `${text} ${singular ? 'cent' : 'cents'}`;
}

/** « +3,2 cents » / « −3,2 cents » / « 0 cent ». */
export function formatSignedCents(value: number, locale: 'fr' | 'en' = 'fr'): string {
  const r = round1(value);
  const sign = r > 0 ? '+' : r < 0 ? '−' : '';
  return sign + formatCents(r, locale);
}

/** Moyenne des écarts absolus d'une série (au dixième de cent) ; 0 pour une série vide. */
export function seriesAverage(errors: readonly number[]): number {
  if (errors.length === 0) return 0;
  return round1(errors.reduce((s, e) => s + Math.abs(e), 0) / errors.length);
}

/** Clé de meilleur score : un score n'est comparable qu'à réglages équivalents. */
export function bestKey(s: PitchSettings): string {
  return [s.difficulty, s.noteSet, s.memory ? 'mem' : 'ref', s.aid ? 'aide' : 'oreille'].join('.');
}

/** Un meilleur score est une moyenne d'écart la plus basse. */
export const isBetter = (avg: number, best: number | undefined): boolean => best === undefined || avg < best;

// --- Noms de notes ------------------------------------------------------------------------------------------

/** Note orthographiée (dièse pour les touches noires) et octave scientifique d'un numéro MIDI. */
export function midiToNoteName(midi: number): { note: Note; octave: number } {
  return { note: enharmonicNames(((midi % 12) + 12) % 12)[0]!, octave: Math.floor(midi / 12) - 1 };
}

// --- Visualisation ------------------------------------------------------------------------------------------

/** Nombre de cycles affichés pour « ta » onde : l'écart en cents est volontairement amplifié (schéma, pas à l'échelle). */
export const REFERENCE_CYCLES = 7;
export function visualCycles(offsetCents: number): number {
  return REFERENCE_CYCLES * Math.pow(2, clamp((offsetCents / 1200) * 6, -1.2, 1.7));
}

/** Fréquence de battement affichée : plafonnée, car au-delà de quelques Hz l'oreille entend une rugosité, plus des battements. */
export const BEAT_DISPLAY_MAX_HZ = 8;
export const displayBeatHz = (hz: number): number => Math.min(hz, BEAT_DISPLAY_MAX_HZ);
