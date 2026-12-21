import { describe, expect, it } from 'vitest';
import { STRUM_PATTERNS, slotLabels } from '@/data/strumPatterns';
import { BeatClock } from '@/audio/beatClock';

describe('rythmiques', () => {
  it('chaque rythmique a le bon nombre de cases par temps et au moins un coup', () => {
    for (const p of STRUM_PATTERNS) {
      expect(p.slots.length, p.name).toBe(p.beats * p.perBeat);
      expect(p.slots.some((s) => s !== null)).toBe(true);
      expect(p.summary.length).toBeGreaterThan(10);
    }
  });
  it('identifiants uniques', () => expect(new Set(STRUM_PATTERNS.map((p) => p.id)).size).toBe(STRUM_PATTERNS.length));
  it('en croches, un « haut » ne tombe jamais sur un temps', () => {
    for (const p of STRUM_PATTERNS.filter((x) => x.perBeat === 2))
      p.slots.forEach((s, i) => {
        if (s === 'U') expect(i % 2, p.name).toBe(1);
      });
  });
  it('le contretemps ne joue que sur les « & »', () => {
    const r = STRUM_PATTERNS.find((p) => p.id === 'reggae')!;
    expect(
      r.slots
        .map((s, i) => (s ? i : -1))
        .filter((i) => i >= 0)
        .every((i) => i % 2 === 1),
    ).toBe(true);
  });
  it('les repères de comptage', () => {
    expect(slotLabels(4)).toEqual(['1', '&', '2', '&', '3', '&', '4', '&']);
    expect(slotLabels(3)).toHaveLength(6);
    expect(slotLabels(2, 3)).toEqual(['1', 'ti', 'ple', '2', 'ti', 'ple']);
  });
  it("l'horloge en croches produit bien 2 ticks par temps, à intervalle régulier", () => {
    const clock = new BeatClock({ bpm: 120, beatsPerBar: 4, subdivision: 2 }, 0);
    const ticks = clock.collect(1.99);
    expect(ticks).toHaveLength(8);
    expect(ticks[1]!.time - ticks[0]!.time).toBeCloseTo(0.25, 6);
    expect(ticks.map((t) => t.beat * 2 + t.sub)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });
});

describe('triolets', () => {
  it('le shuffle ne joue que sur la 1ʳᵉ et la 3ᵉ partie du temps', () => {
    const p = STRUM_PATTERNS.find((x) => x.id === 'shuffle')!;
    p.slots.forEach((s, i) => expect(s !== null, `case ${i}`).toBe(i % 3 !== 1));
  });
  it("l'horloge en triolets produit 3 ticks par temps", () => {
    const clock = new BeatClock({ bpm: 120, beatsPerBar: 4, subdivision: 3 }, 0);
    const ticks = clock.collect(1.99);
    expect(ticks).toHaveLength(12);
    expect(ticks[1]!.time - ticks[0]!.time).toBeCloseTo(0.5 / 3, 6);
  });
});
