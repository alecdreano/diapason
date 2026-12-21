import { describe, expect, it } from 'vitest';
import { FINGER_PATTERNS, playedStrings, resolvePattern } from '@/data/fingerPatterns';
import { OPEN_CHORDS, simplestPosition } from '@/data/chordPositions';
import { midiAt, mod, parseNote, voicingBassPitchClass } from '@/theory';

const open = OPEN_CHORDS.filter((c) => c.type === 'major' || c.type === 'minor');

describe('arpèges', () => {
  it('le nombre de cases correspond aux temps et aux subdivisions', () => {
    for (const p of FINGER_PATTERNS) expect(p.steps.length, p.name).toBe(p.beats * p.perBeat);
  });
  it('la première case est toujours une basse (pouce)', () => {
    for (const p of FINGER_PATTERNS) expect(p.steps[0]).toBe('b1');
  });
  it("la basse jouée est la fondamentale de l'accord, pour tous les accords ouverts majeurs/mineurs", () => {
    for (const c of open) {
      const pos = simplestPosition(parseNote(c.root), c.type)!;
      const first = resolvePattern(FINGER_PATTERNS[0]!, pos.voicing)[0]!;
      const idx = [6, 5, 4, 3, 2, 1].indexOf(first);
      expect(pos.voicing.frets[idx], `${c.root} ${c.type}`).not.toBeNull();
      expect(mod(midiAt(first, pos.voicing.frets[idx]!), 12)).toBe(voicingBassPitchClass(pos.voicing));
    }
  });
  it("les cordes résolues sont toujours des cordes jouées dans l'accord", () => {
    for (const c of open) {
      const pos = simplestPosition(parseNote(c.root), c.type)!;
      const played = playedStrings(pos.voicing);
      for (const p of FINGER_PATTERNS) for (const s of resolvePattern(p, pos.voicing)) if (s !== null) expect(played).toContain(s);
    }
  });
  it('Travis sur Do : basses Do (corde 5) et Sol (corde 4)', () => {
    const pos = simplestPosition(parseNote('C'), 'major')!;
    const r = resolvePattern(
      FINGER_PATTERNS.find((p) => p.id === 'travis')!,
      pos.voicing,
    );
    expect(r[0]).toBe(5);
    expect(r[2]).toBe(4);
  });
  it('sur Do (corde 6 étouffée), p-i-m-a ne joue que des cordes jouées', () => {
    const pos = simplestPosition(parseNote('C'), 'major')!;
    expect(resolvePattern(FINGER_PATTERNS[0]!, pos.voicing)).toEqual([5, 3, 2, 1]);
  });
});
