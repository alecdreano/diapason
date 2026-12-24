import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Sur un écran tactile, le navigateur laisse le survol « collé » sous le dernier appui (et le donne à ce qui apparaît à la même
 * place). Tout `:hover` doit donc être sous `@media (hover: hover)`.
 */
const root = resolve(__dirname, '..');

const cssFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? cssFiles(join(dir, e.name)) : e.name.endsWith('.css') ? [join(dir, e.name)] : [],
  );

/** Sélecteurs contenant `:hover` qui ne sont dans aucun bloc `@media (hover: hover)`. */
function unguardedHovers(css: string): string[] {
  const found: string[] = [];
  const stack: string[] = [];
  let prelude = '';
  for (const c of css.replace(/\/\*[\s\S]*?\*\//g, '')) {
    if (c === '{') {
      const head = prelude.trim().replace(/\s+/g, ' ');
      const guarded = stack.some((s) => /^@media\b.*\(hover: hover\)/.test(s) && !s.includes(','));
      if (head.includes(':hover') && !guarded) found.push(head);
      stack.push(head);
      prelude = '';
    } else if (c === '}') {
      stack.pop();
      prelude = '';
    } else if (c === ';') prelude = '';
    else prelude += c;
  }
  return found;
}

/** Feuilles de style du projet, plus les blocs `<style>` de `index.html` (écran d'ouverture). */
const sheets = (): [string, string][] => [
  ...cssFiles(join(root, 'src')).map((f): [string, string] => [f.slice(root.length + 1), readFileSync(f, 'utf8')]),
  ...[...readFileSync(join(root, 'index.html'), 'utf8').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m): [string, string] => [
    'index.html',
    m[1]!,
  ]),
];

describe('survol et écrans tactiles', () => {
  it('repère un :hover non protégé', () => {
    expect(unguardedHovers('.a:hover { color: red }')).toEqual(['.a:hover']);
    expect(unguardedHovers('@media (max-width: 1px) { .a:hover { color: red } }')).toEqual(['.a:hover']);
    expect(unguardedHovers('@media (hover: hover) { .a:hover { color: red } } .b { x: y }')).toEqual([]);
  });

  it('aucun :hover hors de @media (hover: hover)', () => {
    const all = sheets();
    expect(all.length).toBeGreaterThan(10);
    expect(all.flatMap(([file, css]) => unguardedHovers(css).map((s) => `${file} : ${s}`))).toEqual([]);
  });
});
