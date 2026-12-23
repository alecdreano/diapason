import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { detectPlatform, inviteDue, isIos, isIosSafari, nextSnooze, type InviteContext } from '@/app/pwa';

// Le fichier est un script classique (importScripts) : on l'évalue avec un `module` factice, comme CommonJS.
const load = (): unknown => {
  const mod: { exports: unknown } = { exports: {} };
  new Function('module', 'self', readFileSync('public/sw-lib.js', 'utf8'))(mod, undefined);
  return mod.exports;
};
const sw = load() as {
  routeFor: (r: { method: string; url: string; mode?: string; headers?: { get: (k: string) => string | null } }, origin: string) => string;
  staleCaches: (names: string[]) => string[];
  extractAssetUrls: (html: string) => string[];
  extractChunkUrls: (js: string) => string[];
  cacheable: (r: { status: number; type: string } | null) => boolean;
  SHELL_CACHE: string;
  ASSET_CACHE: string;
  SOUND_CACHE: string;
  CORE: string[];
};

const O = 'https://x.test';
const req = (url: string, extra: object = {}) => ({ method: 'GET', url: O + url, mode: 'cors', ...extra });

describe('service worker : logique pure', () => {
  it('classe les requêtes', () => {
    expect(sw.routeFor(req('/', { mode: 'navigate' }), O)).toBe('navigate');
    expect(sw.routeFor(req('/sounds/steel/52.mp3'), O)).toBe('sound');
    expect(sw.routeFor(req('/assets/index-abc.js'), O)).toBe('asset');
    expect(sw.routeFor(req('/x', { method: 'POST' }), O)).toBe('ignore');
    expect(sw.routeFor({ method: 'GET', url: 'https://other.test/a.js' }, O)).toBe('ignore');
    expect(sw.routeFor(req('/sounds/steel/52.mp3', { headers: { get: () => 'bytes=0-' } }), O)).toBe('ignore');
  });
  it('supprime les vieux caches mais garde les sons et la version courante', () => {
    const names = ['diapason-v2', 'diapason-shell-v1', sw.SHELL_CACHE, sw.ASSET_CACHE, sw.SOUND_CACHE];
    expect(sw.staleCaches(names)).toEqual(['diapason-v2', 'diapason-shell-v1']);
  });
  it('trouve les ressources versionnées de la page', () => {
    const html =
      '<script type="module" src="./assets/index-1.js"></script><link href="./assets/a.css"><link href="./icon.svg"><script src="./assets/index-1.js">';
    expect(sw.extractAssetUrls(html)).toEqual(['./assets/index-1.js', './assets/a.css']);
  });

  it('repère les modules chargés à la demande dans un script', () => {
    const js = 'x=()=>import("./LearnModule-SXMuCAdb.js");y=import("./A-1.css");import("https://e.com/z.js")';
    expect(sw.extractChunkUrls(js)).toEqual(['LearnModule-SXMuCAdb.js', 'A-1.css']);
  });
  it('ne garde que les réponses complètes', () => {
    expect(sw.cacheable({ status: 200, type: 'basic' })).toBe(true);
    expect(sw.cacheable({ status: 206, type: 'basic' })).toBe(false);
    expect(sw.cacheable({ status: 404, type: 'basic' })).toBe(false);
    expect(sw.cacheable({ status: 200, type: 'opaque' })).toBe(false);
    expect(sw.cacheable(null)).toBe(false);
  });
  it('pré-cache la page de secours et le manifeste, qui existent', () => {
    for (const f of sw.CORE.filter((c) => c !== './')) expect(() => readFileSync(`public/${f}`)).not.toThrow();
  });
});

describe('manifeste', () => {
  const m = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));
  it('est complet', () => {
    expect(m.id).toBeTruthy();
    expect(m.lang).toBe('fr');
    expect(m.orientation).toBe('any');
    expect(m.categories.length).toBeGreaterThan(0);
    expect(m.shortcuts.map((s: { url: string }) => s.url)).toEqual(['./#/accords', './#/manche', './#/gammes']);
    for (const i of m.icons) expect(() => readFileSync(`public/${i.src}`)).not.toThrow();
  });
});

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const CHROME_IOS =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0 Mobile/15E148 Safari/604.1';
const DESKTOP = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15';
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36';
const SAMSUNG =
  'Mozilla/5.0 (Linux; Android 14; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/23.0 Chrome/115.0 Mobile Safari/537.36';
const FIREFOX_ANDROID = 'Mozilla/5.0 (Android 14; Mobile; rv:121.0) Gecko/121.0 Firefox/121.0';
const CHROME_DESKTOP = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const DAY = 86_400_000;
const base: InviteContext = {
  platform: 'android-chromium',
  standalone: false,
  installed: false,
  hasPrompt: true,
  snooze: null,
  visits: 2,
  engagedMs: 0,
  now: 1_000_000,
};

describe('plateformes', () => {
  it('détecte iOS', () => {
    expect(isIos(IPHONE)).toBe(true);
    expect(isIos(DESKTOP, 0)).toBe(false);
    expect(isIos(DESKTOP, 5)).toBe(true); // iPadOS
    expect(isIosSafari(IPHONE)).toBe(true);
    expect(isIosSafari(CHROME_IOS)).toBe(false);
  });
  it('reconnaît chaque appareil', () => {
    expect(detectPlatform(IPHONE)).toBe('ios-safari');
    expect(detectPlatform(CHROME_IOS)).toBe('ios-other');
    expect(detectPlatform(ANDROID)).toBe('android-chromium');
    expect(detectPlatform(SAMSUNG)).toBe('android-samsung');
    expect(detectPlatform(FIREFOX_ANDROID)).toBe('android-firefox');
    expect(detectPlatform(CHROME_DESKTOP)).toBe('desktop-chromium');
    expect(detectPlatform(DESKTOP)).toBe('desktop-other');
  });
});

describe('invitation à installer', () => {
  it('propose le bouton natif quand le navigateur le permet', () => {
    expect(inviteDue(base)).toBe('prompt');
  });
  it('iOS : le navigateur ne dit rien, on explique les étapes', () => {
    expect(inviteDue({ ...base, platform: 'ios-safari', hasPrompt: false })).toBe('steps');
    expect(inviteDue({ ...base, platform: 'ios-other', hasPrompt: false })).toBe('steps');
  });
  it("attend un vrai début d'usage : 2ᵉ visite ou 45 s", () => {
    expect(inviteDue({ ...base, visits: 1, engagedMs: 10_000 })).toBeNull();
    expect(inviteDue({ ...base, visits: 1, engagedMs: 45_000 })).toBe('prompt');
  });
  it('ne dérange jamais : installée, déjà en mode installé, ordinateur, ou Android sans événement', () => {
    expect(inviteDue({ ...base, installed: true })).toBeNull();
    expect(inviteDue({ ...base, standalone: true })).toBeNull();
    expect(inviteDue({ ...base, platform: 'desktop-chromium' })).toBeNull();
    expect(inviteDue({ ...base, hasPrompt: false })).toBeNull();
  });
  it('« Plus tard » espace les rappels (3 j, 14 j, 60 j) puis arrête', () => {
    const s1 = nextSnooze(null, base.now);
    expect(s1).toEqual({ count: 1, until: base.now + 3 * DAY });
    expect(inviteDue({ ...base, snooze: s1 })).toBeNull();
    expect(inviteDue({ ...base, snooze: s1, now: s1.until + 1 })).toBe('prompt');
    const s2 = nextSnooze(s1, s1.until);
    expect(s2.until - s1.until).toBe(14 * DAY);
    const s3 = nextSnooze(s2, s2.until);
    expect(s3.until - s2.until).toBe(60 * DAY);
    expect(inviteDue({ ...base, snooze: s3, now: s3.until + 1 })).toBeNull();
  });
});
