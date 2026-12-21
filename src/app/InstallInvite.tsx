import { useEffect, useState } from 'react';
import { useI18n } from '@/i18n';
import { useInstall } from './install';
import { inviteDue } from './pwa';

/**
 * Invitation discrète à installer l'application (téléphone uniquement). Elle n'apparaît qu'après un vrai début d'usage,
 * jamais si l'appli est installée, et s'espace de plus en plus (« Plus tard » → 3 j, 14 j, 60 j, puis fini).
 * Le détail des gestes par appareil est dans Réglages > Installer l'application.
 */
export const OPEN_SETTINGS_EVENT = 'diapason:open-settings';

export function InstallInvite() {
  const { t } = useI18n();
  const install = useInstall();
  const [engagedMs, setEngagedMs] = useState(0);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const start = Date.now();
    const id = window.setInterval(() => setEngagedMs(Date.now() - start), 5000);
    return () => window.clearInterval(id);
  }, []);

  const offer = hidden
    ? null
    : inviteDue({
        platform: install.platform,
        standalone: install.standalone,
        installed: install.installed,
        hasPrompt: install.canPrompt,
        snooze: install.snooze,
        visits: install.visits,
        engagedMs,
        now: Date.now(),
      });
  if (!offer) return null;

  const later = () => {
    install.snoozeInvite();
    setHidden(true);
  };
  return (
    <div className="toast" role="status">
      <p className="toast-text">{t('shell.install.text')}</p>
      <div className="toast-actions">
        {offer === 'prompt' ? (
          <button type="button" className="btn toast-btn" onClick={() => void install.promptInstall()}>
            {t('shell.install.button')}
          </button>
        ) : (
          <button
            type="button"
            className="btn toast-btn"
            onClick={() => {
              window.dispatchEvent(new CustomEvent(OPEN_SETTINGS_EVENT, { detail: 'install' }));
              setHidden(true);
            }}
          >
            {t('shell.install.how')}
          </button>
        )}
        <button type="button" className="btn ghost toast-btn" onClick={later}>
          {t('shell.later')}
        </button>
      </div>
    </div>
  );
}
