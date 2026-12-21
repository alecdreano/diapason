import { describe, expect, it } from 'vitest';
import {
  SONGS,
  barreFreeCapos,
  chordRoman,
  distinctChords,
  isDiatonicChord,
  parseChord,
  parseGrid,
  STYLE_NAME,
  reachableKeys,
  shapeOf,
  songKeyRoot,
  transposeChord,
  withChords,
} from '@/data/songs';
import { normalize, sortSongs } from '@/modules/songs/songsLogic';
import { positionsFor } from '@/data/chordPositions';
import { STRUM_PATTERNS } from '@/data/strumPatterns';
import { COURSES } from '@/modules/learn/catalog';
import { CHORD_TYPES, capoOptions, formatNote, parseNote, voicingMatches } from '@/theory';

describe('morceaux : données', () => {
  it('au moins 12 morceaux, id kebab-case unique', () => {
    expect(SONGS.length).toBeGreaterThanOrEqual(12);
    const ids = SONGS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    ids.forEach((id) => expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/));
  });

  it('le tri présente le plus facile d’abord, puis par titre', () => {
    const sorted = sortSongs(SONGS);
    expect(sorted).toHaveLength(SONGS.length);
    const levels = sorted.map((s) => s.level);
    expect(levels).toEqual([...levels].sort());
    const ones = sorted.filter((s) => s.level === 1).map((s) => normalize(s.title));
    expect(ones).toEqual([...ones].sort());
  });

  it('chaque morceau a un style connu, et chaque style est utilisé', () => {
    for (const s of SONGS) expect(Object.keys(STYLE_NAME), s.id).toContain(s.style);
    for (const st of ['folk', 'pop-rock', 'blues', 'jazz', 'bossa'])
      expect(
        SONGS.some((s) => s.style === st),
        st,
      ).toBe(true);
  });

  it('champs cohérents : année, tempo, capo, rythmique, cours', () => {
    for (const s of SONGS) {
      expect(s.year, s.id).toBeGreaterThan(1925);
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
      expect(s.note.fr.length, s.id).toBeGreaterThan(10);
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
        // Longueurs usuelles : boucles de 2, 4, 8 mesures ; blues de 12 ; thèmes de 16 ou 32.
        expect(bars.length % 2 === 0 && bars.length <= 32, `${s.id}/${sec.id}`).toBe(true);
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
      Object.values(s.exceptions ?? {}).forEach((why) => {
        expect(why.fr.length).toBeGreaterThan(20);
        expect(why.en.length).toBeGreaterThan(20);
      });
    }
  });

  it('le premier accord est la tonique (sauf les standards de jazz qui s’ouvrent sur un ii)', () => {
    for (const s of SONGS.filter((x) => x.style !== 'jazz' && x.style !== 'bossa')) {
      const first = parseGrid(s.sections[0]!.grid)[0]![0]!;
      expect(['I', 'i', 'i7', 'I7'], s.id).toContain(chordRoman(songKeyRoot(s), s.key.mode, first));
    }
  });

  it('« % » répète la mesure précédente ; « m7b5 » se lit m7♭5', () => {
    const bars = parseGrid('Dm7 | % | G7');
    expect(bars).toHaveLength(3);
    expect(bars[1]).toBe(bars[0]);
    expect(() => parseGrid('% | C')).toThrow();
    expect(parseChord('Bm7b5').symbol).toBe('Bm7♭5');
    expect(parseChord('B♭maj7').symbol).toBe('B♭maj7');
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
      for (const t of [s.note, s.simplified ?? { fr: '', en: '' }])
        for (const lang of ['fr', 'en'] as const) for (const n of ['fr', 'en'] as const) expect(withChords(t[lang], n)).not.toMatch(/[{}]/);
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

describe('morceaux : version anglaise', () => {
  const nonEmpty = (v: { fr: string; en: string }, what: string) => {
    expect(v.fr.trim().length, `${what} (fr)`).toBeGreaterThan(0);
    expect(v.en.trim().length, `${what} (en)`).toBeGreaterThan(0);
  };

  it('chaque champ texte a une version anglaise non vide', () => {
    for (const s of SONGS) {
      nonEmpty(s.note, `${s.id}/note`);
      if (s.simplified) nonEmpty(s.simplified, `${s.id}/simplified`);
      if (s.strum.text) nonEmpty(s.strum.text, `${s.id}/strum`);
      s.sections.forEach((sec) => nonEmpty(sec.name, `${s.id}/${sec.id}`));
      Object.entries(s.exceptions ?? {}).forEach(([k, v]) => nonEmpty(v, `${s.id}/${k}`));
    }
    Object.entries(STYLE_NAME).forEach(([k, v]) => nonEmpty(v, `style ${k}`));
  });

  it('les accords entre accolades sont les mêmes dans les deux langues', () => {
    const chords = (t: string) => (t.match(/\{[^}]+\}/g) ?? []).sort();
    for (const s of SONGS) {
      expect(chords(s.note.en), s.id).toEqual(chords(s.note.fr));
      if (s.simplified) expect(chords(s.simplified.en), s.id).toEqual(chords(s.simplified.fr));
    }
  });

  it('pas de mot français évident dans l’anglais', () => {
    const french = /\b(le|la|les|des|une|est|sont|avec|accord|mesure|tonalité|joué)\b/i;
    for (const s of SONGS) {
      const texts = [s.note.en, s.simplified?.en ?? '', s.strum.text?.en ?? '', ...s.sections.map((x) => x.name.en)];
      texts.forEach((t) => expect(t, s.id).not.toMatch(french));
    }
  });
});
