import { useI18n } from '@/i18n';
import { type ScoreState, successPct } from './useScore';
import './kit.css';

/** Barre de score commune : Série (grande), Meilleure, Réussite. */
export function ScoreBar({ score, best }: { score: ScoreState; best: number }) {
  const { t } = useI18n();
  const pct = successPct(score);
  return (
    <div className="gk-scorebar">
      <div className="gk-stat">
        <span className="gk-statlabel">{t('game-kit.streak')}</span>
        <b className="gk-big" key={score.streak} data-hot={score.streak > 0}>
          {score.streak}
        </b>
      </div>
      <div className="gk-stat">
        <span className="gk-statlabel">{t('game-kit.best')}</span>
        <b className="gk-mid">{Math.max(best, score.streak)}</b>
      </div>
      <div className="gk-stat">
        <span className="gk-statlabel">{t('game-kit.success')}</span>
        <b className="gk-mid">{pct === null ? '–' : t('game-kit.pct', { n: pct })}</b>
      </div>
    </div>
  );
}
