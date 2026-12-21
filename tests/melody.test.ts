import { describe, expect, it } from 'vitest';
import {
  LEVEL_SPECS,
  checkMelody,
  degreeMidi,
  degreeNotes,
  drawDegrees,
  drawMelody,
  drawMelodyFrom,
  drawFretMelody,
  fitsZone,
  isRightPosition,
  startPosition,
  sanitizeMelodySettings,
  settingsFromLevel,
  specOf,
  melodyPlan,
  sanitizeLevel,
  tonicMidiFor,
} from '@/modules/ear/melodyLogic';
import { formatNote, parseNote, pitchClass } from '@/theory';

const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

describe('dictée mélodique', () => {
  it('niveau 1 : majeur, 3 notes, pas conjoints', () => {
    const rng = seeded(3);
    for (let i = 0; i < 300; i++) {
      const q = drawMelody(1, null, rng);
      expect(q.mode).toBe('major');
      expect(q.degrees).toHaveLength(3);
      q.degrees.forEach((d, j) => {
        expect(d).toBeGreaterThanOrEqual(1);
        expect(d).toBeLessThanOrEqual(7);
        if (j > 0) expect(Math.abs(d - q.degrees[j - 1]!)).toBe(1);
      });
    }
  });
  it("niveau 2 : 4 notes, sauts jusqu'à la quarte, jamais de répétition", () => {
    const rng = seeded(5);
    let sawLeap = false;
    for (let i = 0; i < 300; i++) {
      const d = drawDegrees(LEVEL_SPECS[2], rng);
      expect(d).toHaveLength(4);
      d.slice(1).forEach((x, j) => {
        const leap = Math.abs(x - d[j]!);
        expect(leap).toBeGreaterThanOrEqual(1);
        expect(leap).toBeLessThanOrEqual(3);
        if (leap > 1) sawLeap = true;
      });
    }
    expect(sawLeap).toBe(true);
  });
  it('niveau 3 : 5 notes, majeur et mineur', () => {
    const rng = seeded(11);
    const modes = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const q = drawMelody(3, null, rng);
      modes.add(q.mode);
      expect(q.degrees).toHaveLength(5);
    }
    expect(modes).toEqual(new Set(['major', 'minor']));
  });
  it('les notes jouées sont celles de la gamme de la tonalité tirée, dans un registre jouable', () => {
    const rng = seeded(21);
    for (let level = 1; level <= 3; level++)
      for (let i = 0; i < 150; i++) {
        const q = drawMelody(level as 1 | 2 | 3, null, rng);
        const notes = degreeNotes(q.tonic, q.mode);
        expect(notes.every((n) => Math.abs(n.accidental) <= 1)).toBe(true);
        q.degrees.forEach((d, j) => {
          expect(q.midis[j]! % 12).toBe(pitchClass(notes[d - 1]!));
          expect(q.midis[j]!).toBeGreaterThanOrEqual(48);
          expect(q.midis[j]!).toBeLessThanOrEqual(70);
        });
        const cue = q.cueMidis.map((m) => m % 12);
        expect(cue).toContain(pitchClass(q.tonic));
      }
  });
  it('Do majeur : degrés et orthographe', () => {
    const c = parseNote('Do');
    expect(tonicMidiFor(c)).toBe(48);
    expect(degreeMidi(48, 'major', 5)).toBe(55);
    expect(degreeMidi(48, 'minor', 3)).toBe(51);
    expect(degreeNotes(parseNote('Fa♯'), 'major').map((n) => formatNote(n))).toContain('Mi♯');
  });
  it('évite de répéter la mélodie précédente', () => {
    const rng = seeded(2);
    let prev: string | null = null;
    for (let i = 0; i < 200; i++) {
      const q = drawMelody(1, prev, rng);
      expect(q.key).not.toBe(prev);
      prev = q.key;
    }
  });
  it('correction case par case', () => {
    expect(checkMelody([1, 3, 2], [1, 2, 2])).toEqual([true, false, true]);
    expect(checkMelody([1, null], [1, 2])).toEqual([true, false]);
  });
  it("plan : repère d'abord, puis une note par événement, dans l'ordre", () => {
    const q = drawMelody(2, null, seeded(9));
    const p = melodyPlan(q);
    expect(p.events[0]!.note).toBeNull();
    expect(p.events.slice(1).map((e) => e.midis[0])).toEqual(q.midis);
    expect(p.events.map((e) => e.atMs)).toEqual([...p.events.map((e) => e.atMs)].sort((a, b) => a - b));
    expect(p.durationMs).toBeGreaterThan(p.events[p.events.length - 1]!.atMs);
  });
  it('niveau stocké corrompu : retombe sur 1', () => {
    expect(sanitizeLevel('x')).toBe(1);
    expect(sanitizeLevel(3)).toBe(3);
  });

  it('réglages : par défaut le niveau décide, même si une ancienne liste est stockée', () => {
    expect(sanitizeMelodySettings({ custom: false, length: 6, maxLeap: 6, mode: 'minor' }, 1)).toEqual(settingsFromLevel(1));
    expect(settingsFromLevel(3)).toEqual({ custom: false, length: 5, maxLeap: 4, mode: 'both', repeats: false, zone: 12 });
  });
  it('réglages à la carte : gardés tels quels (valeurs valides), sinon retour au niveau', () => {
    const s = sanitizeMelodySettings({ custom: true, length: 6, maxLeap: 6, mode: 'minor', repeats: false, zone: 7 }, 1);
    expect(s).toEqual({ custom: true, length: 6, maxLeap: 6, mode: 'minor', repeats: false, zone: 7 });
    const bad = sanitizeMelodySettings({ custom: true, length: 99, maxLeap: 'x', mode: 'dorian' }, 2);
    expect(bad).toEqual({ ...settingsFromLevel(2), custom: true });
  });
  it('le tirage suit les réglages à la carte (longueur, écart, mode)', () => {
    const rng = seeded(11);
    const spec = specOf({ custom: true, length: 6, maxLeap: 1, mode: 'minor', repeats: false, zone: 12 });
    for (let i = 0; i < 100; i++) {
      const q = drawMelodyFrom(spec, null, rng);
      expect(q.mode).toBe('minor');
      expect(q.degrees).toHaveLength(6);
      q.degrees.forEach((d, j) => j > 0 && expect(Math.abs(d - q.degrees[j - 1]!)).toBe(1));
    }
  });

  it('rejouer sur le manche : toute la mélodie tient dans la zone choisie, la note de départ aussi', () => {
    const rng = seeded(5);
    for (const zone of [5, 7, 12]) {
      const settings = { ...settingsFromLevel(3), custom: true, length: 8, zone };
      for (let i = 0; i < 60; i++) {
        const q = drawFretMelody(settings, null, rng);
        expect(q.degrees).toHaveLength(8);
        expect(fitsZone(q.midis, zone)).toBe(true);
        const start = startPosition(q, zone);
        expect(start.fret).toBeLessThanOrEqual(zone);
        expect(isRightPosition(start, q.midis[0]!)).toBe(true);
      }
    }
  });
  it('une note est juste dès que la hauteur est la bonne, quelle que soit la corde', () => {
    // Mi4 (64) : corde 1 à vide, corde 2 frette 5, corde 3 frette 9…
    expect(isRightPosition({ string: 1, fret: 0 }, 64)).toBe(true);
    expect(isRightPosition({ string: 2, fret: 5 }, 64)).toBe(true);
    expect(isRightPosition({ string: 2, fret: 6 }, 64)).toBe(false);
    expect(isRightPosition({ string: 6, fret: 0 }, 64)).toBe(false);
  });

  it('notes répétées : jamais par défaut, et quand c’est permis la même note revient parfois deux fois de suite', () => {
    const rng = seeded(9);
    const without = specOf({ ...settingsFromLevel(2), repeats: false });
    const withRep = specOf({ ...settingsFromLevel(2), repeats: true });
    let saw = false;
    for (let i = 0; i < 300; i++) {
      const a = drawDegrees(without, rng);
      a.forEach((d, j) => j > 0 && expect(d).not.toBe(a[j - 1]));
      const b = drawDegrees(withRep, rng);
      b.forEach((d, j) => {
        if (j > 0 && d === b[j - 1]) saw = true;
      });
    }
    expect(saw).toBe(true);
  });
});
