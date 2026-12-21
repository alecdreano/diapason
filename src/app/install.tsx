import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  type BeforeInstallPromptEvent,
  type Platform,
  detectPlatform,
  isStandalone,
  nextSnooze,
  readInstalled,
  readSnooze,
  readVisits,
  rememberInstalled,
  writeSnooze,
  writeVisits,
  type Snooze,
} from './pwa';

interface InstallState {
  platform: Platform;
  /** Ouverte comme une application installée. */
  standalone: boolean;
  /** Installation connue (voir `inviteDue`). */
  installed: boolean;
  /** Le navigateur propose le bouton natif (Chromium/Android). */
  canPrompt: boolean;
  promptInstall: () => Promise<void>;
  /** « Je l'ai déjà installée » : on ne relance plus. */
  markInstalled: () => void;
  snooze: Snooze | null;
  snoozeInvite: () => void;
  visits: number;
}

const Ctx = createContext<InstallState | null>(null);

/**
 * Suit l'état d'installation de l'appli. Ce qu'on peut savoir : mode installé (`display-mode: standalone`), événement `appinstalled`,
 * `getInstalledRelatedApps` (Android/Chrome) et la présence de `beforeinstallprompt` (Chromium ne l'envoie pas si déjà installée).
 * Ce qu'on ne peut pas savoir : sur iOS, ouverte dans Safari alors qu'elle est installée — d'où un rappel rare et un bouton « déjà installée ».
 */
export function InstallProvider({ children }: { children: ReactNode }) {
  const platform = useMemo(() => detectPlatform(navigator.userAgent, navigator.maxTouchPoints), []);
  const standalone = useMemo(() => isStandalone(), []);
  const [installed, setInstalled] = useState(() => standalone || readInstalled());
  const [event, setEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [snooze, setSnooze] = useState<Snooze | null>(readSnooze);
  const [visits, setVisits] = useState(readVisits);

  useEffect(() => {
    if (standalone) rememberInstalled();
  }, [standalone]);

  // Une visite = une session de navigation.
  useEffect(() => {
    try {
      if (sessionStorage.getItem('diapason.pwa.counted')) return;
      sessionStorage.setItem('diapason.pwa.counted', '1');
    } catch {
      return;
    }
    const n = readVisits() + 1;
    writeVisits(n);
    setVisits(n);
  }, []);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      rememberInstalled();
      setInstalled(true);
      setEvent(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    // Android/Chrome : demande au système si l'appli est déjà installée (nécessite `related_applications` dans le manifeste).
    const nav = navigator as Navigator & { getInstalledRelatedApps?: () => Promise<unknown[]> };
    void nav
      .getInstalledRelatedApps?.()
      .then((apps) => {
        if (apps.length > 0) onInstalled();
      })
      .catch(() => undefined);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!event) return;
    await event.prompt();
    const choice = await event.userChoice.catch(() => null);
    setEvent(null);
    if (choice?.outcome === 'accepted') {
      rememberInstalled();
      setInstalled(true);
    }
  }, [event]);
  const markInstalled = useCallback(() => {
    rememberInstalled();
    setInstalled(true);
  }, []);
  const snoozeInvite = useCallback(() => {
    const s = nextSnooze(readSnooze(), Date.now());
    writeSnooze(s);
    setSnooze(s);
  }, []);

  const value = useMemo<InstallState>(
    () => ({ platform, standalone, installed, canPrompt: event !== null, promptInstall, markInstalled, snooze, snoozeInvite, visits }),
    [platform, standalone, installed, event, promptInstall, markInstalled, snooze, snoozeInvite, visits],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useInstall(): InstallState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useInstall doit être utilisé dans <InstallProvider>');
  return v;
}
