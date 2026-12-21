import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COURSES, courseById } from '@/modules/learn/catalog';
import { GO_TARGETS, isValidPath } from '@/modules/learn/links';

const DIR = 'src/modules/learn';
const lessonsOf = (id: string) => courseById(id)?.lessons.map((l) => l.id) ?? null;
const sources = readdirSync(DIR)
  .filter((f) => f.endsWith('Course.tsx') && f !== 'Course.tsx')
  .map((f) => ({ file: f, text: readFileSync(`${DIR}/${f}`, 'utf8') }));

describe('renvois des cours vers l’application', () => {
  it('chaque cible déclarée (GO_TARGETS) ouvre une page qui existe', () => {
    for (const [id, t] of Object.entries(GO_TARGETS)) expect(isValidPath(t.path, lessonsOf), `${id} → ${t.path}`).toBe(true);
  });

  it('le validateur refuse les adresses inexistantes', () => {
    for (const p of ['/outils', '/jouer/technique/inconnu', '/technique/legato', '/oreille', '/bases/inconnu', '/bases/chords/inconnue', '/accords/x'])
      expect(isValidPath(p, lessonsOf), p).toBe(false);
  });

  it('chaque lien « href="#/…" » écrit dans un cours vise une page qui existe', () => {
    const bad: string[] = [];
    for (const { file, text } of sources)
      for (const m of text.matchAll(/href="#(\/[^"]*)"/g)) if (!isValidPath(m[1]!, lessonsOf)) bad.push(`${file} : ${m[1]}`);
    expect(bad).toEqual([]);
  });

  it('chaque <GoTo to=…> utilise une cible déclarée', () => {
    const bad: string[] = [];
    for (const { file, text } of sources)
      for (const m of text.matchAll(/<GoTo to=(?:"([^"]+)"|\{\[([^\]]*)\]\})/g)) {
        const ids = m[1] ? [m[1]] : [...m[2]!.matchAll(/'([^']+)'/g)].map((x) => x[1]!);
        for (const id of ids) if (!(id in GO_TARGETS)) bad.push(`${file} : ${id}`);
      }
    expect(bad).toEqual([]);
  });

  it('chaque cours renvoie vers au moins un module', () => {
    for (const c of COURSES) {
      const src = sources.find((s) => s.text.includes(`id: '${c.id}'`) && /export const \w+_COURSE/.test(s.text));
      expect(src, c.id).toBeDefined();
      expect(src!.text, c.id).toMatch(/<GoTo /);
    }
  });

  it('le cours des techniques renvoie vers les 12 techniques de la bibliothèque d’exercices', () => {
    const text = sources.find((s) => s.file === 'TechniquesCourse.tsx')!.text;
    for (const t of [
      'picking',
      'economy',
      'tremolo',
      'skipping',
      'sweep',
      'legato',
      'slides',
      'bends',
      'tapping',
      'harmonics',
      'muting',
      'fingerstyle',
    ])
      expect(text, t).toContain(`technique-${t}`);
  });
});
