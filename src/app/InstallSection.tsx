import { forwardRef } from 'react';
import { useI18n } from '@/i18n';
import { useInstall } from './install';
import { HOW_STEPS, isMobilePlatform } from './pwa';

/** Réglages > Installer l'application : explique le geste adapté à l'appareil, propose le bouton natif quand il existe. */
export const InstallSection = forwardRef<HTMLDetailsElement>(function InstallSection(_, ref) {
  const { t, tr } = useI18n();
  const { platform, standalone, installed, canPrompt, promptInstall, markInstalled } = useInstall();
  const steps = Array.from({ length: HOW_STEPS[platform] }, (_v, i) => i + 1);
  return (
    <details className="install-section" ref={ref} id="install-section">
      <summary className="st-link">
        <svg
          className="st-icon"
          viewBox="0 0 24 24"
          width="18"
          height="18"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 4v11M8 11l4 4 4-4M5 19h14" />
        </svg>
        <span>{t('shell.install.title')}</span>
        <span className="st-chev" aria-hidden="true">
          ▾
        </span>
      </summary>
      {standalone || installed ? (
        <p className="install-state" role="status">
          ✓ {standalone ? t('shell.install.runningInstalled') : t('shell.install.alreadyInstalled')}
        </p>
      ) : (
        <>
          <p className="install-why">{t('shell.install.why')}</p>
          {canPrompt && (
            <button type="button" className="btn install-btn" onClick={() => void promptInstall()}>
              {t('shell.install.button')}
            </button>
          )}
          <p className="install-device">{t(`shell.how.${platform}.title`)}</p>
          <ol className="install-steps">
            {steps.map((n) => (
              <li key={n}>{tr(`shell.how.${platform}.${n}`)}</li>
            ))}
          </ol>
          {isMobilePlatform(platform) && (
            <button type="button" className="install-done" onClick={markInstalled}>
              {t('shell.install.alreadyDone')}
            </button>
          )}
        </>
      )}
    </details>
  );
});
