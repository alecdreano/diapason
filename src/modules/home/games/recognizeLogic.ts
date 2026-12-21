import { type StatMap, pickWeighted } from '@/app/adaptive';
import { positionsFor } from '@/data/chordPositions';
import { CHORD_LEVEL, SCALE_LEVEL, type Level, forLevel } from '@/data/levels';
import { INTERVAL_LESSONS, type IntervalLesson, PRESETS, lessonById } from '@/data/intervalLessons';
import { type ChordQuestion, type IntervalQuestion, type PlayMode, drawChordQuestion, drawIntervalQuestion } from '@/modules/ear/earLogic';
import {
  type ChordTypeId,
  type FretPosition,
  type KeyMode,
  type Note,
  type Progression,
  type ScaleId,
  CHORD_TYPES,
  CHORD_TYPE_ORDER,
  COMMON_ROOTS,
  SCALES,
  STRING_NUMBERS,
  chordNotes,
  degreeLabel,
  diatonicChords,
  enharmonicNames,
  midiAt,
  mod,
  pitchClass,
  positionsOfMidi,
  progressionChords,
  scaleTones,
  spellMidi,
  transpose,
  transposeDown,
  voicingMidi,
} from '@/theory';

/**
 * Logique pure du jeu « Reconnaître à l'oreille » : réglages, tirage, plans de lecture, notation.
 * Aucune dépendance à React, au DOM ou à l'audio : le composant joue le « plan » et anime l'écran.
 */

// ---------- Réglages ----------
export type Section = 'notes' | 'chords';
export type Family = 'intervals' | 'scales' | 'chords' | 'progressions';
export type Direction = 'up' | 'down' | 'together' | 'mixed';
export type RootMode = 'random' | 'fixed';
export type ProgInput = 'choose' | 'slots';

export interface RecognizeSettings {
  section: Section;
  noteFamily: 'intervals' | 'scales';
  chordFamily: 'chords' | 'progressions';
  direction: Direction;
  intervals: string[];
  scales: ScaleId[];
  chordTypes: ChordTypeId[];
  progressions: string[];
  rootMode: RootMode;
  /** Classe de hauteur (0 = Do) de la note de départ quand elle est fixe. */
  fixedPc: number;
  /** Nombre de propositions de réponse (2 à 6). */
  choices: number;
  replay: boolean;
  /** Vrai : la réponse est jugée dès le clic ; faux : on choisit puis on valide. */
  instant: boolean;
  /** Progressions : joue d'abord l'accord de la tonique. */
  keyCue: boolean;
  progInput: ProgInput;
  /** Montre le manche qui s'allume pendant l'écoute (donne des indices visuels). */
  liveBoard: boolean;
}

export const familyOf = (s: RecognizeSettings): Family => (s.section === 'notes' ? s.noteFamily : s.chordFamily);

// ---------- Catalogue de progressions ----------
export interface RecProgression extends Progression {
  level: 1 | 2 | 3;
}

const mk = (
  id: string,
  mode: KeyMode,
  degrees: readonly number[],
  level: 1 | 2 | 3,
  overrides?: Progression['overrides'],
): RecProgression => {
  const base: Progression = { id, name: '', mode, degrees, overrides, note: '' };
  const name = progressionChords(COMMON_ROOTS[0]!, base)
    .map((c) => c.roman)
    .join(' – ');
  return { ...base, name, level };
};

export const REC_PROGRESSIONS: readonly RecProgression[] = [
  mk('three', 'major', [0, 3, 4, 0], 1),
  mk('pop', 'major', [0, 4, 5, 3], 1),
  mk('fifties', 'major', [0, 5, 3, 4], 1),
  mk('four-one-six-five', 'major', [0, 3, 5, 4], 1),
  mk('iivi', 'major', [1, 4, 0], 2),
  mk('vi-iv-i-v', 'major', [5, 3, 0, 4], 2),
  mk('one-five-four-one', 'major', [0, 4, 3, 0], 2),
  mk('one-six-two-five', 'major', [0, 5, 1, 4], 2),
  mk('one-three-four-five', 'major', [0, 2, 3, 4], 3),
  mk('iivi-vi', 'major', [1, 4, 0, 5], 3),
  mk('one-four-two-five', 'major', [0, 3, 1, 4], 3),
  mk('iii-vi-ii-v-i', 'major', [2, 5, 1, 4, 0], 3),
  mk('minor-three', 'minor', [0, 3, 4, 0], 1),
  mk('minor-pop', 'minor', [0, 5, 2, 6], 1),
  mk('andalusian', 'minor', [0, 6, 5, 4], 2, { 4: 'major' }),
  mk('minor-seven-six-seven', 'minor', [0, 6, 5, 6], 2),
  mk('minor-four-seven-three', 'minor', [0, 3, 6, 2], 2),
  mk('minor-six-four-five', 'minor', [0, 5, 3, 4], 3, { 4: 'major' }),
  mk('minor-three-seven', 'minor', [0, 2, 6, 3], 3),
];

export const progressionById = (id: string): RecProgression => {
  const p = REC_PROGRESSIONS.find((x) => x.id === id);
  if (!p) throw new Error(`Progression inconnue : ${id}`);
  return p;
};

// ---------- Catalogues d'options ----------
const SCALE_ORDER: readonly ScaleId[] = [
  'major',
  'naturalMinor',
  'pentatonicMajor',
  'pentatonicMinor',
  'blues',
  'dorian',
  'mixolydian',
  'lydian',
  'phrygian',
  'locrian',
  'harmonicMinor',
];

/** Intervalles proposés (l'unisson est exclu : rien à reconnaître). */
const INTERVAL_IDS: readonly string[] = INTERVAL_LESSONS.filter((l) => l.id !== 'P1').map((l) => l.id);

/** Identifiants disponibles pour une famille, dans l'ordre d'affichage ; le niveau de l'utilisateur débride les plus avancés. */
export function allowedIds(family: Family, level: Level): string[] {
  switch (family) {
    case 'intervals':
      // Débutant : les intervalles du préréglage « Intermédiaire » (9) ; ensuite, tous.
      return level === 1
        ? INTERVAL_IDS.filter((id) => PRESETS.find((p) => p.id === 'intermediate')!.intervals.includes(id))
        : [...INTERVAL_IDS];
    case 'scales':
      return forLevel(SCALE_ORDER, (id) => SCALE_LEVEL[id], level);
    case 'chords':
      return forLevel(CHORD_TYPE_ORDER, (id) => CHORD_LEVEL[id], level);
    case 'progressions':
      return REC_PROGRESSIONS.filter((p) => p.level <= level).map((p) => p.id);
  }
}

export interface RecPreset {
  id: string;
  label: string;
  ids: readonly string[];
}

/** Préréglages « Débutant / Intermédiaire / Tous » d'une famille (limités aux options autorisées). */
export function presetsFor(family: Family, level: Level): RecPreset[] {
  const allowed = allowedIds(family, level);
  const keep = (ids: readonly string[]) => ids.filter((i) => allowed.includes(i));
  let raw: RecPreset[];
  switch (family) {
    case 'intervals':
      raw = PRESETS.map((p) => ({ id: p.id, label: p.label, ids: p.intervals }));
      break;
    case 'scales':
      raw = [
        { id: 'beginner', label: 'Débutant', ids: ['major', 'naturalMinor'] },
        { id: 'intermediate', label: 'Intermédiaire', ids: ['major', 'naturalMinor', 'pentatonicMajor', 'pentatonicMinor', 'blues'] },
        { id: 'all', label: 'Tous', ids: SCALE_ORDER },
      ];
      break;
    case 'chords':
      raw = [
        { id: 'beginner', label: 'Débutant', ids: ['major', 'minor', 'dominant7'] },
        { id: 'intermediate', label: 'Intermédiaire', ids: ['major', 'minor', 'dominant7', 'major7', 'minor7', 'sus2', 'sus4'] },
        { id: 'all', label: 'Tous', ids: CHORD_TYPE_ORDER },
      ];
      break;
    case 'progressions':
      raw = [
        { id: 'beginner', label: 'Débutant', ids: REC_PROGRESSIONS.filter((p) => p.level === 1).map((p) => p.id) },
        { id: 'intermediate', label: 'Intermédiaire', ids: REC_PROGRESSIONS.filter((p) => p.level <= 2).map((p) => p.id) },
        { id: 'all', label: 'Tous', ids: REC_PROGRESSIONS.map((p) => p.id) },
      ];
      break;
  }
  // Au niveau débutant, certains préréglages se confondent (ex. « Tous » = « Intermédiaire ») : on ne garde que le premier.
  const seen = new Set<string>();
  return raw
    .map((p) => ({ ...p, ids: keep(p.ids) }))
    .filter((p) => p.ids.length >= 2)
    .filter((p) => {
      const key = [...p.ids].sort().join('|');
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

export const DEFAULT_SETTINGS: RecognizeSettings = {
  section: 'notes',
  noteFamily: 'intervals',
  chordFamily: 'chords',
  direction: 'up',
  intervals: ['m3', 'M3', 'P4', 'P5', 'P8'],
  scales: ['major', 'naturalMinor'],
  chordTypes: ['major', 'minor', 'dominant7', 'major7', 'minor7'],
  progressions: REC_PROGRESSIONS.filter((p) => p.level === 1).map((p) => p.id),
  rootMode: 'random',
  fixedPc: 9,
  choices: 4,
  replay: true,
  instant: true,
  keyCue: true,
  progInput: 'choose',
  liveBoard: false,
};

/** Clé de stockage des meilleures séries (par famille), lue aussi par la page « L'oreille ». */
export const RECOGNIZE_BEST_KEY = 'game.recognize.best';

const SETTINGS_KEY = 'game.recognize.settings';
/** Clé de stockage des réglages : une par famille quand le jeu est verrouillé (page « L'oreille »). */
export const settingsKeyFor = (focus?: Family): string => (focus ? `${SETTINGS_KEY}.${focus}` : SETTINGS_KEY);

/** Verrouille les réglages sur une famille (section + famille), sans toucher au reste. */
export function lockFocus(s: RecognizeSettings, focus?: Family): RecognizeSettings {
  if (!focus) return s;
  return focus === 'intervals' || focus === 'scales'
    ? { ...s, section: 'notes', noteFamily: focus }
    : { ...s, section: 'chords', chordFamily: focus };
}

/** Réglages d'une page verrouillée : à la première visite (rien de sauvegardé), le niveau Débutant. */
export function focusSettings(raw: unknown, focus: Family, level: Level): RecognizeSettings {
  const s = lockFocus(sanitizeSettings(raw, level), focus);
  const fresh = !raw || typeof raw !== 'object' || Object.keys(raw).length === 0;
  const beginner = presetsFor(focus, level).find((p) => p.id === 'beginner');
  if (!fresh || !beginner) return s;
  const ids = [...beginner.ids];
  return focus === 'intervals'
    ? { ...s, intervals: ids }
    : focus === 'scales'
      ? { ...s, scales: ids as ScaleId[] }
      : focus === 'chords'
        ? { ...s, chordTypes: ids as ChordTypeId[] }
        : { ...s, progressions: ids };
}

export const MIN_CHOICES = 2;
export const MAX_CHOICES = 6;

const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);
const oneOf = <T extends string>(v: unknown, list: readonly T[], d: T): T => (list.includes(v as T) ? (v as T) : d);

function cleanList<T extends string>(raw: unknown, family: Family, level: Level, fallback: readonly T[]): T[] {
  const allowed = allowedIds(family, level);
  const list = Array.isArray(raw) ? raw.filter((x): x is T => typeof x === 'string' && allowed.includes(x)) : [];
  const unique = [...new Set(list)];
  if (unique.length >= 2) return unique;
  return fallback.filter((x) => allowed.includes(x));
}

/** Réglages lus du stockage (donc non fiables) : complète, filtre et borne. Le niveau limite les options avancées. */
export function sanitizeSettings(raw: unknown, level: Level): RecognizeSettings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const d = DEFAULT_SETTINGS;
  const choices = typeof r.choices === 'number' && Number.isFinite(r.choices) ? Math.round(r.choices) : d.choices;
  const pc = typeof r.fixedPc === 'number' && Number.isFinite(r.fixedPc) ? mod(Math.round(r.fixedPc), 12) : d.fixedPc;
  return {
    section: oneOf(r.section, ['notes', 'chords'], d.section),
    noteFamily: oneOf(r.noteFamily, ['intervals', 'scales'], d.noteFamily),
    chordFamily: oneOf(r.chordFamily, ['chords', 'progressions'], d.chordFamily),
    direction: oneOf(r.direction, ['up', 'down', 'together', 'mixed'], d.direction),
    intervals: cleanList(r.intervals, 'intervals', level, d.intervals),
    scales: cleanList(r.scales, 'scales', level, d.scales),
    chordTypes: cleanList(r.chordTypes, 'chords', level, d.chordTypes),
    progressions: cleanList(r.progressions, 'progressions', level, d.progressions),
    rootMode: oneOf(r.rootMode, ['random', 'fixed'], d.rootMode),
    fixedPc: pc,
    choices: Math.min(MAX_CHOICES, Math.max(MIN_CHOICES, choices)),
    replay: bool(r.replay, d.replay),
    instant: bool(r.instant, d.instant),
    keyCue: bool(r.keyCue, d.keyCue),
    progInput: oneOf(r.progInput, ['choose', 'slots'], d.progInput),
    liveBoard: bool(r.liveBoard, d.liveBoard),
  };
}

/** Types activés pour la famille courante. */
export function poolOf(s: RecognizeSettings): string[] {
  switch (familyOf(s)) {
    case 'intervals':
      return s.intervals;
    case 'scales':
      return s.scales;
    case 'chords':
      return s.chordTypes;
    case 'progressions':
      return s.progressions;
  }
}

/** Il faut au moins deux types activés pour qu'une question ait un sens. */
export const isPlayable = (s: RecognizeSettings): boolean => poolOf(s).length >= 2;

/** Active / désactive un identifiant sans jamais descendre sous `min` éléments (ordre conservé). */
export function toggleId<T extends string>(list: readonly T[], id: T, order: readonly string[], min = 2): T[] {
  if (list.includes(id)) return list.length <= min ? [...list] : list.filter((x) => x !== id);
  return [...list, id].sort((a, b) => order.indexOf(a) - order.indexOf(b));
}

/** Sens disponibles pour une famille : l'harmonique n'a pas de sens pour une gamme, et les progressions n'ont pas de sens. */
export function directionsFor(family: Family): Direction[] {
  if (family === 'progressions') return [];
  if (family === 'scales') return ['up', 'down', 'mixed'];
  return ['up', 'down', 'together', 'mixed'];
}

/** Modes de lecture tirables pour une famille et un réglage de sens. */
export function directionModes(direction: Direction, family: Family): PlayMode[] {
  if (family === 'progressions') return ['together'];
  if (family === 'scales') return direction === 'down' ? ['down'] : direction === 'mixed' ? ['up', 'down'] : ['up'];
  if (direction === 'mixed') return ['up', 'down', 'together'];
  return [direction];
}

// ---------- Questions ----------
export interface BoardNote {
  midi: number;
  pos: FretPosition;
}

interface QBase {
  /** Identifiant de réponse (statistiques et bonne réponse). */
  key: string;
  board: BoardNote[];
}
export interface IntervalQ extends QBase {
  kind: 'interval';
  lessonId: string;
  mode: PlayMode;
  /** Hauteurs dans l'ordre d'écoute ; la plus grave en premier si « ensemble ». */
  midis: number[];
  names: Note[];
}
export interface ScaleQ extends QBase {
  kind: 'scale';
  scaleId: ScaleId;
  mode: 'up' | 'down';
  root: Note;
  /** Hauteurs dans l'ordre d'écoute (octave comprise). */
  midis: number[];
  names: Note[];
  degrees: string[];
}
export interface ChordQ extends QBase {
  kind: 'chord';
  type: ChordTypeId;
  mode: PlayMode;
  root: Note;
  /** Hauteurs du doigté, de la plus grave à la plus aiguë. */
  midis: number[];
  names: Note[];
  degrees: string[];
}
export interface ProgChord {
  root: Note;
  type: ChordTypeId;
  roman: string;
  midis: number[];
  fn: 'tonic' | 'subdominant' | 'dominant';
}
export interface ProgQ extends QBase {
  kind: 'progression';
  progId: string;
  keyRoot: Note;
  keyMode: KeyMode;
  chords: ProgChord[];
  /** Accord de repère (la tonique), joué avant la progression si demandé. */
  cue: number[];
  romans: string[];
}
export type Question = IntervalQ | ScaleQ | ChordQ | ProgQ;
export type Stats = Record<Family, StatMap>;
export const emptyStats = (): Stats => ({ intervals: {}, scales: {}, chords: {}, progressions: {} });

/** Complète les statistiques lues du stockage. */
export function sanitizeStats(raw: unknown): Stats {
  const out = emptyStats();
  if (raw && typeof raw === 'object') {
    for (const f of Object.keys(out) as Family[]) {
      const m = (raw as Record<string, unknown>)[f];
      if (m && typeof m === 'object') out[f] = m as StatMap;
    }
  }
  return out;
}

/** Registre pour les gammes : la fondamentale est choisie entre Do3 et Si3, la gamme monte jusqu'à Si4 au plus. */
export const SCALE_ROOT_LOW = 48;

/** Orthographe de la fondamentale sans double altération dans toutes les notes de l'objet décrit. */
function cleanSpelling(pc: number, notesOf: (root: Note) => Note[]): Note | null {
  const candidates = [COMMON_ROOTS[pc]!, ...enharmonicNames(pc)];
  for (const root of candidates) {
    try {
      if (notesOf(root).every((n) => Math.abs(n.accidental) <= 1)) return root;
    } catch {
      /* au-delà du double dièse : on essaie l'orthographe suivante */
    }
  }
  return null;
}

/** Orthographe d'une note d'arrivée : celle de la théorie, ou celle de la hauteur si elle exigerait une double altération. */
function spelledOrFallback(f: () => Note, midi: number): Note {
  try {
    const n = f();
    if (Math.abs(n.accidental) <= 1) return n;
  } catch {
    /* repli ci-dessous */
  }
  return spellMidi(midi);
}

/** Place des hauteurs sur le manche : une fenêtre de frettes commune quand c'est possible (frettes 0 à 12). */
export function placeOnFretboard(midis: readonly number[]): BoardNote[] {
  const options = midis.map((m) => ({ midi: m, cands: positionsOfMidi(m, 12) })).filter((o) => o.cands.length > 0);
  let bestAnchor = 0;
  let bestScore = -1;
  for (let a = 0; a <= 8; a++) {
    const score = options.filter((o) => o.cands.some((p) => p.fret >= a && p.fret <= a + 4)).length;
    if (score > bestScore) {
      bestScore = score;
      bestAnchor = a;
    }
  }
  return options.map((o) => {
    const inWindow = o.cands.filter((p) => p.fret >= bestAnchor && p.fret <= bestAnchor + 4);
    const pool = inWindow.length > 0 ? inWindow : o.cands;
    const pos = pool.reduce((best, p) => (Math.abs(p.fret - bestAnchor) < Math.abs(best.fret - bestAnchor) ? p : best));
    return { midi: o.midi, pos };
  });
}

/** Cases pressées d'un doigté (cordes 6 → 1) sous forme de positions du manche, cordes à vide comprises. */
function voicingBoard(frets: readonly (number | null)[]): BoardNote[] {
  const out: BoardNote[] = [];
  frets.forEach((fret, i) => {
    if (fret === null) return;
    const string = STRING_NUMBERS[5 - i]!;
    out.push({ midi: midiAt(string, fret), pos: { string, fret } });
  });
  return out.sort((a, b) => a.midi - b.midi);
}

const randomPc = (rng: () => number) => Math.floor(rng() * 12);

function drawInterval(s: RecognizeSettings, stats: Stats, prev: string | null, rng: () => number): IntervalQ {
  const modes = directionModes(s.direction, 'intervals');
  const q: IntervalQuestion = drawIntervalQuestion(
    { intervals: s.intervals, modes },
    stats.intervals,
    prev,
    rng,
    s.rootMode === 'fixed' ? s.fixedPc : null,
  );
  const lesson = lessonById(q.lessonId);
  const first = COMMON_ROOTS[mod(q.rootMidi, 12)]!;
  const second = spelledOrFallback(
    () => (q.mode === 'down' ? transposeDown(first, lesson.interval) : transpose(first, lesson.interval)),
    q.secondMidi,
  );
  // « Ensemble » : la plus grave d'abord (la fondamentale est toujours la plus grave).
  const midis = [q.rootMidi, q.secondMidi];
  return {
    kind: 'interval',
    key: q.lessonId,
    lessonId: q.lessonId,
    mode: q.mode,
    midis,
    names: [first, second],
    board: placeOnFretboard(midis),
  };
}

function drawScale(s: RecognizeSettings, stats: Stats, prev: string | null, rng: () => number): ScaleQ {
  const scaleId = pickWeighted<ScaleId>(s.scales, (x) => x, stats.scales, prev, rng);
  const def = SCALES[scaleId];
  const modes = directionModes(s.direction, 'scales') as ('up' | 'down')[];
  const mode = modes[Math.floor(rng() * modes.length)]!;
  const spell = (pc: number) => cleanSpelling(pc, (r) => scaleTones(r, def).map((t) => t.note));
  let pc = s.rootMode === 'fixed' ? mod(s.fixedPc, 12) : randomPc(rng);
  if (s.rootMode !== 'fixed') {
    for (let i = 0; i < 24 && !spell(pc); i++) pc = randomPc(rng);
  }
  const root = spell(pc) ?? COMMON_ROOTS[pc]!;
  const rootMidi = SCALE_ROOT_LOW + mod(pc - SCALE_ROOT_LOW, 12);
  const tones = scaleTones(root, def);
  const up = [
    ...tones.map((t, i) => ({ note: t.note, degree: degreeLabel(t.interval), midi: rootMidi + def.intervals[i]!.semitones })),
    { note: root, degree: '1', midi: rootMidi + 12 },
  ];
  const run = mode === 'down' ? [...up].reverse() : up;
  const midis = run.map((x) => x.midi);
  return {
    kind: 'scale',
    key: scaleId,
    scaleId,
    mode,
    root,
    midis,
    names: run.map((x) => x.note),
    degrees: run.map((x) => x.degree),
    board: placeOnFretboard(midis),
  };
}

function drawChord(s: RecognizeSettings, stats: Stats, prev: string | null, rng: () => number): ChordQ {
  const modes = directionModes(s.direction, 'chords');
  const fixed = s.rootMode === 'fixed' ? s.fixedPc : null;
  // La fondamentale est tirée pour que l'orthographe reste propre (pas de double altération).
  let q: ChordQuestion = drawChordQuestion(s.chordTypes, stats.chords, prev as ChordTypeId | null, rng, fixed);
  for (let i = 0; i < 12 && fixed === null && !cleanSpelling(q.pc, (r) => chordNotes(r, CHORD_TYPES[q.type])); i++) {
    q = drawChordQuestion(s.chordTypes, stats.chords, prev as ChordTypeId | null, rng, null);
  }
  const type = CHORD_TYPES[q.type];
  const root = cleanSpelling(q.pc, (r) => chordNotes(r, type)) ?? COMMON_ROOTS[q.pc]!;
  const position = positionsFor(COMMON_ROOTS[q.pc]!, q.type)[0]!;
  const board = voicingBoard(position.voicing.frets);
  const midis = [...new Set(q.midis)].sort((a, b) => a - b);
  return {
    kind: 'chord',
    key: q.type,
    type: q.type,
    mode: modes[Math.floor(rng() * modes.length)]!,
    root,
    midis,
    names: chordNotes(root, type),
    degrees: type.intervals.map(degreeLabel),
    board,
  };
}

/** Tonalités sans double altération dans leurs sept notes (Ré♭ mineur en aurait). */
export function usableKeys(mode: KeyMode): Note[] {
  return COMMON_ROOTS.filter((r) => diatonicChords(r, mode).every((c) => Math.abs(c.root.accidental) <= 1));
}

/** Tonalité demandée (classe de hauteur) ou, à défaut d'orthographe propre, la tonalité utilisable la plus proche. */
export function resolveKey(pc: number, mode: KeyMode): Note {
  const usable = usableKeys(mode);
  const exact = usable.find((r) => pitchClass(r) === pc);
  if (exact) return exact;
  const alt = enharmonicNames(pc).find((r) => diatonicChords(r, mode).every((c) => Math.abs(c.root.accidental) <= 1));
  if (alt) return alt;
  const dist = (r: Note) => Math.min(mod(pitchClass(r) - pc, 12), mod(pc - pitchClass(r), 12));
  return usable.reduce((b, r) => (dist(r) < dist(b) ? r : b));
}

/** Notes jouées pour un accord de progression : le doigté le plus simple, sinon un accord serré à la basse. */
export function chordMidis(root: Note, type: ChordTypeId): number[] {
  const pc = pitchClass(root);
  const position = positionsFor(COMMON_ROOTS[pc]!, type)[0];
  if (position) return [...new Set(voicingMidi(position.voicing))].sort((a, b) => a - b);
  let m = 43 + mod(pc - 43, 12);
  const out = [m];
  for (const iv of CHORD_TYPES[type].intervals.slice(1)) {
    const target = mod(pc + iv.semitones, 12);
    m += 1 + mod(target - m - 1, 12);
    out.push(m);
  }
  return out;
}

function drawProgression(s: RecognizeSettings, stats: Stats, prev: string | null, rng: () => number): ProgQ {
  const pool = s.progressions.map(progressionById);
  const prog = pickWeighted(pool, (p) => p.id, stats.progressions, prev, rng);
  const keyRoot =
    s.rootMode === 'fixed' ? resolveKey(s.fixedPc, prog.mode) : usableKeys(prog.mode)[Math.floor(rng() * usableKeys(prog.mode).length)]!;
  const diatonic = diatonicChords(keyRoot, prog.mode);
  const chords: ProgChord[] = progressionChords(keyRoot, prog).map((c, i) => ({
    root: c.root,
    type: c.type,
    roman: c.roman,
    midis: chordMidis(c.root, c.type),
    fn: diatonic[prog.degrees[i]!]!.fn,
  }));
  return {
    kind: 'progression',
    key: prog.id,
    progId: prog.id,
    keyRoot,
    keyMode: prog.mode,
    chords,
    cue: chordMidis(keyRoot, prog.mode === 'major' ? 'major' : 'minor'),
    romans: chords.map((c) => c.roman),
    board: [],
  };
}

/** Tire une question selon les réglages (types activés, pondération par les erreurs, jamais deux fois de suite la même). */
export function drawQuestion(s: RecognizeSettings, stats: Stats, previousKey: string | null, rng: () => number = Math.random): Question {
  if (!isPlayable(s)) throw new Error('Il faut au moins deux types activés');
  switch (familyOf(s)) {
    case 'intervals':
      return drawInterval(s, stats, previousKey, rng);
    case 'scales':
      return drawScale(s, stats, previousKey, rng);
    case 'chords':
      return drawChord(s, stats, previousKey, rng);
    case 'progressions':
      return drawProgression(s, stats, previousKey, rng);
  }
}

// ---------- Propositions de réponse ----------
/** Ordre canonique d'une famille : les pastilles gardent toujours la même place. */
export function canonicalOrder(family: Family): string[] {
  switch (family) {
    case 'intervals':
      return [...INTERVAL_IDS];
    case 'scales':
      return [...SCALE_ORDER];
    case 'chords':
      return [...CHORD_TYPE_ORDER];
    case 'progressions':
      return REC_PROGRESSIONS.map((p) => p.id);
  }
}

function shuffle<T>(list: readonly T[], rng: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Propositions (identifiants) : la bonne réponse + des leurres tirés des types activés, dans l'ordre canonique. */
export function buildChoices(q: Question, s: RecognizeSettings, rng: () => number = Math.random): string[] {
  const family = familyOf(s);
  const wanted = Math.min(MAX_CHOICES, Math.max(MIN_CHOICES, s.choices));
  let candidates = poolOf(s).filter((id) => id !== q.key);
  if (q.kind === 'progression') {
    // Les leurres restent dans le même mode (majeur / mineur), complétés au besoin par tout le catalogue.
    const sameMode = (id: string) => progressionById(id).mode === q.keyMode && id !== q.key;
    const enabled = candidates.filter(sameMode);
    const rest = REC_PROGRESSIONS.map((p) => p.id).filter((id) => sameMode(id) && !enabled.includes(id));
    candidates = [...shuffle(enabled, rng), ...shuffle(rest, rng)];
  } else {
    candidates = shuffle(candidates, rng);
  }
  const ids = [q.key, ...candidates.slice(0, wanted - 1)];
  const order = canonicalOrder(family);
  return ids.sort((a, b) => order.indexOf(a) - order.indexOf(b));
}

// ---------- Degrés romains ----------
export const normalizeRoman = (r: string): string =>
  r
    .normalize('NFC')
    .replace(/\s+/g, '')
    .replace(/^([iv]+)o$/i, '$1°');

/** Compare réponse et solution case par case ; une case vide est fausse. */
export function checkDegrees(given: readonly (string | null)[], expected: readonly string[]): boolean[] {
  return expected.map((e, i) => {
    const g = given[i];
    return g !== null && g !== undefined && normalizeRoman(g) === normalizeRoman(e);
  });
}

/** Palette de chiffres romains d'une tonalité : les sept degrés diatoniques + les accords « hors gamme » du catalogue. */
export function degreePalette(mode: KeyMode): string[] {
  const out = diatonicChords(COMMON_ROOTS[0]!, mode).map((c) => c.roman);
  for (const p of REC_PROGRESSIONS.filter((x) => x.mode === mode)) {
    for (const c of progressionChords(COMMON_ROOTS[0]!, p)) if (!out.includes(c.roman)) out.push(c.roman);
  }
  return out;
}

// ---------- Plan de lecture ----------
export interface PlanEvent {
  atMs: number;
  midis: number[];
  /** Décalage entre les cordes d'un accord plaqué (0 = notes simultanées). */
  strumMs: number;
  /** Accord de repère (hors progression). */
  cue?: boolean;
  /** Index de l'accord dans la progression (si c'est un accord de la progression). */
  slot?: number;
}
export interface Plan {
  events: PlanEvent[];
  durationMs: number;
}

export const INTERVAL_STEP_MS = 850;
export const SCALE_STEP_MS = 340;
export const ARPEGGIO_STEP_MS = 300;
export const CHORD_STEP_MS = 1500;
export const CUE_GAP_MS = 1900;
const TAIL_MS = 1400;

const finish = (events: PlanEvent[]): Plan => ({ events, durationMs: events[events.length - 1]!.atMs + TAIL_MS });

/** Qui joue quoi et quand. Le composant joue ce plan sur l'horloge audio et allume l'écran en face. */
export function planFor(q: Question, opts: { keyCue?: boolean } = {}): Plan {
  switch (q.kind) {
    case 'interval':
      if (q.mode === 'together') return finish([{ atMs: 0, midis: q.midis, strumMs: 0 }]);
      return finish(q.midis.map((m, i) => ({ atMs: i * INTERVAL_STEP_MS, midis: [m], strumMs: 0 })));
    case 'scale':
      return finish(q.midis.map((m, i) => ({ atMs: i * SCALE_STEP_MS, midis: [m], strumMs: 0 })));
    case 'chord':
      if (q.mode === 'together') return finish([{ atMs: 0, midis: q.midis, strumMs: 28 }]);
      return finish(
        (q.mode === 'down' ? [...q.midis].reverse() : q.midis).map((m, i) => ({ atMs: i * ARPEGGIO_STEP_MS, midis: [m], strumMs: 0 })),
      );
    case 'progression': {
      const events: PlanEvent[] = [];
      const start = opts.keyCue ? CUE_GAP_MS : 0;
      if (opts.keyCue) events.push({ atMs: 0, midis: q.cue, strumMs: 28, cue: true });
      q.chords.forEach((c, i) => events.push({ atMs: start + i * CHORD_STEP_MS, midis: c.midis, strumMs: 28, slot: i }));
      return finish(events);
    }
  }
}

// ---------- Score ----------
export interface Score {
  asked: number;
  correct: number;
  streak: number;
  best: number;
}
export const emptyScore = (best = 0): Score => ({ asked: 0, correct: 0, streak: 0, best });

export function applyResult(score: Score, correct: boolean): Score {
  const streak = correct ? score.streak + 1 : 0;
  return { asked: score.asked + 1, correct: score.correct + (correct ? 1 : 0), streak, best: Math.max(score.best, streak) };
}

/** Pourcentage de réussite arrondi, ou null avant la première réponse. */
export const successPercent = (score: Score): number | null => (score.asked === 0 ? null : Math.round((100 * score.correct) / score.asked));

// ---------- Aides à l'affichage ----------
/** Premier morceau-repère de la fiche dont le sens correspond (sinon le premier) ; uniquement ce que contient intervalLessons. */
export function exampleFor(lesson: IntervalLesson, mode: PlayMode): { title: string; direction: 'up' | 'down' } | null {
  const list = lesson.examples;
  if (list.length === 0) return null;
  const e = (mode !== 'together' && list.find((x) => x.direction === mode)) || list[0]!;
  return { title: e.title, direction: e.direction };
}

/** Familles regroupées par section (pour l'affichage). */
export const SECTION_FAMILIES: Record<Section, readonly Family[]> = {
  notes: ['intervals', 'scales'],
  chords: ['chords', 'progressions'],
};
