import { type ChordPosition, allChords, positionsFor } from '@/data/chordPositions';
import { GRIDS, type GridId, STYLES, STYLE_ORDER, type StyleId, clampBackingBpm, gridsFor } from '@/data/backing';
import { CHORD_LEVEL, type Level, SCALE_LEVEL, forLevel } from '@/data/levels';
import { COMMON_ROOTS, type ChordTypeId, type Note, SCALES, type ScaleId, pitchClass, scalePositions } from '@/theory';

/**
 * Séance guidée : jours, série (streak) et tirage des étapes. Logique pure (aucun DOM, aucun son, aucun stockage) :
 * les dates et le hasard sont passés en paramètre pour que tout soit testable.
 */

// ---------- Jours et série ----------

export const STREAK_KEY = 'seance.streak';

export interface StreakState {
  /** Série en cours telle qu'enregistrée : à relire avec `liveStreak`, qui tient compte des jours manqués depuis. */
  current: number;
  /** Record : plus longue série atteinte. */
  best: number;
  /** Dernier jour compté (clé `AAAA-MM-JJ`, fuseau local), ou null. */
  last: string | null;
  /** Nombre total de jours comptés. */
  total: number;
}

export const EMPTY_STREAK: StreakState = { current: 0, best: 0, last: null, total: 0 };

const pad = (n: number): string => String(n).padStart(2, '0');

/** Clé du jour dans le fuseau LOCAL de l'utilisateur : le jour change à minuit chez lui, pas à minuit UTC. */
export const dayKey = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Numéro de jour d'une clé (jours depuis 1970, calendrier civil). Le passage à l'heure d'été/d'hiver ne compte donc jamais un jour de 23 h ou 25 h. */
export function dayNumber(key: string): number | null {
  const m = KEY_RE.exec(key);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const ms = Date.UTC(y, mo - 1, d);
  const back = new Date(ms);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return null; // 31 février…
  return Math.round(ms / 86_400_000);
}

const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;

/** Valeur lue du stockage (donc non fiable) → état valide. */
export function sanitizeStreak(raw: unknown): StreakState {
  if (typeof raw !== 'object' || raw === null) return { ...EMPTY_STREAK };
  const r = raw as Record<string, unknown>;
  const last = typeof r.last === 'string' && dayNumber(r.last) !== null ? r.last : null;
  const current = last && isCount(r.current) ? r.current : 0;
  const best = Math.max(current, isCount(r.best) ? r.best : 0);
  const total = Math.max(last ? 1 : 0, isCount(r.total) ? r.total : 0);
  return { current, best, last, total };
}

/** Écart en jours entre deux clés (`b` − `a`). */
const gap = (a: string, b: string): number => dayNumber(b)! - dayNumber(a)!;

/** Une séance a-t-elle déjà été comptée ce jour-là ? (Une date « future », horloge reculée, compte comme aujourd'hui.) */
export const doneToday = (s: StreakState, today: string): boolean => s.last !== null && gap(s.last, today) <= 0;

/** Série à afficher : celle enregistrée tant que le dernier jour compté est aujourd'hui ou hier ; sinon elle est perdue (0). */
export function liveStreak(s: StreakState, today: string): number {
  if (s.last === null) return 0;
  return gap(s.last, today) <= 1 ? s.current : 0;
}

/** `lost` : une série existait mais au moins un jour a été manqué depuis. */
export const streakLost = (s: StreakState, today: string): boolean => s.last !== null && s.current > 0 && gap(s.last, today) >= 2;

export interface RecordResult {
  state: StreakState;
  /** false : une séance avait déjà été comptée ce jour-là. */
  counted: boolean;
  /** La série vient de battre (ou d'égaler pour la première fois au-dessus de 1) le record précédent. */
  newBest: boolean;
}

/** Compte une séance terminée ce jour-là. Une seule par jour ; un jour manqué repart de 1. */
export function recordSession(s: StreakState, today: string): RecordResult {
  if (doneToday(s, today)) return { state: s, counted: false, newBest: false };
  const current = s.last !== null && gap(s.last, today) === 1 ? s.current + 1 : 1;
  const best = Math.max(s.best, current);
  return {
    state: { current, best, last: today, total: s.total + 1 },
    counted: true,
    newBest: current > s.best && current > 1,
  };
}

// ---------- Étapes ----------

export type SessionKind = 'practice' | 'ear' | 'both';
export type TempoMode = 'guess' | 'tap' | 'repro';
export type EarFamily = 'intervals' | 'chords' | 'scales' | 'progressions';

export interface IntroChord {
  root: Note;
  type: ChordTypeId;
  position: ChordPosition;
}
export interface IntroScale {
  root: Note;
  scale: ScaleId;
  /** Numéro de la position (1 à n), tel que `scalePositions` le donne. */
  position: number;
}
export interface ImprovPreset {
  style: StyleId;
  grid: GridId;
  /** Indice dans `COMMON_ROOTS`. */
  root: number;
  minor: boolean;
  bpm: number;
}

export type StepSpec =
  | { id: 'tuner' }
  | { id: 'chord-intro'; chords: IntroChord[] }
  | { id: 'chord-grid' }
  | { id: 'scales'; items: IntroScale[] }
  | { id: 'fret-quiz' }
  | { id: 'rhythm' }
  | { id: 'arpeggio' }
  | { id: 'improv'; preset: ImprovPreset }
  | { id: 'alex' }
  | { id: 'bridge' }
  | { id: 'recognize'; family: EarFamily }
  | { id: 'tempo'; mode: TempoMode }
  | { id: 'pitch' }
  | { id: 'melody' };

export type StepId = StepSpec['id'];
export type StepPhase = 'practice' | 'ear' | 'bridge';

const PRACTICE_IDS: readonly StepId[] = [
  'tuner',
  'chord-intro',
  'chord-grid',
  'scales',
  'fret-quiz',
  'rhythm',
  'arpeggio',
  'improv',
  'alex',
];

/** La pratique passe toujours avant l'oreille ; le pont n'est ni l'une ni l'autre. */
export const phaseOf = (s: StepSpec): StepPhase => (s.id === 'bridge' ? 'bridge' : PRACTICE_IDS.includes(s.id) ? 'practice' : 'ear');

/** Étapes qui comptent dans « étape N sur M » (le message de transition n'en est pas une). */
export const isExercise = (s: StepSpec): boolean => s.id !== 'bridge';

/** Avancement : numéro de l'étape en cours (à partir de 1) et nombre d'étapes, sans le pont. */
export function progressOf(steps: readonly StepSpec[], index: number): { n: number; m: number } {
  const m = steps.filter(isExercise).length;
  const n = steps.slice(0, index + 1).filter(isExercise).length;
  return { n: Math.max(1, n), m };
}

// ---------- Tirage ----------

export type Rng = () => number;

const pick = <T>(list: readonly T[], rng: Rng): T => list[Math.min(list.length - 1, Math.floor(rng() * list.length))]!;

function shuffle<T>(list: readonly T[], rng: Rng): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/**
 * Accords présentés un par un : types du niveau (débutant : majeur et mineur seulement ; le 7, maj7, m7, sus… arrivent à l'intermédiaire), sur des notes naturelles (les dièses et bémols seulement au niveau avancé) ;
 * au niveau débutant, seulement des accords ouverts (pas de barré).
 */
export function drawIntroChords(level: Level, count: number, rng: Rng): IntroChord[] {
  const all = allChords().filter((c) => c.type !== 'power' && (level === 3 || c.root.accidental === 0));
  const pool = forLevel(all, (c) => CHORD_LEVEL[c.type], level)
    .map((c) => ({ ...c, positions: positionsFor(c.root, c.type) }))
    .filter((c) => (level === 1 ? c.positions.some((p) => p.kind === 'open') : c.positions.length > 0));
  const out: IntroChord[] = [];
  for (const c of shuffle(pool, rng)) {
    if (out.length >= count) break;
    if (out.some((o) => pitchClass(o.root) === pitchClass(c.root) && o.type === c.type)) continue;
    const position = level === 1 ? c.positions.find((p) => p.kind === 'open')! : c.positions[0]!;
    out.push({ root: c.root, type: c.type, position });
  }
  return out;
}

/** Gammes présentées une par une, chacune sur une position tirée ; jamais deux fois la même gamme dans une séance. */
export function drawIntroScales(level: Level, count: number, rng: Rng): IntroScale[] {
  const ids = forLevel(Object.keys(SCALES) as ScaleId[], (id) => SCALE_LEVEL[id], level);
  const out: IntroScale[] = [];
  for (const scale of shuffle(ids, rng).slice(0, count)) {
    const root = pick(COMMON_ROOTS, rng);
    const positions = scalePositions(root, SCALES[scale]);
    out.push({ root, scale, position: positions.length ? pick(positions, rng).number : 1 });
  }
  return out;
}

/** Styles de l'impro par niveau (à partir de l'intermédiaire) : les plus lisibles d'abord, tous au niveau avancé. */
const IMPROV_STYLES: Record<Level, readonly StyleId[]> = {
  // Pas d'impro au niveau débutant (elle n'est jamais tirée) ; la liste n'existe que pour le mode test.
  1: ['blues', 'rock', 'country', 'reggae', 'ballad', 'lofi'],
  2: ['blues', 'rock', 'country', 'reggae', 'ballad', 'lofi', 'funk', 'soul'],
  3: STYLE_ORDER,
};

/** Un genre, une tonalité, une grille et un tempo (dans la plage du genre) tirés au hasard. */
export function drawImprov(level: Level, rng: Rng): ImprovPreset {
  const style = pick(IMPROV_STYLES[level], rng);
  const modes = (['major', 'minor'] as const).filter((m) => gridsFor(style, m).length > 0);
  const mode = pick(modes, rng);
  const grid = pick(gridsFor(style, mode), rng);
  const [lo, hi] = STYLES[style].bpmRange;
  const bpm = clampBackingBpm(Math.round((lo + rng() * (hi - lo)) / 5) * 5);
  return { style, grid, root: Math.floor(rng() * COMMON_ROOTS.length), minor: GRIDS[grid].mode === 'minor', bpm };
}

/** Nombre de questions (ou de manches) par étape de séance ; absent = étape libre (on passe quand on veut). */
export function roundsFor(step: StepSpec): number | null {
  switch (step.id) {
    case 'fret-quiz':
      return 5;
    case 'recognize':
      return step.family === 'progressions' ? 3 : 5;
    case 'tempo':
    case 'pitch':
    case 'melody':
      return 3;
    default:
      return null;
  }
}

/**
 * Teinte (0–360) de l'ambiance de la page pour chaque étape : le décor change doucement de couleur d'un exercice à l'autre.
 * La pratique parcourt les chauds et les verts, l'oreille les bleus et les violets.
 */
export function stepHue(step: StepSpec): number {
  switch (step.id) {
    case 'tuner':
      return 200;
    case 'chord-intro':
      return 14;
    case 'chord-grid':
      return 38;
    case 'scales':
      return 150;
    case 'fret-quiz':
      return 100;
    case 'rhythm':
      return 62;
    case 'arpeggio':
      return 125;
    case 'improv':
      return 330;
    case 'alex':
      return 275;
    case 'bridge':
      return 48;
    case 'recognize':
      return { intervals: 190, chords: 215, scales: 240, progressions: 265 }[step.family];
    case 'tempo':
      return 170;
    case 'pitch':
      return 290;
    case 'melody':
      return 320;
  }
}

export interface BuildOptions {
  kind: SessionKind;
  level: Level;
  /** Réponse à « as-tu besoin de t'accorder ? » (pratique seulement). */
  tune?: boolean;
  /** Mode test : tous les exercices, dans l'ordre, sans tirage réduit (voir `seanceTestMode`). */
  test?: boolean;
  /** Force (ou interdit) le retour d'un exercice de la pratique ; sans valeur, tiré au hasard. */
  repeat?: boolean;
  rng?: Rng;
}

const TEMPO_MODES: readonly TempoMode[] = ['guess', 'tap', 'repro'];
const EAR_FAMILIES: readonly EarFamily[] = ['intervals', 'chords', 'scales', 'progressions'];

/**
 * La pratique. Toujours : l'accordeur si demandé, la présentation de quelques accords (échauffement), et Alex's mode pour finir (« jusqu'à plus soif »).
 * Entre les deux, le hasard : 3 ou 4 exercices parmi grille d'accords, gammes, quiz du manche, rythme, arpèges et improvisation (dont toujours
 * au moins le rythme ou les arpèges), dans un ordre tiré, et parfois l'un d'eux qui revient plus tard avec un autre tirage (autre grille,
 * autres gammes, autre genre…). Rythme et arpèges ne reviennent pas : un seul motif chacun par séance. Mode test : tout, dans l'ordre fixe.
 */
export function practiceSteps({ level, tune = false, test = false, repeat, rng = Math.random }: Omit<BuildOptions, 'kind'>): StepSpec[] {
  type Key = 'chord-grid' | 'scales' | 'fret-quiz' | 'rhythm' | 'arpeggio' | 'improv';
  const make: Record<Key, () => StepSpec> = {
    'chord-grid': (): StepSpec => ({ id: 'chord-grid' }),
    scales: (): StepSpec => ({ id: 'scales', items: drawIntroScales(level, 2, rng) }),
    'fret-quiz': (): StepSpec => ({ id: 'fret-quiz' }),
    rhythm: (): StepSpec => ({ id: 'rhythm' }),
    arpeggio: (): StepSpec => ({ id: 'arpeggio' }),
    improv: (): StepSpec => ({ id: 'improv', preset: drawImprov(level, rng) }),
  };
  // Pas d'impro pour un débutant (sauf en mode test, qui montre tout).
  const available = (k: Key) => test || level >= 2 || k !== 'improv';
  const keys = (Object.keys(make) as Key[]).filter(available);
  const intro: StepSpec = { id: 'chord-intro', chords: drawIntroChords(level, test ? 5 : level === 1 ? 3 : 4, rng) };
  const head: StepSpec[] = [...(tune || test ? ([{ id: 'tuner' }] as StepSpec[]) : []), intro];
  let middle: StepSpec[];
  if (test) {
    middle = keys.map((k) => make[k]());
  } else {
    // La main droite travaille à chaque séance : rythme ou arpèges d'office, le reste au hasard.
    const hand = pick<Key>(['rhythm', 'arpeggio'], rng);
    const others = shuffle(
      keys.filter((k) => k !== hand),
      rng,
    ).slice(0, rng() < 0.5 ? 2 : 3);
    const picked = shuffle([hand, ...others], rng);
    middle = picked.map((k) => make[k]());
    if (repeat ?? rng() < 0.5) {
      const again = pick(
        picked.filter((k) => k !== 'rhythm' && k !== 'arpeggio'),
        rng,
      );
      const from = picked.indexOf(again) + 1; // après sa première apparition
      middle.splice(from + Math.floor(rng() * (middle.length - from + 1)), 0, make[again]());
    }
  }
  return [...head, ...middle, { id: 'alex' }];
}

/**
 * L'oreille : 6 exercices distincts au plus, tirés dans un ordre aléatoire parmi ceux du niveau.
 * Débutant : intervalles, accords, gammes, retrouver la hauteur. Intermédiaire : + degrés et les trois exercices de tempo.
 * Avancé : + rejouer la mélodie. Mode test : les neuf, dans l'ordre fixe.
 */
export function earSteps({
  level = 2,
  test = false,
  rng = Math.random,
}: Omit<BuildOptions, 'kind' | 'level'> & { level?: Level }): StepSpec[] {
  const families: readonly EarFamily[] = level >= 2 || test ? EAR_FAMILIES : EAR_FAMILIES.filter((f) => f !== 'progressions');
  const all: StepSpec[] = [
    ...families.map((family): StepSpec => ({ id: 'recognize', family })),
    ...(level >= 2 || test ? TEMPO_MODES.map((mode): StepSpec => ({ id: 'tempo', mode })) : []),
    { id: 'pitch' },
    ...(level >= 3 || test ? ([{ id: 'melody' }] as StepSpec[]) : []),
  ];
  if (test) return all;
  return shuffle(all, rng).slice(0, 6);
}

/** La séance complète : la pratique, puis (si « les deux ») un message de transition, puis l'oreille. */
export function buildSession(opts: BuildOptions): StepSpec[] {
  const { kind } = opts;
  return [
    ...(kind !== 'ear' ? practiceSteps(opts) : []),
    ...(kind === 'both' ? ([{ id: 'bridge' }] as StepSpec[]) : []),
    ...(kind !== 'practice' ? earSteps(opts) : []),
  ];
}

/** Mode test : adresse `?seance=test` (ou `#/?seance=test`) → tous les exercices dans l'ordre, et la séance ne compte pas dans la série. */
export function seanceTestMode(search: string, hash = ''): boolean {
  const fromHash = hash.includes('?') ? hash.slice(hash.indexOf('?')) : '';
  return [search, fromHash].some((s) => new URLSearchParams(s).get('seance') === 'test');
}
