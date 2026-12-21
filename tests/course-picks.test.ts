import { describe, expect, it } from 'vitest';
import * as P from '@/data/coursePicks';
import { type TabStep, scheduleTab, tabDurationMs } from '@/data/tablature';
import { midiAt } from '@/theory';

const arrows = (s: readonly TabStep[]) => s.map((x) => x.above);
const beatsOf = (s: readonly TabStep[]) => s.reduce((t, x) => t + (x.beats ?? 1), 0);

describe('exemples du cours « Le médiator »', () => {
  it('coups alternés : ↓ sur le temps entier, ↑ sur le contretemps', () => {
    let t = 0;
    for (const s of P.ALTERNATE) {
      expect(s.above).toBe(Number.isInteger(t) ? P.DOWN : P.UP);
      t += s.beats ?? 1;
    }
    expect(beatsOf(P.ALTERNATE)).toBe(4);
  });
  it('tout en descendant : uniquement des ↓', () => {
    expect(new Set(arrows(P.ALL_DOWN))).toEqual(new Set([P.DOWN]));
  });
  it('deux cordes : alternance stricte, Sol puis Si (La Do Ré Mi)', () => {
    expect(arrows(P.TWO_STRINGS)).toEqual(['↓', '↑', '↓', '↑', '↓', '↑', '↓', '↑']);
    const midi = P.TWO_STRINGS.map((s) => midiAt(s.notes[0]!.string, s.notes[0]!.fret));
    // La3 Do4 Ré4 Mi4 Ré4 Do4 La3 Do4
    expect(midi).toEqual([57, 60, 62, 64, 62, 60, 57, 60]);
  });
  it('économie : ↓↓↓ vers l’aigu puis ↑↑↑ en revenant, arpège de La mineur (La Do Mi)', () => {
    expect(arrows(P.ECONOMY)).toEqual(['↓', '↓', '↓', '↑', '↑', '↑']);
    const midi = P.ECONOMY.map((s) => midiAt(s.notes[0]!.string, s.notes[0]!.fret));
    expect(midi.slice(0, 3)).toEqual([57, 60, 64]);
    expect(midi.slice(3)).toEqual([64, 60, 57]);
    expect(P.ECONOMY.slice(0, 3).map((s) => s.notes[0]!.string)).toEqual([3, 2, 1]);
  });
  it('hybrid : basse au médiator, m et a sur Si et Mi aigus (Do et Mi)', () => {
    const [b, hi] = P.HYBRID;
    expect(midiAt(b!.notes[0]!.string, b!.notes[0]!.fret) % 12).toBe(0);
    expect(hi!.notes.map((x) => midiAt(x.string, x.fret) % 12).sort()).toEqual([0, 4]);
    expect(hi!.above).toBe('m+a');
  });
  it('tremolo : 8 doubles croches ↓↑ sur la même note, 2 temps', () => {
    expect(beatsOf(P.TREMOLO)).toBe(2);
    expect(new Set(P.TREMOLO.map((s) => s.notes[0]!.fret + ':' + s.notes[0]!.string)).size).toBe(1);
    expect(arrows(P.TREMOLO)[1]).toBe('↑');
  });
  it('doubles croches à 50 BPM : 4 notes par temps, 8 notes en 2 temps', () => {
    expect(tabDurationMs(P.SIXTEENTHS, 50)).toBeCloseTo(2400);
    expect(scheduleTab(P.SIXTEENTHS, 50)).toHaveLength(8);
  });
  it('le raclement est une note étouffée', () => {
    expect(P.SCRAPE[0]!.notes[0]!.dead).toBe(true);
  });
});
