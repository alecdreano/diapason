import { describe, expect, it } from 'vitest';
import {
  answerChoices,
  candidatePositions,
  pickNext,
  pitchClassAt,
  positionKey,
  positionWeight,
  recordAnswer,
  type QuizSettings,
} from '@/modules/manche/quizLogic';

const all: QuizSettings = { maxFret: 12, strings: [1, 2, 3, 4, 5, 6], accidentals: true };

describe('quiz du manche', () => {
  it('liste toutes les positions de la zone (6 cordes × 13 frettes)', () => {
    expect(candidatePositions(all)).toHaveLength(6 * 13);
    expect(candidatePositions({ ...all, maxFret: 5 })).toHaveLength(6 * 6);
  });
  it('sans altérations, ne garde que les notes naturelles', () => {
    const c = candidatePositions({ ...all, accidentals: false });
    expect(c.every((p) => [0, 2, 4, 5, 7, 9, 11].includes(pitchClassAt(p)))).toBe(true);
    expect(c.length).toBeLessThan(6 * 13);
  });
  it('respecte le filtre des cordes', () => {
    const c = candidatePositions({ ...all, strings: [6] });
    expect(c.every((p) => p.string === 6)).toBe(true);
  });
  it('propose 7 ou 12 réponses', () => {
    expect(answerChoices(false)).toHaveLength(7);
    expect(answerChoices(true)).toHaveLength(12);
  });
  it('connaît quelques notes de référence', () => {
    expect(pitchClassAt({ string: 6, fret: 0 })).toBe(4); // Mi grave
    expect(pitchClassAt({ string: 5, fret: 0 })).toBe(9); // La
    expect(pitchClassAt({ string: 1, fret: 3 })).toBe(7); // Sol
    expect(pitchClassAt({ string: 2, fret: 1 })).toBe(0); // Do
  });
  it('pondère les erreurs : raté > jamais vu > maîtrisé', () => {
    const missed = positionWeight({ seen: 4, wrong: 3 });
    expect(missed).toBeGreaterThan(positionWeight(undefined));
    expect(positionWeight(undefined)).toBeGreaterThan(positionWeight({ seen: 5, wrong: 0 }));
  });
  it('ne répète jamais la question précédente et reste dans la zone', () => {
    const cands = candidatePositions({ ...all, maxFret: 3 });
    const prev = cands[0]!;
    for (let i = 0; i < 200; i++) {
      const next = pickNext(cands, {}, prev, Math.random);
      expect(positionKey(next)).not.toBe(positionKey(prev));
      expect(cands.map(positionKey)).toContain(positionKey(next));
    }
  });
  it('tire plus souvent les positions ratées', () => {
    const cands = candidatePositions({ ...all, maxFret: 2, strings: [1] }); // 3 positions
    const hard = cands[1]!;
    const stats = { [positionKey(hard)]: { seen: 10, wrong: 10 } };
    let hits = 0;
    let seed = 1;
    const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 2000; i++) if (positionKey(pickNext(cands, stats, null, rng)) === positionKey(hard)) hits++;
    expect(hits / 2000).toBeGreaterThan(0.5);
  });
  it("enregistre les réponses sans modifier l'objet d'origine", () => {
    const p = { string: 3 as const, fret: 2 };
    const a = recordAnswer({}, p, false);
    const b = recordAnswer(a, p, true);
    expect(a[positionKey(p)]).toEqual({ seen: 1, wrong: 1 });
    expect(b[positionKey(p)]).toEqual({ seen: 2, wrong: 1 });
  });
  it('refuse un tirage sans candidat', () => {
    expect(() => pickNext([], {}, null)).toThrow();
  });
});
