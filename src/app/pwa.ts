import { loadJson, saveJson } from './storage';

/** Logique pure de l'invitation à installer l'application (PWA) ; les composants ne font que l'afficher. */

export const KEY_INSTALL_DISMISSED = 'pwa.installDismissed';
export const KEY_IOS_HINT_SEEN = 'pwa.iosHintSeen';

/** iPhone / iPad (y compris iPadOS qui se présente comme un Mac tactile). */
export function isIos(ua: string, maxTouchPoints = 0): boolean {
  return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && maxTouchPoints > 1);
}

/** Safari iOS : seul navigateur iOS où « Partager > Sur l'écran d'accueil » est proposé directement (les autres l'ont aussi, mais le geste diffère). */
export function isIosSafari(ua: string, maxTouchPoints = 0): boolean {
  return isIos(ua, maxTouchPoints) && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(ua);
}

export interface InstallContext {
  standalone: boolean;
  ua: string;
  maxTouchPoints: number;
  hasPrompt: boolean;
  dismissed: boolean;
  iosHintSeen: boolean;
}

/** Que proposer ? Rien si déjà installée ; le bouton natif si le navigateur l'offre ; sinon l'astuce iOS (une seule fois). */
export function installOffer(c: InstallContext): 'prompt' | 'ios' | null {
  if (c.standalone || c.dismissed) return null;
  if (c.hasPrompt) return 'prompt';
  if (isIosSafari(c.ua, c.maxTouchPoints) && !c.iosHintSeen) return 'ios';
  return null;
}

export const isStandalone = (): boolean =>
  (typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches) ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

export const readDismissed = (): boolean => loadJson<boolean>(KEY_INSTALL_DISMISSED, false);
export const rememberDismissed = (): void => saveJson(KEY_INSTALL_DISMISSED, true);
export const readIosHintSeen = (): boolean => loadJson<boolean>(KEY_IOS_HINT_SEEN, false);
export const rememberIosHintSeen = (): void => saveJson(KEY_IOS_HINT_SEEN, true);

/** Événement non standard de Chromium. */
export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
