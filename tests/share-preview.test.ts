import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const html = readFileSync('index.html', 'utf8');
const SITE = 'https://alexdreano.github.io/diapason/';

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
    const img = readFileSync(file);
    expect([img[0], img[1]]).toEqual([0xff, 0xd8]); // JPEG
    // Dimensions : premier segment « Start Of Frame » (SOF0/SOF2).
    let i = 2;
    while (i < img.length && ![0xc0, 0xc2].includes(img[i + 1]!)) i += 2 + img.readUInt16BE(i + 2);
    const size = [img.readUInt16BE(i + 7), img.readUInt16BE(i + 5)]; // [largeur, hauteur]
    expect(size).toEqual([Number(meta('og:image:width')), Number(meta('og:image:height'))]);
    expect(size).toEqual([1200, 630]);
  });
  it('déclare les couleurs de la barre du navigateur et la langue de la page', () => {
    expect(html).toContain('name="theme-color"');
    expect(html).toMatch(/<html lang="fr"/);
    expect(html).toContain('<title>');
  });
});
