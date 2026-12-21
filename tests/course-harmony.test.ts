import { describe, expect, it } from 'vitest';
import {
  CHORD_TYPES,
  chordNotes,
  diatonicChords,
  formatNote,
  mod,
  note,
  pitchClass,
  progressionChords,
  scaleTones,
  SCALES,
  shapeRoot,
  capoOptions,
} from '@/theory';
import {
  CAPO_EXAMPLE,
  DO,
  LA,
  MI,
  RE,
  SOL,
  TRANSPOSE_KEYS,
  bluesBars,
  borrowedChords,
  borrowedExamples,
  majorFamily,
  progression,
  progressionMidis,
} from '@/data/courseHarmony';

const names = (key: typeof DO) => majorFamily(key).map((c) => c.roman + ' ' + formatNote(c.root, 'fr') + CHORD_TYPES[c.type].suffix);

describe('tableau des degrés (leçon 2)', () => {
  it('Do majeur : I ii iii IV V vi vii°', () => {
    expect(majorFamily(DO).map((c) => c.roman)).toEqual(['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']);
    expect(majorFamily(DO).map((c) => formatNote(c.root, 'fr'))).toEqual(['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si']);
  });
  it('Sol majeur contient Fa♯ comme septième degré', () => {
    expect(formatNote(majorFamily(SOL)[6]!.root, 'fr')).toBe('Fa♯');
    expect(names(SOL)[0]).toMatch(/^I Sol/);
  });
  it('majuscule = majeur, minuscule = mineur', () => {
    for (const key of [DO, SOL]) {
      for (const c of majorFamily(key)) {
        if (c.roman === c.roman.toUpperCase()) expect(c.type).toBe('major');
        else if (c.roman.endsWith('°')) expect(c.type).toBe('diminished');
        else expect(c.type).toBe('minor');
      }
    }
  });
  it('les accords d’une famille n’utilisent que les notes de la gamme', () => {
    for (const key of [DO, SOL]) {
      const scale = new Set(scaleTones(key, SCALES.major).map((t) => pitchClass(t.note)));
      for (const c of majorFamily(key)) {
        for (const n of chordNotes(c.root, CHORD_TYPES[c.type])) expect(scale.has(pitchClass(n))).toBe(true);
      }
    }
  });
  it('le V est 7 demi-tons au-dessus du I', () => {
    expect(mod(pitchClass(majorFamily(DO)[4]!.root) - pitchClass(DO), 12)).toBe(7);
  });
});

describe('fonctions (leçon 3) et grilles (leçon 4)', () => {
  it('I = tonique, IV = sous-dominante, V = dominante', () => {
    const f = majorFamily(DO);
    expect([f[0]!.fn, f[3]!.fn, f[4]!.fn]).toEqual(['tonic', 'subdominant', 'dominant']);
  });
  it('I–IV–V–I en Do : Do Fa Sol Do, tous jouables', () => {
    const p = progressionMidis(DO, 'three');
    expect(p.map((c) => formatNote(c.sounding, 'fr'))).toEqual(['Do', 'Fa', 'Sol', 'Do']);
    for (const c of p) expect(c.midis.length).toBeGreaterThanOrEqual(3);
  });
  it('chaque grille du cours est jouable dans toutes les tonalités affichées', () => {
    for (const id of ['pop', 'fifties', 'iivi', 'three']) {
      for (const key of [...TRANSPOSE_KEYS, RE]) expect(() => progressionMidis(key, id)).not.toThrow();
    }
    expect(() => progressionMidis(LA, 'blues')).not.toThrow();
    expect(() => progressionMidis(SOL, 'three')).not.toThrow();
    expect(() => progressionMidis(DO, 'three')).not.toThrow();
  });
  it('les grilles sont celles annoncées', () => {
    expect(progression('pop').degrees).toEqual([0, 4, 5, 3]);
    expect(progression('fifties').degrees).toEqual([0, 5, 3, 4]);
    expect(progression('iivi').degrees.slice(0, 3)).toEqual([1, 4, 0]);
  });
  it('le blues compte 12 mesures : 4 de I, 2 de IV, 2 de I, V, IV, I, V', () => {
    const romans = bluesBars(LA).map((b) => b.roman);
    expect(romans).toEqual(['I7', 'I7', 'I7', 'I7', 'IV7', 'IV7', 'I7', 'I7', 'V7', 'IV7', 'I7', 'V7']);
    expect(bluesBars(LA).map((b) => formatNote(b.root, 'fr'))).toEqual([
      'La',
      'La',
      'La',
      'La',
      'Ré',
      'Ré',
      'La',
      'La',
      'Mi',
      'Ré',
      'La',
      'Mi',
    ]);
    expect(bluesBars(LA).every((b) => b.type === 'dominant7')).toBe(true);
  });
});

describe('transposition (leçon 5)', () => {
  it('la même grille en degrés : chaque accord monte du même intervalle que la tonique', () => {
    const base = progressionChords(DO, progression('pop'));
    for (const key of TRANSPOSE_KEYS) {
      const shift = mod(pitchClass(key) - pitchClass(DO), 12);
      progressionChords(key, progression('pop')).forEach((c, i) => {
        expect(pitchClass(c.root)).toBe(mod(pitchClass(base[i]!.root) + shift, 12));
        expect(c.type).toBe(base[i]!.type);
      });
    }
  });
  it('Do → Ré = un ton (2 demi-tons) plus haut', () => {
    expect(mod(pitchClass(RE) - pitchClass(DO), 12)).toBe(2);
  });
});

describe('capodastre (leçon 6)', () => {
  it('sonner en La avec un capo en case 2 = formes de Sol', () => {
    expect(CAPO_EXAMPLE.sounding).toEqual(LA);
    expect(CAPO_EXAMPLE.capo).toBe(2);
    expect(formatNote(shapeRoot(LA, 2), 'fr')).toBe('Sol');
    expect(capoOptions(LA, 'major').find((o) => o.capo === 2)).toMatchObject({ easy: true });
  });
  it('avec le capo, les notes jouées sont bien celles de l’accord qui sonne (formes + capo)', () => {
    for (const c of progressionMidis(LA, 'three', 2)) {
      const allowed = new Set(chordNotes(c.sounding, CHORD_TYPES[c.type]).map(pitchClass));
      for (const m of c.midis) expect(allowed.has(mod(m, 12))).toBe(true);
    }
  });
  it('le capo monte de « frette » demi-tons : mêmes doigts, notes décalées', () => {
    const sans = progressionMidis(SOL, 'three');
    const avec = progressionMidis(LA, 'three', 2);
    sans.forEach((c, i) => expect(avec[i]!.midis).toEqual(c.midis.map((m) => m + 2)));
  });
  it('capo 0 : aucune forme différente de l’accord qui sonne', () => {
    for (const c of progressionMidis(DO, 'pop')) expect(c.shape).toEqual(c.sounding);
  });
});

describe('trouver la tonalité (leçon 7)', () => {
  it('Sol – Mim – Do – Ré – Sol appartient à la famille de Sol majeur (I vi IV V I)', () => {
    const grid = [SOL, MI, DO, RE, SOL];
    const fam = majorFamily(SOL);
    for (const r of grid) expect(fam.some((c) => pitchClass(c.root) === pitchClass(r))).toBe(true);
    expect(fam[5]!.type).toBe('minor');
    expect(pitchClass(fam[5]!.root)).toBe(pitchClass(MI));
  });
  it('La mineur est la relative de Do majeur : mêmes accords', () => {
    const major = diatonicChords(DO, 'major', false);
    const minor = diatonicChords(LA, 'minor', false);
    const key = (c: { root: typeof DO; type: string }) => pitchClass(c.root) + c.type;
    expect(new Set(minor.map(key))).toEqual(new Set(major.map(key)));
  });
});

describe('accords empruntés (leçon 8)', () => {
  it('♭VII en Do = Si♭ majeur, étranger à la gamme de Do majeur', () => {
    const { flatSeven } = borrowedChords(DO);
    expect(formatNote(flatSeven.root, 'fr')).toBe('Si♭');
    expect(flatSeven.type).toBe('major');
    const scale = scaleTones(DO, SCALES.major).map((t) => pitchClass(t.note));
    expect(scale).not.toContain(pitchClass(flatSeven.root));
  });
  it('V/V en Do = Ré7, qui contient Fa♯ (étranger à Do majeur)', () => {
    const { vOfV } = borrowedChords(DO);
    expect(formatNote(vOfV.root, 'fr')).toBe('Ré');
    expect(vOfV.type).toBe('dominant7');
    const pcs = chordNotes(vOfV.root, CHORD_TYPES[vOfV.type]).map(pitchClass);
    expect(pcs).toContain(pitchClass(note(3, 1)));
    // la résolution : Ré7 → Sol, une quinte plus bas
    expect(mod(pitchClass(vOfV.root) - pitchClass(SOL), 12)).toBe(7);
  });
  it('les exemples sont jouables, 4 accords chacun', () => {
    const ex = borrowedExamples(DO);
    expect(ex.flatSeven).toHaveLength(4);
    expect(ex.vOfV).toHaveLength(4);
  });
});
