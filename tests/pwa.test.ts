import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { installOffer, isIos, isIosSafari, type InstallContext } from '@/app/pwa';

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
const base: InstallContext = { standalone: false, ua: DESKTOP, maxTouchPoints: 0, hasPrompt: false, dismissed: false, iosHintSeen: false };

describe('invitation à installer', () => {
  it('détecte iOS', () => {
    expect(isIos(IPHONE)).toBe(true);
    expect(isIos(DESKTOP, 0)).toBe(false);
    expect(isIos(DESKTOP, 5)).toBe(true); // iPadOS
    expect(isIosSafari(IPHONE)).toBe(true);
    expect(isIosSafari(CHROME_IOS)).toBe(false);
  });
  it('propose le bouton natif quand le navigateur le permet', () => {
    expect(installOffer({ ...base, hasPrompt: true })).toBe('prompt');
  });
  it("affiche l'astuce iOS une seule fois", () => {
    expect(installOffer({ ...base, ua: IPHONE })).toBe('ios');
    expect(installOffer({ ...base, ua: IPHONE, iosHintSeen: true })).toBeNull();
  });
  it('se tait si installée, refusée, ou sans possibilité', () => {
    expect(installOffer({ ...base, hasPrompt: true, standalone: true })).toBeNull();
    expect(installOffer({ ...base, hasPrompt: true, dismissed: true })).toBeNull();
    expect(installOffer({ ...base, ua: IPHONE, standalone: true })).toBeNull();
    expect(installOffer(base)).toBeNull();
  });
});
