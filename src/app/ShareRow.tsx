import { useEffect, useRef, useState } from 'react';
import { useI18n } from '@/i18n';

/** Adresse de l'app sans le « # » de la page courante : c'est celle qu'on envoie (fonctionne en local comme sur GitHub Pages). */
export const shareUrl = (loc: Pick<Location, 'origin' | 'pathname'> = window.location): string => loc.origin + loc.pathname;

/** Réglages > Partager l'app : feuille de partage du système quand elle existe (téléphone), sinon copie du lien. */
export function ShareRow() {
  const { t } = useI18n();
  const [msg, setMsg] = useState('');
  const timer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const say = (text: string) => {
    setMsg(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMsg(''), 4000);
  };
  const share = async () => {
    const url = shareUrl();
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Diapason', text: t('app.settings.shareText'), url });
        return;
      } catch (e) {
        if ((e as DOMException)?.name === 'AbortError') return; // fenêtre de partage fermée : rien à dire
        // autre échec : on retombe sur la copie
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      say(t('app.settings.shareCopied'));
    } catch {
      say(t('app.settings.shareFailed', { url }));
    }
  };
  return (
    <div className="st-share">
      <button type="button" className="st-link" onClick={() => void share()}>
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
          <path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6" />
        </svg>
        <span>{t('app.settings.share')}</span>
        <span className="st-chev" aria-hidden="true">
          ⧉
        </span>
      </button>
      <p className="st-share-msg" role="status">
        {msg}
      </p>
    </div>
  );
}
