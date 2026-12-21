import { chordMidis, resolveKey, usableKeys } from '@/modules/home/games/recognizeLogic';
import { type KeyMode, type Note, SCALES, mod, pitchClass, scaleTones } from '@/theory';

/** Logique pure de la dictée mélodique : tirage d'une mélodie en degrés, correction, plan de lecture. Testée en Node. */
export type MelodyLevel = 1 | 2 | 3;
export const MELODY_LEVELS: readonly MelodyLevel[] = [1, 2, 3];

export interface LevelSpec {
  /** Nombre de notes à retrouver. */
  length: number;
  /** Plus grand saut entre deux notes consécutives, en degrés (1 = pas conjoints, 2 = tierce, 3 = quarte…). */
  maxLeap: number;
  modes: readonly KeyMode[];
}

export const LEVEL_SPECS: Record<MelodyLevel, LevelSpec> = {
  1: { length: 3, maxLeap: 1, modes: ['major'] },
  2: { length: 4, maxLeap: 3, modes: ['major'] },
  3: { length: 5, maxLeap: 4, modes: ['major', 'minor'] },
};

export const LEVEL_LABEL: Record<MelodyLevel, string> = { 1: 'Débutant', 2: 'Intermédiaire', 3: 'Avancé' };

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
    const options: number[] = [];
    for (let leap = 1; leap <= spec.maxLeap; leap++) {
      if (cur - leap >= 1) options.push(cur - leap);
      if (cur + leap <= 7) options.push(cur + leap);
    }
    out.push(options[Math.floor(rng() * options.length)]!);
  }
  return out;
}

export function drawMelody(level: MelodyLevel, previousKey: string | null, rng: () => number = Math.random): MelodyQuestion {
  const spec = LEVEL_SPECS[level];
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
