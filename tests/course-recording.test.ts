import { describe, expect, it } from 'vitest';
import {
  CENTER_PAN_DB,
  EXPORT_EXAMPLE,
  amplitudeToDb,
  bufferLatencyMs,
  bytesToMB,
  clips,
  compressedSizeBytes,
  dbToAmplitude,
  dynamicRangeDb,
  gainFactor,
  headroomDb,
  levelZone,
  panGains,
  pcmSizeBytes,
  roundTripLatencyMs,
  soundDistanceMeters,
} from '@/data/courseRecording';

describe('niveaux', () => {
  it('0 dBFS = pleine échelle, -6 dB ≈ moitié, -20 dB = un dixième', () => {
    expect(dbToAmplitude(0)).toBe(1);
    expect(dbToAmplitude(-6)).toBeCloseTo(0.501, 3);
    expect(dbToAmplitude(-20)).toBeCloseTo(0.1, 10);
    expect(gainFactor(6)).toBeCloseTo(2, 1);
  });
  it('dB et amplitude sont réciproques', () => {
    for (const db of [-60, -18, -12, -6, -1, 0]) expect(amplitudeToDb(dbToAmplitude(db))).toBeCloseTo(db, 10);
    expect(amplitudeToDb(0.5)).toBeCloseTo(-6.02, 2);
    expect(amplitudeToDb(0)).toBe(-Infinity);
  });
  it('marge et écrêtage', () => {
    expect(headroomDb(-9)).toBe(9);
    expect(clips(1.2)).toBe(true);
    expect(clips(1)).toBe(false);
  });
  it('zones de niveau', () => {
    expect(levelZone(0)).toBe('clip');
    expect(levelZone(-3)).toBe('hot');
    expect(levelZone(-6)).toBe('target');
    expect(levelZone(-12)).toBe('target');
    expect(levelZone(-20)).toBe('low');
  });
  it('plage dynamique : 16 bits ≈ 96 dB, 24 bits ≈ 144 dB', () => {
    expect(dynamicRangeDb(16)).toBeCloseTo(96, 0);
    expect(dynamicRangeDb(24)).toBeCloseTo(144, 0);
  });
});

describe('latence', () => {
  it('taille / fréquence', () => {
    expect(bufferLatencyMs(256, 48000)).toBeCloseTo(5.333, 3);
    expect(bufferLatencyMs(128, 48000)).toBeCloseTo(2.667, 3);
    expect(bufferLatencyMs(1024, 44100)).toBeCloseTo(23.22, 2);
  });
  it('doubler le tampon double la latence ; monter la fréquence la réduit', () => {
    expect(bufferLatencyMs(512, 48000)).toBeCloseTo(2 * bufferLatencyMs(256, 48000), 10);
    expect(bufferLatencyMs(256, 96000)).toBeLessThan(bufferLatencyMs(256, 48000));
  });
  it('aller-retour = 2 tampons ; 10 ms ≈ 3,4 m de distance', () => {
    expect(roundTripLatencyMs(256, 48000)).toBeCloseTo(10.667, 3);
    expect(soundDistanceMeters(10)).toBeCloseTo(3.43, 2);
  });
});

describe('poids des fichiers', () => {
  it('une minute de WAV 44,1 kHz / 16 bits stéréo ≈ 10,6 Mo', () => {
    expect(pcmSizeBytes(44100, 16, 2, 60)).toBe(10_584_000);
    expect(bytesToMB(pcmSizeBytes(44100, 16, 2, 60))).toBeCloseTo(10.58, 2);
  });
  it('24 bits pèse 1,5 fois plus que 16 bits ; mono moitié moins que stéréo', () => {
    expect(pcmSizeBytes(48000, 24, 2, 10)).toBe(1.5 * pcmSizeBytes(48000, 16, 2, 10));
    expect(pcmSizeBytes(48000, 16, 1, 10)).toBe(pcmSizeBytes(48000, 16, 2, 10) / 2);
  });
  it('MP3 128 kbit/s = 16 000 octets par seconde', () => {
    expect(compressedSizeBytes(128, 1)).toBe(16000);
  });
  it('exemple de 3 minutes : WAV ≈ 31,8 Mo, MP3 192 kbit/s ≈ 4,3 Mo', () => {
    const e = EXPORT_EXAMPLE;
    expect(bytesToMB(pcmSizeBytes(e.rate, e.bits, e.channels, e.seconds))).toBeCloseTo(31.75, 2);
    expect(bytesToMB(compressedSizeBytes(e.mp3Kbps, e.seconds))).toBeCloseTo(4.32, 2);
  });
});

describe('panoramique', () => {
  it('extrêmes et centre', () => {
    expect(panGains(-1).left).toBeCloseTo(1, 10);
    expect(panGains(-1).right).toBeCloseTo(0, 10);
    expect(panGains(1).right).toBeCloseTo(1, 10);
    expect(CENTER_PAN_DB).toBeCloseTo(-3.01, 2);
  });
  it('puissance constante', () => {
    for (const p of [-1, -0.5, 0, 0.3, 1]) {
      const g = panGains(p);
      expect(g.left ** 2 + g.right ** 2).toBeCloseTo(1, 10);
    }
  });
});
