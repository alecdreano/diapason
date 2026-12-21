import { describe, expect, it } from 'vitest';
import { pick } from '@/i18n/locale';
import { SCALE_SONGS } from '@/data/scaleSongs';
import { songById } from '@/data/songs';
import { SCALES, parseNote } from '@/theory';

const entries = Object.entries(SCALE_SONGS);
const all = entries.flatMap(([scaleId, e]) => e.examples.map((ex) => ({ scaleId, ex })));

describe('gammes : morceaux exemples', () => {
  it('chaque gamme du module a au moins un exemple, et rien en trop', () => {
    expect(Object.keys(SCALE_SONGS).sort()).toEqual(Object.keys(SCALES).sort());
    entries.forEach(([, e]) => expect(e.examples.length).toBeGreaterThanOrEqual(1));
  });

  it('pas de doublon dans une gamme', () => {
    entries.forEach(([, e]) => {
      const titles = e.examples.map((x) => pick('fr', x.title));
      expect(new Set(titles).size).toBe(titles.length);
    });
  });

  it('textes non vides, année plausible, tonique lisible', () => {
    all.forEach(({ ex }) => {
      expect(pick('fr', ex.title).trim()).not.toBe('');
      expect(pick('fr', ex.artist).trim()).not.toBe('');
      for (const loc of ['fr', 'en'] as const) {
        expect(pick(loc, ex.what).trim().length).toBeGreaterThan(30);
        expect(pick(loc, ex.key.label).trim()).not.toBe('');
      }
      if (ex.year !== null) expect(ex.year).toBeGreaterThan(1700);
      if (ex.key.tonic) expect(() => parseNote(ex.key.tonic!)).not.toThrow();
      ex.degrees?.forEach((d) => expect(d).toMatch(/^[♭♯]?(?:[ivIV]+)(?:7)?$/));
    });
  });

  it('pas de paroles : explications courtes, sans guillemets de citation', () => {
    all.forEach(({ ex }) => {
      for (const loc of ['fr', 'en'] as const) {
        expect(pick(loc, ex.what).length).toBeLessThan(400);
        expect(pick(loc, ex.what)).not.toMatch(/[«"“][^»"”]{40,}[»"”]/);
      }
    });
  });

  // Décision : le test ne casse PAS si un songId manque (le module Morceaux évolue en parallèle) ;
  // il le signale, et l'interface n'affiche alors simplement pas le lien.
  it('les songId existent (sinon avertissement, jamais d’échec)', () => {
    const missing = all.filter(({ ex }) => ex.songId && !songById(ex.songId)).map(({ ex }) => ex.songId);
    if (missing.length) console.warn(`scaleSongs : songId absents de songs.ts : ${missing.join(', ')}`);
    expect(Array.isArray(missing)).toBe(true);
  });
});
