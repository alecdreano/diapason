import { describe, expect, it } from 'vitest';
import {
  DEFAULT_TRAINER,
  SIGNATURE_PRESETS,
  clampTrainer,
  defaultAccents,
  fitAccents,
  groupingFor,
  nextAccent,
  signatureLabel,
  trainedBpm,
} from '@/audio/signatures';
import { bpmFromWeight, weightDistance } from '@/modules/home/pendulum';

describe('signatures rythmiques', () => {
  it('chaque préréglage : groupes cohérents avec le nombre de temps, accents complets', () => {
    for (const s of SIGNATURE_PRESETS) {
      const groups = groupingFor(s);
      expect(
        groups.reduce((a, b) => a + b, 0),
        signatureLabel(s),
      ).toBe(s.beats);
      expect(defaultAccents(s), signatureLabel(s)).toHaveLength(s.beats);
    }
  });
  it('4/4 : fort, faible, moyen, faible ; 6/8 : deux groupes de trois ; 7/8 : 2+2+3', () => {
    expect(defaultAccents({ beats: 4, unit: 4 })).toEqual([3, 1, 2, 1]);
    expect(defaultAccents({ beats: 6, unit: 8 })).toEqual([3, 1, 1, 2, 1, 1]);
    expect(defaultAccents({ beats: 7, unit: 8 })).toEqual([3, 1, 2, 1, 2, 1, 1]);
    expect(defaultAccents({ beats: 3, unit: 4 })).toEqual([3, 1, 1]);
  });
  it('toute signature personnalisée a un découpage qui totalise ses temps, et le premier temps est fort', () => {
    for (const unit of [4, 8] as const)
      for (let beats = 1; beats <= 12; beats++) {
        const s = { beats, unit };
        const g = groupingFor(s);
        expect(
          g.reduce((a, b) => a + b, 0),
          signatureLabel(s),
        ).toBe(beats);
        expect(
          g.every((x) => x >= 1 && x <= 3),
          signatureLabel(s),
        ).toBe(true);
        expect(defaultAccents(s)[0]).toBe(3);
      }
  });
  it('un accent change fort → moyen → faible → muet → fort', () => {
    expect([nextAccent(3), nextAccent(2), nextAccent(1), nextAccent(0)]).toEqual([2, 1, 0, 3]);
  });
  it('fitAccents : garde une liste valide, sinon revient aux accents par défaut', () => {
    const s = { beats: 4, unit: 4 } as const;
    expect(fitAccents([3, 0, 1, 2], s)).toEqual([3, 0, 1, 2]);
    expect(fitAccents([3, 0], s)).toEqual(defaultAccents(s));
    expect(fitAccents(undefined, s)).toEqual(defaultAccents(s));
    expect(fitAccents([3, 9, 1, 2], s)).toEqual([3, 1, 1, 2]);
  });
});

describe('accélération progressive', () => {
  const t = { on: true, step: 5, bars: 4, max: 120 };
  it('monte de `step` toutes les `bars` mesures, jamais avant, jamais au-delà du maximum', () => {
    expect(trainedBpm(100, 0, t)).toBe(100);
    expect(trainedBpm(100, 3, t)).toBe(100);
    expect(trainedBpm(100, 4, t)).toBe(105);
    expect(trainedBpm(100, 8, t)).toBe(105);
    expect(trainedBpm(118, 4, t)).toBe(120);
    expect(trainedBpm(120, 4, t)).toBe(120);
  });
  it('désactivée : ne change rien ; un tempo déjà au-dessus du maximum n’est pas ramené en arrière', () => {
    expect(trainedBpm(100, 4, { ...t, on: false })).toBe(100);
    expect(trainedBpm(150, 4, t)).toBe(150);
  });
  it('réglages sauvegardés : bornés, valeurs par défaut si absents ou absurdes', () => {
    expect(clampTrainer(undefined)).toEqual(DEFAULT_TRAINER);
    expect(clampTrainer({ on: true, step: 99, bars: 0, max: 999 })).toEqual({ on: true, step: 20, bars: 1, max: 240 });
    expect(clampTrainer({ step: Number.NaN })).toEqual(DEFAULT_TRAINER);
  });
});

describe('poids du balancier', () => {
  it('haut = lent, bas = rapide, et la conversion est réversible', () => {
    expect(weightDistance(30)).toBeGreaterThan(weightDistance(240));
    for (const bpm of [30, 60, 100, 133, 200, 240]) expect(bpmFromWeight(weightDistance(bpm))).toBe(bpm);
  });
  it('hors de la tige : le tempo reste dans les bornes', () => {
    expect(bpmFromWeight(0)).toBe(240);
    expect(bpmFromWeight(999)).toBe(30);
  });
});

describe('réglages sauvegardés du métronome', () => {
  it('ancien format (tempo, temps, subdivision, volume) : complété avec les valeurs par défaut', async () => {
    const { normalizeSettings } = await import('@/modules/home/metroSettings');
    const s = normalizeSettings({ bpm: 90, beatsPerBar: 3, subdivision: 2, volume: 0.5 });
    expect(s).toMatchObject({ bpm: 90, beatsPerBar: 3, unit: 4, subdivision: 2, volume: 0.5, timbre: 'classic' });
    expect(s.accents).toEqual([3, 1, 1]);
    expect(s.trainer.on).toBe(false);
  });
  it('valeurs absurdes ou absentes : bornées, jamais d’erreur', async () => {
    const { normalizeSettings } = await import('@/modules/home/metroSettings');
    expect(normalizeSettings(null)).toMatchObject({ bpm: 100, beatsPerBar: 4, unit: 4, subdivision: 1 });
    const s = normalizeSettings({ bpm: 9999, beatsPerBar: 40, unit: 3 as never, volume: -3, timbre: 'nope' as never });
    expect(s).toMatchObject({ bpm: 240, beatsPerBar: 12, unit: 4, volume: 0.1, timbre: 'classic' });
    expect(s.accents).toHaveLength(12);
  });
  it('accents sauvegardés conservés quand ils correspondent à la signature', async () => {
    const { normalizeSettings } = await import('@/modules/home/metroSettings');
    expect(normalizeSettings({ beatsPerBar: 4, accents: [3, 0, 2, 1] }).accents).toEqual([3, 0, 2, 1]);
    expect(normalizeSettings({ beatsPerBar: 6, unit: 8, accents: [3, 0] }).accents).toEqual([3, 1, 1, 2, 1, 1]);
  });
});
