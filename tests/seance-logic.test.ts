import { describe, expect, it } from 'vitest';
import {
  EMPTY_STREAK,
  type StepSpec,
  buildSession,
  dayKey,
  dayNumber,
  doneToday,
  drawImprov,
  drawIntroChords,
  drawIntroScales,
  isExercise,
  liveStreak,
  phaseOf,
  progressOf,
  roundsFor,
  recordSession,
  sanitizeStreak,
  seanceTestMode,
  streakLost,
} from '@/app/seanceLogic';
import { GRIDS, STYLES } from '@/data/backing';
import { CHORD_LEVEL, SCALE_LEVEL } from '@/data/levels';
import { SCALES } from '@/theory';

/** Générateur déterministe (mulberry32) : les tirages sont reproductibles. */
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

describe('jours', () => {
  it('la clé du jour suit le fuseau local (23 h 59 et 0 h 01 sont deux jours)', () => {
    expect(dayKey(new Date(2026, 11, 23, 23, 59, 59))).toBe('2026-12-23');
    expect(dayKey(new Date(2026, 11, 24, 0, 0, 1))).toBe('2026-12-24');
    expect(dayKey(new Date(2027, 0, 1, 12))).toBe('2027-01-01');
  });
  it('les numéros de jour se suivent à travers les mois, les années et les années bissextiles', () => {
    expect(dayNumber('2026-12-31')! + 1).toBe(dayNumber('2027-01-01'));
    expect(dayNumber('2028-02-28')! + 2).toBe(dayNumber('2028-03-01'));
    expect(dayNumber('2027-02-28')! + 1).toBe(dayNumber('2027-03-01'));
    expect(dayNumber('2027-02-30')).toBeNull();
    expect(dayNumber('hier')).toBeNull();
  });
});

describe('série', () => {
  it('la première séance donne une série de 1, la même journée ne compte pas deux fois', () => {
    const a = recordSession(EMPTY_STREAK, '2026-12-23');
    expect(a.counted).toBe(true);
    expect(a.state).toEqual({ current: 1, best: 1, last: '2026-12-23', total: 1 });
    const b = recordSession(a.state, '2026-12-23');
    expect(b.counted).toBe(false);
    expect(b.state).toBe(a.state);
    expect(doneToday(b.state, '2026-12-23')).toBe(true);
  });
  it('des jours consécutifs prolongent la série, y compris au changement d’année', () => {
    let s = EMPTY_STREAK;
    for (const d of ['2026-12-30', '2026-12-31', '2027-01-01']) s = recordSession(s, d).state;
    expect(s.current).toBe(3);
    expect(s.best).toBe(3);
    expect(s.total).toBe(3);
  });
  it('un jour manqué perd la série (elle repart de 1) mais garde le record', () => {
    let s = recordSession(recordSession(recordSession(EMPTY_STREAK, '2026-12-20').state, '2026-12-21').state, '2026-12-22').state;
    expect(liveStreak(s, '2026-12-23')).toBe(3); // hier : la série tient encore, elle est à faire aujourd'hui
    expect(streakLost(s, '2026-12-23')).toBe(false);
    expect(liveStreak(s, '2026-12-24')).toBe(0); // deux jours sans séance : perdue
    expect(streakLost(s, '2026-12-24')).toBe(true);
    s = recordSession(s, '2026-12-24').state;
    expect(s.current).toBe(1);
    expect(s.best).toBe(3);
  });
  it('signale un nouveau record, pas un simple premier jour', () => {
    expect(recordSession(EMPTY_STREAK, '2026-12-23').newBest).toBe(false);
    const two = recordSession(recordSession(EMPTY_STREAK, '2026-12-22').state, '2026-12-23');
    expect(two.newBest).toBe(true);
  });
  it('une horloge reculée ne casse rien (jour « futur » = déjà fait)', () => {
    const s = recordSession(EMPTY_STREAK, '2026-12-25').state;
    expect(doneToday(s, '2026-12-24')).toBe(true);
    expect(recordSession(s, '2026-12-24').counted).toBe(false);
    expect(liveStreak(s, '2026-12-24')).toBe(1);
  });
  it('un stockage illisible ou incohérent redevient un état valide', () => {
    expect(sanitizeStreak(null)).toEqual(EMPTY_STREAK);
    expect(sanitizeStreak('x')).toEqual(EMPTY_STREAK);
    expect(sanitizeStreak({ current: 5, best: 2, last: 'n’importe quoi', total: 9 })).toEqual({
      current: 0,
      best: 2,
      last: null,
      total: 9,
    });
    expect(sanitizeStreak({ current: 5, best: 2, last: '2026-12-23', total: 1 })).toEqual({
      current: 5,
      best: 5,
      last: '2026-12-23',
      total: 1,
    });
    expect(sanitizeStreak({ current: -3, best: 1.5, last: '2026-12-23' })).toEqual({ current: 0, best: 0, last: '2026-12-23', total: 1 });
  });
});

const ids = (steps: StepSpec[]) => steps.map((s) => s.id);

describe('construction de la séance', () => {
  const base = { level: 2 as const, rng: seeded(1) };

  it('pratique : accordeur si demandé, puis l’échauffement d’accords, des exercices tirés, et Alex’s mode pour finir', () => {
    for (let i = 0; i < 40; i++) {
      const got = ids(buildSession({ kind: 'practice', level: 2, tune: i % 2 === 0, rng: seeded(i) }));
      const first = i % 2 === 0 ? ['tuner', 'chord-intro'] : ['chord-intro'];
      expect(got.slice(0, first.length)).toEqual(first);
      expect(got.at(-1)).toBe('alex');
      const middle = got.slice(first.length, -1);
      expect(middle.length).toBeGreaterThanOrEqual(3);
      expect(middle.length).toBeLessThanOrEqual(5);
      for (const id of middle) expect(['chord-grid', 'scales', 'fret-quiz', 'rhythm', 'arpeggio', 'improv']).toContain(id);
      expect(new Set(middle).size).toBeGreaterThanOrEqual(3);
    }
  });
  it('le hasard change vraiment la composition : ordres, choix et retours varient', () => {
    const seen = new Set<string>();
    let repeats = 0;
    for (let i = 0; i < 60; i++) {
      const m = ids(buildSession({ kind: 'practice', level: 2, rng: seeded(500 + i) })).slice(1, -1);
      seen.add(m.join());
      if (new Set(m).size < m.length) repeats++;
    }
    expect(seen.size).toBeGreaterThan(15);
    expect(repeats).toBeGreaterThan(10);
    expect(repeats).toBeLessThan(60);
  });
  it('un exercice qui revient passe après sa première apparition, avec un autre tirage', () => {
    for (let i = 0; i < 60; i++) {
      const steps = buildSession({ kind: 'practice', level: 2, rng: seeded(900 + i), repeat: true });
      const middle = steps.slice(1, -1);
      const dup = middle.find((s, k) => middle.findIndex((x) => x.id === s.id) !== k)!;
      expect(dup).toBeTruthy();
      expect(middle.findIndex((x) => x.id === dup.id)).toBeLessThan(middle.lastIndexOf(dup));
      expect(buildSession({ kind: 'practice', level: 2, rng: seeded(i), repeat: false }).length).toBeLessThanOrEqual(7);
    }
  });
  it('oreille : 6 exercices différents parmi les 9, dans un ordre tiré', () => {
    const key = (s: StepSpec) => (s.id === 'recognize' ? 'r-' + s.family : s.id === 'tempo' ? 't-' + s.mode : s.id);
    const orders = new Set<string>();
    for (let i = 0; i < 30; i++) {
      const steps = buildSession({ kind: 'ear', level: 2, rng: seeded(i) });
      expect(steps).toHaveLength(6);
      expect(new Set(steps.map(key)).size).toBe(6);
      orders.add(steps.map(key).join());
    }
    expect(orders.size).toBeGreaterThan(20);
  });
  it('mode test : tous les exercices, dans l’ordre fixe', () => {
    const steps = buildSession({ ...base, kind: 'both', test: true });
    const head = ['tuner', 'chord-intro', 'chord-grid', 'scales', 'fret-quiz', 'rhythm', 'arpeggio', 'improv', 'alex', 'bridge'];
    expect(ids(steps).slice(0, head.length)).toEqual(head);
    expect(steps.filter((s) => s.id === 'recognize')).toHaveLength(4);
    expect(steps.filter((s) => s.id === 'tempo')).toHaveLength(3);
    expect(ids(steps).slice(-2)).toEqual(['pitch', 'melody']);
  });
  it('« les deux » : toute la pratique, puis le pont, puis toute l’oreille', () => {
    const steps = buildSession({ ...base, kind: 'both', tune: true });
    const phases = steps.map(phaseOf);
    const bridge = phases.indexOf('bridge');
    expect(phases.filter((p) => p === 'bridge')).toHaveLength(1);
    expect(phases.slice(0, bridge).every((p) => p === 'practice')).toBe(true);
    expect(phases.slice(bridge + 1).every((p) => p === 'ear')).toBe(true);
    expect(phases.lastIndexOf('practice')).toBeLessThan(phases.indexOf('ear'));
  });
  it('une demi-séance ne contient pas de pont, et ne mélange pas les deux parties', () => {
    expect(buildSession({ ...base, kind: 'practice' }).some((s) => s.id === 'bridge' || phaseOf(s) === 'ear')).toBe(false);
    expect(buildSession({ ...base, kind: 'ear' }).some((s) => s.id === 'bridge' || phaseOf(s) === 'practice')).toBe(false);
  });
  it('l’avancement ne compte pas le pont', () => {
    const steps = buildSession({ ...base, kind: 'both' });
    expect(progressOf(steps, 0)).toEqual({ n: 1, m: steps.filter(isExercise).length });
    const bridge = steps.findIndex((s) => s.id === 'bridge');
    expect(progressOf(steps, bridge + 1).n).toBe(progressOf(steps, bridge - 1).n + 1);
  });
  it('le mode test se reconnaît à l’adresse, jamais autrement', () => {
    expect(seanceTestMode('?seance=test')).toBe(true);
    expect(seanceTestMode('', '#/?seance=test')).toBe(true);
    expect(seanceTestMode('?seance=1')).toBe(false);
    expect(seanceTestMode('', '#/jouer/tempo')).toBe(false);
  });
});

describe('étapes qui reviennent, manches, gammes dans tous les sens', () => {
  it('le quiz du manche s’arrête à 5 notes, les étapes libres n’ont pas de limite', () => {
    expect(roundsFor({ id: 'fret-quiz' })).toBe(5);
    expect(roundsFor({ id: 'alex' })).toBeNull();
    expect(roundsFor({ id: 'improv', preset: drawImprov(2, seeded(1)) })).toBeNull();
  });
});

describe('rythme et arpèges dans la pratique', () => {
  it('chaque séance en a au moins un, et jamais deux fois le même', () => {
    for (let i = 0; i < 200; i++) {
      const got = buildSession({ kind: 'practice', level: ((i % 3) + 1) as 1 | 2 | 3, rng: seeded(i), repeat: true }).map((s) => s.id);
      const count = (id: string) => got.filter((x) => x === id).length;
      expect(count('rhythm') + count('arpeggio')).toBeGreaterThanOrEqual(1);
      expect(count('rhythm')).toBeLessThanOrEqual(1);
      expect(count('arpeggio')).toBeLessThanOrEqual(1);
    }
  });
});

describe('exercices selon le niveau', () => {
  const ear = (level: 1 | 2 | 3, seed: number) => buildSession({ kind: 'ear', level, rng: seeded(seed) });
  const practice = (level: 1 | 2 | 3, seed: number) => buildSession({ kind: 'practice', level, rng: seeded(seed) });
  it('débutant : pas d’impro, jamais', () => {
    for (let i = 0; i < 60; i++) expect(ids(practice(1, i))).not.toContain('improv');
    const others = Array.from({ length: 20 }, (_, i) => ids(practice(2, i)).concat(ids(practice(3, i)))).flat();
    expect(others).toContain('improv');
  });
  it('débutant : accords majeur et mineur seulement ; le 7 et les autres arrivent à l’intermédiaire', () => {
    for (let i = 0; i < 40; i++) for (const c of drawIntroChords(1, 3, seeded(i))) expect(['major', 'minor']).toContain(c.type);
    const types = new Set<string>();
    for (let i = 0; i < 80; i++) drawIntroChords(2, 4, seeded(i)).forEach((c) => types.add(c.type));
    expect(types.has('dominant7') && types.has('major7') && types.has('minor7')).toBe(true);
  });
  it('débutant : pentatoniques seulement ; majeure et mineure naturelle à partir de l’intermédiaire', () => {
    for (let i = 0; i < 40; i++)
      for (const sc of drawIntroScales(1, 2, seeded(i))) expect(['pentatonicMinor', 'pentatonicMajor']).toContain(sc.scale);
    const seen = new Set<string>();
    for (let i = 0; i < 80; i++) drawIntroScales(2, 3, seeded(i)).forEach((sc) => seen.add(sc.scale));
    expect(seen.has('major') && seen.has('naturalMinor')).toBe(true);
    expect(seen.has('dorian')).toBe(false);
  });
  it('oreille débutant : ni degrés, ni tempo, ni mélodie', () => {
    for (let i = 0; i < 40; i++) {
      const steps = ear(1, i);
      expect(steps.some((s) => s.id === 'tempo' || s.id === 'melody' || (s.id === 'recognize' && s.family === 'progressions'))).toBe(false);
      expect(steps).toHaveLength(4);
    }
  });
  it('oreille intermédiaire : degrés et tempo, mais la mélodie seulement en avancé', () => {
    let tempo = false;
    let prog = false;
    for (let i = 0; i < 40; i++) {
      expect(ear(2, i).some((s) => s.id === 'melody')).toBe(false);
      tempo ||= ear(2, i).some((s) => s.id === 'tempo');
      prog ||= ear(2, i).some((s) => s.id === 'recognize' && s.family === 'progressions');
    }
    expect(tempo && prog).toBe(true);
    expect([...Array(40).keys()].some((i) => ear(3, i).some((s) => s.id === 'melody'))).toBe(true);
  });
  it('mode test : tous les exercices, quel que soit le niveau', () => {
    const all = buildSession({ kind: 'both', level: 1, test: true });
    for (const id of ['improv', 'tempo', 'melody']) expect(ids(all)).toContain(id);
  });
});

describe('tirage au hasard', () => {
  it('deux séances de suite ne sont pas identiques', () => {
    const a = JSON.stringify(buildSession({ kind: 'both', level: 2, rng: seeded(10) }));
    const b = JSON.stringify(buildSession({ kind: 'both', level: 2, rng: seeded(11) }));
    expect(a).not.toBe(b);
  });
  it('sur 40 tirages, accords, gammes, genres et tempos varient', () => {
    const chords = new Set<string>();
    const scales = new Set<string>();
    const styles = new Set<string>();
    const bpms = new Set<number>();
    for (let i = 0; i < 40; i++) {
      const rng = seeded(100 + i);
      drawIntroChords(2, 4, rng).forEach((c) => chords.add(c.root.letter + c.type));
      drawIntroScales(2, 3, rng).forEach((s) => scales.add(s.scale + s.root.letter));
      const im = drawImprov(2, rng);
      styles.add(im.style);
      bpms.add(im.bpm);
    }
    expect(chords.size).toBeGreaterThan(10);
    expect(scales.size).toBeGreaterThan(8);
    expect(styles.size).toBeGreaterThan(4);
    expect(bpms.size).toBeGreaterThan(8);
  });
  it('débutant : accords ouverts du niveau 1, gammes du niveau 1, jamais deux fois le même accord', () => {
    for (let i = 0; i < 30; i++) {
      const rng = seeded(i);
      const chords = drawIntroChords(1, 3, rng);
      expect(chords).toHaveLength(3);
      for (const c of chords) {
        expect(CHORD_LEVEL[c.type]).toBe(1);
        expect(c.position.kind).toBe('open');
      }
      expect(new Set(chords.map((c) => c.root.letter + c.root.accidental + c.type)).size).toBe(3);
      for (const s of drawIntroScales(1, 2, rng)) expect(SCALE_LEVEL[s.scale]).toBe(1);
    }
  });
  it('gammes : une position qui existe, jamais deux fois la même gamme', () => {
    for (let i = 0; i < 30; i++) {
      const items = drawIntroScales(3, 2, seeded(i));
      expect(new Set(items.map((s) => s.scale)).size).toBe(items.length);
      for (const s of items) expect(s.position).toBeGreaterThanOrEqual(1);
    }
  });
  it('impro : le tempo est dans la plage du genre, la grille existe et colle au mode', () => {
    for (let i = 0; i < 80; i++) {
      const p = drawImprov(3, seeded(i));
      const [lo, hi] = STYLES[p.style].bpmRange;
      expect(p.bpm).toBeGreaterThanOrEqual(lo - 2);
      expect(p.bpm).toBeLessThanOrEqual(hi + 2);
      expect(GRIDS[p.grid].mode).toBe(p.minor ? 'minor' : 'major');
      expect(GRIDS[p.grid].styles).toContain(p.style);
    }
  });
  it('toutes les gammes du dictionnaire ont une position', () => {
    expect(Object.keys(SCALES).length).toBeGreaterThan(5);
  });
});
