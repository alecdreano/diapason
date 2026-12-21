import { describe, expect, it } from 'vitest';
import { DIRECTORS_CUT, LEGENDS } from '@/data/culture';
import { CHANNEL_GROUPS } from '@/data/channels';
import { courseById, COURSES } from '@/modules/learn/catalog';

describe('culture guitariste : fiches', () => {
  const all = [...LEGENDS, ...DIRECTORS_CUT];
  it('identifiants uniques, textes français et anglais présents', () => {
    expect(new Set(all.map((g) => g.id)).size).toBe(all.length);
    for (const g of all) {
      for (const v of [g.life, g.origin, g.styles, g.hook, g.tip, g.story, g.why]) {
        expect(v.fr, g.id).toBeTruthy();
        expect(v.en, g.id).toBeTruthy();
      }
      expect(g.story.fr.length, g.id).toBe(g.story.en.length);
      expect(g.why.fr.length, g.id).toBe(g.why.en.length);
      expect(g.songs.length > 0 || g.songsNote, g.id).toBeTruthy();
      expect(g.search.length, g.id).toBeGreaterThan(3);
    }
  });
  it('la sélection du directeur contient les 11 artistes demandés', () => {
    expect(DIRECTORS_CUT.map((g) => g.id)).toEqual([
      'john-butler',
      'john-mayer',
      'alan-gogoll',
      'alexi-laiho',
      'andre-nieri',
      'mateus-asato',
      'matteo-mancuso',
      'guthrie-govan',
      'julian-lage',
      'eric-gales',
      'pierre-danel',
    ]);
    expect(DIRECTORS_CUT[0]!.songs).toContain('Ocean');
  });
  it('les trois cours sont déclarés dans le groupe culture', () => {
    for (const id of ['legends', 'directors-cut', 'channels']) {
      const c = courseById(id)!;
      expect(c.group).toBe('culture');
      expect(c.en?.title, id).toBeTruthy();
    }
    expect(COURSES.filter((c) => c.group === 'culture')).toHaveLength(3);
  });
});

describe('culture guitariste : chaînes YouTube', () => {
  const channels = CHANNEL_GROUPS.flatMap((g) => g.channels);
  it('chaque chaîne a une adresse YouTube valide, sans doublon', () => {
    expect(new Set(channels.map((c) => c.id)).size).toBe(channels.length);
    expect(new Set(channels.map((c) => c.url)).size).toBe(channels.length);
    for (const c of channels) {
      expect(c.url, c.id).toMatch(/^https:\/\/www\.youtube\.com\/(@[\w.-]+|channel\/UC[\w-]{22}|c\/[\w-]+|user\/[\w-]+|[\w-]+)$/);
      expect(c.blurb.fr && c.blurb.en && c.level.fr && c.level.en, c.id).toBeTruthy();
    }
  });
  it('couvre plusieurs styles et au moins cinq chaînes francophones', () => {
    expect(CHANNEL_GROUPS.length).toBeGreaterThanOrEqual(6);
    expect(channels.filter((c) => c.lang === 'FR').length).toBeGreaterThanOrEqual(5);
  });
});
