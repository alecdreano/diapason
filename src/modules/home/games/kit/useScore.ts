import { useCallback, useEffect, useState } from 'react';
import { loadJson, saveJson } from '@/app/storage';
import { useEmbed } from './embed';

export interface ScoreState {
  asked: number;
  right: number;
  streak: number;
}

/** Pourcentage de réussite, ou null tant qu'aucune question n'a été posée. */
export const successPct = (s: ScoreState): number | null => (s.asked === 0 ? null : Math.round((100 * s.right) / s.asked));

/** Enregistre un résultat : la série repart de zéro à la première erreur. */
export const applyOutcome = (s: ScoreState, right: boolean): ScoreState => ({
  asked: s.asked + 1,
  right: s.right + (right ? 1 : 0),
  streak: right ? s.streak + 1 : 0,
});

/**
 * Score commun des jeux : série, meilleure série (mémorisée sous `game.<id>.best`) et réussite de la séance.
 * Le même trio s'affiche partout (`ScoreBar`).
 */
export function useScore(id: string) {
  const key = `game.${id}.best`;
  const [score, setScore] = useState<ScoreState>({ asked: 0, right: 0, streak: 0 });
  const [best, setBest] = useState<number>(() => {
    const v = loadJson<unknown>(key, 0);
    return typeof v === 'number' && Number.isFinite(v) ? v : 0;
  });
  const embed = useEmbed();
  const record = useCallback(
    (right: boolean) => {
      setScore((prev) => applyOutcome(prev, right));
      embed?.report(right); // séance guidée : compte la manche
    },
    [embed],
  );
  useEffect(() => {
    if (score.streak > best) {
      setBest(score.streak);
      saveJson(key, score.streak);
    }
  }, [score.streak, best, key]);
  const reset = useCallback(() => {
    setScore({ asked: 0, right: 0, streak: 0 });
    setBest(0);
    saveJson(key, 0);
  }, [key]);
  return { score, best, record, reset };
}
