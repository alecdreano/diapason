import { describe, expect, it } from 'vitest';
import * as T from '@/data/courseTechniques';
import { HARMONIC_OFFSET, type TabStep, harmonicMidi, noteLabel, scheduleTab, tabDurationMs, toTabColumns } from '@/data/tablature';
import { midiAt, openStringMidi } from '@/theory';
import { TECHNIQUES_COURSE } from '@/modules/learn/TechniquesCourse';

const EXAMPLES: Record<string, TabStep[]> = Object.fromEntries(
  Object.entries(T).filter(([, v]) => Array.isArray(v) && typeof v[0] === 'object' && 'notes' in (v[0] as object)),
) as Record<string, TabStep[]>;
const pcs = (steps: TabStep[]) => [...new Set(scheduleTab(steps, 60).map((p) => p.midi % 12))].sort((a, b) => a - b);

describe('cours Techniques : harmoniques', () => {
  it('naturelles : frette 12 = octave, 7 = octave + quinte, 5 = deux octaves', () => {
    for (const s of [1, 2, 3, 4, 5, 6] as const) {
      expect(harmonicMidi(s, 12)).toBe(openStringMidi(s) + 12);
      expect(harmonicMidi(s, 7)).toBe(midiAt(s, 19));
      expect(harmonicMidi(s, 5)).toBe(midiAt(s, 24));
    }
    expect(HARMONIC_OFFSET[12]).toBe(12);
  });
  it('artificielles (pinch) : une octave au-dessus de la note appuyée, étiquette frette + 12', () => {
    const p = scheduleTab([{ notes: [{ string: 3, fret: 2, pinch: true }] }], 60)[0]!;
    expect(p.midi).toBe(midiAt(3, 2) + 12);
    expect(p.midi).toBe(midiAt(3, 14));
    expect(noteLabel({ string: 3, fret: 2, pinch: true })).toBe('<14>');
    expect(toTabColumns([{ notes: [{ string: 1, fret: 0, pinch: true }] }]).columns[0]![0]!.label).toBe('<12>');
  });
  it('les exemples du cours ne changent pas le rendu des notes ordinaires', () => {
    expect(scheduleTab([{ notes: [{ string: 6, fret: 5 }] }], 60)[0]!.midi).toBe(45);
    expect(noteLabel({ string: 6, fret: 5 })).toBe('5');
  });
});

describe('cours Techniques : exemples', () => {
  it('toutes les notes sont jouables (cordes 1-6, frettes 0-24, harmoniques naturelles à 5/7/12)', () => {
    for (const [name, steps] of Object.entries(EXAMPLES)) {
      expect(steps.length, name).toBeGreaterThan(0);
      for (const st of steps)
        for (const x of st.notes) {
          expect(x.string >= 1 && x.string <= 6, name).toBe(true);
          expect(x.fret >= 0 && x.fret <= 24, name).toBe(true);
          if (x.harmonic) expect([5, 7, 12], name).toContain(x.fret);
        }
      expect(tabDurationMs(steps, 60), name).toBeGreaterThan(0);
    }
  });
  it('alternate picking : ↓ et ↑ alternent strictement', () => {
    for (const steps of [T.ALT_OPEN, T.ALT_CHROMATIC, T.ALT_STRICT, T.TREMOLO]) {
      steps.forEach((st, i) => expect(st.above).toBe(i % 2 === 0 ? '↓' : '↑'));
    }
  });
  it('économie : même notes que l’alternance, deux ↓ au changement de corde', () => {
    expect(T.ECONOMY.map((s) => s.notes[0])).toEqual(T.ALT_STRICT.map((s) => s.notes[0]));
    expect(T.ECONOMY.map((s) => s.above).join('')).toBe('↓↑↓↓↑↓');
    // Gamme de Sol majeur : Ré Mi Fa♯ Sol La Si
    expect(scheduleTab(T.ECONOMY, 60).map((p) => p.midi % 12)).toEqual([2, 4, 6, 7, 9, 11]);
  });
  it('arpège p-i-m-a et Travis : les doigts sont sur les bonnes cordes, mesures de 4 temps', () => {
    const fingerString = { p: [4, 5, 6], i: [3, 1], m: [2], a: [1] } as Record<string, number[]>;
    for (const st of [...T.ARPEGGIO_PIMA, ...T.TRAVIS]) {
      expect(fingerString[st.above!], st.above).toContain(st.notes[0]!.string);
    }
    expect(tabDurationMs(T.TRAVIS, 60)).toBe(8000);
    expect(tabDurationMs(T.TRAVIS.slice(0, 8), 60)).toBe(4000);
    expect(T.TRAVIS_BARS).toEqual([8]);
    expect(pcs(T.ARPEGGIO_PIMA)).toEqual([0, 4, 7]); // Do Mi Sol
    expect(pcs(T.TRAVIS)).toEqual([0, 2, 4, 7, 11]); // Do, Ré (basse de Sol : Si, Ré…) sans note étrangère à Do ou Sol
  });
  it('grattage : une mesure de 4 temps', () => {
    expect(tabDurationMs(T.STRUM_C, 60)).toBe(4000);
    expect(tabDurationMs(T.DEAD_CHUCK, 60)).toBe(4000);
  });
  it('arpège de La mineur en sweep : La, Do, Mi seulement, montée puis redescente', () => {
    expect(pcs(T.SWEEP_AM)).toEqual([0, 4, 9]);
    const midis = scheduleTab(T.SWEEP_AM, 60).map((p) => p.midi);
    expect(midis).toEqual([...midis].reverse());
    expect([...midis].slice(0, 5)).toEqual([...midis.slice(0, 5)].sort((a, b) => a - b));
  });
  it('legato : les notes liées sont plus douces que les notes pincées', () => {
    const p = scheduleTab(T.TRILL, 60);
    expect(p[0]!.gain).toBeGreaterThan(p[1]!.gain);
    expect(p.map((x) => x.midi)).toEqual([
      midiAt(2, 5),
      midiAt(2, 7),
      midiAt(2, 5),
      midiAt(2, 7),
      midiAt(2, 5),
      midiAt(2, 7),
      midiAt(2, 5),
    ]);
  });
  it('bends : ton = deux demi-tons, demi-ton = un', () => {
    const p = scheduleTab(T.BENDS, 60);
    const peak = (i: number) => Math.max(...p[i]!.curve!.map((c) => c.semitones));
    expect(peak(0)).toBe(2);
    expect(peak(1)).toBe(1);
  });
  it('palm mute : notes plus courtes que les notes libres', () => {
    const p = scheduleTab(T.PALM_MUTE, 100);
    expect(p[0]!.cutMs).toBeDefined();
    expect(p[7]!.cutMs).toBeUndefined();
  });
});

describe('cours Techniques : structure', () => {
  it('5 à 10 leçons, ids uniques, id et groupe attendus', () => {
    const lessons = TECHNIQUES_COURSE.lessons;
    expect(lessons.length).toBeGreaterThanOrEqual(5);
    expect(lessons.length).toBeLessThanOrEqual(10);
    expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length);
    expect(TECHNIQUES_COURSE.id).toBe('techniques');
    expect(TECHNIQUES_COURSE.group).toBe('play');
  });
});
