import { describe, expect, it } from 'vitest';
import { EAR_HIGH, EAR_LOW } from '@/modules/ear/earLogic';
import {
  DEFAULT_SETTINGS,
  REC_PROGRESSIONS,
  type RecognizeSettings,
  type Stats,
  allowedIds,
  applyResult,
  buildChoices,
  canonicalOrder,
  checkDegrees,
  degreePalette,
  directionModes,
  drawQuestion,
  emptyScore,
  emptyStats,
  exampleFor,
  isPlayable,
  placeOnFretboard,
  planFor,
  poolOf,
  presetsFor,
  resolveKey,
  sanitizeSettings,
  successPercent,
  toggleId,
  usableKeys,
} from '@/modules/home/games/recognizeLogic';
import { lessonById } from '@/data/intervalLessons';
import { CHORD_TYPES, SCALES, chordNotes, diatonicChords, formatNote, midiAt, pitchClass, scaleTones } from '@/theory';

const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const base = (over: Partial<RecognizeSettings>): RecognizeSettings => ({ ...DEFAULT_SETTINGS, ...over });
const run = (s: RecognizeSettings, n: number, seed = 7, stats: Stats = emptyStats()) => {
  const rng = seeded(seed);
  const out = [];
  let prev: string | null = null;
  for (let i = 0; i < n; i++) {
    const q = drawQuestion(s, stats, prev, rng);
    out.push(q);
    prev = q.key;
  }
  return out;
};

describe('réglages', () => {
  it('sanitize : valeurs absentes ou corrompues retombent sur les défauts', () => {
    expect(sanitizeSettings(null, false)).toEqual(DEFAULT_SETTINGS);
    const s = sanitizeSettings({ intervals: ['xx'], choices: 99, fixedPc: -3, direction: 'sideways', section: 'chords' }, false);
    expect(s.intervals).toEqual(DEFAULT_SETTINGS.intervals);
    expect(s.choices).toBe(6);
    expect(s.fixedPc).toBe(9);
    expect(s.direction).toBe('up');
    expect(s.section).toBe('chords');
  });
  it('les options expert sont retirées hors mode expert, et conservées en expert', () => {
    const raw = { scales: ['major', 'dorian', 'blues'], chordTypes: ['major', 'dominant9', 'minor'] };
    expect(sanitizeSettings(raw, false).scales).toEqual(['major', 'blues']);
    expect(sanitizeSettings(raw, true).scales).toEqual(['major', 'dorian', 'blues']);
    expect(sanitizeSettings(raw, false).chordTypes).toEqual(['major', 'minor']);
    expect(allowedIds('scales', false)).not.toContain('locrian');
    expect(allowedIds('scales', true)).toContain('locrian');
  });
  it('les préréglages ne contiennent que des options autorisées', () => {
    for (const expert of [false, true]) {
      for (const f of ['intervals', 'scales', 'chords', 'progressions'] as const) {
        const allowed = allowedIds(f, expert);
        for (const p of presetsFor(f, expert)) {
          expect(p.ids.length).toBeGreaterThanOrEqual(2);
          for (const id of p.ids) expect(allowed).toContain(id);
        }
      }
    }
    expect(presetsFor('chords', false).map((p) => p.id)).toEqual(['beginner', 'intermediate', 'all']);
  });
  it("toggleId ne descend jamais sous le minimum et garde l'ordre canonique", () => {
    const order = canonicalOrder('chords');
    expect(toggleId(['major', 'minor'], 'minor', order)).toEqual(['major', 'minor']);
    expect(toggleId(['minor', 'major', 'dominant7'], 'major', order)).toEqual(['minor', 'dominant7']);
    expect(toggleId(['major', 'dominant7'], 'minor', order)).toEqual(['major', 'minor', 'dominant7']);
  });
  it('aucun type activé : injouable et refusé par le tirage', () => {
    const s = base({ section: 'chords', chordFamily: 'chords', chordTypes: [] });
    expect(isPlayable(s)).toBe(false);
    expect(() => drawQuestion(s, emptyStats(), null)).toThrow();
    expect(isPlayable(base({ intervals: ['m3'] }))).toBe(false);
  });
  it('les sens possibles dépendent de la famille', () => {
    expect(directionModes('mixed', 'intervals')).toEqual(['up', 'down', 'together']);
    expect(directionModes('together', 'scales')).toEqual(['up']);
    expect(directionModes('mixed', 'scales')).toEqual(['up', 'down']);
    expect(directionModes('down', 'progressions')).toEqual(['together']);
  });
});

describe('intervalles', () => {
  const ids = ['m2', 'M2', 'm3', 'M3', 'P4', 'TT', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8'];
  it('respecte les types activés, le registre, le sens et ne répète jamais deux fois de suite', () => {
    for (const direction of ['up', 'down', 'together', 'mixed'] as const) {
      const s = base({ intervals: ids, direction });
      const qs = run(s, 400);
      qs.forEach((q, i) => {
        if (q.kind !== 'interval') throw new Error('type');
        expect(ids).toContain(q.lessonId);
        if (i > 0) expect(q.key).not.toBe(qs[i - 1]!.key);
        const n = lessonById(q.lessonId).interval.semitones;
        for (const m of q.midis) {
          expect(m).toBeGreaterThanOrEqual(EAR_LOW);
          expect(m).toBeLessThanOrEqual(EAR_HIGH);
        }
        expect(Math.abs(q.midis[1]! - q.midis[0]!)).toBe(n);
        if (q.mode === 'up' || q.mode === 'together') expect(q.midis[1]).toBeGreaterThan(q.midis[0]!);
        if (q.mode === 'down') expect(q.midis[1]).toBeLessThan(q.midis[0]!);
        if (direction !== 'mixed') expect(q.mode).toBe(direction);
        expect(q.board.length).toBe(2);
      });
    }
  });
  it('note de départ fixe : toujours la même classe de hauteur', () => {
    const s = base({ intervals: ids, direction: 'mixed', rootMode: 'fixed', fixedPc: 2 });
    for (const q of run(s, 200)) if (q.kind === 'interval') expect(q.midis[0]! % 12).toBe(2);
  });
  it('les noms de notes sont cohérents avec les hauteurs', () => {
    for (const q of run(base({ intervals: ids, direction: 'mixed' }), 200)) {
      if (q.kind !== 'interval') continue;
      expect(pitchClass(q.names[0]!)).toBe(q.midis[0]! % 12);
      expect(pitchClass(q.names[1]!)).toBe(q.midis[1]! % 12);
    }
  });
  it("la pondération par les erreurs favorise l'intervalle raté", () => {
    const stats = emptyStats();
    stats.intervals = { M3: { seen: 10, wrong: 10 }, m3: { seen: 10, wrong: 0 }, P5: { seen: 10, wrong: 0 } };
    const s = base({ intervals: ['m3', 'M3', 'P5'] });
    const rng = seeded(3);
    let m3 = 0;
    let total = 0;
    let prev: string | null = null;
    for (let i = 0; i < 600; i++) {
      // on ne mémorise pas la précédente pour mesurer le poids pur
      const q = drawQuestion(s, stats, null, rng);
      prev = q.key;
      total++;
      if (q.key === 'M3') m3++;
    }
    void prev;
    expect(m3 / total).toBeGreaterThan(0.6);
  });
});

describe('gammes', () => {
  const s = base({
    section: 'notes',
    noteFamily: 'scales',
    scales: ['major', 'naturalMinor', 'pentatonicMinor', 'blues'],
    direction: 'mixed',
  });
  it('joue la gamme juste, octave comprise, dans le registre, montante ou descendante', () => {
    for (const q of run(s, 300)) {
      if (q.kind !== 'scale') throw new Error('type');
      const def = SCALES[q.scaleId];
      expect(q.midis.length).toBe(def.intervals.length + 1);
      const up = q.mode === 'up' ? q.midis : [...q.midis].reverse();
      expect(up.map((m) => m - up[0]!)).toEqual([...def.intervals.map((i) => i.semitones), 12]);
      for (const m of q.midis) {
        expect(m).toBeGreaterThanOrEqual(EAR_LOW);
        expect(m).toBeLessThanOrEqual(EAR_HIGH);
      }
      if (q.mode === 'up') expect(pitchClass(q.root)).toBe(q.midis[0]! % 12);
      else expect(pitchClass(q.root)).toBe(q.midis[q.midis.length - 1]! % 12);
      expect(q.names.length).toBe(q.midis.length);
      q.names.forEach((n, i) => expect(pitchClass(n)).toBe(q.midis[i]! % 12));
    }
  });
  it('orthographe sans double altération en tirage libre, y compris pour les modes (expert)', () => {
    const all = base({ section: 'notes', noteFamily: 'scales', scales: allowedIds('scales', true) as never, direction: 'up' });
    for (const q of run(all, 400)) {
      if (q.kind !== 'scale') throw new Error('type');
      for (const n of q.names) expect(Math.abs(n.accidental)).toBeLessThanOrEqual(1);
    }
  });
  it('fa dièse majeur contient bien Mi dièse (orthographe de la théorie)', () => {
    const q = run(
      base({ section: 'notes', noteFamily: 'scales', scales: ['major', 'naturalMinor'], rootMode: 'fixed', fixedPc: 6, direction: 'up' }),
      40,
    ).filter((x) => x.kind === 'scale' && x.scaleId === 'major')[0]!;
    if (q.kind !== 'scale') throw new Error('type');
    expect(q.names.map((n) => formatNote(n, 'en'))).toContain('E♯');
    expect(scaleTones(q.root, SCALES.major).length).toBe(7);
  });
  it('« ensemble » est ramené à montant pour les gammes', () => {
    for (const q of run({ ...s, direction: 'together' }, 50)) if (q.kind === 'scale') expect(q.mode).toBe('up');
  });
});

describe('accords', () => {
  const types = allowedIds('chords', true) as never;
  it('tire les types activés, jamais deux fois de suite, avec des notes justes pour les 12 fondamentales', () => {
    const s = base({ section: 'chords', chordFamily: 'chords', chordTypes: types, direction: 'mixed' });
    const seen = new Set<number>();
    const qs = run(s, 600);
    qs.forEach((q, i) => {
      if (q.kind !== 'chord') throw new Error('type');
      expect(types).toContain(q.type);
      if (i > 0) expect(q.key).not.toBe(qs[i - 1]!.key);
      seen.add(pitchClass(q.root));
      const pcs = new Set(q.midis.map((m) => m % 12));
      for (const n of chordNotes(q.root, CHORD_TYPES[q.type]).slice(0, 2)) expect(pcs.has(pitchClass(n))).toBe(true);
      for (const n of q.names) expect(Math.abs(n.accidental)).toBeLessThanOrEqual(1);
      for (const m of q.midis) {
        expect(m).toBeGreaterThanOrEqual(40);
        expect(m).toBeLessThanOrEqual(88);
      }
      expect([...q.midis].sort((a, b) => a - b)).toEqual(q.midis);
      expect(q.board.length).toBe(q.midis.length);
      for (const b of q.board) expect(midiAt(b.pos.string, b.pos.fret)).toBe(b.midi);
    });
    expect(seen.size).toBeGreaterThanOrEqual(10);
  });
  it('fondamentale fixe respectée', () => {
    const s = base({ section: 'chords', chordFamily: 'chords', rootMode: 'fixed', fixedPc: 4 });
    for (const q of run(s, 100)) if (q.kind === 'chord') expect(pitchClass(q.root)).toBe(4);
  });
});

describe('progressions', () => {
  it('les identifiants et les suites de chiffres sont uniques', () => {
    const ids = REC_PROGRESSIONS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    const names = REC_PROGRESSIONS.map((p) => p.mode + p.name);
    expect(new Set(names).size).toBe(names.length);
  });
  it("les tonalités proposées n'ont pas de double altération", () => {
    for (const mode of ['major', 'minor'] as const) {
      expect(usableKeys(mode).length).toBeGreaterThanOrEqual(8);
      for (const k of usableKeys(mode)) for (const c of diatonicChords(k, mode)) expect(Math.abs(c.root.accidental)).toBeLessThanOrEqual(1);
    }
    expect(formatNote(resolveKey(1, 'minor'), 'en')).not.toBe('D♭');
  });
  it('génère les accords de la bonne tonalité, bien orthographiés, avec les chiffres romains attendus', () => {
    const s = base({ section: 'chords', chordFamily: 'progressions', progressions: REC_PROGRESSIONS.map((p) => p.id) });
    const qs = run(s, 300);
    for (const q of qs) {
      if (q.kind !== 'progression') throw new Error('type');
      const prog = REC_PROGRESSIONS.find((p) => p.id === q.progId)!;
      const diatonic = diatonicChords(q.keyRoot, prog.mode);
      expect(q.chords.length).toBe(prog.degrees.length);
      expect(q.romans.length).toBe(prog.degrees.length);
      q.chords.forEach((c, i) => {
        expect(c.root).toEqual(diatonic[prog.degrees[i]!]!.root);
        expect(Math.abs(c.root.accidental)).toBeLessThanOrEqual(1);
        const pcs = new Set(c.midis.map((m) => m % 12));
        expect(pcs.has(pitchClass(c.root))).toBe(true);
        for (const m of c.midis) {
          expect(m).toBeGreaterThanOrEqual(40);
          expect(m).toBeLessThanOrEqual(88);
        }
      });
      expect(pitchClass(q.keyRoot)).toBe(q.cue[0]! % 12);
    }
  });
  it('exemples connus : I–V–vi–IV en Sol majeur et i–VII–VI–V en La mineur', () => {
    const pop = REC_PROGRESSIONS.find((p) => p.id === 'pop')!;
    expect(pop.name).toBe('I – V – vi – IV');
    const s = base({ section: 'chords', chordFamily: 'progressions', progressions: ['pop', 'three'], rootMode: 'fixed', fixedPc: 7 });
    const q = run(s, 20).find((x) => x.kind === 'progression' && x.progId === 'pop')!;
    if (q.kind !== 'progression') throw new Error('type');
    expect(q.chords.map((c) => formatNote(c.root, 'en') + CHORD_TYPES[c.type].suffix)).toEqual(['G', 'D', 'Em', 'C']);
    const s2 = base({
      section: 'chords',
      chordFamily: 'progressions',
      progressions: ['andalusian', 'minor-pop'],
      rootMode: 'fixed',
      fixedPc: 9,
    });
    const a = run(s2, 20).find((x) => x.kind === 'progression' && x.progId === 'andalusian')!;
    if (a.kind !== 'progression') throw new Error('type');
    expect(a.romans).toEqual(['i', 'VII', 'VI', 'V']);
    expect(a.chords.map((c) => formatNote(c.root, 'en') + CHORD_TYPES[c.type].suffix)).toEqual(['Am', 'G', 'F', 'E']);
  });
  it('aucune répétition consécutive', () => {
    const s = base({ section: 'chords', chordFamily: 'progressions' });
    const qs = run(s, 200);
    qs.forEach((q, i) => i > 0 && expect(q.key).not.toBe(qs[i - 1]!.key));
  });
});

describe('propositions de réponse', () => {
  const families: RecognizeSettings[] = [
    base({ intervals: allowedIds('intervals', false) }),
    base({ section: 'notes', noteFamily: 'scales', scales: allowedIds('scales', true) as never }),
    base({ section: 'chords', chordFamily: 'chords', chordTypes: allowedIds('chords', true) as never }),
    base({ section: 'chords', chordFamily: 'progressions' }),
    base({ section: 'chords', chordFamily: 'progressions', progressions: ['three', 'pop'] }),
  ];
  for (const [i, s] of families.entries()) {
    it(`famille ${i} : contient la bonne réponse, sans doublon, bon nombre, issues des types activés`, () => {
      for (const choices of [2, 3, 4, 6]) {
        const st = { ...s, choices };
        for (const q of run(st, 60, 11 + choices)) {
          const ch = buildChoices(q, st, seeded(5));
          expect(ch).toContain(q.key);
          expect(new Set(ch).size).toBe(ch.length);
          expect(ch.length).toBe(Math.min(choices, Math.max(poolOf(st).length, q.kind === 'progression' ? choices : 0)) || ch.length);
          if (q.kind !== 'progression') for (const id of ch) expect(poolOf(st)).toContain(id);
          else for (const id of ch) expect(REC_PROGRESSIONS.find((p) => p.id === id)!.mode).toBe(q.keyMode);
          const order = canonicalOrder(st.section === 'notes' ? st.noteFamily : st.chordFamily);
          expect([...ch].sort((a, b) => order.indexOf(a) - order.indexOf(b))).toEqual(ch);
        }
      }
    });
  }
  it('le nombre de choix est limité par le nombre de types activés', () => {
    const s = base({ intervals: ['m3', 'M3', 'P5'], choices: 6 });
    const q = run(s, 1)[0]!;
    expect(buildChoices(q, s).length).toBe(3);
  });
});

describe('degrés romains', () => {
  it('valide case par case, cases vides fausses', () => {
    expect(checkDegrees(['I', 'IV', 'V', 'I'], ['I', 'IV', 'V', 'I'])).toEqual([true, true, true, true]);
    expect(checkDegrees(['I', 'iv', null, 'I'], ['I', 'IV', 'V', 'I'])).toEqual([true, false, false, true]);
    expect(checkDegrees([], ['i', 'VI'])).toEqual([false, false]);
    expect(checkDegrees([' vi ', 'ii°'], ['vi', 'ii°'])).toEqual([true, true]);
    expect(checkDegrees(['iio'], ['ii°'])).toEqual([true]);
  });
  it('la palette contient les sept degrés et les accords hors gamme du catalogue', () => {
    const major = degreePalette('major');
    expect(major).toEqual(expect.arrayContaining(['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']));
    const minor = degreePalette('minor');
    expect(minor).toEqual(expect.arrayContaining(['i', 'III', 'iv', 'v', 'VI', 'VII', 'V']));
    for (const p of REC_PROGRESSIONS) {
      const pal = degreePalette(p.mode);
      for (const r of p.name.split(' – ')) expect(pal).toContain(r);
    }
  });
});

describe('plan de lecture', () => {
  it('intervalles : deux temps en mélodique, un seul en harmonique', () => {
    const [m, h] = [base({ intervals: ['m3', 'M3'], direction: 'up' }), base({ intervals: ['m3', 'M3'], direction: 'together' })].map((s) =>
      planFor(run(s, 1)[0]!),
    );
    expect(m!.events.map((e) => e.midis.length)).toEqual([1, 1]);
    expect(h!.events.length).toBe(1);
    expect(h!.events[0]!.midis.length).toBe(2);
    expect(m!.durationMs).toBeGreaterThan(m!.events[1]!.atMs);
  });
  it('gammes : une note par pas, temps croissants', () => {
    const q = run(base({ section: 'notes', noteFamily: 'scales' }), 1)[0]!;
    const p = planFor(q);
    if (q.kind !== 'scale') throw new Error('type');
    expect(p.events.length).toBe(q.midis.length);
    p.events.forEach((e, i) => i > 0 && expect(e.atMs).toBeGreaterThan(p.events[i - 1]!.atMs));
  });
  it('accords : plaqué = un événement ; arpège descendant = notes de la plus aiguë à la plus grave', () => {
    const s = base({ section: 'chords', chordFamily: 'chords' });
    const q = run({ ...s, direction: 'together' }, 1)[0]!;
    expect(planFor(q).events.length).toBe(1);
    const d = run({ ...s, direction: 'down' }, 1)[0]!;
    const midis = planFor(d).events.map((e) => e.midis[0]!);
    expect(midis).toEqual([...midis].sort((a, b) => b - a));
  });
  it("progression : repère d'abord s'il est demandé, chaque accord a son numéro de case", () => {
    const q = run(base({ section: 'chords', chordFamily: 'progressions' }), 1)[0]!;
    if (q.kind !== 'progression') throw new Error('type');
    const withCue = planFor(q, { keyCue: true });
    const without = planFor(q, { keyCue: false });
    expect(withCue.events[0]!.cue).toBe(true);
    expect(withCue.events.length).toBe(without.events.length + 1);
    expect(without.events[0]!.atMs).toBe(0);
    expect(withCue.events.filter((e) => e.slot !== undefined).map((e) => e.slot)).toEqual(q.chords.map((_, i) => i));
  });
});

describe('manche et score', () => {
  it('placeOnFretboard donne des positions justes entre les frettes 0 et 12', () => {
    for (let start = 45; start <= 60; start++) {
      const midis = Array.from({ length: 8 }, (_, i) => start + i * 2 - (i > 3 ? 1 : 0));
      for (const b of placeOnFretboard(midis)) {
        expect(midiAt(b.pos.string, b.pos.fret)).toBe(b.midi);
        expect(b.pos.fret).toBeLessThanOrEqual(12);
      }
    }
  });
  it('série, meilleure série et pourcentage', () => {
    let sc = emptyScore(3);
    expect(successPercent(sc)).toBeNull();
    sc = applyResult(sc, true);
    sc = applyResult(sc, true);
    sc = applyResult(sc, false);
    sc = applyResult(sc, true);
    expect(sc).toEqual({ asked: 4, correct: 3, streak: 1, best: 3 });
    expect(successPercent(sc)).toBe(75);
    for (let i = 0; i < 5; i++) sc = applyResult(sc, true);
    expect(sc.best).toBe(6);
  });
  it('morceau-repère : uniquement ceux des fiches', () => {
    const l = lessonById('M2');
    expect(exampleFor(l, 'down')).toEqual({ title: 'Mary Had a Little Lamb', direction: 'down' });
    expect(exampleFor(l, 'together')?.title).toBe('Frère Jacques');
    expect(exampleFor({ ...l, examples: [] }, 'up')).toBeNull();
  });
});
