import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const tokens = readFileSync('src/styles/tokens.css', 'utf8');
const css = readFileSync('src/styles/global.css', 'utf8');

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

describe('code couleur des degrés', () => {
  const paper = /--paper:\s*(#[0-9a-f]{6})/i.exec(tokens)![1]!;
  const accent = /--accent-deep:\s*(#[0-9a-f]{6})/i.exec(tokens)![1]!;
  const colors = [1, 2, 3, 4, 5, 6, 7].map((n) => {
    const m = new RegExp(`--deg-${n}:\\s*([^;]+);`).exec(tokens);
    expect(m, `--deg-${n} manquant`).not.toBeNull();
    const v = m![1]!.trim();
    return v === 'var(--accent-deep)' ? accent : v;
  });

  it("la fondamentale reprend le vermillon de l'interface", () => {
    expect(/--deg-1:\s*var\(--accent-deep\)/.test(tokens)).toBe(true);
  });
  it('sept couleurs toutes différentes', () => {
    expect(new Set(colors.map((c) => c.toLowerCase())).size).toBe(7);
  });
  it('chaque couleur porte du texte clair lisible (≥ 4,5:1 sur le papier)', () => {
    for (const c of colors) expect(contrast(c, paper), c).toBeGreaterThanOrEqual(4.5);
  });
  it('le manche, les diagrammes et la légende utilisent les 7 couleurs', () => {
    for (let n = 1; n <= 7; n++) {
      expect(css).toContain(`.fb-dot.d${n} {`);
      expect(css).toContain(`.cd-dot.d${n} {`);
      expect(css).toContain(`.deg-chip.d${n} .deg-swatch {`);
    }
  });
});
