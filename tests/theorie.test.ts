import { describe, expect, it } from 'vitest';
import { MINOR_LESSON_CHORDS, THIRD_ROOTS } from '@/data/theorie/minorChord';
import { EAR_ROUNDS, isMinorThird, makeEarRounds, minorThirdOf } from '@/modules/theorie/quizLogic';
import { CHORD_TYPES, note, positionsOfNote, sameNote, voicingBassPitchClass, voicingMatches, pitchClass } from '@/theory';

describe('Théorie : leçon témoin', () => {
  it('les doigtés jouent l’accord annoncé, fondamentale à la basse', () => {
    for (const c of Object.values(MINOR_LESSON_CHORDS)) {
      expect(voicingMatches(c.voicing, c.root, CHORD_TYPES[c.type])).toBe(true);
      expect(voicingBassPitchClass(c.voicing)).toBe(pitchClass(c.root));
    }
  });

  it('la tierce mineure est bien orthographiée et trouvable dans les 5 premières cases', () => {
    expect(sameNote(minorThirdOf(note(5)), note(0))).toBe(true); // La → Do
    for (const root of THIRD_ROOTS) {
      const positions = positionsOfNote(minorThirdOf(root), 5);
      expect(positions.length).toBeGreaterThan(0);
      for (const p of positions) expect(isMinorThird(p, root)).toBe(true);
    }
    expect(isMinorThird({ string: 5, fret: 0 }, note(5))).toBe(false);
  });

  it('le quiz d’oreille propose toujours des majeurs et des mineurs', () => {
    for (const fixed of [0, 0.99]) {
      const rounds = makeEarRounds(EAR_ROUNDS, () => fixed);
      expect(rounds).toHaveLength(EAR_ROUNDS);
      expect(new Set(rounds.map((r) => r.quality)).size).toBe(2);
    }
  });
});
