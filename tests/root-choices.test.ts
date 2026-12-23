import { describe, expect, it } from 'vitest';
import { LETTERS, allowedAccidentals, rootFor } from '@/modules/shared/rootChoices';
import { CHORD_TYPES, CHORD_TYPE_ORDER, chordNotes, formatNote, pitchClass } from '@/theory';
import { positionsFor } from '@/data/chordPositions';
import { availableTypes } from '@/modules/chords/selection';

describe('choix de la fondamentale', () => {
  it('toutes les combinaisons proposées sont des notes usuelles (pas de Do♭, Mi♯, Fa♭, Si♯)', () => {
    const names = LETTERS.flatMap((l) => allowedAccidentals(l).map((a) => formatNote(rootFor(l, a), 'en')));
    expect(names).toEqual(['C', 'C♯', 'D♭', 'D', 'D♯', 'E♭', 'E', 'F', 'F♯', 'G♭', 'G', 'G♯', 'A♭', 'A', 'A♯', 'B♭', 'B']);
  });
  it('une altération non proposée retombe sur le naturel', () => {
    expect(formatNote(rootFor(2, 1), 'en')).toBe('E');
    expect(formatNote(rootFor(6, 1), 'en')).toBe('B');
  });
  it('couvre les 12 hauteurs', () => {
    const pcs = new Set(LETTERS.flatMap((l) => allowedAccidentals(l).map((a) => pitchClass(rootFor(l, a)))));
    expect(pcs.size).toBe(12);
  });
  it("tous les types d'accords s'écrivent sans erreur pour toutes les fondamentales proposées (orthographe)", () => {
    for (const l of LETTERS)
      for (const a of allowedAccidentals(l))
        for (const t of CHORD_TYPE_ORDER) {
          const root = rootFor(l, a);
          expect(() => chordNotes(root, CHORD_TYPES[t]), `${formatNote(root, 'en')} ${t}`).not.toThrow();
          expect(positionsFor(root, t).length, `${formatNote(root, 'en')} ${t}`).toBeGreaterThan(0);
        }
  });
  it("do♯ majeur s'écrit Do♯ Mi♯ Sol♯ et ré♭ majeur Ré♭ Fa La♭", () => {
    expect(chordNotes(rootFor(0, 1), CHORD_TYPES.major).map((n) => formatNote(n, 'en'))).toEqual(['C♯', 'E♯', 'G♯']);
    expect(chordNotes(rootFor(1, -1), CHORD_TYPES.major).map((n) => formatNote(n, 'en'))).toEqual(['D♭', 'F', 'A♭']);
  });
});

describe("niveaux : types d'accords disponibles", () => {
  it('débutant : majeur, mineur, power chord (le septième arrive à l’intermédiaire)', () => {
    expect(availableTypes(1)).toEqual(['major', 'minor', 'power']);
  });
  it('intermédiaire : + 7, maj7, m7, sus2, sus4, add9', () => {
    expect(availableTypes(2)).toEqual(['major', 'minor', 'dominant7', 'major7', 'minor7', 'sus2', 'sus4', 'add9', 'power']);
  });
  it('avancé : tout', () => {
    expect(availableTypes(3)).toEqual(CHORD_TYPE_ORDER);
  });
  it('chaque niveau contient le précédent', () => {
    for (const t of availableTypes(1)) expect(availableTypes(2)).toContain(t);
    for (const t of availableTypes(2)) expect(availableTypes(3)).toContain(t);
  });
});
