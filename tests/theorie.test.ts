import { describe, expect, it } from 'vitest';
import { THEORY_COURSES } from '@/data/theorie';
import type { Card, Text } from '@/data/theorie/types';
import { buildChoices, isTarget, makeEarRounds, noteText, progression, shapeFor } from '@/modules/theorie/logic';
import { CHORD_TYPES, INTERVALS, analyzeVoicing, formatNote, parseNote, positionsOfNote, transpose } from '@/theory';

const cards = THEORY_COURSES.flatMap((c) => c.lessons.flatMap((l) => l.cards.map((card) => ({ at: `${c.id}/${l.id}`, card }))));
const of = <K extends Card['kind']>(kind: K) =>
  cards.filter((x): x is { at: string; card: Extract<Card, { kind: K }> } => x.card.kind === kind);

/** Tous les textes bilingues d'une carte, à n'importe quelle profondeur. */
function texts(value: unknown, out: Text[] = []): Text[] {
  if (value && typeof value === 'object') {
    const o = value as Record<string, unknown>;
    if (typeof o.fr === 'string') out.push(o as unknown as Text);
    else Object.values(o).forEach((v) => texts(v, out));
  }
  return out;
}

describe('Théorie : structure', () => {
  it('quatre parcours, identifiants uniques, chaque leçon finit par « À retenir »', () => {
    expect(THEORY_COURSES.map((c) => c.id)).toEqual(['intervalles', 'accords', 'gammes', 'degres']);
    for (const c of THEORY_COURSES) {
      expect(new Set(c.lessons.map((l) => l.id)).size, c.id).toBe(c.lessons.length);
      for (const l of c.lessons) expect(l.cards.at(-1)!.kind, `${c.id}/${l.id}`).toBe('recap');
    }
  });

  it('textes en deux langues, courts, avec des notes lisibles', () => {
    for (const { at, card } of cards) {
      for (const x of texts(card)) {
        for (const s of [x.fr, x.en]) {
          expect(s.trim(), at).not.toBe('');
          expect(s.length, `${at} : ${s}`).toBeLessThanOrEqual(95);
          expect(noteText(s, 'fr'), at).not.toMatch(/[{}]/);
        }
      }
    }
  });
});

describe('Théorie : musique', () => {
  it('chaque diagramme existe et ne joue que des notes de son accord', () => {
    for (const { at, card } of of('shapes'))
      for (const ref of card.shapes) {
        const found = shapeFor(ref);
        expect(found, `${at} ${ref.root} ${ref.type}`).toBeDefined();
        expect(() => analyzeVoicing(found!.voicing, found!.root, CHORD_TYPES[found!.type]), at).not.toThrow();
      }
  });

  it('les formes de Mi et de La demandées sont bien celles-là', () => {
    expect(shapeFor({ root: 'F', type: 'major', form: 'E' })!.voicing.frets).toEqual([1, 3, 3, 2, 1, 1]);
    expect(shapeFor({ root: 'C', type: 'major', form: 'A' })!.voicing.frets).toEqual([null, 3, 5, 5, 5, 3]);
  });

  it('chaque exercice « sur le manche » a une réponse dans les 5 premières cases', () => {
    for (const { at, card } of of('find'))
      for (const { root, iv } of card.targets) {
        const positions = positionsOfNote(transpose(parseNote(root), INTERVALS[iv]), 5);
        expect(positions.length, at).toBeGreaterThan(0);
        for (const p of positions) expect(isTarget(p, parseNote(root), iv), at).toBe(true);
      }
  });

  it('les diagrammes écrits à la main ont un doigt pour chaque corde appuyée', () => {
    for (const { at, card } of of('shapes'))
      for (const { voicing } of card.shapes)
        voicing?.frets.forEach((f, i) => {
          if (f) expect(voicing.fingers?.[i], at).toBeTruthy();
        });
  });

  it('« construis-le » propose 12 notes différentes et contient la réponse', () => {
    for (const { at, card } of of('build'))
      for (const { root, iv } of card.targets) {
        const { notes, answer } = buildChoices(parseNote(root), iv);
        expect(notes, at).toHaveLength(12);
        expect(new Set(notes.map((n) => formatNote(n, 'en'))).size, at).toBe(12);
        expect(answer.size, at).toBe(iv.length);
      }
  });

  it('les suites d’accords s’écrivent avec les bons chiffres', () => {
    const rom = (key: string, steps: Parameters<typeof progression>[1]) =>
      progression(key, steps, 'en').map((c) => `${c.roman} ${c.symbol}`);
    expect(rom('C', [{ degree: 6, flat: true, type: 'major' }])).toEqual(['♭VII B♭']);
    expect(rom('C', [{ degree: 3, type: 'minor' }])).toEqual(['iv Fm']);
    expect(rom('C', [{ degree: 1, type: 'dominant7' }])).toEqual(['II7 D7']);
    for (const { card } of of('prog')) for (const key of card.keys) progression(key, card.steps, 'fr', card);
  });

  it('l’oreille : toutes les réponses reviennent avant de se répéter', () => {
    for (const { at, card } of of('ear')) {
      const rounds = makeEarRounds(card.options, () => 0.5);
      expect(rounds).toHaveLength(5);
      expect(new Set(rounds.map((r) => r.option.id)).size, at).toBe(Math.min(5, card.options.length));
      if (card.mode === 'degree') for (const o of card.options) expect(o.degree, at).toBeDefined();
    }
  });
});
