import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const html = readFileSync('index.html', 'utf8');
const SITE = 'https://alecdreano.github.io/diapason/';

/** Valeur de la balise <meta> repérée par `property` ou `name`. */
const meta = (key: string): string | undefined => {
  for (const tag of html.match(/<meta\b[^>]*>/g) ?? []) {
    const k = /(?:property|name)="([^"]+)"/.exec(tag)?.[1];
    if (k === key) return /content="([^"]*)"/.exec(tag)?.[1];
  }
  return undefined;
};

describe('aperçu de partage (Open Graph, cartes Twitter)', () => {
  it('porte les balises Open Graph essentielles', () => {
    for (const k of ['og:type', 'og:site_name', 'og:title', 'og:description', 'og:url', 'og:image', 'og:image:alt', 'og:locale'])
      expect(meta(k), k).toBeTruthy();
    expect(meta('og:type')).toBe('website');
    expect(meta('og:locale')).toBe('fr_FR');
    expect(meta('og:locale:alternate')).toBe('en_US');
  });
  it('utilise des adresses absolues vers le site publié', () => {
    expect(meta('og:url')).toBe(SITE);
    expect(meta('og:image')?.startsWith(SITE)).toBe(true);
    expect(meta('twitter:image')).toBe(meta('og:image'));
  });
  it('a une carte Twitter « grande image » et une description', () => {
    expect(meta('twitter:card')).toBe('summary_large_image');
    expect(meta('twitter:title')).toBe(meta('og:title'));
    expect(meta('twitter:description')).toBe(meta('og:description'));
    const d = meta('description');
    expect(d && d.length > 50 && d.length <= 160).toBe(true);
    expect(meta('og:description')!.length).toBeLessThanOrEqual(200);
  });
  it("l'image existe dans public/, fait 1200×630 et pèse moins de 300 Ko", () => {
    const file = 'public/' + meta('og:image')!.slice(SITE.length);
    expect(existsSync(file)).toBe(true);
    expect(statSync(file).size).toBeLessThan(300 * 1024);
    const png = readFileSync(file);
    expect(png.subarray(1, 4).toString()).toBe('PNG');
    expect(png.readUInt32BE(16)).toBe(Number(meta('og:image:width')));
    expect(png.readUInt32BE(20)).toBe(Number(meta('og:image:height')));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  });
  it('déclare les couleurs de la barre du navigateur et la langue de la page', () => {
    expect(html).toContain('name="theme-color"');
    expect(html).toMatch(/<html lang="fr"/);
    expect(html).toContain('<title>');
  });
});
