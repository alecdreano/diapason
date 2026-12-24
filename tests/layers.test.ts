import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = join(__dirname, '..', 'src');
const sheets = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    return e.isDirectory() ? sheets(path) : e.name.endsWith('.css') ? [path] : [];
  });

const tokens = readFileSync(join(SRC, 'styles', 'tokens.css'), 'utf8');
const layer = (name: string): number => {
  const found = new RegExp(`--z-${name}:\\s*(\\d+)`).exec(tokens);
  if (!found) throw new Error(`jeton --z-${name} absent`);
  return Number(found[1]);
};

describe('couches (z-index)', () => {
  it('tout ce qui passe au-dessus de la page prend un jeton --z-*', () => {
    const literals = sheets(SRC).flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(/z-index:\s*(\d+)/g)]
        .filter((m) => Number(m[1]) >= 10)
        .map((m) => `${file.slice(SRC.length + 1)} : ${m[0]}`),
    );
    expect(literals).toEqual([]);
  });

  it('ce que l’utilisateur ouvre passe au-dessus de la barre du bas et des éléments flottants', () => {
    const order = ['nav', 'float', 'toast', 'popover', 'sheet-backdrop', 'sheet', 'screen', 'tour', 'party'].map(layer);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(new Set(order).size).toBe(order.length);
  });
});
