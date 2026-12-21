import { describe, expect, it } from 'vitest';
import { COURSE_CHORDS } from '@/data/courseChords';
import { R, rhythmColumns, scheduleRhythm } from '@/data/courseRhythm';
import {
  BEATS_PER_BAR,
  REPERTOIRE_TEMPLATES,
  SONG_FORM,
  SONG_GRID,
  SONG_RHYTHMS,
  VERSE_BARS,
  barBeats,
  gridDurationMs,
  resolveBars,
  scheduleGrid,
} from '@/data/courseSong';
import { CHORD_TYPES, chordNotes, note, pitchClass, shapeRoot } from '@/theory';

describe('grille d’exemple', () => {
  it('chaque mesure compte exactement 4 temps', () => {
    for (const s of SONG_GRID) for (const b of resolveBars(s.bars)) expect(barBeats(b)).toBe(BEATS_PER_BAR);
  });
  it('« % » répète la mesure précédente et ne commence jamais une section', () => {
    for (const s of SONG_GRID) {
      expect('repeat' in s.bars[0]!).toBe(false);
      const r = resolveBars(s.bars);
      r.forEach((b, i) => b.repeated && expect(b.chords).toBe(r[i - 1]!.chords));
    }
    expect(() => resolveBars([{ repeat: true }])).toThrow();
  });
  it('le plan de la chanson ne cite que des sections existantes', () => {
    for (const id of SONG_FORM) expect(SONG_GRID.some((s) => s.id === id)).toBe(true);
  });
  it('tous les accords existent et restent dans la tonalité de Sol majeur', () => {
    const keyPcs = new Set([7, 9, 11, 0, 2, 4, 6]);
    for (const s of SONG_GRID)
      for (const b of resolveBars(s.bars))
        for (const c of b.chords) {
          const def = COURSE_CHORDS[c.id];
          expect(def).toBeDefined();
          for (const n of chordNotes(def.root, CHORD_TYPES[def.type])) expect(keyPcs.has(pitchClass(n))).toBe(true);
        }
  });
  it('la grille commence et finit sur Sol', () => {
    expect(SONG_GRID[0]!.bars[0]).toEqual({ chords: [{ id: 'G', beats: 4 }] });
    const last = resolveBars(SONG_GRID[SONG_GRID.length - 1]!.bars).at(-1)!;
    expect(last.chords[0]!.id).toBe('G');
  });
});

describe('lecture de la grille', () => {
  it('à 60 BPM, un temps = 1 s, et les changements tombent sur les bons temps', () => {
    const ev = scheduleGrid(VERSE_BARS, 60);
    expect(ev[0]).toMatchObject({ id: 'G', timeMs: 0, bar: 0 });
    expect(ev.find((e) => e.id === 'Am')!.timeMs).toBe(24000);
    expect(ev.find((e) => e.id === 'D')!.timeMs).toBe(26000);
    expect(gridDurationMs(VERSE_BARS, 60)).toBe(32000);
  });
  it('les durées des événements couvrent toute la grille sans trou', () => {
    const ev = scheduleGrid(VERSE_BARS, 120);
    ev.slice(1).forEach((e, i) => expect(e.timeMs).toBe(ev[i]!.timeMs + (ev[i]!.beats * 60000) / 120));
  });
});

describe('rythmes', () => {
  it('chaque rythme tient dans ses mesures', () => {
    for (const p of [SONG_RHYTHMS.verse, SONG_RHYTHMS.chorus]) {
      for (const h of p.hits) expect(h.at + h.beats).toBeLessThanOrEqual(p.beatsPerBar);
      expect(rhythmColumns(p)).toHaveLength(p.beatsPerBar * p.sub * p.bars);
    }
  });
  it('le refrain compte plus de coups que le couplet, lui-même plus que des noires', () => {
    const hits = (p: Parameters<typeof scheduleRhythm>[0]) => scheduleRhythm(p, 100).filter((e) => e.kind === 'hit').length;
    expect(hits(SONG_RHYTHMS.chorus)).toBeGreaterThan(hits(SONG_RHYTHMS.verse));
    expect(hits(SONG_RHYTHMS.verse)).toBeGreaterThan(hits(R.quarters));
  });
});

describe('capo et répertoire', () => {
  it('chanter en La avec les formes de Sol : capo 2', () => {
    expect(pitchClass(shapeRoot(note(5), 2))).toBe(pitchClass(note(4)));
  });
  it('les gabarits de répertoire utilisent des accords connus', () => {
    for (const t of REPERTOIRE_TEMPLATES) for (const c of t.chords) expect(COURSE_CHORDS[c]).toBeDefined();
  });
});
