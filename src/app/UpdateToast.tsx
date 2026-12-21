import { useEffect, useState } from 'react';
import { useI18n } from '@/i18n';

/**
 * Discret « nouvelle version disponible » : le service worker met la nouvelle version en attente ;
 * le bouton lui dit de s'activer (SKIP_WAITING), puis la page se recharge une seule fois.
 * Sans service worker (développement, navigateur ancien), ne fait rien.
 */
export function UpdateToast() {
  const { t } = useI18n();
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    const sw = navigator.serviceWorker;
    let cancelled = false;
    const watch = (reg: ServiceWorkerRegistration) => {
      // Une mise à jour n'a de sens que s'il y a déjà une version active (sinon c'est la première installation).
      const consider = (w: ServiceWorker | null) => {
        if (w && sw.controller && !cancelled) setWaiting(w);
      };
      consider(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const installing = reg.installing;
        installing?.addEventListener('statechange', () => {
          if (installing.state === 'installed') consider(installing);
        });
      });
    };
    void sw
      .register('./sw.js')
      .then(watch)
      .catch(() => undefined);
    let reloaded = false;
    const onChange = () => {
      if (reloaded) return;
      reloaded = true;
      window.location.reload();
    };
    sw.addEventListener('controllerchange', onChange);
    return () => {
      cancelled = true;
      sw.removeEventListener('controllerchange', onChange);
    };
  }, []);

  if (!waiting) return null;
  return (
    <div className="toast" role="status">
      <p className="toast-text">{t('shell.update.text')}</p>
      <div className="toast-actions">
        <button type="button" className="btn toast-btn" onClick={() => waiting.postMessage({ type: 'SKIP_WAITING' })}>
          {t('shell.update.reload')}
        </button>
        <button type="button" className="btn ghost toast-btn" onClick={() => setWaiting(null)}>
          {t('shell.later')}
        </button>
      </div>
    </div>
  );
}
