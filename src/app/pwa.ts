import { loadJson, saveJson } from './storage';

/** Logique pure de l'invitation à installer l'application (PWA) ; les composants ne font que l'afficher. */

export const KEY_INSTALLED = 'pwa.installed';
export const KEY_VISITS = 'pwa.visits';
export const KEY_SNOOZE = 'pwa.snooze';

/** iPhone / iPad (y compris iPadOS qui se présente comme un Mac tactile). */
export function isIos(ua: string, maxTouchPoints = 0): boolean {
  return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && maxTouchPoints > 1);
}

/** Safari iOS : seul navigateur iOS où « Partager > Sur l'écran d'accueil » est proposé directement (les autres l'ont aussi, mais le geste diffère). */
export function isIosSafari(ua: string, maxTouchPoints = 0): boolean {
  return isIos(ua, maxTouchPoints) && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(ua);
}

export type Platform =
  'ios-safari' | 'ios-other' | 'android-chromium' | 'android-samsung' | 'android-firefox' | 'desktop-chromium' | 'desktop-other';

/** Navigateur et système de l'utilisateur : détermine les gestes d'installation à lui expliquer. */
export function detectPlatform(ua: string, maxTouchPoints = 0): Platform {
  if (isIos(ua, maxTouchPoints)) return isIosSafari(ua, maxTouchPoints) ? 'ios-safari' : 'ios-other';
  if (/Android/.test(ua)) {
    if (/SamsungBrowser/.test(ua)) return 'android-samsung';
    if (/Firefox/.test(ua)) return 'android-firefox';
    return 'android-chromium';
  }
  return /Chrome|Chromium|Edg\//.test(ua) && !/OPR\//.test(ua) ? 'desktop-chromium' : 'desktop-other';
}

export const isMobilePlatform = (p: Platform): boolean => p.startsWith('ios') || p.startsWith('android');

/** Nombre d'étapes (clés `shell.how.<plateforme>.<n>`) à afficher pour chaque plateforme. */
export const HOW_STEPS: Record<Platform, number> = {
  'ios-safari': 3,
  'ios-other': 3,
  'android-chromium': 2,
  'android-samsung': 3,
  'android-firefox': 2,
  'desktop-chromium': 1,
  'desktop-other': 1,
};

/** Rappel progressif : après chaque « Plus tard », on attend de plus en plus longtemps, puis on arrête (3 refus = fini). */
export const SNOOZE_DAYS = [3, 14, 60] as const;
export const MAX_DISMISSALS = SNOOZE_DAYS.length;
const DAY = 86_400_000;

export interface Snooze {
  until: number;
  count: number;
}

export const nextSnooze = (prev: Snooze | null, now: number): Snooze => {
  const count = (prev?.count ?? 0) + 1;
  return { count, until: now + (SNOOZE_DAYS[Math.min(count, SNOOZE_DAYS.length) - 1] ?? 60) * DAY };
};

export interface InviteContext {
  platform: Platform;
  /** L'appli tourne déjà en mode installé. */
  standalone: boolean;
  /** Installation connue (déjà vue en mode installé, événement « appinstalled », ou déclarée par l'utilisateur). */
  installed: boolean;
  /** Chromium a fourni l'événement d'installation (le navigateur dit donc qu'elle n'est PAS installée). */
  hasPrompt: boolean;
  snooze: Snooze | null;
  /** Nombre de visites (sessions) et durée d'utilisation de la session en cours. */
  visits: number;
  engagedMs: number;
  now: number;
}

/**
 * Faut-il afficher l'invitation maintenant ? Jamais sur ordinateur, jamais si installée, jamais avant un vrai début d'usage
 * (2ᵉ visite, ou 45 s sur la première). Android/Chromium : seulement si le navigateur confirme qu'on peut installer.
 * iOS ne dit rien sur l'installation : on rappelle donc rarement (3 j, 14 j, 60 j) puis on s'arrête.
 */
export function inviteDue(c: InviteContext): 'prompt' | 'steps' | null {
  if (!isMobilePlatform(c.platform) || c.standalone || c.installed) return null;
  if (c.snooze && (c.snooze.count >= MAX_DISMISSALS || c.now < c.snooze.until)) return null;
  if (c.visits < 2 && c.engagedMs < 45_000) return null;
  if (c.hasPrompt) return 'prompt';
  if (c.platform === 'ios-safari' || c.platform === 'ios-other') return 'steps';
  return null;
}

export const isStandalone = (): boolean =>
  (typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches) ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

export const readInstalled = (): boolean => loadJson<boolean>(KEY_INSTALLED, false);
export const rememberInstalled = (): void => saveJson(KEY_INSTALLED, true);
export const readSnooze = (): Snooze | null => loadJson<Snooze | null>(KEY_SNOOZE, null);
export const writeSnooze = (s: Snooze): void => saveJson(KEY_SNOOZE, s);
export const readVisits = (): number => loadJson<number>(KEY_VISITS, 0);
export const writeVisits = (n: number): void => saveJson(KEY_VISITS, n);

/** Événement non standard de Chromium. */
export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
