import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DEFAULT_VOICE, parseVoice, VOICES } from '@/audio/voice';

describe('sons (guitares et pianos)', () => {
  it('chaque son a un nom, une description et un identifiant unique', () => {
    expect(new Set(VOICES.map((v) => v.id)).size).toBe(VOICES.length);
    for (const v of VOICES) {
      expect(v.name.length).toBeGreaterThan(2);
      expect(v.hint.length).toBeGreaterThan(2);
    }
  });
  it('chaque son a ses 49 notes enregistrées (Mi2 à Mi6)', () => {
    for (const v of VOICES)
      for (let midi = 40; midi <= 88; midi++) expect(existsSync(`public/sounds/${v.id}/${midi}.mp3`), `${v.id}/${midi}`).toBe(true);
  });
  it('retombe sur le son par défaut pour un réglage inconnu ou ancien (synthèse)', () => {
    expect(parseVoice('classic')).toBe(DEFAULT_VOICE);
    expect(parseVoice('samples')).toBe(DEFAULT_VOICE);
    expect(parseVoice(42)).toBe(DEFAULT_VOICE);
    expect(parseVoice('nylon')).toBe('nylon');
  });
});
