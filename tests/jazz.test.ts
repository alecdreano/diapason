import { describe, expect, it } from 'vitest';
import {
  CHORD_BEATS,
  JAZZ_KINDS,
  MAJOR_CELLS,
  MINOR_CELLS,
  createJazzStream,
  jazzChordNotes,
  jazzSymbol,
  mod,
  pianoVoicing,
  pitchClass,
  tonicFor,
  type JazzSlot,
  type PianoVoicing,
} from '@/theory';
import { transpose } from '@/theory/intervals';

/** Petit générateur pseudo-aléatoire reproductible (mulberry32). */
function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('grille de jazz infinie', () => {
  it('toutes les cellules s’écrivent dans les 12 tonalités, sans double altération impossible', () => {
    for (const minor of [false, true])
      for (let pc = 0; pc < 12; pc++) {
        const tonic = tonicFor(pc, minor);
        expect(pitchClass(tonic)).toBe(pc);
        for (const cell of minor ? MINOR_CELLS : MAJOR_CELLS)
          for (const st of cell.steps) {
            const kinds = Array.isArray(st.kind) ? st.kind : [st.kind];
            for (const k of kinds as (keyof typeof JAZZ_KINDS)[]) {
              const root = transpose(tonic, st.at);
              expect(() => jazzChordNotes({ root, kind: JAZZ_KINDS[k] }), `${cell.id} ${pc} ${k}`).not.toThrow();
            }
          }
      }
  });

  it('une tonalité mineure s’écrit Do♯ / Sol♯ (pas Ré♭ / La♭), une majeure Ré♭ / La♭', () => {
    expect(jazzSymbol({ root: tonicFor(1, true), kind: JAZZ_KINDS.m9 }, 'en')).toBe('C♯m9');
    expect(jazzSymbol({ root: tonicFor(8, true), kind: JAZZ_KINDS.m9 }, 'en')).toBe('G♯m9');
    expect(jazzSymbol({ root: tonicFor(1, false), kind: JAZZ_KINDS.maj9 }, 'en')).toBe('D♭maj9');
    expect(jazzSymbol({ root: tonicFor(7, false), kind: JAZZ_KINDS.dom13 }, 'fr')).toBe('Sol13');
  });

  it('le flux est infini, varié et reste musical sur 4000 accords', () => {
    for (const seed of [1, 2, 3, 42]) {
      const stream = createJazzStream(seeded(seed));
      const slots: JazzSlot[] = [];
      for (let i = 0; i < 4000; i++) slots.push(stream.next());
      const kinds = new Set(slots.map((s) => s.chord.kind.id));
      const roots = new Set(slots.map((s) => pitchClass(s.chord.root)));
      expect(kinds.size, `seed ${seed}`).toBeGreaterThanOrEqual(12);
      expect(roots.size).toBe(12); // il parcourt toutes les tonalités
      for (const s of slots) expect(s.beats).toBe(CHORD_BEATS); // même durée pour tous les accords
      // on ne répète jamais deux fois exactement le même accord d'affilée
      for (let i = 1; i < slots.length; i++) {
        const a = slots[i - 1]!.chord;
        const b = slots[i]!.chord;
        expect(pitchClass(a.root) === pitchClass(b.root) && a.kind.id === b.kind.id, `seed ${seed} #${i}`).toBe(false);
      }
    }
  });

  it('le flux est reproductible avec le même tirage', () => {
    const run = (seed: number) => {
      const st = createJazzStream(seeded(seed));
      return Array.from({ length: 60 }, () => jazzSymbol(st.next().chord, 'en')).join(' ');
    };
    expect(run(7)).toBe(run(7));
    expect(run(7)).not.toBe(run(8));
  });
});

describe('voicings de piano', () => {
  it('basse = fondamentale, main droite = notes de l’accord, registre doux, voix liées', () => {
    const stream = createJazzStream(seeded(11));
    let prev: PianoVoicing | undefined;
    let moves = 0;
    let count = 0;
    for (let i = 0; i < 2000; i++) {
      const chord = stream.next().chord;
      const v = pianoVoicing(chord, prev);
      const pcs = new Set(jazzChordNotes(chord).map(pitchClass));
      expect(mod(v.bass[0]!, 12)).toBe(pitchClass(chord.root));
      expect(v.bass[0]!).toBeGreaterThanOrEqual(36);
      expect(v.bass[0]!).toBeLessThanOrEqual(47);
      expect(v.hand.length).toBeGreaterThanOrEqual(3);
      for (const m of v.hand) {
        expect(pcs.has(mod(m, 12))).toBe(true);
        expect(m).toBeGreaterThanOrEqual(55);
        expect(m).toBeLessThanOrEqual(76);
      }
      expect(v.hand[v.hand.length - 1]! - v.hand[0]!).toBeLessThanOrEqual(12);
      const asc = [...v.hand].sort((a, b) => a - b);
      for (let k = 1; k < asc.length; k++) expect(asc[k]! - asc[k - 1]!).toBeGreaterThanOrEqual(2);
      if (prev) {
        moves += Math.abs(asc.reduce((a, b) => a + b, 0) / asc.length - prev.hand.reduce((a, b) => a + b, 0) / prev.hand.length);
        count++;
      }
      prev = v;
    }
    expect(moves / count).toBeLessThan(3); // le centre de la main droite bouge peu d'un accord à l'autre
  });
});

describe('rythme des changements d’accord', () => {
  it('un accord dure de 8 s (lent) à 2 s (rapide) selon la jauge, toujours la même durée à réglage égal', async () => {
    const { beatSeconds } = await import('@/audio/alex');
    expect(beatSeconds(0) * CHORD_BEATS).toBeCloseTo(8, 5);
    expect(beatSeconds(1) * CHORD_BEATS).toBeCloseTo(2, 5);
    expect(beatSeconds(0.5)).toBeLessThan(beatSeconds(0.4));
    expect(beatSeconds(-3)).toBe(beatSeconds(0));
    expect(beatSeconds(9)).toBe(beatSeconds(1));
  });
});
