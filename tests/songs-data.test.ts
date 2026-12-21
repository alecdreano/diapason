import { describe, expect, it } from 'vitest';
import {
  SONGS,
  barreFreeCapos,
  chordRoman,
  distinctChords,
  isDiatonicChord,
  parseChord,
  parseGrid,
  reachableKeys,
  shapeOf,
  songKeyRoot,
  transposeChord,
  withChords,
} from '@/data/songs';
import { positionsFor } from '@/data/chordPositions';
import { STRUM_PATTERNS } from '@/data/strumPatterns';
import { COURSES } from '@/modules/learn/catalog';
import { CHORD_TYPES, capoOptions, formatNote, parseNote, voicingMatches } from '@/theory';

describe('morceaux : données', () => {
  it('12 à 16 morceaux, id kebab-case unique', () => {
    expect(SONGS.length).toBeGreaterThanOrEqual(12);
    expect(SONGS.length).toBeLessThanOrEqual(16);
    const ids = SONGS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    ids.forEach((id) => expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/));
  });

  it('classés du plus facile au plus dur', () => {
    const levels = SONGS.map((s) => s.level);
    expect(levels).toEqual([...levels].sort());
  });

  it('champs cohérents : année, tempo, capo, rythmique, cours', () => {
    for (const s of SONGS) {
      expect(s.year, s.id).toBeGreaterThan(1950);
      expect(s.year, s.id).toBeLessThan(2000);
      expect(s.bpm, s.id).toBeGreaterThanOrEqual(40);
      expect(s.bpm, s.id).toBeLessThanOrEqual(200);
      if (s.capo !== undefined) expect(s.capo, s.id).toBeGreaterThan(0);
      if (s.capo !== undefined) expect(s.capo, s.id).toBeLessThanOrEqual(7);
      expect(
        STRUM_PATTERNS.some((p) => p.id === s.strum.pattern),
        s.id,
      ).toBe(true);
      expect(
        COURSES.some((c) => c.id === s.course),
        s.id,
      ).toBe(true);
      expect(s.note.length, s.id).toBeGreaterThan(10);
    }
  });

  it('aucune propriété « paroles » (droit d’auteur)', () => {
    const keys = new Set<string>();
    const walk = (v: unknown): void => {
      if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === 'object')
        for (const [k, x] of Object.entries(v)) {
          keys.add(k);
          walk(x);
        }
    };
    walk(SONGS);
    for (const k of keys) expect(k).not.toMatch(/lyric|parole|texte|verse|riff|tab/i);
  });

  it('le nombre de mesures est cohérent avec la mesure : chaque mesure a 1 à 2 accords', () => {
    for (const s of SONGS) {
      expect(s.sections.length, s.id).toBeGreaterThan(0);
      for (const sec of s.sections) {
        const bars = parseGrid(sec.grid);
        expect(bars.length, `${s.id}/${sec.id}`).toBeGreaterThanOrEqual(2);
        // Un accord par temps au plus ; en 4 temps, 2 accords = 2 temps chacun.
        bars.forEach((b) => expect(s.beats % b.length === 0 && b.length <= s.beats, `${s.id}/${sec.id}`).toBe(true));
        // Les boucles d'accords se lisent par blocs de 2, 4 ou 8 mesures.
        expect([2, 4, 8, 16]).toContain(bars.length);
      }
    }
  });

  it('chaque accord existe dans la théorie et a un doigté conforme (original, capo conseillé)', () => {
    for (const s of SONGS) {
      for (const c of distinctChords(s)) {
        for (const capo of new Set([0, s.capo ?? 0])) {
          const shape = shapeOf(c, capo);
          const pos = positionsFor(shape.root, shape.type);
          expect(pos.length, `${s.id} ${c.symbol} capo ${capo}`).toBeGreaterThan(0);
          pos.forEach((p) => expect(voicingMatches(p.voicing, shape.root, CHORD_TYPES[shape.type]), `${s.id} ${c.symbol}`).toBe(true));
        }
      }
    }
  });

  it('accords diatoniques, sauf exceptions listées, justifiées et toutes utilisées', () => {
    for (const s of SONGS) {
      const key = songKeyRoot(s);
      const out = distinctChords(s).filter((c) => !isDiatonicChord(key, s.key.mode, c));
      const outSymbols = out.map((c) => c.symbol).sort();
      expect(Object.keys(s.exceptions ?? {}).sort(), s.id).toEqual(outSymbols);
      Object.values(s.exceptions ?? {}).forEach((why) => expect(why.length).toBeGreaterThan(20));
    }
  });

  it('le premier accord est la tonique (ou presque : un morceau commence sur I / i)', () => {
    for (const s of SONGS) {
      const first = parseGrid(s.sections[0]!.grid)[0]![0]!;
      expect(['I', 'i', 'i7', 'I7'], s.id).toContain(chordRoman(songKeyRoot(s), s.key.mode, first));
    }
  });

  it('degrés calculés par la théorie', () => {
    const roman = (id: string, symbol: string) => {
      const s = SONGS.find((x) => x.id === id)!;
      return chordRoman(songKeyRoot(s), s.key.mode, parseChord(symbol));
    };
    expect(roman('stand-by-me', 'F#m')).toBe('vi');
    expect(roman('stand-by-me', 'E')).toBe('V');
    expect(roman('creep', 'B')).toBe('III');
    expect(roman('creep', 'Cm')).toBe('iv');
    expect(roman('louie-louie', 'Em')).toBe('v');
    expect(roman('zombie', 'D')).toBe('VII');
    expect(roman('hotel-california', 'F#7')).toBe('V7');
    expect(roman('wonderwall', 'B7sus4')).toBe('IV7sus4');
  });

  it('la tonalité d’origine est cohérente avec le capo conseillé (formes ouvertes)', () => {
    for (const s of SONGS.filter((x) => x.capo)) {
      const opt = capoOptions(songKeyRoot(s), s.key.mode).find((o) => o.capo === s.capo)!;
      expect(opt, s.id).toBeDefined();
    }
    const wonder = SONGS.find((s) => s.id === 'wonderwall')!;
    expect(
      distinctChords(wonder)
        .map((c) => shapeOf(c, 2))
        .map((c) => c.symbol),
    ).toEqual(['Em7', 'G', 'Dsus4', 'A7sus4']);
    const stand = SONGS.find((s) => s.id === 'stand-by-me')!;
    expect(distinctChords(stand).map((c) => shapeOf(c, 2).symbol)).toEqual(['G', 'Em', 'C', 'D']);
    const hotel = SONGS.find((s) => s.id === 'hotel-california')!;
    expect(distinctChords(hotel).map((c) => shapeOf(c, 2).symbol)).toEqual(['Am', 'E7', 'G', 'D', 'F', 'C', 'Dm']);
  });
});

describe('morceaux : textes', () => {
  it('les accords entre accolades se lisent et suivent la notation', () => {
    for (const s of SONGS)
      for (const t of [s.note, s.simplified ?? '']) for (const n of ['fr', 'en'] as const) expect(withChords(t, n)).not.toMatch(/[{}]/);
    expect(withChords('{Em7} et {F#}/{B}', 'fr')).toBe('Mim7 et Fa♯/Si');
    expect(withChords('{Em7}', 'en')).toBe('Em7');
  });
});

describe('morceaux : transposition et capo', () => {
  it('transposition en conservant l’orthographe', () => {
    const c = parseChord('F#m');
    const t = transposeChord(c, parseNote('A'), parseNote('Eb'));
    expect(t.symbol).toBe('Cm');
    const b = transposeChord(parseChord('E'), parseNote('A'), parseNote('F#'));
    expect(b.symbol).toBe('C♯');
    const m = transposeChord(parseChord('Cm'), parseNote('G'), parseNote('Bb'));
    expect(m.symbol).toBe('E♭m');
  });

  it('toutes les tonalités atteignables redonnent l’original en revenant', () => {
    for (const s of SONGS) {
      const from = songKeyRoot(s);
      for (const to of reachableKeys(s)) {
        for (const c of distinctChords(s)) {
          const back = transposeChord(transposeChord(c, from, to), to, from);
          expect(back.symbol, `${s.id} → ${formatNote(to, 'en')}`).toBe(c.symbol);
        }
      }
      expect(reachableKeys(s).length, s.id).toBeGreaterThanOrEqual(10);
    }
  });

  it('« sans barrés » : capo où toutes les formes sont ouvertes', () => {
    const wonder = SONGS.find((s) => s.id === 'wonderwall')!;
    expect(barreFreeCapos(distinctChords(wonder))).toContain(2);
    const stand = SONGS.find((s) => s.id === 'stand-by-me')!;
    expect(barreFreeCapos(distinctChords(stand))).toContain(2);
  });
});
