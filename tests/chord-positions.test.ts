import { describe, expect, it } from 'vitest';
import { OPEN_CHORDS, allChords, positionsFor } from '@/data/chordPositions';
import {
  CHORD_TYPES,
  CHORD_TYPE_ORDER,
  COMMON_ROOTS,
  analyzeVoicing,
  formatNote,
  parseNote,
  pitchClass,
  voicingBassPitchClass,
  voicingMatches,
} from '@/theory';

const frets = (root: string, type: Parameters<typeof positionsFor>[1], id: string) =>
  positionsFor(parseNote(root), type).find((p) => p.id === id)?.voicing.frets;

describe('accords ouverts saisis à la main', () => {
  for (const c of OPEN_CHORDS) {
    it(`${c.root} ${c.type} joue exactement les notes de l'accord, fondamentale à la basse`, () => {
      const root = parseNote(c.root);
      const v = { frets: c.frets, fingers: c.fingers };
      expect(voicingMatches(v, root, CHORD_TYPES[c.type])).toBe(true);
      expect(voicingBassPitchClass(v)).toBe(pitchClass(root));
    });
  }
});

describe('toutes les positions, pour les 12 fondamentales et tous les types', () => {
  for (const type of CHORD_TYPE_ORDER) {
    it(`${type} : chaque doigté est juste, enraciné et cohérent`, () => {
      for (const root of COMMON_ROOTS) {
        const where = `${formatNote(root, 'en')} ${type}`;
        const positions = positionsFor(root, type);
        const ids = positions.map((p) => p.id);
        expect(new Set(ids).size, `${where} : identifiants uniques`).toBe(ids.length);
        for (const p of positions) {
          const label = `${where} [${p.id}]`;
          expect(voicingMatches(p.voicing, root, CHORD_TYPES[type]), `${label} : notes de l'accord`).toBe(true);
          expect(voicingBassPitchClass(p.voicing), `${label} : la basse est la fondamentale`).toBe(pitchClass(root));
          expect(() => analyzeVoicing(p.voicing, root, CHORD_TYPES[type]), label).not.toThrow();
          const fretted = p.voicing.frets.filter((f): f is number => f !== null && f > 0);
          expect(Math.max(...p.voicing.frets.filter((f): f is number => f !== null)), `${label} : dans le manche`).toBeLessThanOrEqual(15);
          if (fretted.length)
            expect(Math.max(...fretted) - Math.min(...fretted), `${label} : étendue jouable`).toBeLessThanOrEqual(type === 'add9' ? 4 : 3); // l'add9 demande un écart index–auriculaire de 5 frettes
          // Un doigt si et seulement si la corde est appuyée (frette > 0).
          p.voicing.frets.forEach((f, i) => {
            const finger = p.voicing.fingers?.[i] ?? null;
            if (f !== null && f > 0) expect(finger, `${label} corde index ${i} : doigt manquant`).not.toBeNull();
            else expect(finger, `${label} corde index ${i} : doigt sur une corde non appuyée`).toBeNull();
          });
          if (p.kind === 'barre') expect(p.voicing.barre, `${label} : un barré a son tracé`).toBeDefined();
        }
      }
    });
  }
});

describe('couverture et exemples connus', () => {
  it('chaque fondamentale a au moins un doigté pour les types principaux', () => {
    for (const type of [
      'major',
      'minor',
      'dominant7',
      'major7',
      'minor7',
      'sus2',
      'sus4',
      'power',
      'diminished',
      'halfDiminished',
      'major6',
      'minor6',
      'dominant9',
      'sus7',
    ] as const) {
      for (const root of COMMON_ROOTS) {
        expect(positionsFor(root, type).length, `${formatNote(root, 'en')} ${type}`).toBeGreaterThan(0);
      }
    }
  });
  it('add9 existe pour les 12 fondamentales ; Do add9 ouvert reste le doigté le plus simple', () => {
    const roots = allChords().filter((c) => c.type === 'add9');
    expect(roots).toHaveLength(12);
    expect(positionsFor(parseNote('C'), 'add9')[0]!.voicing.frets).toEqual([null, 3, 2, 0, 3, 0]);
  });
  it('Fa majeur barré (forme de Mi, frette 1) et Sol (frette 3)', () => {
    expect(frets('F', 'major', 'E-1')).toEqual([1, 3, 3, 2, 1, 1]);
    expect(frets('G', 'major', 'E-3')).toEqual([3, 5, 5, 4, 3, 3]);
  });
  it('Do majeur barré (forme de La, frette 3) et Si mineur (frette 2)', () => {
    expect(frets('C', 'major', 'A-3')).toEqual([null, 3, 5, 5, 5, 3]);
    expect(frets('B', 'minor', 'A-2')).toEqual([null, 2, 4, 4, 3, 2]);
  });
  it('La mineur et Mi sont les positions ouvertes des formes de La et de Mi', () => {
    expect(positionsFor(parseNote('A'), 'minor')[0]).toMatchObject({ id: 'A-open', kind: 'open', shape: 'A', fret: 0 });
    expect(positionsFor(parseNote('E'), 'major')[0]).toMatchObject({ id: 'E-open', kind: 'open' });
  });
  it('Sol majeur : position ouverte, puis barré forme de Mi, puis forme de La', () => {
    expect(positionsFor(parseNote('G'), 'major').map((p) => p.id)).toEqual(['open', 'E-3', 'A-10']);
  });
  it('les power chords décalés ne portent pas de barré', () => {
    const p = positionsFor(parseNote('G'), 'power').find((x) => x.id === 'E-3')!;
    expect(p.kind).toBe('power');
    expect(p.voicing.barre).toBeUndefined();
    expect(p.voicing.frets).toEqual([3, 5, 5, null, null, null]);
  });
  it('Ré♭ majeur et Do♯ majeur ont les mêmes doigtés (même hauteur)', () => {
    const a = positionsFor(parseNote('Db'), 'major').map((p) => p.voicing.frets);
    const b = positionsFor(parseNote('C#'), 'major').map((p) => p.voicing.frets);
    expect(a).toEqual(b);
  });
});
