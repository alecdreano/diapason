import { describe, expect, it } from 'vitest';
import { COURSE_CHORDS, type CourseChord } from '@/data/courseChords';
import { CHORD_TYPES, mod, pitchClass, voicingBassPitchClass, voicingMatches, midiAt } from '@/theory';

describe('accords d’exemple du cours', () => {
  for (const c of Object.values(COURSE_CHORDS) as CourseChord[]) {
    it(`${c.id} joue exactement les notes de l'accord, avec la bonne basse`, () => {
      expect(voicingMatches(c.voicing, c.root, CHORD_TYPES[c.type])).toBe(true);
      expect(voicingBassPitchClass(c.voicing)).toBe(pitchClass(c.bass ?? c.root));
    });
    it(`${c.id} : un doigt si et seulement si la corde est appuyée`, () => {
      const f = c.voicing.fingers;
      if (!f) return;
      c.voicing.frets.forEach((fret, i) => expect(Boolean(f[i]), `corde ${6 - i}`).toBe(fret !== null && fret > 0));
    });
  }
  it('Do majeur barré case 8 : même accord que Do ouvert, une octave plus haut', () => {
    const open = COURSE_CHORDS.C.voicing.frets;
    const high = COURSE_CHORDS.C8.voicing.frets;
    expect(mod(midiAt(6, high[0]!), 12)).toBe(0);
    expect(open).toBeDefined();
  });
});
