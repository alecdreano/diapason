import { describe, expect, it } from 'vitest';
import { FIRST_CHORDS, FIRST_PROGRESSIONS, type FirstChordId } from '@/data/courseFirstChords';
import {
  CHORD_TYPES,
  chordNotes,
  diatonicChords,
  pitchClass,
  scaleTones,
  SCALES,
  transpose,
  voicingBassPitchClass,
  voicingMatches,
  note,
} from '@/theory';
import type { CourseChord } from '@/data/courseChords';

describe('accords du cours « premiers accords »', () => {
  for (const c of Object.values(FIRST_CHORDS) as CourseChord[]) {
    it(`${c.id} : bonnes notes, bonne basse, un doigt si et seulement si appuyée`, () => {
      expect(voicingMatches(c.voicing, c.root, CHORD_TYPES[c.type])).toBe(true);
      expect(voicingBassPitchClass(c.voicing)).toBe(pitchClass(c.bass ?? c.root));
      const f = c.voicing.fingers;
      if (f) c.voicing.frets.forEach((fret, i) => expect(Boolean(f[i]), `corde ${6 - i}`).toBe(fret !== null && fret > 0));
    });
  }

  it('le mini-barré de Fa : le barré couvre exactement les cordes à la frette 1 tenues par l’index', () => {
    const v = FIRST_CHORDS.Fmini.voicing;
    expect(v.frets).toEqual([null, null, 3, 2, 1, 1]);
    expect(v.barre).toEqual({ fret: 1, fromString: 2, toString: 1 });
    expect(v.fingers[4]).toBe(1);
    expect(v.fingers[5]).toBe(1);
  });

  it('Fa maj7 = Fa mini-barré avec la 1re corde à vide (Mi au lieu de Fa)', () => {
    expect(FIRST_CHORDS.Fmaj7.voicing.frets.slice(0, 5)).toEqual(FIRST_CHORDS.Fmini.voicing.frets.slice(0, 5));
    expect(FIRST_CHORDS.Fmaj7.voicing.frets[5]).toBe(0);
  });
});

describe('progressions', () => {
  for (const p of FIRST_PROGRESSIONS) {
    it(`${p.id} : accords de la tonalité, avec les bons chiffres romains`, () => {
      const dia = diatonicChords(p.key, p.mode);
      p.chords.forEach((id, i) => {
        const c = FIRST_CHORDS[id as FirstChordId] as CourseChord;
        const d = dia.find((x) => pitchClass(x.root) === pitchClass(c.root) && x.type === c.type);
        expect(d, `${id} dans la tonalité`).toBeDefined();
        expect(d!.roman).toBe(p.romans[i]);
      });
    });
  }
});

describe('pourquoi trois accords suffisent', () => {
  it('Sol, Do, Ré = I, IV, V de Sol majeur ; La, Ré, Mi = I, IV, V de La majeur', () => {
    const triple = (root: number) => {
      const t = scaleTones(note(root as 4 | 5), SCALES.major);
      return [0, 3, 4].map((d) => pitchClass(t[d]!.note));
    };
    expect(triple(4)).toEqual([7, 0, 2]);
    expect(triple(5)).toEqual([9, 2, 4]);
  });

  it('ces trois accords contiennent à eux seuls les 7 notes de la gamme majeure', () => {
    for (const [r, ids] of [
      [4, ['G', 'C', 'D']],
      [5, ['A', 'D', 'E']],
    ] as const) {
      const scale = new Set(scaleTones({ letter: r, accidental: 0 } as never, SCALES.major).map((t) => pitchClass(t.note)));
      const used = new Set<number>();
      for (const id of ids) {
        const c = FIRST_CHORDS[id] as CourseChord;
        CHORD_TYPES[c.type].intervals.forEach((iv) => used.add(pitchClass(transpose(c.root, iv))));
      }
      expect(used).toEqual(scale);
    }
  });
});

describe('doigts-guides', () => {
  const pressed = (id: FirstChordId) => {
    const v = (FIRST_CHORDS[id] as CourseChord).voicing;
    return v.frets.flatMap((f, i) => (f && f > 0 ? [`${6 - i}:${f}:${v.fingers![i]}`] : []));
  };
  it('Am → C : l’index (corde 2, frette 1) et le majeur (corde 4, frette 2) ne bougent pas ; seul l’annulaire change', () => {
    const am = pressed('Am'),
      c = pressed('C');
    const common = am.filter((x) => c.includes(x));
    expect(common.sort()).toEqual(['2:1:1', '4:2:2']);
    expect(am.filter((x) => !c.includes(x))).toEqual(['3:2:3']);
    expect(c.filter((x) => !am.includes(x))).toEqual(['5:3:3']);
  });
  it('Em → Am : mêmes doigts 2 et 3, décalés d’une corde vers les aiguës ; l’index s’ajoute', () => {
    const em = FIRST_CHORDS.Em.voicing,
      am = FIRST_CHORDS.Am.voicing;
    expect(em.frets.slice(1, 3)).toEqual([2, 2]);
    expect(am.frets.slice(2, 4)).toEqual([2, 2]);
    expect(em.fingers.slice(1, 3)).toEqual(am.fingers.slice(2, 4));
  });
  it('Sol majeur et Mi mineur partagent deux notes (Sol et Si) : ce sont des « cousins »', () => {
    const pcs = (id: FirstChordId) => {
      const c = FIRST_CHORDS[id] as CourseChord;
      return new Set(chordNotes(c.root, CHORD_TYPES[c.type]).map(pitchClass));
    };
    const g = pcs('G');
    expect([...pcs('Em')].filter((x) => g.has(x)).sort((a, b) => a - b)).toEqual([7, 11]);
  });
});

describe('liens entre les accords du cours', () => {
  it('Mi majeur = Mi mineur + l’index en case 1 de la corde 3 (Sol♯ au lieu de Sol)', () => {
    const e = FIRST_CHORDS.E.voicing,
      em = FIRST_CHORDS.Em.voicing;
    e.frets.forEach((f, i) => (i === 3 ? expect([em.frets[i], f]).toEqual([0, 1]) : expect(f).toBe(em.frets[i])));
    expect(e.fingers[3]).toBe(1);
  });
  it('la « famille » Em, Am, C, G, D appartient tout entière à Sol majeur', () => {
    const dia = diatonicChords(note(4), 'major');
    for (const id of ['Em', 'Am', 'C', 'G', 'D'] as const) {
      const c = FIRST_CHORDS[id] as CourseChord;
      expect(
        dia.some((d) => pitchClass(d.root) === pitchClass(c.root) && d.type === c.type),
        id,
      ).toBe(true);
    }
  });
});
