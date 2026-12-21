import { describe, expect, it } from 'vitest';
import { EXERCISES, TECHNIQUES, exercisesFor, validateExercise } from '@/data/exercises';
import { scheduleTab } from '@/data/tablature';

describe('bibliothèque d’exercices (cohérence globale)', () => {
  it('identifiants uniques', () => {
    const ids = EXERCISES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('chaque exercice est valide et jouable', () => {
    for (const e of EXERCISES) {
      expect(validateExercise(e), e.id).toEqual([]);
      expect(() => scheduleTab(e.steps, e.bpm.start), e.id).not.toThrow();
      expect(scheduleTab(e.steps, e.bpm.start).length, e.id).toBeGreaterThan(0);
    }
  });
  it('chaque technique a au moins 6 exercices, avec une vraie progression de niveaux', () => {
    for (const t of TECHNIQUES) {
      const list = exercisesFor(t.id);
      expect(list.length, t.id).toBeGreaterThanOrEqual(6);
      expect(new Set(list.map((e) => e.level)).size, t.id).toBeGreaterThanOrEqual(2);
      expect(list[0]!.level, t.id).toBeLessThanOrEqual(2);
    }
  });
  it('les leçons référencées existent dans le cours', async () => {
    const { TECHNIQUES_COURSE } = await import('@/modules/learn/TechniquesCourse');
    const ids = new Set(TECHNIQUES_COURSE.lessons.map((l) => l.id));
    for (const t of TECHNIQUES) expect(ids.has(t.lesson), t.id).toBe(true);
  });
});
