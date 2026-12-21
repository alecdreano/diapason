import { describe, expect, it } from 'vitest';
import { type Exercise, validateExercise } from '@/data/exercises/types';
import { RIGHT_HAND_EXERCISES } from '@/data/exercises/rightHand';
import { scheduleTab, type TabStep } from '@/data/tablature';
import { midiAt } from '@/theory';

const ALL = RIGHT_HAND_EXERCISES;
const byTech = (t: 'muting' | 'fingerstyle') => ALL.filter((e) => e.technique === t);
const get = (id: string): Exercise => {
  const e = ALL.find((x) => x.id === id);
  if (!e) throw new Error(`exercice introuvable : ${id}`);
  return e;
};
const pitch = (s: TabStep) => s.notes.map((n) => midiAt(n.string, n.fret));
const pcs = (s: TabStep) => pitch(s).map((m) => m % 12);
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** Mesures de 3 temps (valse, 6/8 compté en croches) ; toutes les autres : 4 temps. */
const THREE_BEAT = new Set(['fingerstyle-waltz-three-four', 'fingerstyle-classic-pimami-arpeggio', 'fingerstyle-ballad-six-eight']);
const barLength = (e: Exercise) => (THREE_BEAT.has(e.id) ? 3 : 4);

/** Découpe un exercice en mesures (liste de colonnes) d'après les durées. */
function barsOf(e: Exercise): TabStep[][] {
  const out: TabStep[][] = [];
  let t = 0;
  let cur: TabStep[] = [];
  for (const s of e.steps) {
    cur.push(s);
    t += s.beats ?? 1;
    if (t % barLength(e) === 0) {
      out.push(cur);
      cur = [];
    }
  }
  expect(cur, `${e.id} : mesure incomplète`).toHaveLength(0);
  return out;
}

describe('exercices main droite : cohérence générale', () => {
  it('quantité par technique (8 à 12)', () => {
    expect(byTech('muting').length).toBeGreaterThanOrEqual(8);
    expect(byTech('muting').length).toBeLessThanOrEqual(12);
    expect(byTech('fingerstyle').length).toBeGreaterThanOrEqual(8);
    expect(byTech('fingerstyle').length).toBeLessThanOrEqual(12);
  });

  it('valides, identifiants préfixés par la technique et uniques', () => {
    const ids = ALL.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of ALL) {
      expect(validateExercise(e), e.id).toEqual([]);
      expect(e.id.startsWith(`${e.technique}-`), e.id).toBe(true);
      expect(['muting', 'fingerstyle']).toContain(e.technique);
      expect(e.how.length, e.id).toBeLessThanOrEqual(5);
      expect(e.tips?.length ?? 0, e.id).toBeGreaterThanOrEqual(1);
      expect(e.tips?.length ?? 0, e.id).toBeLessThanOrEqual(3);
      expect(scheduleTab(e.steps, e.bpm.start).length, e.id).toBeGreaterThan(0);
    }
  });

  it('mesures complètes et barres aux bons endroits', () => {
    for (const e of ALL) {
      const len = barLength(e);
      let t = 0;
      const expected: number[] = [];
      e.steps.forEach((s, i) => {
        if (i > 0 && t % len === 0) expected.push(i);
        t += s.beats ?? 1;
      });
      expect(t % len, `${e.id} : ${t} temps`).toBe(0);
      expect(e.bars, e.id).toEqual(expected);
    }
  });

  it('fingers : un doigt par note appuyée (hors notes mortes), vide si tout est à vide', () => {
    for (const e of ALL) {
      if (!e.fingers) continue;
      e.steps.forEach((s, i) => {
        const fretted = s.notes.filter((n) => n.fret > 0 && !n.dead).length;
        const given = e.fingers![i]!.split('+').filter(Boolean).length;
        expect(given, `${e.id} colonne ${i}`).toBe(fretted);
      });
    }
  });

  it('position fixe : une même frette est toujours tenue par le même doigt', () => {
    for (const id of [
      'muting-ghost-notes-sixteenths',
      'muting-staccato-vs-sustain',
      'muting-palm-mute-riff-e-minor',
      'muting-palm-mute-power-chords',
    ]) {
      const e = get(id);
      const map = new Map<number, string>();
      e.steps.forEach((s, i) => {
        const f = e.fingers![i]!;
        if (!f) return;
        for (const n of s.notes.filter((x) => x.fret > 0)) {
          expect(map.get(n.fret) ?? f, `${id} frette ${n.fret}`).toBe(f);
          map.set(n.fret, f);
        }
      });
    }
  });

  it('progression : niveaux croissants dans la liste, tempos objectifs croissants en moyenne', () => {
    for (const t of ['muting', 'fingerstyle'] as const) {
      const list = byTech(t);
      const levels = list.map((e) => e.level);
      expect(levels, t).toEqual([...levels].sort());
      expect(new Set(levels).size, t).toBe(3);
      const means = [1, 2, 3].map((l) => avg(list.filter((e) => e.level === l).map((e) => e.bpm.target)));
      expect(means[0]!, t).toBeLessThan(means[1]!);
      expect(means[1]!, t).toBeLessThan(means[2]!);
      for (const e of list) expect(e.bpm.target / e.bpm.start, e.id).toBeGreaterThanOrEqual(1.25);
    }
  });
});

describe('muting : étouffés et palm mute', () => {
  const ARROWS = new Set(['↓', '↑']);

  it('chaque colonne indique un sens de médiator', () => {
    for (const e of byTech('muting')) for (const s of e.steps) expect(ARROWS.has(s.above ?? ''), e.id).toBe(true);
  });

  it('coups strictement alternés ↓↑ quand l’exercice est en croches ou doubles-croches continues', () => {
    for (const id of [
      'muting-palm-mute-single-string-eighths',
      'muting-palm-mute-sixteenths',
      'muting-palm-mute-open-accent',
      'muting-ghost-notes-sixteenths',
      'muting-palm-mute-chord-single-sixteenths',
      'muting-palm-mute-riff-e-minor',
    ]) {
      const e = get(id);
      e.steps.forEach((s, i) => expect(s.above, `${id} colonne ${i}`).toBe(i % 2 === 0 ? '↓' : '↑'));
    }
  });

  it('exercices de palm mute : au moins la moitié des notes portent pm, et pm seulement sur des notes jouées', () => {
    for (const e of byTech('muting').filter((x) => x.id.includes('palm-mute'))) {
      const notes = e.steps.flatMap((s) => s.notes);
      expect(notes.filter((n) => n.pm).length / notes.length, e.id).toBeGreaterThanOrEqual(0.5);
      expect(
        notes.some((n) => n.pm && n.dead),
        e.id,
      ).toBe(false);
    }
  });

  it('palm mute d’une corde : première mesure étouffée, deuxième libre, même note', () => {
    const e = get('muting-palm-mute-single-string-eighths');
    const [b1, b2] = barsOf(e);
    expect(b1!.every((s) => s.notes.length === 1 && s.notes[0]!.pm === true && s.beats === 0.5)).toBe(true);
    expect(b2!.every((s) => s.notes.length === 1 && !s.notes[0]!.pm)).toBe(true);
    expect(new Set(e.steps.map((s) => pitch(s)[0])).size).toBe(1);
    expect(pitch(e.steps[0]!)[0]).toBe(midiAt(6, 0));
  });

  it('doubles-croches : 16 notes de 0,25 temps par mesure, Mi puis La', () => {
    const e = get('muting-palm-mute-sixteenths');
    const [b1, b2] = barsOf(e);
    expect(b1).toHaveLength(16);
    expect(b2).toHaveLength(16);
    expect(b1!.every((s) => s.beats === 0.25 && s.notes[0]!.string === 6 && s.notes[0]!.pm)).toBe(true);
    expect(b2!.every((s) => s.beats === 0.25 && s.notes[0]!.string === 5 && s.notes[0]!.pm)).toBe(true);
  });

  it('accents : les notes non étouffées sont aux positions annoncées', () => {
    const e = get('muting-palm-mute-open-accent');
    const open = barsOf(e).map((bar) => bar.map((s, i) => (s.notes[0]!.pm ? -1 : i)).filter((i) => i >= 0));
    expect(open).toEqual([
      [0, 4],
      [0, 3, 6],
      [1, 3, 5, 7],
    ]);
    expect(e.steps.every((s) => pitch(s)[0] === midiAt(6, 0))).toBe(true);
  });

  it('galop : croche ↓ + double ↓ + double ↑ par temps, au palm mute', () => {
    const e = get('muting-palm-mute-gallop');
    expect(e.steps).toHaveLength(24);
    e.steps.forEach((s, i) => {
      expect(s.beats, `colonne ${i}`).toBe([0.5, 0.25, 0.25][i % 3]);
      expect(s.above, `colonne ${i}`).toBe(['↓', '↓', '↑'][i % 3]);
      expect(s.notes).toHaveLength(1);
      expect(s.notes[0]!.pm).toBe(true);
    });
    const [b1, b2] = barsOf(e);
    expect(b1!.every((s) => s.notes[0]!.string === 6)).toBe(true);
    expect(b2!.every((s) => s.notes[0]!.string === 5)).toBe(true);
  });

  it('power chords : 2 notes (quinte juste, midi +7), fondamentale à vide, toutes en palm mute et en ↓', () => {
    const e = get('muting-palm-mute-power-chords');
    const roots: number[][] = [];
    barsOf(e).forEach((bar) => {
      expect(bar).toHaveLength(8);
      roots.push(bar.map((s) => Math.min(...pitch(s))));
    });
    // Mi5, La5, Ré5, La5
    expect(roots.map((r) => r[0])).toEqual([midiAt(6, 0), midiAt(5, 0), midiAt(4, 0), midiAt(5, 0)]);
    for (const s of e.steps) {
      expect(s.notes).toHaveLength(2);
      expect(s.notes.every((n) => n.pm)).toBe(true);
      expect(s.above).toBe('↓');
      const [low, high] = [...pitch(s)].sort((a, b) => a - b);
      expect(high! - low!).toBe(7);
      const lowNote = s.notes.find((n) => midiAt(n.string, n.fret) === low)!;
      expect(lowNote.fret).toBe(0);
    }
  });

  it('palm mute accord + notes seules : accord sur la première double de chaque temps, notes seules sur la même fondamentale', () => {
    const e = get('muting-palm-mute-chord-single-sixteenths');
    const bars = barsOf(e);
    expect(bars).toHaveLength(2);
    const roots = [midiAt(6, 0), midiAt(5, 0)];
    bars.forEach((bar, b) => {
      bar.forEach((s, i) => {
        expect(s.beats).toBe(0.25);
        expect(s.notes.every((n) => n.pm)).toBe(true);
        if (i % 4 === 0) {
          expect(s.notes).toHaveLength(2);
          const [low, high] = [...pitch(s)].sort((x, y) => x - y);
          expect(low).toBe(roots[b]);
          expect(high! - low!).toBe(7);
        } else {
          expect(s.notes).toHaveLength(1);
          expect(pitch(s)[0]).toBe(roots[b]);
        }
      });
    });
  });

  const DEAD_OK = (s: TabStep) => s.notes.length >= 3 && s.notes.every((n) => n.dead === true && n.string <= 3);

  it('clac folk : basse nette / accord mort en alternance, basse dans l’accord', () => {
    const e = get('muting-folk-clac-basics');
    const chords = [
      new Set([9, 0, 4]), // La mineur
      new Set([0, 4, 7]), // Do
    ];
    barsOf(e).forEach((bar, b) => {
      expect(bar).toHaveLength(4);
      bar.forEach((s, i) => {
        expect(s.beats).toBe(1);
        if (i % 2 === 0) {
          expect(s.notes).toHaveLength(1);
          expect(s.notes[0]!.dead).toBeFalsy();
          expect(chords[b]!.has(pcs(s)[0]!)).toBe(true);
        } else expect(DEAD_OK(s)).toBe(true);
      });
    });
    // Basses : La puis Mi (La mineur), Do puis Sol (Do)
    const bass = e.steps.filter((s) => !s.notes[0]!.dead).map((s) => pitch(s)[0]);
    expect(bass).toEqual([midiAt(5, 0), midiAt(6, 0), midiAt(5, 3), midiAt(6, 3)]);
  });

  it('boom-chick-chick : basse d’un temps, puis clac ↓ et ↑ d’une croche, basses dans l’accord', () => {
    const e = get('muting-folk-boom-chick-chick');
    const chords = [new Set([7, 11, 2]), new Set([2, 6, 9]), new Set([0, 4, 7])]; // Sol, Ré, Do
    barsOf(e).forEach((bar, b) => {
      expect(bar).toHaveLength(6);
      for (let h = 0; h < 2; h++) {
        const [bass, c1, c2] = bar.slice(h * 3, h * 3 + 3) as [TabStep, TabStep, TabStep];
        expect(bass.beats).toBe(1);
        expect(bass.notes).toHaveLength(1);
        expect(bass.notes[0]!.dead).toBeFalsy();
        expect(chords[b]!.has(pcs(bass)[0]!)).toBe(true);
        expect(DEAD_OK(c1) && DEAD_OK(c2)).toBe(true);
        expect([c1.beats, c2.beats]).toEqual([0.5, 0.5]);
        expect([c1.above, c2.above]).toEqual(['↓', '↑']);
      }
    });
  });

  it('notes fantômes : une seule note (Mi, corde 4 frette 2), pleines et fantômes aux bonnes places', () => {
    const e = get('muting-ghost-notes-sixteenths');
    expect(new Set(e.steps.map((s) => pitch(s)[0])).size).toBe(1);
    const real = barsOf(e).map((bar) => bar.map((s, i) => (s.notes[0]!.ghost ? -1 : i)).filter((i) => i >= 0));
    expect(real).toEqual([
      [0, 4, 8, 12],
      [0, 3, 6, 8, 11, 14],
    ]);
    expect(e.steps.filter((s) => s.notes[0]!.ghost).length).toBeGreaterThan(e.steps.length / 2);
  });

  it('accord sans la corde de Mi grave : jamais la corde 6, notes exactes de Do puis La mineur', () => {
    const e = get('muting-silent-low-string-chord');
    expect(e.steps.every((s) => s.notes.every((n) => n.string !== 6))).toBe(true);
    const bars = barsOf(e);
    expect(bars).toHaveLength(4);
    const expectChord = (bar: TabStep[], set: number[]) => {
      for (const s of bar) {
        expect(new Set(pcs(s))).toEqual(new Set(set));
        expect(s.notes).toHaveLength(5);
      }
    };
    expectChord(bars[0]!, [0, 4, 7]);
    expectChord(bars[1]!, [0, 4, 7]);
    expectChord(bars[2]!, [9, 0, 4]);
    expectChord(bars[3]!, [0, 4, 7]);
    // la basse est la fondamentale
    expect(Math.min(...pitch(bars[0]![0]!))).toBe(midiAt(5, 3));
    expect(Math.min(...pitch(bars[2]![0]!))).toBe(midiAt(5, 0));
  });

  it('staccato : mesure 1 tenue, mesure 2 staccato (pm), mesure 3 mixte ; mêmes hauteurs', () => {
    const e = get('muting-staccato-vs-sustain');
    const [b1, b2, b3] = barsOf(e);
    expect(b1!.some((s) => s.notes[0]!.pm)).toBe(false);
    expect(b2!.every((s) => s.notes[0]!.pm)).toBe(true);
    expect(b3!.map((s) => !!s.notes[0]!.pm)).toEqual([false, true, true, false]);
    expect(pitch(b1![0]!)).toEqual(pitch(b2![0]!));
    expect(b1!.map((s) => pitch(s)[0])).toEqual([midiAt(5, 0), midiAt(5, 2), midiAt(5, 3), midiAt(5, 2)]);
    expect(b1!.map((s) => pitch(s)[0])).toEqual(b3!.map((s) => pitch(s)[0]));
  });

  it('riff en Mi mineur : pentatonique de Mi, étouffé seulement sur la corde de Mi grave à vide, boucle sur la fondamentale', () => {
    const e = get('muting-palm-mute-riff-e-minor');
    const E_MINOR_PENTA = new Set([4, 7, 9, 11, 2]);
    for (const s of e.steps) {
      expect(s.notes).toHaveLength(1);
      expect(E_MINOR_PENTA.has(pcs(s)[0]!)).toBe(true);
      const n = s.notes[0]!;
      if (n.pm) expect([n.string, n.fret]).toEqual([6, 0]);
      else expect(n.fret).toBeGreaterThan(0);
    }
    // les notes à vide sont toujours étouffées (riff : P.M. sur les Mi graves)
    expect(e.steps.filter((s) => s.notes[0]!.fret === 0).every((s) => s.notes[0]!.pm)).toBe(true);
    expect(pitch(e.steps[0]!)[0]).toBe(pitch(e.steps[e.steps.length - 1]!)[0]);
    expect(barsOf(e)).toHaveLength(4);
  });
});

describe('fingerstyle : pouce, doigts, arpèges', () => {
  const FINGER_OF_STRING: Record<number, string> = { 6: 'p', 5: 'p', 4: 'p', 3: 'i', 2: 'm', 1: 'a' };
  const PCS: Record<string, number[]> = { C: [0, 4, 7], G: [7, 11, 2], Am: [9, 0, 4], Em: [4, 7, 11], D: [2, 6, 9] };
  const ROOT_PC: Record<string, number> = { C: 0, G: 7, Am: 9, Em: 4, D: 2 };
  const CHORDS_BY_EXERCISE: Record<string, string[]> = {
    'fingerstyle-thumb-alternating-bass': ['C', 'Am', 'G', 'C'],
    'fingerstyle-thumb-index-fixed-bass': ['C', 'Am', 'G'],
    'fingerstyle-pinch-bass-and-treble': ['Am', 'C', 'G'],
    'fingerstyle-waltz-three-four': ['C', 'G', 'Am', 'Em'],
    'fingerstyle-classic-pimami-arpeggio': ['Am', 'C', 'G', 'Em', 'D'],
    'fingerstyle-ballad-six-eight': ['Em', 'D', 'C', 'G'],
    'fingerstyle-rolling-three-three-two': ['G', 'C', 'D', 'G'],
    'fingerstyle-travis-c-g': ['C', 'G', 'C', 'G'],
    'fingerstyle-travis-key-of-g': ['G', 'Em', 'C', 'D'],
    'fingerstyle-travis-syncopated-melody': ['C', 'Am', 'G', 'C'],
    'fingerstyle-independence-sixteenths': ['Am', 'C'],
  };

  it('main droite : le pouce joue les cordes 4-6, i la 3, m la 2, a la 1 (above ↔ corde)', () => {
    for (const e of byTech('fingerstyle')) {
      for (const s of e.steps) {
        const letters = (s.above ?? '').split('+').sort();
        const expected = [...new Set(s.notes.map((n) => FINGER_OF_STRING[n.string]!))].sort();
        expect(letters, `${e.id} ${s.above}`).toEqual(expected);
        for (const n of s.notes) expect(['p', 'i', 'm', 'a']).toContain(FINGER_OF_STRING[n.string]);
      }
    }
  });

  it('chaque exercice à accords : toutes les notes sont dans l’accord de la mesure, la première basse est la fondamentale', () => {
    for (const [id, chords] of Object.entries(CHORDS_BY_EXERCISE)) {
      const bars = barsOf(get(id));
      expect(bars, id).toHaveLength(chords.length);
      bars.forEach((bar, b) => {
        const name = chords[b]!;
        for (const s of bar) for (const pc of pcs(s)) expect(PCS[name]!, `${id} mesure ${b + 1}`).toContain(pc);
        const lowest = Math.min(...pitch(bar[0]!));
        expect(lowest % 12, `${id} mesure ${b + 1}`).toBe(ROOT_PC[name]);
      });
    }
  });

  it('pouce seul : une note par temps, alternance Do–Sol à la première mesure', () => {
    const e = get('fingerstyle-thumb-alternating-bass');
    expect(e.steps.every((s) => s.notes.length === 1 && s.beats === 1 && s.above === 'p')).toBe(true);
    const [b1] = barsOf(e);
    expect(b1!.map((s) => pitch(s)[0])).toEqual([midiAt(5, 3), midiAt(6, 3), midiAt(5, 3), midiAt(6, 3)]);
    for (const bar of barsOf(e)) {
      const strings = bar.map((s) => s.notes[0]!.string);
      expect(strings[0]).not.toBe(strings[1]);
      expect(strings[0]).toBe(strings[2]);
      expect(strings[1]).toBe(strings[3]);
    }
  });

  it('pouce + index : basse fixe sur les temps, index sur la corde 3 entre les temps', () => {
    const e = get('fingerstyle-thumb-index-fixed-bass');
    for (const bar of barsOf(e)) {
      expect(bar).toHaveLength(8);
      const bassStrings = bar.filter((_, i) => i % 2 === 0).map((s) => s.notes[0]!.string);
      expect(new Set(bassStrings).size).toBe(1);
      expect(bar[0]!.notes[0]!.string).toBeGreaterThanOrEqual(4);
      bar.forEach((s, i) => {
        expect(s.beats).toBe(0.5);
        expect(s.above).toBe(i % 2 === 0 ? 'p' : 'i');
        if (i % 2 === 1) expect(s.notes[0]!.string).toBe(3);
      });
    }
  });

  it('p-i-m-a à vide : montée sur les cordes 4-3-2-1, puis descente', () => {
    const e = get('fingerstyle-pima-open-strings');
    expect(e.steps.map((s) => s.notes[0]!.string)).toEqual([4, 3, 2, 1, 1, 2, 3, 4]);
    expect(e.steps.map((s) => s.above)).toEqual(['p', 'i', 'm', 'a', 'a', 'm', 'i', 'p']);
    expect(e.steps.every((s) => s.notes[0]!.fret === 0)).toBe(true);
    const up = e.steps.slice(0, 4).map((s) => pitch(s)[0]!);
    expect([...up].sort((a, b) => a - b)).toEqual(up);
  });

  it('pincer : deux notes (basse 4-6 + corde 1) sur les temps 1 et 3, i puis m en croches', () => {
    const e = get('fingerstyle-pinch-bass-and-treble');
    for (const bar of barsOf(e)) {
      expect(bar.map((s) => s.beats)).toEqual([1, 0.5, 0.5, 1, 0.5, 0.5]);
      expect(bar.map((s) => s.above)).toEqual(['p+a', 'i', 'm', 'p+a', 'i', 'm']);
      for (const i of [0, 3]) {
        const strings = bar[i]!.notes.map((n) => n.string).sort();
        expect(strings[0]).toBe(1);
        expect(strings[1]!).toBeGreaterThanOrEqual(4);
      }
      expect(bar[0]!.notes[0]!.string === bar[3]!.notes[0]!.string && bar[0]!.notes[1]!.string === bar[3]!.notes[1]!.string).toBe(false);
    }
  });

  it('valse 3/4 : basse au temps 1, puis les cordes 3-2-1 pincées aux temps 2 et 3', () => {
    const e = get('fingerstyle-waltz-three-four');
    for (const bar of barsOf(e)) {
      expect(bar).toHaveLength(3);
      expect(bar[0]!.notes).toHaveLength(1);
      expect(bar[0]!.notes[0]!.string).toBeGreaterThanOrEqual(4);
      for (const s of bar.slice(1)) {
        expect(s.notes.map((n) => n.string).sort()).toEqual([1, 2, 3]);
        expect(s.above).toBe('i+m+a');
      }
    }
  });

  it('arpège classique p-i-m-a-m-i : 6 croches par mesure, notes montantes puis redescendantes', () => {
    const e = get('fingerstyle-classic-pimami-arpeggio');
    for (const bar of barsOf(e)) {
      expect(bar.map((s) => s.above)).toEqual(['p', 'i', 'm', 'a', 'm', 'i']);
      expect(bar.every((s) => s.beats === 0.5 && s.notes.length === 1)).toBe(true);
      const strings = bar.map((s) => s.notes[0]!.string);
      expect(strings.slice(1)).toEqual([3, 2, 1, 2, 3]);
      expect(strings[0]!).toBeGreaterThanOrEqual(4);
      const m = bar.map((s) => pitch(s)[0]!);
      expect(m[1]).toBeLessThan(m[2]!);
      expect(m[2]).toBeLessThan(m[3]!);
    }
  });

  it('ballade 6/8 : (p i m)(p i m) avec deux basses différentes à chaque mesure', () => {
    const e = get('fingerstyle-ballad-six-eight');
    for (const bar of barsOf(e)) {
      expect(bar.map((s) => s.above)).toEqual(['p', 'i', 'm', 'p', 'i', 'm']);
      expect(bar[0]!.notes[0]!.string).not.toBe(bar[3]!.notes[0]!.string);
      expect(pitch(bar[0]!)[0]).not.toBe(pitch(bar[3]!)[0]);
      expect(bar.map((s) => s.beats)).toEqual([0.5, 0.5, 0.5, 0.5, 0.5, 0.5]);
    }
  });

  it('roulades : 3 + 3 + 2 vers l’aigu, puis retour p-a-m-i', () => {
    const e = get('fingerstyle-rolling-three-three-two');
    const bars = barsOf(e);
    for (const bar of bars.slice(0, 3)) expect(bar.map((s) => s.above)).toEqual(['p', 'i', 'm', 'p', 'i', 'm', 'p', 'i']);
    expect(bars[3]!.map((s) => s.above)).toEqual(['p', 'a', 'm', 'i', 'p', 'a', 'm', 'i']);
  });

  it('Travis : le pouce alterne deux basses sur chaque temps, les doigts jouent entre les temps', () => {
    for (const id of ['fingerstyle-travis-c-g', 'fingerstyle-travis-key-of-g']) {
      const e = get(id);
      for (const bar of barsOf(e)) {
        expect(bar).toHaveLength(8);
        const thumbs = bar.filter((_, i) => i % 2 === 0);
        const strings = thumbs.map((s) => s.notes[0]!.string);
        expect(strings[0], id).not.toBe(strings[1]);
        expect(strings[0], id).toBe(strings[2]);
        expect(strings[1], id).toBe(strings[3]);
        expect(thumbs.every((s) => s.notes.length === 1 && s.notes[0]!.string >= 4 && s.above === 'p')).toBe(true);
        const mids = bar.filter((_, i) => i % 2 === 1);
        expect(
          mids.every((s) => s.notes.length === 1 && s.notes[0]!.string <= 3),
          id,
        ).toBe(true);
      }
    }
    // niveau 1 : Do puis Sol
    const first = barsOf(get('fingerstyle-travis-c-g'))[0]!;
    expect([pitch(first[0]!)[0], pitch(first[2]!)[0]]).toEqual([midiAt(5, 3), midiAt(6, 3)]);
    // niveau 1 : index seul ; niveau 2 : index puis majeur
    expect(
      barsOf(get('fingerstyle-travis-c-g'))[0]!
        .filter((_, i) => i % 2 === 1)
        .every((s) => s.above === 'i'),
    ).toBe(true);
    expect(
      barsOf(get('fingerstyle-travis-key-of-g'))[0]!
        .filter((_, i) => i % 2 === 1)
        .map((s) => s.above),
    ).toEqual(['i', 'm', 'i', 'm']);
  });

  it('Travis syncopé : pouce sur les temps, mélodie sur le 1, le « et » du 2 et le 4 (3 + 3 + 2)', () => {
    const e = get('fingerstyle-travis-syncopated-melody');
    for (const bar of barsOf(e)) {
      expect(bar).toHaveLength(8);
      const thumbIdx = bar.map((s, i) => (s.notes.some((n) => n.string >= 4) ? i : -1)).filter((i) => i >= 0);
      expect(thumbIdx).toEqual([0, 2, 4, 6]);
      const melodyIdx = bar.map((s, i) => (s.notes.some((n) => n.string <= 2) ? i : -1)).filter((i) => i >= 0);
      expect(melodyIdx).toEqual([0, 3, 5, 6]);
      // la syncope (colonne 3) tombe seule, sur un contretemps
      expect(bar[3]!.notes).toHaveLength(1);
      expect(bar[3]!.notes[0]!.string).toBeLessThanOrEqual(2);
      // le pouce alterne deux basses
      const strings = [0, 2, 4, 6].map((i) => bar[i]!.notes.find((n) => n.string >= 4)!.string);
      expect(strings[0]).not.toBe(strings[1]);
      expect(strings[0]).toBe(strings[2]);
      expect(strings[1]).toBe(strings[3]);
    }
  });

  it('indépendance : pouce pincé avec i sur chaque temps, puis m a m en doubles-croches', () => {
    const e = get('fingerstyle-independence-sixteenths');
    for (const bar of barsOf(e)) {
      expect(bar).toHaveLength(16);
      bar.forEach((s, i) => {
        expect(s.beats).toBe(0.25);
        const hasThumb = s.notes.some((n) => n.string >= 4);
        expect(hasThumb, `colonne ${i}`).toBe(i % 4 === 0);
        expect(s.above).toBe(['p+i', 'm', 'a', 'm'][i % 4]);
      });
    }
  });

  it('boucle : la dernière note est une basse ou un doigt proche de la première (≤ 2 octaves)', () => {
    for (const e of byTech('fingerstyle')) {
      const first = Math.min(...pitch(e.steps[0]!));
      const last = Math.min(...pitch(e.steps[e.steps.length - 1]!));
      expect(Math.abs(first - last), e.id).toBeLessThanOrEqual(24);
    }
  });
});
