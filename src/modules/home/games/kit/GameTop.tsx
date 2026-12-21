import { useI18n } from '@/i18n';
import './kit.css';

/** Ligne du haut commune : ← mode (retour au choix du mode) à gauche, Réglages à droite. */
export function GameTop({
  mode,
  backLabel,
  onBack,
  onSettings,
}: {
  mode?: string;
  backLabel?: string;
  onBack?: () => void;
  onSettings?: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="gk-top">
      {onBack && (
        <button type="button" className="gk-crumb" onClick={onBack} aria-label={backLabel}>
          <span aria-hidden="true">←</span>
          <b>{mode}</b>
        </button>
      )}
      {onSettings && (
        <button type="button" className="btn ghost gk-settings-btn" onClick={onSettings}>
          {t('game-kit.settings')}
        </button>
      )}
    </div>
  );
}
