import { useCallback, useEffect, useState } from 'react';
import { loadJson, saveJson } from '@/app/storage';
import { STREAK_KEY, type StreakState, dayKey, sanitizeStreak } from '@/app/seanceLogic';

const EVENT = 'diapason:seance';

export const loadStreak = (): StreakState => sanitizeStreak(loadJson<unknown>(STREAK_KEY, null));

/** Enregistre la série et prévient les composants qui l'affichent (l'entrée de l'accueil, par exemple). */
export function saveStreak(state: StreakState): void {
  saveJson(STREAK_KEY, state);
  window.dispatchEvent(new Event(EVENT));
}

/** Série enregistrée + jour courant (fuseau local), remis à jour au retour sur l'onglet, à minuit (vérification chaque minute) et après chaque séance. */
export function useStreak(): { state: StreakState; today: string } {
  const [state, setState] = useState(loadStreak);
  const [today, setToday] = useState(() => dayKey(new Date()));
  const refresh = useCallback(() => {
    setState(loadStreak());
    setToday(dayKey(new Date()));
  }, []);
  useEffect(() => {
    const tick = window.setInterval(() => setToday(dayKey(new Date())), 60_000);
    window.addEventListener(EVENT, refresh);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener(EVENT, refresh);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [refresh]);
  return { state, today };
}
