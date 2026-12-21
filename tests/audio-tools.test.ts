import { describe, expect, it } from 'vitest';
import { BeatClock, clampBpm, tapTempo, tempoName } from '@/audio/beatClock';
import { analyzeAgainstTuning, centsBetween, detectPitch, nearestNote } from '@/audio/pitch';
import { pluck } from './helpers/karplus';
import { STANDARD_TUNING, TUNINGS, STRING_NUMBERS, midiToFrequency } from '@/theory';

const SR = 44100;
const sine = (f: number, n = 4096, harmonics: number[] = [1]) => {
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++)
    for (const [k, h] of harmonics.entries()) out[i]! += (Math.sin((2 * Math.PI * f * (k + 1) * i) / SR) * h) / harmonics.length;
  return out;
};

describe('détection de hauteur (YIN)', () => {
  for (const f of [82.41, 110, 146.83, 196, 246.94, 329.63, 440, 659.26]) {
    it(`sinus à ${f} Hz détecté à moins de 1 cent`, () => {
      const r = detectPitch(sine(f), SR);
      expect(r).not.toBeNull();
      expect(Math.abs(centsBetween(r!.frequency, f))).toBeLessThan(1);
      expect(r!.clarity).toBeGreaterThan(0.9);
    });
  }
  it('mesure un écart de +20 cents', () => {
    const f = 196 * Math.pow(2, 20 / 1200);
    expect(centsBetween(detectPitch(sine(f), SR)!.frequency, 196)).toBeCloseTo(20, 0);
  });
  it("ne se trompe pas d'octave quand l'harmonique 2 est aussi forte que le fondamental", () => {
    const r = detectPitch(sine(110, 4096, [1, 1, 0.5]), SR);
    expect(Math.abs(centsBetween(r!.frequency, 110))).toBeLessThan(2);
  });
  it("retrouve les 6 cordes d'une guitare synthétisée (±12 cents du nominal)", () => {
    for (const s of STRING_NUMBERS) {
      const f = midiToFrequency(STANDARD_TUNING.midi[s]);
      const samples = pluck({ frequency: f, sampleRate: SR }).subarray(Math.floor(0.1 * SR), Math.floor(0.1 * SR) + 4096);
      const r = detectPitch(samples, SR);
      expect(r, `corde ${s}`).not.toBeNull();
      expect(Math.abs(centsBetween(r!.frequency, f)), `corde ${s}`).toBeLessThan(12);
    }
  });
  it('renvoie null pour le silence et pour le bruit', () => {
    expect(detectPitch(new Float32Array(4096), SR)).toBeNull();
    let seed = 7;
    const noise = Float32Array.from({ length: 4096 }, () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 0.5);
    expect(detectPitch(noise, SR)).toBeNull();
  });
  it('ignore un signal trop faible', () => {
    const quiet = sine(220).map((v) => v * 0.001);
    expect(detectPitch(quiet, SR)).toBeNull();
  });
});

describe("analyse d'accordage", () => {
  it("reconnaît la corde visée et le sens de l'erreur", () => {
    const flatA = 110 * Math.pow(2, -15 / 1200);
    const a = analyzeAgainstTuning(flatA, STANDARD_TUNING);
    expect(a.string).toBe(5);
    expect(a.cents).toBeCloseTo(-15, 1);
    const sharpE = 329.63 * Math.pow(2, 30 / 1200);
    expect(analyzeAgainstTuning(sharpE, STANDARD_TUNING)).toMatchObject({ string: 1 });
    expect(analyzeAgainstTuning(sharpE, STANDARD_TUNING).cents).toBeGreaterThan(29);
  });
  it("s'adapte à l'accordage : en Drop D, la corde grave vise Ré2", () => {
    const drop = TUNINGS.find((t) => t.id === 'dropD')!;
    const a = analyzeAgainstTuning(73.42, drop);
    expect(a.string).toBe(6);
    expect(Math.abs(a.cents)).toBeLessThan(1);
  });
  it('nearestNote : La4 et Do4', () => {
    expect(nearestNote(440)).toEqual({ midi: 69, cents: 0 });
    expect(nearestNote(261.63).midi).toBe(60);
    expect(nearestNote(446.4).cents).toBeCloseTo(25, 0);
  });
});

describe('horloge du métronome', () => {
  it('120 BPM en 4/4 : un temps toutes les 0,5 s, accent sur le premier', () => {
    const clock = new BeatClock({ bpm: 120, beatsPerBar: 4, subdivision: 1 }, 10);
    const ticks = clock.collect(12.01);
    expect(ticks.map((t) => +(t.time - 10).toFixed(3))).toEqual([0, 0.5, 1, 1.5, 2]);
    expect(ticks.map((t) => t.beat)).toEqual([0, 1, 2, 3, 0]);
  });
  it('ne perd ni ne répète aucun tick entre deux appels', () => {
    const clock = new BeatClock({ bpm: 90, beatsPerBar: 3, subdivision: 2 }, 0);
    const all = [...clock.collect(1), ...clock.collect(2), ...clock.collect(3)];
    const direct = new BeatClock({ bpm: 90, beatsPerBar: 3, subdivision: 2 }, 0).collect(3);
    expect(all).toEqual(direct);
  });
  it('croches : deux ticks par temps, le second est une subdivision', () => {
    const t = new BeatClock({ bpm: 60, beatsPerBar: 2, subdivision: 2 }, 0).collect(2);
    expect(t.map((x) => `${x.beat}.${x.sub}`)).toEqual(['0.0', '0.1', '1.0', '1.1']);
    expect(t.map((x) => x.time)).toEqual([0, 0.5, 1, 1.5]);
  });
  it("un changement de tempo s'applique au tick suivant, sans à-coup", () => {
    const clock = new BeatClock({ bpm: 60, beatsPerBar: 4, subdivision: 1 }, 0);
    const a = clock.collect(1.5); // ticks à 0 et 1
    clock.update({ bpm: 120, beatsPerBar: 4, subdivision: 1 });
    const b = clock.collect(3.1); // le tick à 2 est déjà calé, puis un toutes les 0,5 s
    expect(a.map((t) => t.time)).toEqual([0, 1]);
    expect(b.map((t) => t.time)).toEqual([2, 2.5, 3]);
  });
  it('changer le nombre de temps en cours de route reste cohérent', () => {
    const clock = new BeatClock({ bpm: 120, beatsPerBar: 4, subdivision: 1 }, 0);
    clock.collect(1.8); // 4 ticks, prochain = temps 4 → 0
    clock.update({ bpm: 120, beatsPerBar: 3, subdivision: 1 });
    expect(clock.collect(3).every((t) => t.beat >= 0 && t.beat < 3)).toBe(true);
  });
});

describe('tap tempo et noms de tempo', () => {
  it('120 BPM : un tap toutes les 500 ms', () => {
    expect(tapTempo([0, 500, 1000, 1500])).toBe(120);
  });
  it('un seul tap ne suffit pas', () => {
    expect(tapTempo([0])).toBeNull();
    expect(tapTempo([])).toBeNull();
  });
  it('repart de zéro après une pause de plus de 2 s', () => {
    expect(tapTempo([0, 1000, 6000, 6500, 7000])).toBe(120); // la série d'avant la pause est ignorée
    expect(tapTempo([0, 5000])).toBeNull(); // un seul tap depuis la pause
  });
  it('reste dans les bornes', () => {
    expect(tapTempo([0, 100])).toBe(240);
    expect(tapTempo([0, 1900])).toBe(32);
    expect(clampBpm(10)).toBe(30);
    expect(clampBpm(999)).toBe(240);
  });
  it('nomme les tempos', () => {
    expect(tempoName(50)).toBe('Largo');
    expect(tempoName(72)).toBe('Adagio');
    expect(tempoName(100)).toBe('Andante');
    expect(tempoName(120)).toBe('Allegro');
    expect(tempoName(240)).toBe('Prestissimo');
  });
});
