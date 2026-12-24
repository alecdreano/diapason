import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DEFAULT_THEME, THEME_COLOR, parseTheme, resolveTheme } from '@/app/theme';

const tokens = readFileSync('src/styles/tokens.css', 'utf8');

const block = (selector: string): string => {
  const i = tokens.indexOf(selector);
  return tokens.slice(i, tokens.indexOf('}', i));
};
const light = block(':root {');
const dark = block(":root[data-theme='dark']");
const token = (css: string, name: string): string | null => new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`).exec(css)?.[1] ?? null;

const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};

describe('thème : choix', () => {
  it('par défaut : sombre, et un choix enregistré est respecté', () => {
    expect(DEFAULT_THEME).toBe('dark');
    expect(parseTheme(undefined)).toBe('dark');
    expect(parseTheme('nimporte')).toBe('dark');
    expect(parseTheme('light')).toBe('light');
    expect(parseTheme('system')).toBe('system');
  });
  it('avant l’affichage, index.html applique la même règle', () => {
    const html = readFileSync('index.html', 'utf8');
    const rule = /var dark = (.+);/.exec(html)![1]!;
    const run = new Function('t', 'window', `return ${rule};`) as (t: string | null, w: unknown) => boolean;
    const system = (dark: boolean) => ({ matchMedia: () => ({ matches: dark }) });
    for (const t of [null, 'dark', 'light', 'system'] as const)
      for (const sys of [true, false]) expect(run(t, system(sys)), `${t} / système ${sys}`).toBe(resolveTheme(parseTheme(t), sys) === 'dark');
  });
  it('« système » suit la préférence du système, clair et sombre sont imposés', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });
  it('la couleur de la barre du navigateur suit le fond de page', () => {
    expect(THEME_COLOR.light.toLowerCase()).toBe(token(light, '--paper'));
    expect(THEME_COLOR.dark.toLowerCase()).toBe(token(dark, '--paper'));
  });
});

describe('thème sombre : jetons', () => {
  const names = [
    '--paper',
    '--paper-2',
    '--surface',
    '--ink',
    '--ink-2',
    '--ink-3',
    '--line',
    '--accent',
    '--accent-deep',
    '--ok',
    '--ko',
    '--on-color',
    '--stage',
  ];
  it('redéfinit tous les jetons de couleur du thème clair', () => {
    for (const n of names) expect(token(dark, n), n).not.toBeNull();
    for (let d = 2; d <= 7; d++) expect(token(dark, `--deg-${d}`), `--deg-${d}`).not.toBeNull();
  });
  it('les textes restent lisibles (≥ 4,5:1) sur le fond de page et sur les cartes', () => {
    for (const bg of ['--paper', '--surface'])
      for (const fg of ['--ink', '--ink-2', '--ink-3', '--accent-deep'])
        expect(contrast(token(dark, fg)!, token(dark, bg)!), `${fg} sur ${bg}`).toBeGreaterThanOrEqual(4.5);
  });
  it('les couleurs de degrés portent du texte sombre et se détachent du manche', () => {
    for (let d = 2; d <= 7; d++) {
      const c = token(dark, `--deg-${d}`)!;
      expect(contrast(c, token(dark, '--paper')!), `texte sur --deg-${d}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c, token(dark, '--paper-2')!), `--deg-${d} sur le manche`).toBeGreaterThanOrEqual(3);
    }
  });
  it('le texte posé sur une couleur pleine est lisible (ok, ko, accent)', () => {
    for (const bg of ['--ok', '--ko', '--accent-deep']) {
      expect(contrast(token(dark, '--on-color')!, token(dark, bg)!), bg).toBeGreaterThanOrEqual(4.5);
      expect(contrast(token(light, '--on-color')!, token(light, bg)!), `clair : ${bg}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('contrastes (WCAG AA) : thèmes clair ET sombre, scènes sombres des jeux', () => {
  const themes = [
    ['clair', light],
    ['sombre', dark],
  ] as const;
  it('texte courant et secondaire sur papier, surface, surfaces creusées et fond d’état', () => {
    for (const [name, css] of themes)
      for (const bg of ['--paper', '--paper-2', '--surface'])
        for (const fg of ['--ink', '--ink-2', '--ink-3'])
          expect(contrast(token(css, fg)!, token(css, bg)!), `${name} : ${fg} sur ${bg}`).toBeGreaterThanOrEqual(4.5);
  });
  it('le vermillon « texte » (--accent-deep) reste lisible sur papier et sur cartes', () => {
    for (const [name, css] of themes)
      for (const bg of ['--paper', '--surface'])
        expect(contrast(token(css, '--accent-deep')!, token(css, bg)!), `${name} : accent-deep sur ${bg}`).toBeGreaterThanOrEqual(4.5);
  });
  it('« juste » et « faux » écrits en texte sont lisibles sur papier et sur cartes', () => {
    for (const [name, css] of themes)
      for (const bg of ['--paper', '--surface'])
        for (const fg of ['--ok', '--ko'])
          expect(contrast(token(css, fg)!, token(css, bg)!), `${name} : ${fg} sur ${bg}`).toBeGreaterThanOrEqual(4.5);
  });
  it('le texte de scène sombre (--stage-ink) est lisible sur le fond et sur les éléments en relief', () => {
    for (const [name, css] of themes)
      for (const bg of ['--stage', '--stage-raised'])
        expect(contrast(token(css, '--stage-ink')!, token(css, bg)!), `${name} : stage-ink sur ${bg}`).toBeGreaterThanOrEqual(7);
  });
  it('les graphismes essentiels (vermillon, cordes du manche) se détachent à 3:1 au moins', () => {
    for (const [name, css] of themes) {
      expect(contrast(token(css, '--accent')!, token(css, '--paper')!), `${name} : accent sur papier`).toBeGreaterThanOrEqual(3);
      expect(contrast(token(css, '--accent')!, token(css, '--stage')!), `${name} : accent sur scène`).toBeGreaterThanOrEqual(3);
    }
    expect(contrast(token(light, '--fb-string')!, token(light, '--fb-board')!), 'cordes sur touche').toBeGreaterThanOrEqual(3);
  });
});

describe('lueur de haut de page (--halo)', () => {
  const share = Number(/--halo:\s*color-mix\(in srgb, var\(--accent-soft\) (\d+)%/.exec(light)?.[1]) / 100;
  const mix = (a: string, b: string): string =>
    '#' +
    [1, 3, 5]
      .map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * share + parseInt(b.slice(i, i + 2), 16) * (1 - share)))
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('');

  it('les textes posés dessus restent lisibles, au plus fort de la lueur, en clair et en sombre', () => {
    for (const css of [light, dark]) {
      const halo = mix(token(css, '--accent-soft')!, token(css, '--paper')!);
      for (const fg of ['--ink', '--ink-2', '--ink-3', '--accent-deep'])
        expect(contrast(token(css, fg)!, halo), `${fg} sur ${halo}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('contrastes : cas connus', () => {
  it('le vermillon sur sa pastille douce ne suffit pas (4,1:1) : le libellé d’onglet actif utilise l’encre', () => {
    expect(contrast(token(light, '--accent-deep')!, token(light, '--accent-soft')!)).toBeLessThan(4.5);
    expect(contrast(token(light, '--ink')!, token(light, '--accent-soft')!)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token(dark, '--ink')!, token(dark, '--accent-soft')!)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('scènes sombres plein cadre (Alex’s mode) : lisibles dans les deux thèmes', () => {
  const global = readFileSync('src/styles/global.css', 'utf8');
  const i = global.indexOf('.on-scene {');
  const onScene = global.slice(i, global.indexOf('}', i));
  /** Valeur d’un jeton tel que `.on-scene` le remplace (toujours par un jeton de scène, défini une seule fois). */
  const scene = (name: string): string => {
    const ref = new RegExp(`${name}:\\s*var\\((--scene-[a-z0-9-]+)\\)`).exec(onScene)?.[1];
    expect(ref, `${name} doit être remplacé sur la scène`).toBeTruthy();
    return token(light, ref!)!;
  };
  it('tous les jetons des textes et boutons sont remplacés, et aucun ne dépend du thème', () => {
    for (const n of [
      '--ink',
      '--ink-2',
      '--ink-3',
      '--paper',
      '--paper-2',
      '--surface',
      '--line',
      '--accent-soft',
      '--accent-deep',
      '--on-color',
    ])
      expect(scene(n), n).toMatch(/^#/);
    expect(dark).not.toContain('--scene-');
  });
  it('texte courant, secondaire et d’accent lisibles sur le fond et au toucher (≥ 4,5:1)', () => {
    for (const bg of ['--paper', '--accent-soft'])
      for (const fg of ['--ink', '--ink-2', '--accent-deep'])
        expect(contrast(scene(fg), scene(bg)), `${fg} sur ${bg}`).toBeGreaterThanOrEqual(4.5);
  });
  it('bouton plein (« Suivant ») et bouton survolé : texte sombre sur fond clair ou accent', () => {
    for (const bg of ['--ink', '--accent-deep']) expect(contrast(scene('--paper'), scene(bg)), bg).toBeGreaterThanOrEqual(4.5);
  });
});
