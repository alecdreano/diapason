import { describe, expect, it } from 'vitest';
import { SONGS, parseGrid } from '@/data/songs';
import { NO_FILTERS, chordEvents, filterSongs, normalize, playsOpen } from '@/modules/songs/songsLogic';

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
    expect(filterSongs(SONGS, { ...NO_FILTERS, level: 3 }).map((s) => s.id)).toEqual(['hotel-california']);
    const minors = filterSongs(SONGS, { ...NO_FILTERS, mode: 'minor' });
    expect(minors.length).toBeGreaterThan(0);
    minors.forEach((s) => expect(s.key.mode).toBe('minor'));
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
