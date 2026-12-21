import { describe, expect, it } from 'vitest';
import { PICKING_EXERCISES } from '@/data/exercises/picking';
import { type Exercise, type TechniqueId, validateExercise } from '@/data/exercises/types';
import { scheduleTab } from '@/data/tablature';
import { midiAt } from '@/theory';

const D = '↓';
const U = '↑';
const of = (t: TechniqueId) => PICKING_EXERCISES.filter((e) => e.technique === t);
const byId = (id: string): Exercise => {
  const e = PICKING_EXERCISES.find((x) => x.id === id);
  if (!e) throw new Error(`exercice introuvable : ${id}`);
  return e;
};
const notes = (e: Exercise) => e.steps.map((s) => s.notes[0]!);
const midis = (e: Exercise) => notes(e).map((n) => midiAt(n.string, n.fret));
const picks = (e: Exercise) => e.steps.map((s) => s.above);
const frets = (e: Exercise) => notes(e).map((n) => n.fret);
const strings = (e: Exercise) => notes(e).map((n) => n.string);
const totalBeats = (e: Exercise) => e.steps.reduce((t, s) => t + (s.beats ?? 1), 0);
/** Vitesse de la plus petite subdivision, en notes par minute à l'objectif. */
const speed = (e: Exercise) => e.bpm.target / Math.min(...e.steps.map((s) => s.beats ?? 1));
const average = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
/** Hauteurs successives, en fusionnant les répétitions d'une même note (tremolo). */
const runs = (e: Exercise): { midi: number; length: number }[] => {
  const out: { midi: number; length: number }[] = [];
  for (const m of midis(e)) {
    const last = out[out.length - 1];
    if (last && last.midi === m) last.length++;
    else out.push({ midi: m, length: 1 });
  }
  return out;
};

describe('exercices de médiator : cohérence générale', () => {
  it('chaque technique compte de 6 à 12 exercices, répartis sur plusieurs niveaux', () => {
    for (const t of ['picking', 'economy', 'tremolo'] as const) {
      const list = of(t);
      expect(list.length, t).toBeGreaterThanOrEqual(6);
      expect(list.length, t).toBeLessThanOrEqual(12);
      expect(new Set(list.map((e) => e.level)).size, t).toBe(3);
      for (const e of list) expect(e.id.startsWith(`${t}-`), e.id).toBe(true);
    }
    expect(PICKING_EXERCISES.every((e) => ['picking', 'economy', 'tremolo'].includes(e.technique))).toBe(true);
  });
  it('identifiants uniques, exercices valides et jouables', () => {
    expect(new Set(PICKING_EXERCISES.map((e) => e.id)).size).toBe(PICKING_EXERCISES.length);
    for (const e of PICKING_EXERCISES) {
      expect(validateExercise(e), e.id).toEqual([]);
      expect(scheduleTab(e.steps, e.bpm.start).length, e.id).toBe(e.steps.length);
      expect(e.how.length, e.id).toBeLessThanOrEqual(5);
      expect(e.tips?.length ?? 0, e.id).toBeGreaterThanOrEqual(1);
      expect(e.tips!.length, e.id).toBeLessThanOrEqual(3);
    }
  });
  it('une note par colonne, ↓ ou ↑ au-dessus de chacune', () => {
    for (const e of PICKING_EXERCISES) {
      for (const s of e.steps) {
        expect(s.notes, e.id).toHaveLength(1);
        expect([D, U], e.id).toContain(s.above);
      }
    }
  });
  it('mesures complètes : la durée totale est un nombre entier de mesures (de 3 ou de 4 temps)', () => {
    for (const e of PICKING_EXERCISES) {
      const t = totalBeats(e);
      expect(
        t % 4 < 1e-6 || Math.abs((t % 4) - 4) < 1e-6 || Math.abs(t % 3) < 1e-6 || Math.abs((t % 3) - 3) < 1e-6,
        `${e.id} (${t} temps)`,
      ).toBe(true);
      for (const b of e.bars ?? []) {
        const before = e.steps.slice(0, b).reduce((a, s) => a + (s.beats ?? 1), 0);
        expect(Math.abs(before - Math.round(before)), `${e.id} barre ${b}`).toBeLessThan(1e-6);
      }
    }
  });
  it('doigts cohérents : corde à vide sans doigt, note appuyée avec un doigt, même case = même doigt', () => {
    for (const e of PICKING_EXERCISES) {
      const seen = new Map<string, string>();
      notes(e).forEach((n, i) => {
        const f = e.fingers![i]!;
        expect(f === '', `${e.id} col ${i}`).toBe(n.fret === 0);
        const key = `${n.string}-${n.fret}`;
        expect(seen.get(key) ?? f, `${e.id} ${key}`).toBe(f);
        seen.set(key, f);
      });
    }
  });
  it('en position fixe, une même frette est toujours tenue par le même doigt (sauf accords et extensions annoncés)', () => {
    const CHORD_SHAPES = new Set([
      'tremolo-arpeggio-a-minor',
      'tremolo-arpeggio-e-minor-sextuplets',
      'economy-g-arpeggio-two-strings-up',
      'economy-g-arpeggio-two-strings-down',
      'economy-a-minor-triad-three-strings',
      'economy-g-major-three-per-string-sixteenths', // extension de l'index entre les cordes 5 et 4
    ]);
    for (const e of PICKING_EXERCISES) {
      if (CHORD_SHAPES.has(e.id)) continue;
      const byFret = new Map<number, string>();
      notes(e).forEach((n, i) => {
        if (n.fret === 0) return;
        expect(byFret.get(n.fret) ?? e.fingers![i]!, `${e.id} frette ${n.fret}`).toBe(e.fingers![i]);
        byFret.set(n.fret, e.fingers![i]!);
      });
    }
  });
  it('tempos réalistes : départ < objectif, objectif ≤ 10 notes par seconde', () => {
    for (const e of PICKING_EXERCISES) {
      expect(e.bpm.start, e.id).toBeLessThan(e.bpm.target);
      expect(speed(e) / 60, e.id).toBeLessThanOrEqual(10);
      expect((speed(e) / 60) * (e.bpm.start / e.bpm.target), e.id).toBeGreaterThanOrEqual(1.9);
    }
  });
  it('progression : plus le niveau monte, plus l’objectif est rapide (en notes par minute, tous niveaux confondus)', () => {
    for (const t of ['picking', 'economy', 'tremolo'] as const) {
      const avg = [1, 2, 3].map((l) =>
        average(
          of(t)
            .filter((e) => e.level === l)
            .map(speed),
        ),
      );
      expect(avg[0]!, t).toBeLessThan(avg[1]!);
      expect(avg[1]!, t).toBeLessThan(avg[2]!);
    }
  });
});

describe('picking : coups alternés', () => {
  const SHIFTED = new Set(['picking-pedal-inside-4-3']); // annoncés comme décalés : le motif commence sur un ↑
  it('alternance stricte, sans trou, y compris d’une répétition à l’autre', () => {
    for (const e of of('picking')) {
      const p = picks(e);
      expect(p.length % 2, `${e.id} : nombre pair de notes pour que la boucle reparte du même coup`).toBe(0);
      expect(p[0], e.id).toBe(SHIFTED.has(e.id) ? U : D);
      p.forEach((x, i) => {
        if (i > 0) expect(x, `${e.id} col ${i}`).not.toBe(p[i - 1]);
      });
    }
  });
  it('le motif boucle sans répéter une note (dernière ≠ première)', () => {
    for (const e of PICKING_EXERCISES.filter((x) => new Set(midis(x)).size > 1))
      expect(midis(e)[midis(e).length - 1], e.id).not.toBe(midis(e)[0]);
  });
  it('pas de note doublée dans les permutations, ni deux doigts identiques de suite', () => {
    for (const e of of('picking').filter((x) => /chromatic|permutations|spider/.test(x.id))) {
      const f = e.fingers!;
      f.forEach((x, i) => {
        const next = f[(i + 1) % f.length]!;
        expect(x === next && x !== '', `${e.id} col ${i}`).toBe(false);
      });
    }
  });
  it('cordes à vide : toujours Sol, puis quatre notes par corde de la 6 à la 1', () => {
    expect(frets(byId('picking-open-string-eighths'))).toEqual(Array(8).fill(0));
    expect(strings(byId('picking-open-string-eighths'))).toEqual(Array(8).fill(3));
    const crossing = byId('picking-open-strings-crossing');
    expect(frets(crossing).every((f) => f === 0)).toBe(true);
    expect(strings(crossing)).toEqual([6, 5, 4, 3, 2, 1].flatMap((s) => [s, s, s, s]));
  });
  it('chromatique : un doigt par frette, 1-2-3-4 puis 1-2-3-4-3-2', () => {
    const one = byId('picking-chromatic-1234-single-string');
    expect(new Set(strings(one))).toEqual(new Set([5]));
    expect(frets(one)).toEqual(Array.from({ length: 4 }, () => [1, 2, 3, 4]).flat());
    expect(one.fingers).toEqual(frets(one).map(String));
    const two = byId('picking-chromatic-123432-two-strings');
    expect(strings(two)).toEqual([5, 6].flatMap((s) => Array(12).fill(s)));
    expect(frets(two)).toEqual(Array.from({ length: 4 }, () => [1, 2, 3, 4, 3, 2]).flat());
  });
  it('permutations : chaque groupe de quatre notes utilise exactement les doigts 1 à 4', () => {
    const e = byId('picking-permutations-1324-1423');
    const f = e.fingers!;
    expect(f.join('')).toBe('1324132414231423');
    for (let i = 0; i < f.length; i += 4) expect([...f.slice(i, i + 4)].sort()).toEqual(['1', '2', '3', '4']);
    expect(frets(e).every((x, i) => x === Number(f[i]))).toBe(true);
  });
  it('spider walk : 1-2-3-4 aux frettes 5 à 8 sur chacune des six cordes, de la 6 à la 1', () => {
    const e = byId('picking-spider-1234');
    expect(strings(e)).toEqual([6, 5, 4, 3, 2, 1].flatMap((s) => [s, s, s, s]));
    expect(frets(e)).toEqual(Array.from({ length: 6 }, () => [5, 6, 7, 8]).flat());
    expect(e.fingers!.join('')).toBe('1234'.repeat(6));
    expect(e.bars).toEqual([12]);
  });
  it('pédales : la corde grave monte de 2 à 5 et redescend, la corde aiguë reste à vide, ↓ ↑ selon outside / inside', () => {
    const cases = [
      { id: 'picking-pedal-outside-3-2', grave: 3, pedal: 2, graveFirst: D },
      { id: 'picking-pedal-inside-4-3', grave: 4, pedal: 3, graveFirst: U },
      { id: 'picking-nonadjacent-strings-5-3', grave: 5, pedal: 3, graveFirst: D },
    ];
    for (const c of cases) {
      const e = byId(c.id);
      const n = notes(e);
      n.forEach((x, i) => {
        if (i % 2 === 0) {
          expect(x.string, c.id).toBe(c.grave);
        } else {
          expect(x.string, c.id).toBe(c.pedal);
          expect(x.fret, c.id).toBe(0);
        }
      });
      expect(
        n.filter((_, i) => i % 2 === 0).map((x) => x.fret),
        c.id,
      ).toEqual([2, 3, 4, 5, 4, 3]);
      expect(picks(e)[0], c.id).toBe(c.graveFirst);
      // outside : ↓ sur la corde grave, ↑ sur la corde aiguë ; inside : l'inverse
      const graveDir = c.graveFirst;
      n.forEach((x, i) => expect(picks(e)[i], c.id).toBe(x.string === c.grave ? graveDir : graveDir === D ? U : D));
    }
    // la corde sautée de l'exercice non adjacent n'est jamais jouée
    expect(strings(byId('picking-nonadjacent-strings-5-3'))).not.toContain(4);
  });
  it('pentatonique : seulement La, Do, Ré, Mi, Sol, six cordes montantes puis descendantes', () => {
    const e = byId('picking-pentatonic-eighths');
    const classes = new Set(midis(e).map((m) => m % 12));
    expect([...classes].sort((a, b) => a - b)).toEqual([0, 2, 4, 7, 9]); // Do Ré Mi Sol La
    expect(e.steps).toHaveLength(22);
    expect(strings(e).slice(0, 12)).toEqual([6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 1, 1]);
    expect(strings(e).slice(12)).toEqual([1, 2, 2, 3, 3, 4, 4, 5, 5, 6]);
    expect(midis(e)[0]).toBe(midiAt(6, 5)); // La2
    expect(Math.max(...midis(e))).toBe(midiAt(1, 8));
    // une seule note tenue 1,5 temps, la dernière
    expect(e.steps[21]!.beats).toBeCloseTo(1.5);
    expect(e.steps.slice(0, 21).every((s) => s.beats === 0.5)).toBe(true);
  });
  it('motif musical : pentatonique La mineur, 16 doubles-croches, aucune note répétée', () => {
    const e = byId('picking-pentatonic-lick-sixteenths');
    expect(e.steps).toHaveLength(16);
    expect([...new Set(midis(e).map((m) => m % 12))].sort((a, b) => a - b)).toEqual([0, 2, 4, 7, 9]);
    midis(e).forEach((m, i) => expect(m, `col ${i}`).not.toBe(midis(e)[(i + 1) % 16]));
  });
  it('triolets : trois notes par temps, le premier coup change de sens à chaque temps', () => {
    const e = byId('picking-triplets-shifting-beat');
    expect(e.steps.every((s) => Math.abs((s.beats ?? 0) - 1 / 3) < 1e-9)).toBe(true);
    expect(totalBeats(e)).toBeCloseTo(4);
    expect(picks(e).filter((_, i) => i % 3 === 0)).toEqual([D, U, D, U]);
  });
});

/** Règle de l'économie, réécrite indépendamment du générateur de données. */
const ECO_MODE: Record<string, 'up' | 'down' | 'both' | 'none'> = {
  'economy-g-major-two-strings-up': 'up',
  'economy-g-major-two-strings-down': 'down',
  'economy-even-notes-per-string': 'up',
  'economy-scale-up-down-mix': 'up',
  'economy-three-notes-three-strings': 'up',
  'economy-g-arpeggio-two-strings-up': 'up',
  'economy-g-arpeggio-two-strings-down': 'down',
  'economy-a-minor-triad-three-strings': 'both',
  'economy-g-major-three-per-string-sixteenths': 'up',
};

describe('economy : économie de médiator', () => {
  it('chaque exercice a une règle déclarée dans ce test', () => {
    expect(
      of('economy')
        .map((e) => e.id)
        .sort(),
    ).toEqual(Object.keys(ECO_MODE).sort());
  });
  it('même corde : on alterne ; changement de corde : on garde le sens du geste quand il mène à la nouvelle corde', () => {
    for (const e of of('economy')) {
      const p = picks(e);
      const s = strings(e);
      const mode = ECO_MODE[e.id]!;
      for (let i = 0; i < p.length; i++) {
        const j = (i + 1) % p.length; // la boucle compte aussi
        const flip = p[i] === D ? U : D;
        let expected: string = flip;
        if (s[j] !== s[i]) {
          const towardTreble = s[j]! < s[i]!;
          if (towardTreble && p[i] === D && (mode === 'up' || mode === 'both')) expected = D;
          if (!towardTreble && p[i] === U && (mode === 'down' || mode === 'both')) expected = U;
        }
        expect(p[j], `${e.id} : ${i} → ${j}`).toBe(expected);
      }
    }
  });
  it('l’économie est réellement utilisée dans le sens annoncé (deux coups de suite, un seul sens)', () => {
    for (const e of of('economy')) {
      const p = picks(e);
      const s = strings(e);
      let upEco = 0;
      let downEco = 0;
      for (let i = 0; i < p.length; i++) {
        const j = (i + 1) % p.length;
        if (s[j] !== s[i] && p[j] === p[i]) {
          if (s[j]! < s[i]!) upEco++;
          else downEco++;
        }
      }
      const mode = ECO_MODE[e.id]!;
      if (e.id === 'economy-even-notes-per-string') {
        // nombre pair de notes par corde : l'alternance stricte suffit, aucun double coup, hors boucle
        expect(
          p.slice(1).every((x, i) => x !== p[i]),
          e.id,
        ).toBe(true);
        continue;
      }
      if (mode === 'up' || mode === 'both') expect(upEco, e.id).toBeGreaterThan(0);
      if (mode === 'down' || mode === 'both') expect(downEco, e.id).toBeGreaterThan(0);
      if (mode === 'up') expect(downEco, e.id).toBe(0);
      if (mode === 'down') expect(upEco, e.id).toBe(0);
    }
  });
  it('Sol majeur : on retrouve la gamme Ré Mi Fa♯ Sol La Si Do (une octave de Ré), sur deux cordes', () => {
    const up = byId('economy-g-major-two-strings-up');
    expect(midis(up)).toEqual([50, 52, 54, 55, 57, 59, 60]); // Ré3 Mi3 Fa♯3 Sol3 La3 Si3 Do4
    expect(strings(up)).toEqual([4, 4, 4, 3, 3, 3, 3]);
    const down = byId('economy-g-major-two-strings-down');
    expect(midis(down)).toEqual([60, 59, 57, 55, 54, 52, 50]);
    expect(totalBeats(up)).toBe(4);
    expect(totalBeats(down)).toBe(4);
  });
  it('nombre pair de notes par corde : la gamme a bien deux notes sur chacune des quatre cordes', () => {
    const e = byId('economy-even-notes-per-string');
    expect(strings(e)).toEqual([6, 6, 5, 5, 4, 4, 3, 3]);
  });
  it('trois cordes : les quatre cordes sont jouées dans l’ordre grave → aigu puis retour', () => {
    const e = byId('economy-three-notes-three-strings');
    expect(strings(e)).toEqual([5, 5, 5, 4, 4, 4, 3, 3, 3, 3]);
    expect(midis(e)).toEqual([45, 47, 48, 50, 52, 53, 55, 57, 59, 60]); // La Si Do Ré Mi Fa Sol La Si Do
    expect(totalBeats(e)).toBe(6);
  });
  it('arpèges : bonnes notes (Sol = Si Ré Sol ; La mineur = La Do Mi)', () => {
    const classes = (id: string) => [...new Set(midis(byId(id)).map((m) => m % 12))].sort((a, b) => a - b);
    expect(classes('economy-g-arpeggio-two-strings-up')).toEqual([2, 7, 11]); // Ré Sol Si
    expect(classes('economy-g-arpeggio-two-strings-down')).toEqual([2, 7, 11]);
    expect(classes('economy-a-minor-triad-three-strings')).toEqual([0, 4, 9]); // Do Mi La
    expect(strings(byId('economy-g-arpeggio-two-strings-up')).every((x) => x === 1 || x === 2)).toBe(true);
    expect(new Set(strings(byId('economy-a-minor-triad-three-strings')))).toEqual(new Set([1, 2, 3]));
    expect(midis(byId('economy-g-arpeggio-two-strings-up'))).toEqual(midis(byId('economy-g-arpeggio-two-strings-down')));
  });
  it('mélange : montée en économie, descente en alternance (Sol → Fa♯)', () => {
    const e = byId('economy-scale-up-down-mix');
    expect(midis(e)).toEqual([50, 52, 54, 55, 57, 59, 60, 59, 57, 55, 54]);
    expect(totalBeats(e)).toBe(6);
  });
  it('gamme à trois notes par corde : Sol La Si Do Ré Mi Fa♯ Sol, doigtés 1-3-4 / 1-3-4 / 1-2', () => {
    const e = byId('economy-g-major-three-per-string-sixteenths');
    expect(midis(e)).toEqual([43, 45, 47, 48, 50, 52, 54, 55, 43, 45, 47, 48, 50, 52, 54, 55]); // la gamme, deux fois de suite
    expect(totalBeats(e)).toBe(4);
    expect(e.fingers).toEqual([...'13413412'].concat([...'13413412']));
  });
});

describe('tremolo : une même note répétée', () => {
  it('alternance stricte continue ↓ ↑, nombre pair de coups, boucle fermée', () => {
    for (const e of of('tremolo')) {
      const p = picks(e);
      expect(p[0], e.id).toBe(D);
      expect(p.length % 2, e.id).toBe(0);
      p.forEach((x, i) => {
        if (i > 0) expect(x, `${e.id} col ${i}`).not.toBe(p[i - 1]);
      });
    }
  });
  it('chaque hauteur est répétée au moins 4 fois d’affilée (12 pour une corde à vide en triolets)', () => {
    for (const e of of('tremolo')) {
      for (const r of runs(e)) expect(r.length, `${e.id} : ${r.midi}`).toBeGreaterThanOrEqual(4);
    }
    expect(runs(byId('tremolo-triplets-open-string'))).toEqual([{ midi: midiAt(2, 0), length: 12 }]);
  });
  it('les répétitions durent le même temps (sauf la progression de vitesse) et remplissent chaque temps', () => {
    for (const e of of('tremolo').filter((x) => x.id !== 'tremolo-speed-ramp')) {
      const unit = e.steps[0]!.beats!;
      expect(
        e.steps.every((s) => Math.abs(s.beats! - unit) < 1e-9),
        e.id,
      ).toBe(true);
      expect(
        [1 / 3, 1 / 4, 1 / 6].some((u) => Math.abs(u - unit) < 1e-9),
        e.id,
      ).toBe(true);
      expect(Math.abs(totalBeats(e) - Math.round(totalBeats(e))), e.id).toBeLessThan(1e-6);
    }
  });
  it('mélodie : Si Si Do Ré Ré Do Si La, chaque note tenue un temps (quatre doubles-croches)', () => {
    const e = byId('tremolo-melody-ode');
    expect(runs(e).map((r) => r.midi)).toEqual([59, 60, 62, 60, 59, 57]);
    expect(runs(e).map((r) => r.length)).toEqual([8, 4, 8, 4, 4, 4]);
    expect(totalBeats(e)).toBe(8);
  });
  it('changement de corde : arpège de La mineur, riff, arpège de Mi mineur', () => {
    expect(runs(byId('tremolo-arpeggio-a-minor')).map((r) => r.midi)).toEqual([45, 52, 57, 60, 64, 60, 57, 52]);
    expect(runs(byId('tremolo-riff-e-g-a')).map((r) => r.midi)).toEqual([40, 43, 45, 43]);
    expect(runs(byId('tremolo-arpeggio-e-minor-sextuplets')).map((r) => r.midi)).toEqual([40, 47, 52, 55]);
    expect(runs(byId('tremolo-arpeggio-e-minor-sextuplets')).every((r) => r.length === 6)).toBe(true);
  });
  it('accélération : 4 croches, 6 triolets, 8 doubles-croches, 12 sextolets, sur la même note', () => {
    const e = byId('tremolo-speed-ramp');
    expect(runs(e)).toEqual([{ midi: midiAt(2, 0), length: 30 }]);
    const lengths = e.steps.map((s) => Math.round((s.beats ?? 0) * 12));
    expect(lengths).toEqual([...Array(4).fill(6), ...Array(6).fill(4), ...Array(8).fill(3), ...Array(12).fill(2)]);
    expect(totalBeats(e)).toBeCloseTo(8);
  });
  it('doubles-croches sur deux notes : huit La puis huit La♯ sur la corde de Sol', () => {
    const e = byId('tremolo-sixteenths-two-notes');
    expect(runs(e)).toEqual([
      { midi: midiAt(3, 2), length: 8 },
      { midi: midiAt(3, 3), length: 8 },
    ]);
  });
  it('sextolets sur une note : 24 notes sur la corde de Mi aigu', () => {
    const e = byId('tremolo-sextuplets-one-note');
    expect(runs(e)).toEqual([{ midi: midiAt(1, 0), length: 24 }]);
    expect(totalBeats(e)).toBeCloseTo(4);
  });
});
