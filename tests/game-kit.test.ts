import { describe, expect, it } from 'vitest';
import { applyOutcome, successPct } from '@/modules/home/games/kit/useScore';

describe('score commun des jeux', () => {
  it('la série monte à chaque bonne réponse et repart de zéro à la première erreur', () => {
    let s = { asked: 0, right: 0, streak: 0 };
    s = applyOutcome(s, true);
    s = applyOutcome(s, true);
    expect(s).toEqual({ asked: 2, right: 2, streak: 2 });
    s = applyOutcome(s, false);
    expect(s).toEqual({ asked: 3, right: 2, streak: 0 });
  });
  it('la réussite est vide tant que rien n’a été joué, puis un pourcentage arrondi', () => {
    expect(successPct({ asked: 0, right: 0, streak: 0 })).toBeNull();
    expect(successPct({ asked: 3, right: 2, streak: 0 })).toBe(67);
  });
});
