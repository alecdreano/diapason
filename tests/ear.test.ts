import { describe, expect, it } from 'vitest';
import { INTERVAL_LESSONS, PRESETS, lessonById } from '@/data/intervalLessons';
import {
  EAR_CHORD_TYPES,
  EAR_HIGH,
  EAR_LOW,
  drawChordQuestion,
  drawIntervalQuestion,
  rootRange,
  type PlayMode,
} from '@/modules/ear/earLogic';
import {
  CHORD_TYPES,
  COMMON_ROOTS,
  INTERVALS,
  formatNote,
  intervalNameFr,
  mod,
  parseNote,
  parseScientific,
  pitchClass,
  transposeDown,
} from '@/theory';

const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const allModes: PlayMode[] = ['up', 'down', 'together'];

describe("fiches d'intervalles", () => {
  it("couvrent l'unisson, les 12 intervalles de l'octave sans doublon (0 à 12 demi-tons)", () => {
    expect(INTERVAL_LESSONS.map((l) => l.interval.semitones)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(new Set(INTERVAL_LESSONS.map((l) => l.id)).size).toBe(13);
  });
  it('les noms sont ceux de la théorie (sauf le triton)', () => {
    for (const l of INTERVAL_LESSONS) {
      if (l.id === 'TT') expect(l.name).toBe('Triton');
      else expect(l.name).toBe(intervalNameFr(l.interval));
    }
  });
  it("chaque exemple musical forme exactement l'intervalle annoncé, dans le sens annoncé", () => {
    for (const l of INTERVAL_LESSONS) {
      for (const ex of l.examples) {
        const from = parseScientific(ex.from),
          to = parseScientific(ex.to);
        const delta = ex.direction === 'up' ? to - from : from - to;
        expect(delta, `${l.name} — ${ex.title}`).toBe(l.interval.semitones);
      }
    }
  });
  it('la phrase de description cite le bon nombre de demi-tons', () => {
    for (const l of INTERVAL_LESSONS) {
      const n = l.interval.semitones;
      expect(l.summary, l.name).toMatch(new RegExp(`\\b${n} demi-tons?\\b`));
    }
  });
  it('les préréglages ne référencent que des intervalles existants', () => {
    for (const p of PRESETS) for (const id of p.intervals) expect(() => lessonById(id)).not.toThrow();
    expect(PRESETS.find((p) => p.id === 'beginner')!.intervals).toEqual(['m3', 'M3', 'P4', 'P5', 'P8']);
  });
  it('les retournements annoncés sont justes (3M + 6m = octave, 3m + 6M = octave)', () => {
    expect(INTERVALS.M3.semitones + INTERVALS.m6.semitones).toBe(12);
    expect(INTERVALS.m3.semitones + INTERVALS.M6.semitones).toBe(12);
  });
});

describe('transposition descendante', () => {
  it('orthographie correctement', () => {
    expect(formatNote(transposeDown(parseNote('C'), INTERVALS.M3), 'en')).toBe('A♭');
    expect(formatNote(transposeDown(parseNote('E'), INTERVALS.m2), 'en')).toBe('D♯');
    expect(formatNote(transposeDown(parseNote('G'), INTERVALS.P5), 'en')).toBe('C');
    expect(formatNote(transposeDown(parseNote('F'), INTERVALS.P4), 'en')).toBe('C');
  });
  it("est l'inverse de la transposition montante", () => {
    for (const root of COMMON_ROOTS) {
      for (const l of INTERVAL_LESSONS.filter((x) => x.interval.degree !== 1 && x.id !== 'TT')) {
        const down = transposeDown(root, l.interval);
        expect(mod(pitchClass(down) + l.interval.semitones, 12)).toBe(pitchClass(root));
      }
    }
  });
});

describe("tirage des questions d'intervalles", () => {
  const settings = { intervals: INTERVAL_LESSONS.map((l) => l.id), modes: allModes };
  it('les deux notes restent toujours dans le registre jouable', () => {
    for (let s = 1; s <= 600; s++) {
      const q = drawIntervalQuestion(settings, {}, null, seeded(s));
      for (const m of [q.rootMidi, q.secondMidi]) {
        expect(m).toBeGreaterThanOrEqual(EAR_LOW);
        expect(m).toBeLessThanOrEqual(EAR_HIGH);
      }
    }
  });
  it("la distance entre les notes est celle de l'intervalle, dans le bon sens", () => {
    for (let s = 1; s <= 600; s++) {
      const q = drawIntervalQuestion(settings, {}, null, seeded(s));
      const n = lessonById(q.lessonId).interval.semitones;
      expect(q.mode === 'down' ? q.rootMidi - q.secondMidi : q.secondMidi - q.rootMidi).toBe(n);
    }
  });
  it("l'unisson est toujours joué « montant »", () => {
    for (let s = 1; s <= 50; s++)
      expect(drawIntervalQuestion({ intervals: ['P1'], modes: ['down', 'together'] }, {}, null, seeded(s)).mode).toBe('up');
  });
  it('respecte les intervalles et les sens choisis', () => {
    for (let s = 1; s <= 200; s++) {
      const q = drawIntervalQuestion({ intervals: ['M3', 'P5'], modes: ['down'] }, {}, null, seeded(s));
      expect(['M3', 'P5']).toContain(q.lessonId);
      expect(q.mode).toBe('down');
    }
  });
  it('ne répète pas deux fois le même intervalle de suite', () => {
    for (let s = 1; s <= 100; s++) expect(drawIntervalQuestion(settings, {}, 'P5', seeded(s)).lessonId).not.toBe('P5');
  });
  it('favorise les intervalles ratés', () => {
    const stats = { m3: { seen: 12, wrong: 12 } };
    let hits = 0;
    const rng = seeded(11);
    for (let i = 0; i < 1500; i++)
      if (drawIntervalQuestion({ intervals: ['m3', 'M3', 'P4', 'P5'], modes: ['up'] }, stats, null, rng).lessonId === 'm3') hits++;
    expect(hits / 1500).toBeGreaterThan(0.45);
  });
  it('refuse une sélection vide', () => {
    expect(() => drawIntervalQuestion({ intervals: [], modes: ['up'] }, {}, null)).toThrow();
    expect(() => drawIntervalQuestion({ intervals: ['M3'], modes: [] }, {}, null)).toThrow();
  });
  it('plages de départ non vides pour tous les intervalles et tous les sens', () => {
    for (const l of INTERVAL_LESSONS)
      for (const m of allModes) {
        const r = rootRange(l.interval.semitones, m);
        expect(r.high, `${l.name} ${m}`).toBeGreaterThanOrEqual(r.low);
      }
  });
});

describe("tirage des questions d'accords", () => {
  it('chaque type possède un doigté pour les 12 fondamentales', () => {
    for (let s = 1; s <= 300; s++) {
      const q = drawChordQuestion(EAR_CHORD_TYPES, {}, null, seeded(s));
      expect(q.midis.length).toBeGreaterThanOrEqual(3);
    }
  });
  it("les notes jouées appartiennent à l'accord annoncé", () => {
    for (let s = 1; s <= 300; s++) {
      const q = drawChordQuestion(EAR_CHORD_TYPES, {}, null, seeded(s));
      const root = COMMON_ROOTS[q.pc]!;
      const allowed = new Set(CHORD_TYPES[q.type].intervals.map((iv) => mod(pitchClass(root) + iv.semitones, 12)));
      for (const m of q.midis) expect(allowed.has(mod(m, 12))).toBe(true);
    }
  });
  it('alterne les types', () => {
    for (let s = 1; s <= 50; s++) expect(drawChordQuestion(EAR_CHORD_TYPES, {}, 'major', seeded(s)).type).not.toBe('major');
  });
});

describe("écoute des exemples d'intervalles", () => {
  it('une phrase contient `from` suivie immédiatement de `to`, avec des durées positives', () => {
    for (const l of INTERVAL_LESSONS)
      for (const ex of l.examples) {
        if (!ex.phrase) continue;
        const midis = ex.phrase.map(([n]) => parseScientific(n));
        const a = parseScientific(ex.from),
          b = parseScientific(ex.to);
        expect(
          midis.some((m, i) => m === a && midis[i + 1] === b),
          `${l.name} — ${ex.title}`,
        ).toBe(true);
        expect(ex.phrase.every(([, beats]) => beats > 0)).toBe(true);
      }
  });
  it('sans phrase (morceau protégé), seuls les deux notes de l’intervalle sont joués', async () => {
    const { exampleNotes } = await import('@/data/intervalLessons');
    const protectedEx = INTERVAL_LESSONS.flatMap((l) => l.examples).find((e) => !e.phrase)!;
    expect(exampleNotes(protectedEx)).toHaveLength(2);
    const withPhrase = INTERVAL_LESSONS.flatMap((l) => l.examples).filter((e) => e.phrase);
    expect(withPhrase.length).toBeGreaterThanOrEqual(8);
    for (const e of withPhrase) expect(e.phrase!.length).toBeLessThanOrEqual(60);
    // mélodies complètes : plus que le seul intervalle
    for (const e of withPhrase.filter((x) => x.title !== 'Symphonie n° 5 de Beethoven')) expect(e.phrase!.length).toBeGreaterThanOrEqual(20);
  });
});
