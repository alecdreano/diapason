import { liveStreak } from '@/app/seanceLogic';
import { href } from '@/app/router';
import { useI18n } from '@/i18n';
import { useStreak } from './useStreak';
import './seance.css';

/** Entrée de la séance sur l'accueil : action principale (pleine couleur), à gauche des raccourcis . */
export function SeanceLauncher() {
  const { t, tp } = useI18n();
  const { state, today } = useStreak();
  const streak = liveStreak(state, today);
  return (
    <a
      className="sn-launch"
      href={href('/seance')}
      aria-label={streak > 0 ? tp('seance.launch-aria-streak', streak) : t('seance.launch-aria')}
    >
      <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="currentColor">
        <path d="M8 5.5 L19 12 L8 18.5 Z" />
      </svg>
    </a>
  );
}
