import { describe, expect, it } from 'vitest';
import { type TabStep, harmonicMidi, noteLabel, scheduleTab, tabDurationMs, toTabColumns } from '@/data/tablature';
import { midiAt } from '@/theory';

const step = (string: 1 | 2 | 3 | 4 | 5 | 6, fret: number, extra: object = {}, beats = 1): TabStep => ({
  notes: [{ string, fret, ...extra }],
  beats,
});

describe('lecture de tablature', () => {
  it('place les notes selon le tempo (60 BPM = 1 s par temps) et la durée de chaque note', () => {
    const played = scheduleTab([step(6, 0), step(5, 0, {}, 0.5), step(4, 0)], 60);
    expect(played.map((p) => p.timeMs)).toEqual([0, 1000, 1500]);
    expect(played.map((p) => p.midi)).toEqual([40, 45, 50]);
    expect(tabDurationMs([step(6, 0), step(5, 0, {}, 0.5)], 60)).toBe(1500);
  });
  it('les chiffres donnent les bonnes hauteurs (Mi grave frette 5 = La2)', () => {
    expect(scheduleTab([step(6, 5)], 100)[0]!.midi).toBe(midiAt(6, 5));
    expect(scheduleTab([step(6, 5)], 100)[0]!.midi).toBe(45);
  });
  it("un accord est « gratté » du grave vers l'aigu, avec un léger décalage", () => {
    const chord: TabStep = {
      notes: [
        { string: 1, fret: 0 },
        { string: 5, fret: 3 },
        { string: 3, fret: 0 },
      ],
    };
    const p = scheduleTab([chord], 60);
    expect(p.map((x) => x.midi)).toEqual([midiAt(5, 3), midiAt(3, 0), midiAt(1, 0)]);
    expect(p[1]!.timeMs - p[0]!.timeMs).toBeGreaterThan(0);
    expect(p[2]!.timeMs).toBeLessThan(100);
  });
  it("hammer-on et pull-off : nouvelle note, mais plus douce (pas d'attaque)", () => {
    const p = scheduleTab([step(2, 5), step(2, 7, { link: 'h' }), step(2, 5, { link: 'p' })], 120);
    expect(p).toHaveLength(3);
    expect(p[1]!.gain).toBeLessThan(p[0]!.gain);
    expect(p[2]!.gain).toBeLessThan(p[0]!.gain);
    expect(p[1]!.midi).toBe(midiAt(2, 7));
  });
  it("glissé : une seule attaque, la hauteur glisse jusqu'à la frette visée", () => {
    const p = scheduleTab([step(3, 5), step(3, 9, { link: '/' })], 120);
    expect(p).toHaveLength(1);
    const curve = p[0]!.curve!;
    expect(curve[curve.length - 1]!.semitones).toBe(4);
    expect(curve.map((c) => c.atMs)).toEqual([...curve.map((c) => c.atMs)].sort((a, b) => a - b));
  });
  it('glissé descendant : la hauteur baisse', () => {
    const p = scheduleTab([step(3, 9), step(3, 5, { link: '\\' })], 120);
    expect(p[0]!.curve!.at(-1)!.semitones).toBe(-4);
  });
  it('bend 7b9 puis relâché 9r7 : monte de 2 demi-tons puis revient', () => {
    const p = scheduleTab([step(2, 7), step(2, 9, { link: 'b' }), step(2, 7, { link: 'r' })], 120);
    expect(p).toHaveLength(1);
    const shifts = p[0]!.curve!.map((c) => c.semitones);
    expect(Math.max(...shifts)).toBe(2);
    expect(shifts.at(-1)).toBe(0);
  });
  it('le glissé ne touche que la corde concernée', () => {
    const p = scheduleTab([step(3, 5), step(2, 5), step(3, 7, { link: '/' })], 120);
    expect(p).toHaveLength(2);
    expect(p[0]!.curve).toBeDefined();
    expect(p[1]!.curve).toBeUndefined();
  });
  it('note étouffée : courte et sourde ; palm mute : coupée vite', () => {
    const [dead] = scheduleTab([step(5, 0, { dead: true })], 100);
    expect(dead!.cutMs).toBeLessThan(80);
    const [pm] = scheduleTab([step(5, 0, { pm: true })], 100);
    expect(pm!.cutMs).toBeLessThan(200);
    expect(scheduleTab([step(5, 0)], 100)[0]!.cutMs).toBeUndefined();
  });
  it('harmoniques : frette 12 = octave, 7 = octave + quinte, 5 = deux octaves', () => {
    expect(harmonicMidi(1, 12)).toBe(64 + 12);
    expect(harmonicMidi(1, 7)).toBe(64 + 19);
    expect(harmonicMidi(1, 5)).toBe(64 + 24);
    expect(() => harmonicMidi(1, 9)).toThrow();
    expect(scheduleTab([step(6, 12, { harmonic: true })], 100)[0]!.midi).toBe(52);
  });
  it('vibrato : la hauteur oscille autour de la note', () => {
    const [n] = scheduleTab([step(2, 7, { vib: true }, 2)], 60);
    const shifts = n!.curve!.map((c) => c.semitones);
    expect(shifts).toContain(0.35);
    expect(shifts).toContain(-0.35);
    expect(Math.max(...shifts.map(Math.abs))).toBeLessThan(1);
  });
  it('note fantôme : très douce', () => {
    expect(scheduleTab([step(2, 3, { ghost: true })], 100)[0]!.gain).toBeLessThan(0.5);
  });
});

describe('affichage de tablature', () => {
  it('étiquettes : x, <12>, (5), 7~', () => {
    expect(noteLabel({ string: 1, fret: 3, dead: true })).toBe('x');
    expect(noteLabel({ string: 1, fret: 12, harmonic: true })).toBe('<12>');
    expect(noteLabel({ string: 1, fret: 5, ghost: true })).toBe('(5)');
    expect(noteLabel({ string: 1, fret: 7, vib: true })).toBe('7~');
    expect(noteLabel({ string: 1, fret: 7 })).toBe('7');
  });
  it('le symbole de liaison se place après la note précédente de la même corde', () => {
    const { columns } = toTabColumns([step(2, 5), step(3, 0), step(2, 7, { link: 'h' })]);
    expect(columns[0]![0]!.sym).toBe('h');
    expect(columns[1]![0]!.sym).toBeUndefined();
    expect(columns[2]![0]!.sym).toBeUndefined();
  });
  it('transmet les textes au-dessus des colonnes', () => {
    expect(toTabColumns([{ notes: [{ string: 1, fret: 0 }], above: 'Do' }, step(1, 1)]).above).toEqual(['Do', undefined]);
  });
});

import * as tabs from '@/data/courseTabs';
import { midiAt as m } from '@/theory';

describe('exemples du cours de tablature', () => {
  const midis = (steps: TabStep[]) => scheduleTab(steps, 120).map((p) => p.midi);
  it('Frère Jacques : les bonnes hauteurs (Do Ré Mi Do…)', () => {
    const [C, D, E, F, G, A, g] = [60, 62, 64, 65, 67, 69, 55];
    expect(midis(tabs.FRERE_JACQUES_1)).toEqual([C, D, E, C, C, D, E, C, E, F, G, E, F, G]);
    expect(midis(tabs.FRERE_JACQUES_2)).toEqual([G, A, G, F, E, C, G, A, G, F, E, C, C, g, C, C, g, C]);
  });
  it('Frère Jacques : 4 temps par mesure, barres aux bons endroits', () => {
    const beats = (steps: TabStep[]) => steps.reduce((s, x) => s + (x.beats ?? 1), 0);
    expect(beats(tabs.FRERE_JACQUES_1)).toBe(16);
    expect(beats(tabs.FRERE_JACQUES_2)).toBe(16);
    for (const [steps, bars] of [
      [tabs.FRERE_JACQUES_1, tabs.FRERE_JACQUES_1_BARS],
      [tabs.FRERE_JACQUES_2, tabs.FRERE_JACQUES_2_BARS],
    ] as const) {
      let acc = 0;
      const at: number[] = [];
      steps.forEach((s, i) => {
        if (acc > 0 && acc % 4 === 0 && (steps[i - 1] ? true : false)) at.push(i);
        acc += s.beats ?? 1;
      });
      expect(bars).toEqual(at);
    }
  });
  it('la même note (La) à six endroits', () => {
    expect(midis(tabs.SAME_NOTE).map((x) => x % 12)).toEqual([9, 9, 9, 9, 9, 9]);
  });
  it('accord de Do en arpège : notes de Do majeur seulement', () => {
    expect(new Set(midis(tabs.CHORD_ARPEGGIO).map((x) => x % 12))).toEqual(new Set([0, 4, 7]));
    expect(midis(tabs.CHORD_STRUM)).toEqual([m(5, 3), m(4, 2), m(3, 0), m(2, 1), m(1, 0)]);
  });
  it('tous les exemples se jouent sans erreur', () => {
    for (const [k, v] of Object.entries(tabs)) {
      if (Array.isArray(v) && v.length && typeof v[0] === 'object' && 'notes' in v[0])
        expect(() => scheduleTab(v as TabStep[], 90), k).not.toThrow();
    }
  });
});
