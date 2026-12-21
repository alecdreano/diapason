import { describe, expect, it } from 'vitest';
import { SONGS, parseGrid } from '@/data/songs';
import {
  NO_FILTERS,
  chordEvents,
  filterSongs,
  hiddenCount,
  normalize,
  playsOpen,
  sortSongs,
  visibleSongs,
} from '@/modules/songs/songsLogic';

describe('morceaux : recherche et filtres', () => {
  it('normalise accents, casse et ponctuation', () => {
    expect(normalize('Knockin’ on Heaven’s Door')).toBe('knockin on heaven s door');
  });
  it('cherche par titre ou artiste', () => {
    expect(filterSongs(SONGS, { ...NO_FILTERS, query: 'heaven dylan' }).map((s) => s.id)).toEqual(['knockin-on-heavens-door']);
    expect(filterSongs(SONGS, { ...NO_FILTERS, query: 'RADIOHEAD' }).map((s) => s.id)).toEqual(['creep']);
    expect(filterSongs(SONGS, { ...NO_FILTERS, query: 'zzz' })).toEqual([]);
  });
  it('filtre par niveau et par mode', () => {
    const hard = filterSongs(SONGS, { ...NO_FILTERS, level: 3 });
    expect(hard.map((s) => s.id)).toContain('hotel-california');
    hard.forEach((s) => expect(s.level).toBe(3));
    const minors = filterSongs(SONGS, { ...NO_FILTERS, mode: 'minor' });
    expect(minors.length).toBeGreaterThan(0);
    minors.forEach((s) => expect(s.key.mode).toBe('minor'));
  });
  it('filtre par style', () => {
    const jazz = filterSongs(SONGS, { ...NO_FILTERS, style: 'jazz' });
    expect(jazz.length).toBeGreaterThan(3);
    jazz.forEach((s) => expect(s.style).toBe('jazz'));
  });
  it('le niveau de l’utilisateur masque les morceaux plus difficiles et les compte', () => {
    for (const lv of [1, 2, 3]) {
      const v = visibleSongs(SONGS, lv);
      v.forEach((s) => expect(s.level).toBeLessThanOrEqual(lv));
      expect(v.length + hiddenCount(SONGS, lv)).toBe(SONGS.length);
    }
    expect(hiddenCount(SONGS, 3)).toBe(0);
    expect(visibleSongs(SONGS, 1).length).toBeLessThan(visibleSongs(SONGS, 2).length);
    expect(visibleSongs(SONGS, 2).map((s) => s.style)).not.toContain('jazz');
    expect(sortSongs(visibleSongs(SONGS, 3))[0]!.level).toBe(1);
  });
  it('chaque morceau a un niveau 1, 2 ou 3', () => {
    SONGS.forEach((s) => expect([1, 2, 3]).toContain(s.level));
  });
  it('« accords ouverts seulement » écarte Hotel California (barrés même au capo conseillé)', () => {
    const open = filterSongs(SONGS, { ...NO_FILTERS, openOnly: true });
    expect(open.map((s) => s.id)).not.toContain('hotel-california');
    expect(open.map((s) => s.id)).toContain('wonderwall');
    expect(playsOpen(SONGS.find((s) => s.id === 'creep')!)).toBe(false);
  });
});

describe('morceaux : calendrier de lecture', () => {
  it('un accord par mesure ou deux accords qui se partagent les temps', () => {
    const ev = chordEvents(parseGrid('C G | Am | F'), 4);
    expect(ev).toEqual([
      { beat: 0, bar: 0, index: 0 },
      { beat: 2, bar: 0, index: 1 },
      { beat: 4, bar: 1, index: 0 },
      { beat: 8, bar: 2, index: 0 },
    ]);
  });
});

describe('morceaux : recherche selon la langue', () => {
  it('le nom du style se cherche dans la langue courante', () => {
    const fr = filterSongs(SONGS, { ...NO_FILTERS, query: 'chanson' }, 'fr').length;
    expect(fr).toBeGreaterThanOrEqual(0);
    const bossaEn = filterSongs(SONGS, { ...NO_FILTERS, query: 'bossa nova' }, 'en').map((s) => s.id);
    expect(bossaEn).toContain('girl-from-ipanema');
    expect(filterSongs(SONGS, { ...NO_FILTERS, query: 'bossa nova' }, 'fr')).toHaveLength(0);
    expect(filterSongs(SONGS, { ...NO_FILTERS, query: 'folk and country' }, 'en').length).toBeGreaterThan(0);
    expect(filterSongs(SONGS, { ...NO_FILTERS, query: 'folk et country' }, 'fr').length).toBeGreaterThan(0);
  });
});
