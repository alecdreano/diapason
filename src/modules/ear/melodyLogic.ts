import { chordMidis, resolveKey, usableKeys } from '@/modules/home/games/recognizeLogic';
import { type FretPosition, type KeyMode, type Note, SCALES, midiAt, mod, pitchClass, positionsOfMidi, scaleTones } from '@/theory';

/** Logique pure de la dictée mélodique : tirage d'une mélodie en degrés, correction, plan de lecture. Testée en Node. */
export type MelodyLevel = 1 | 2 | 3;
export const MELODY_LEVELS: readonly MelodyLevel[] = [1, 2, 3];

export interface LevelSpec {
  /** Nombre de notes à retrouver. */
  length: number;
  /** Plus grand saut entre deux notes consécutives, en degrés (1 = pas conjoints, 2 = tierce, 3 = quarte…). */
  maxLeap: number;
  modes: readonly KeyMode[];
  /** La même note peut-elle revenir deux fois de suite ? (non par défaut) */
  repeats?: boolean;
}

export const LEVEL_SPECS: Record<MelodyLevel, LevelSpec> = {
  1: { length: 3, maxLeap: 1, modes: ['major'] },
  2: { length: 4, maxLeap: 3, modes: ['major'] },
  3: { length: 5, maxLeap: 4, modes: ['major', 'minor'] },
};

export interface MelodyQuestion {
  /** Identité de la mélodie (tonalité + degrés), pour éviter une répétition immédiate. */
  key: string;
  tonic: Note;
  mode: KeyMode;
  /** Degrés de 1 à 7, dans l'ordre. */
  degrees: number[];
  /** Notes MIDI jouées, une par degré. */
  midis: number[];
  /** Accord de la tonique, joué d'abord comme repère. */
  cueMidis: number[];
}

const SCALE_OF: Record<KeyMode, 'major' | 'naturalMinor'> = { major: 'major', minor: 'naturalMinor' };

/** Tonique MIDI de départ : entre Do3 (48) et Si3 (59), pour que les sept degrés tiennent avant Si♭4. */
export const tonicMidiFor = (tonic: Note): number => 48 + mod(pitchClass(tonic) - 48, 12);

/** Notes (orthographiées) des sept degrés d'une tonalité. */
export function degreeNotes(tonic: Note, mode: KeyMode): Note[] {
  return scaleTones(tonic, SCALES[SCALE_OF[mode]]).map((t) => t.note);
}

/** MIDI du degré (1 à 7) au-dessus de la tonique `tonicMidi`. */
export function degreeMidi(tonicMidi: number, mode: KeyMode, degree: number): number {
  return tonicMidi + SCALES[SCALE_OF[mode]].intervals[degree - 1]!.semitones;
}

/** Suite de degrés : pas de répétition de note, sauts bornés, toujours entre 1 et 7. */
export function drawDegrees(spec: LevelSpec, rng: () => number = Math.random): number[] {
  const out = [1 + Math.floor(rng() * 7)];
  while (out.length < spec.length) {
    const cur = out[out.length - 1]!;
    const options: number[] = spec.repeats ? [cur] : [];
    for (let leap = 1; leap <= spec.maxLeap; leap++) {
      if (cur - leap >= 1) options.push(cur - leap);
      if (cur + leap <= 7) options.push(cur + leap);
    }
    out.push(options[Math.floor(rng() * options.length)]!);
  }
  return out;
}

export function drawMelody(level: MelodyLevel, previousKey: string | null, rng: () => number = Math.random): MelodyQuestion {
  return drawMelodyFrom(LEVEL_SPECS[level], previousKey, rng);
}

/** Tirage d'après un cahier des charges quelconque (réglages à la carte). */
export function drawMelodyFrom(spec: LevelSpec, previousKey: string | null, rng: () => number = Math.random): MelodyQuestion {
  for (let attempt = 0; ; attempt++) {
    const mode = spec.modes[Math.floor(rng() * spec.modes.length)]!;
    const keys = usableKeys(mode);
    const tonic = resolveKey(pitchClass(keys[Math.floor(rng() * keys.length)]!), mode);
    const degrees = drawDegrees(spec, rng);
    const key = `${pitchClass(tonic)}${mode}:${degrees.join('')}`;
    if (key === previousKey && attempt < 20) continue;
    const t = tonicMidiFor(tonic);
    return {
      key,
      tonic,
      mode,
      degrees,
      midis: degrees.map((d) => degreeMidi(t, mode, d)),
      cueMidis: chordMidis(tonic, mode === 'major' ? 'major' : 'minor'),
    };
  }
}

/** Correction case par case. Une case vide est fausse. */
export function checkMelody(given: readonly (number | null)[], expected: readonly number[]): boolean[] {
  return expected.map((d, i) => given[i] === d);
}

export interface MelodyEvent {
  atMs: number;
  midis: number[];
  /** Index de la note de la mélodie, ou null pour l'accord de repère. */
  note: number | null;
}
export interface MelodyPlan {
  events: MelodyEvent[];
  durationMs: number;
}

export const CUE_MS = 1900;
export const NOTE_MS = 650;
export const LAST_NOTE_MS = 900;

/** Repère (accord), puis la mélodie note à note. */
export function melodyPlan(q: MelodyQuestion): MelodyPlan {
  const events: MelodyEvent[] = [{ atMs: 0, midis: q.cueMidis, note: null }];
  q.midis.forEach((m, i) => events.push({ atMs: CUE_MS + i * NOTE_MS, midis: [m], note: i }));
  return { events, durationMs: CUE_MS + (q.midis.length - 1) * NOTE_MS + LAST_NOTE_MS };
}

export function sanitizeLevel(raw: unknown): MelodyLevel {
  return raw === 2 || raw === 3 ? raw : 1;
}

/** Réglages à la carte : par défaut le niveau de l'utilisateur, mais tout se règle quel que soit le niveau. */
export type MelodyMode = 'major' | 'minor' | 'both';
export interface MelodySettings {
  custom: boolean;
  length: number;
  maxLeap: number;
  mode: MelodyMode;
  /** Notes répétées autorisées (deux fois la même d'affilée). */
  repeats: boolean;
  /** Dernière frette de la zone où la mélodie doit se jouer. */
  zone: number;
}
export const MELODY_LENGTHS = [3, 4, 5, 6, 7, 8] as const;
/** Zones du manche proposées : jusqu'à la frette 5, 7 ou 12. */
export const MELODY_ZONES = [5, 7, 12] as const;
export const MELODY_LEAPS = [1, 2, 3, 4, 6] as const;

/** Réglages tirés d'un niveau (point de départ des réglages à la carte). */
export function settingsFromLevel(level: MelodyLevel, custom = false): MelodySettings {
  const spec = LEVEL_SPECS[level];
  return {
    custom,
    length: spec.length,
    maxLeap: spec.maxLeap,
    mode: spec.modes.length > 1 ? 'both' : spec.modes[0]!,
    repeats: false,
    zone: 12,
  };
}

/** Lit les réglages mémorisés : hors « à la carte », c'est toujours le niveau qui décide. */
export function sanitizeMelodySettings(raw: unknown, level: MelodyLevel): MelodySettings {
  const base = settingsFromLevel(level);
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, unknown>;
  if (r.custom !== true) return base;
  const pick = <T extends number>(v: unknown, list: readonly T[], d: T): T => (list.includes(v as T) ? (v as T) : d);
  return {
    custom: true,
    length: pick(r.length, MELODY_LENGTHS, base.length as (typeof MELODY_LENGTHS)[number]),
    maxLeap: pick(r.maxLeap, MELODY_LEAPS, base.maxLeap as (typeof MELODY_LEAPS)[number]),
    mode: r.mode === 'major' || r.mode === 'minor' || r.mode === 'both' ? r.mode : base.mode,
    repeats: r.repeats === true,
    zone: pick(r.zone, MELODY_ZONES, 12),
  };
}

export const specOf = (s: MelodySettings): LevelSpec => ({
  length: s.length,
  maxLeap: s.maxLeap,
  modes: s.mode === 'both' ? ['major', 'minor'] : [s.mode],
  repeats: s.repeats,
});

// ---------- Rejouer la mélodie sur le manche ----------

/** Position d'une note du manche qui sonne comme `midi` (n'importe quelle corde : seule la hauteur compte). */
export const isRightPosition = (pos: FretPosition, midi: number): boolean => midiAt(pos.string, pos.fret) === midi;

/** Toutes les notes de la mélodie existent-elles dans la zone 0…`zone` ? */
export const fitsZone = (midis: readonly number[], zone: number): boolean => midis.every((m) => positionsOfMidi(m, zone).length > 0);

/** Note de départ donnée : la première de la mélodie, à sa position la plus proche du sillet. */
export function startPosition(q: MelodyQuestion, zone: number): FretPosition {
  const all = positionsOfMidi(q.midis[0]!, zone);
  return all.reduce((a, b) => (b.fret < a.fret ? b : a));
}

/** Tire une mélodie qu'on peut entièrement jouer dans la zone choisie (on retire tant qu'une note en sort). */
export function drawFretMelody(settings: MelodySettings, previousKey: string | null, rng: () => number = Math.random): MelodyQuestion {
  const spec = specOf(settings);
  for (let attempt = 0; ; attempt++) {
    const q = drawMelodyFrom(spec, previousKey, rng);
    if (fitsZone(q.midis, settings.zone) || attempt >= 500) return q;
  }
}
