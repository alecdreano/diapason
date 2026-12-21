import { useEffect, useState } from 'react';
import { useI18n } from '@/i18n';
import {
  installOffer,
  isStandalone,
  readDismissed,
  readIosHintSeen,
  rememberDismissed,
  rememberIosHintSeen,
  type BeforeInstallPromptEvent,
} from './pwa';

/** Invitation discrète à installer l'application : bouton natif (Chromium/Android) ou astuce « Partager > Sur l'écran d'accueil » (iOS), une seule fois. */
export function InstallInvite() {
  const { t } = useI18n();
  const [event, setEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(readDismissed);
  const [iosSeen, setIosSeen] = useState(readIosHintSeen);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setEvent(null);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const offer = installOffer({
    standalone: isStandalone(),
    ua: navigator.userAgent,
    maxTouchPoints: navigator.maxTouchPoints,
    hasPrompt: event !== null,
    dismissed,
    iosHintSeen: iosSeen,
  });
  if (!offer) return null;

  const close = () => {
    if (offer === 'ios') {
      rememberIosHintSeen();
      setIosSeen(true);
    } else {
      rememberDismissed();
      setDismissed(true);
    }
  };
  const install = async () => {
    if (!event) return;
    await event.prompt();
    await event.userChoice.catch(() => undefined);
    setEvent(null);
  };

  return (
    <div className="toast" role="status">
      <p className="toast-text">{offer === 'ios' ? t('shell.install.ios') : t('shell.install.text')}</p>
      <div className="toast-actions">
        {offer === 'prompt' && (
          <button type="button" className="btn toast-btn" onClick={() => void install()}>
            {t('shell.install.button')}
          </button>
        )}
        <button type="button" className="btn ghost toast-btn" onClick={close}>
          {offer === 'ios' ? t('shell.gotit') : t('shell.later')}
        </button>
      </div>
    </div>
  );
}
