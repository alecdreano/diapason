import { describe, expect, it } from 'vitest';
import { FINGER_PATTERNS, playedStrings } from '@/data/fingerPatterns';
import { GROOVES, parseGroove } from '@/data/grooves';
import { STRUM_PATTERNS } from '@/data/strumPatterns';
import {
  BPM_RANGE,
  RHYTHM_PATTERNS,
  CHORD_POOLS,
  arpeggioStartBpm,
  drawChords,
  drawPattern,
  drumHits,
  guitarVoice,
  holdSlots,
  slotMs,
  parseChord,
  strumStartBpm,
} from '@/modules/home/games/practiceLogic';

const LEVELS = [1, 2, 3] as const;

describe('tirage des exercices de rythme et d’arpèges', () => {
  it('chaque niveau a assez de motifs et d’accords pour varier', () => {
    for (const level of LEVELS) {
      expect(STRUM_PATTERNS.filter((p) => p.level === level).length, `rythme ${level}`).toBeGreaterThanOrEqual(5);
      expect(FINGER_PATTERNS.filter((p) => p.level === level).length, `arpège ${level}`).toBeGreaterThanOrEqual(5);
      expect(CHORD_POOLS[level].length).toBeGreaterThanOrEqual(5);
    }
    expect(new Set(FINGER_PATTERNS.map((p) => p.id)).size).toBe(FINGER_PATTERNS.length);
  });
  it('chacun reste dans sa catégorie, sans répéter le motif précédent', () => {
    for (const patterns of [RHYTHM_PATTERNS, FINGER_PATTERNS])
      for (const level of LEVELS) {
        let previous: string | undefined;
        for (let i = 0; i < 300; i++) {
          const p: { id: string; level: number } = drawPattern<{ id: string; level: 1 | 2 | 3 }>(patterns, level, Math.random, previous);
          expect(p.level).toBe(level);
          expect(p.id).not.toBe(previous);
          previous = p.id;
        }
      }
  });
  it('les motifs réguliers ne sont pas proposés en avancé', () => {
    const advanced = RHYTHM_PATTERNS.filter((p) => p.level === 3).map((p) => p.id);
    expect(advanced.length).toBeGreaterThanOrEqual(10);
    for (const id of ['driving', 'shuffle', 'triplets', 'sixteenths']) expect(advanced).not.toContain(id);
  });
  it('tous les accords proposés ont un doigté', () => {
    for (const level of LEVELS)
      for (const set of CHORD_POOLS[level]) for (const s of set) expect(parseChord(s).voicing.frets, s).toHaveLength(6);
  });
  it('avec une basse alternée, tous les accords ont au moins cinq cordes', () => {
    for (const level of LEVELS)
      for (let i = 0; i < 50; i++)
        for (const c of drawChords(level, Math.random, undefined, true)) expect(playedStrings(c.voicing).length).toBeGreaterThanOrEqual(5);
  });
  it('les accords changent à chaque tirage, avec ou sans basse alternée', () => {
    for (const level of LEVELS)
      for (const twoBasses of [false, true]) {
        let previous = drawChords(level, Math.random, undefined, twoBasses);
        for (let i = 0; i < 100; i++) {
          const next = drawChords(level, Math.random, previous, twoBasses);
          expect(next.map((c) => c.voicing.frets)).not.toEqual(previous.map((c) => c.voicing.frets));
          previous = next;
        }
      }
  });
  it('les tempos de départ sont dans la plage réglable', () => {
    for (const bpm of [...RHYTHM_PATTERNS.map(strumStartBpm), ...FINGER_PATTERNS.map(arpeggioStartBpm)]) {
      expect(bpm).toBeGreaterThanOrEqual(BPM_RANGE[0]);
      expect(bpm).toBeLessThanOrEqual(BPM_RANGE[1]);
    }
  });
});

describe('batterie d’accompagnement', () => {
  const hits = (step: number, beats: number, perBeat: number) => drumHits(step, beats, perBeat).map((h) => h.hit);
  it('en 4 temps : grosse caisse sur 1 et 3, caisse claire sur 2 et 4', () => {
    expect([0, 2, 4, 6].map((s) => hits(s, 4, 2)[1])).toEqual(['kick', 'snare', 'kick', 'snare']);
    expect(hits(1, 4, 2)).toEqual(['hat']);
  });
  it('en 3 temps : grosse caisse sur le premier temps seulement', () => {
    expect([0, 2, 4].map((s) => hits(s, 3, 2)[1])).toEqual(['kick', 'snare', 'snare']);
  });
  it('en triolets, le charleston saute la 2ᵉ partie ; en doubles croches, il joue les croches', () => {
    expect([0, 1, 2].map((s) => hits(s, 4, 3).includes('hat'))).toEqual([true, false, true]);
    expect([0, 1, 2, 3].map((s) => hits(s, 4, 4).includes('hat'))).toEqual([true, false, true, false]);
  });
});

describe('rythmiques corsées', () => {
  it('chaque motif remplit exactement ses mesures, temps par temps', () => {
    for (const p of GROOVES) expect(p.slots.length, p.id).toBe(p.bars * p.beats * p.perBeat);
    expect(new Set(RHYTHM_PATTERNS.map((p) => p.id)).size).toBe(RHYTHM_PATTERNS.length);
    for (const level of [2, 3] as const) expect(GROOVES.filter((p) => p.level === level).length).toBeGreaterThanOrEqual(7);
  });
  it('le sens des coups suit le balancement de la main', () => {
    for (const p of GROOVES)
      p.slots.forEach((m, i) => {
        if (!m) return;
        const sub = i % p.perBeat;
        const down = p.perBeat === 3 ? sub === 0 : sub % 2 === 0;
        expect(m, `${p.id} case ${i}`).toBe(down ? 'D' : 'U');
      });
  });
  it('lit accents, étouffés et silences', () => {
    const g = parseGroove('D. xu', 2);
    expect(g.slots).toEqual(['D', null, 'D', 'U']);
    expect([...g.accents]).toEqual([0]);
    expect([...g.mutes]).toEqual([2]);
  });
});

describe('son de l’exercice', () => {
  it('le piano laisse la place à la guitare folk, les guitares sont gardées', () => {
    expect(guitarVoice('concert')).toBe('steel');
    for (const v of ['steel', 'nylon', 'jazz'] as const) expect(guitarVoice(v)).toBe(v);
  });
  it('un coup résonne jusqu’au suivant, jamais au-delà de sa mesure', () => {
    const slots = ['D', null, 'D', 'U', null, null, null, null, 'D', null, null, null, null, null, null, null];
    expect(holdSlots(slots, 0, 8)).toBe(2);
    expect(holdSlots(slots, 2, 8)).toBe(1);
    expect(holdSlots(slots, 3, 8)).toBe(5); // fin de mesure : l’accord change
    expect(holdSlots(slots, 8, 8)).toBe(8);
    expect(slotMs(120, 4)).toBe(125);
  });
});
