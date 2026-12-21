/**
 * Modèle rythmique du cours « Rythme ». Les positions sont en temps (noire = 1) depuis le début de la mesure.
 * Pur et testé : `scheduleRhythm` donne les coups et les clics à jouer, `rhythmColumns` ce qu'on dessine.
 */
export type Dir = 'D' | 'U';

export interface RhythmHit {
  /** Position dans la mesure, en temps. */
  at: number;
  /** Durée pendant laquelle le coup résonne, en temps. */
  beats: number;
  dir?: Dir;
  accent?: boolean;
}

export interface RhythmPattern {
  /** Nombre de temps par mesure (4 pour du 4/4, 3 pour une valse). */
  beatsPerBar: number;
  /** Subdivisions affichées par temps : 1 (noires), 2 (croches), 3 (triolets), 4 (doubles-croches). */
  sub: 1 | 2 | 3 | 4;
  bars?: number;
  hits: readonly RhythmHit[];
  /** Étiquettes de comptage, si elles ne suivent pas la règle usuelle (6/8 par exemple). */
  labels?: readonly string[];
  /** Pas de clic de métronome. */
  noClick?: boolean;
}

const COUNT: Record<number, readonly string[]> = {
  1: [''],
  2: ['', '&'],
  3: ['', 'la', 'li'],
  4: ['', 'e', '&', 'a'],
};

/** Étiquettes d'une mesure : « 1 & 2 & 3 & 4 & », « 1 la li 2 la li… », « 1 e & a… ». */
export function countLabels(p: Pick<RhythmPattern, 'beatsPerBar' | 'sub' | 'labels'>): string[] {
  if (p.labels) return [...p.labels];
  const out: string[] = [];
  for (let b = 1; b <= p.beatsPerBar; b++) for (let k = 0; k < p.sub; k++) out.push(k === 0 ? String(b) : COUNT[p.sub]![k]!);
  return out;
}

export type CellKind = 'hit' | 'held' | 'rest';
export interface RhythmCell {
  kind: CellKind;
  dir?: Dir;
  accent?: boolean;
}

/** Une case par subdivision, sur toute la durée du motif (mesures mises bout à bout). */
export function rhythmColumns(p: RhythmPattern): RhythmCell[] {
  const bars = p.bars ?? 1;
  const perBar = p.beatsPerBar * p.sub;
  const cells: RhythmCell[] = Array.from({ length: perBar * bars }, () => ({ kind: 'rest' }));
  for (let bar = 0; bar < bars; bar++) {
    for (const h of p.hits) {
      const start = Math.round((bar * p.beatsPerBar + h.at) * p.sub);
      const len = Math.max(1, Math.round(h.beats * p.sub));
      cells[start] = { kind: 'hit', dir: h.dir, accent: h.accent };
      for (let k = 1; k < len && start + k < cells.length; k++) if (cells[start + k]!.kind === 'rest') cells[start + k] = { kind: 'held' };
    }
  }
  return cells;
}

export interface RhythmEvent {
  timeMs: number;
  kind: 'hit' | 'click';
  dir?: Dir;
  accent?: boolean;
}

/** Programme les coups (et le clic sur chaque temps) à un tempo donné. */
export function scheduleRhythm(p: RhythmPattern, bpm: number): RhythmEvent[] {
  const beatMs = 60000 / bpm;
  const bars = p.bars ?? 1;
  const out: RhythmEvent[] = [];
  for (let bar = 0; bar < bars; bar++) {
    const base = bar * p.beatsPerBar;
    if (!p.noClick) for (let b = 0; b < p.beatsPerBar; b++) out.push({ timeMs: (base + b) * beatMs, kind: 'click', accent: b === 0 });
    for (const h of p.hits) out.push({ timeMs: (base + h.at) * beatMs, kind: 'hit', dir: h.dir, accent: h.accent });
  }
  return out.sort((a, b) => a.timeMs - b.timeMs || (a.kind === 'click' ? -1 : 1));
}

export const rhythmDurationMs = (p: RhythmPattern, bpm: number): number => (p.bars ?? 1) * p.beatsPerBar * (60000 / bpm);

const hit = (at: number, beats: number, dir?: Dir, accent?: boolean): RhythmHit => ({ at, beats, dir, accent });
const row = (n: number, beats: number, dir?: Dir): RhythmHit[] => Array.from({ length: n }, (_, i) => hit(i * beats, beats, dir));

export const R = {
  quarters: { beatsPerBar: 4, sub: 1, bars: 2, hits: row(4, 1, 'D') } satisfies RhythmPattern,
  accentOne: {
    beatsPerBar: 4,
    sub: 1,
    bars: 2,
    hits: [hit(0, 1, 'D', true), hit(1, 1, 'D'), hit(2, 1, 'D'), hit(3, 1, 'D')],
  } satisfies RhythmPattern,
  whole: { beatsPerBar: 4, sub: 1, bars: 2, hits: [hit(0, 4, 'D')] } satisfies RhythmPattern,
  halves: { beatsPerBar: 4, sub: 1, bars: 2, hits: row(2, 2, 'D') } satisfies RhythmPattern,
  eighths: {
    beatsPerBar: 4,
    sub: 2,
    bars: 2,
    hits: Array.from({ length: 8 }, (_, i) => hit(i * 0.5, 0.5, i % 2 === 0 ? 'D' : 'U')),
  } satisfies RhythmPattern,
  mixed: {
    beatsPerBar: 4,
    sub: 2,
    bars: 2,
    hits: [hit(0, 1, 'D'), hit(1, 0.5, 'D'), hit(1.5, 0.5, 'U'), hit(2, 1, 'D'), hit(3, 0.5, 'D'), hit(3.5, 0.5, 'U')],
  } satisfies RhythmPattern,
  rests: {
    beatsPerBar: 4,
    sub: 2,
    bars: 2,
    hits: [hit(0, 1, 'D'), hit(1, 0.5, 'D'), hit(2, 1, 'D'), hit(3, 0.5, 'D'), hit(3.5, 0.5, 'U')],
  } satisfies RhythmPattern,
  offbeat: { beatsPerBar: 4, sub: 2, bars: 2, hits: [0, 1, 2, 3].map((b) => hit(b + 0.5, 0.5, 'U')) } satisfies RhythmPattern,
  syncope: { beatsPerBar: 4, sub: 2, bars: 2, hits: [hit(0, 1, 'D'), hit(1.5, 1, 'U'), hit(2.5, 1.5, 'D')] } satisfies RhythmPattern,
  triplets: {
    beatsPerBar: 4,
    sub: 3,
    bars: 2,
    hits: Array.from({ length: 12 }, (_, i) => hit(i / 3, 1 / 3, i % 2 === 0 ? 'D' : 'U')),
  } satisfies RhythmPattern,
  shuffle: {
    beatsPerBar: 4,
    sub: 3,
    bars: 2,
    hits: [0, 1, 2, 3].flatMap((b) => [hit(b, 2 / 3, 'D'), hit(b + 2 / 3, 1 / 3, 'U')]),
  } satisfies RhythmPattern,
  sixteenths: {
    beatsPerBar: 4,
    sub: 4,
    bars: 1,
    hits: Array.from({ length: 16 }, (_, i) => hit(i / 4, 1 / 4, i % 2 === 0 ? 'D' : 'U')),
  } satisfies RhythmPattern,
  waltz: { beatsPerBar: 3, sub: 2, bars: 3, hits: [hit(0, 1, 'D', true), hit(1, 1, 'D'), hit(2, 1, 'D')] } satisfies RhythmPattern,
  sixEight: {
    beatsPerBar: 2,
    sub: 3,
    bars: 2,
    labels: ['1', '2', '3', '4', '5', '6'],
    hits: [
      hit(0, 1 / 3, 'D', true),
      hit(1 / 3, 1 / 3, 'U'),
      hit(2 / 3, 1 / 3, 'U'),
      hit(1, 1 / 3, 'D'),
      hit(4 / 3, 1 / 3, 'U'),
      hit(5 / 3, 1 / 3, 'U'),
    ],
  } satisfies RhythmPattern,
  folk: {
    beatsPerBar: 4,
    sub: 2,
    bars: 2,
    hits: [hit(0, 1, 'D', true), hit(1, 0.5, 'D'), hit(1.5, 1, 'U'), hit(2.5, 0.5, 'U'), hit(3, 0.5, 'D'), hit(3.5, 0.5, 'U')],
  } satisfies RhythmPattern,
} as const;
