import { describe, expect, it } from 'vitest';
import { SHRED_EXERCISES } from '@/data/exercises/shred';
import { type Exercise, validateExercise } from '@/data/exercises/types';
import type { TabStep } from '@/data/tablature';
import { midiAt } from '@/theory';

const byTech = (t: 'sweep' | 'skipping') => SHRED_EXERCISES.filter((e) => e.technique === t);
const get = (id: string): Exercise => SHRED_EXERCISES.find((e) => e.id === id)!;
const note = (s: TabStep) => s.notes[0]!;
const strings = (e: Exercise) => e.steps.map((s) => note(s).string as number);
const pitches = (e: Exercise) => e.steps.map((s) => midiAt(note(s).string, note(s).fret));
const pcs = (e: Exercise) => new Set(pitches(e).map((m) => m % 12));
const dirs = (e: Exercise) => e.steps.map((s) => s.above);
const sorted = (s: Set<number>) => [...s].sort((a, b) => a - b);
const pcSet = (...p: number[]) => sorted(new Set(p));
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

// Classes de hauteur : Do = 0, Do♯ = 1, Ré = 2 … Si = 11
const AM = pcSet(9, 0, 4);
const AMAJ = pcSet(9, 1, 4);
const CM = pcSet(0, 4, 7);
const FM = pcSet(5, 9, 0);
const EM_MAJ = pcSet(4, 8, 11);
const AM_PENT = pcSet(9, 0, 2, 4, 7);
const G_PENT = pcSet(7, 9, 11, 2, 4);

describe('exercices shred : validité et progression', () => {
  it('chaque exercice passe validateExercise', () => {
    const issues = SHRED_EXERCISES.flatMap(validateExercise);
    expect(issues).toEqual([]);
  });
  it('identifiants uniques, préfixés par la technique', () => {
    const ids = SHRED_EXERCISES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of SHRED_EXERCISES) expect(e.id.startsWith(`${e.technique}-`)).toBe(true);
  });
  it('seules les techniques sweep et skipping, 8 à 12 exercices chacune', () => {
    expect(SHRED_EXERCISES.every((e) => e.technique === 'sweep' || e.technique === 'skipping')).toBe(true);
    for (const t of ['sweep', 'skipping'] as const) {
      expect(byTech(t).length).toBeGreaterThanOrEqual(8);
      expect(byTech(t).length).toBeLessThanOrEqual(12);
    }
  });
  it('consignes : 2 à 5 « how », 1 à 3 « tips », doigts renseignés', () => {
    for (const e of SHRED_EXERCISES) {
      expect(e.how.length, e.id).toBeGreaterThanOrEqual(2);
      expect(e.how.length, e.id).toBeLessThanOrEqual(5);
      expect(e.tips?.length ?? 0, e.id).toBeGreaterThanOrEqual(1);
      expect(e.tips?.length ?? 0, e.id).toBeLessThanOrEqual(3);
      expect(e.fingers, e.id).toBeDefined();
    }
  });
  it('les durées de bars et le motif font un nombre entier de temps', () => {
    for (const e of SHRED_EXERCISES) {
      const beats = e.steps.reduce((s, x) => s + (x.beats ?? 1), 0);
      expect(Number.isInteger(beats), e.id).toBe(true);
    }
  });
  it('tempos objectifs croissants avec le niveau (en moyenne), par technique', () => {
    for (const t of ['sweep', 'skipping'] as const) {
      const avg = (l: number) =>
        mean(
          byTech(t)
            .filter((e) => e.level === l)
            .map((e) => e.bpm.target),
        );
      const levels = [1, 2, 3].filter((l) => byTech(t).some((e) => e.level === l));
      expect(levels).toEqual([1, 2, 3]);
      expect(avg(2)).toBeGreaterThan(avg(1));
      expect(avg(3)).toBeGreaterThan(avg(2));
    }
  });
  it('niveaux non décroissants dans l’ordre de la liste, par technique', () => {
    for (const t of ['sweep', 'skipping'] as const) {
      const lv = byTech(t).map((e) => e.level);
      expect(lv).toEqual([...lv].sort());
    }
  });
  it('une seule note par colonne ; doigt vide si et seulement si corde à vide', () => {
    for (const e of SHRED_EXERCISES) {
      e.steps.forEach((s, i) => {
        expect(s.notes.length, e.id).toBe(1);
        const f = e.fingers![i]!;
        if (note(s).fret === 0) expect(f, `${e.id} #${i}`).toBe('');
        else expect(f, `${e.id} #${i}`).not.toBe('');
      });
    }
  });
});

/** Découpe un exercice de sweep en cycles : n = 1 + nombre de cordes strictement décroissantes au départ ; cycle = 2n − 1 colonnes. */
function cycles(e: Exercise): { n: number; chunks: TabStep[][] } {
  const s = strings(e);
  let n = 1;
  while (n < s.length && s[n]! < s[n - 1]!) n++;
  const len = 2 * n - 1;
  expect(s.length % len, e.id).toBe(0);
  const chunks: TabStep[][] = [];
  for (let i = 0; i < e.steps.length; i += len) chunks.push(e.steps.slice(i, i + len));
  return { n, chunks };
}

const PURE_SWEEPS = [
  'sweep-gesture-three-strings-muted',
  'sweep-am-three-strings-barre',
  'sweep-am-three-strings-8th-position',
  'sweep-c-major-three-strings',
  'sweep-am-five-strings-12th-position',
  'sweep-a-major-five-strings-12th-position',
  'sweep-am7-four-strings',
  'sweep-c-major-7-four-strings',
  'sweep-c7-four-strings',
  'sweep-progression-am-f-c-e',
];

describe('sweep : sens de balayage, une note par corde', () => {
  it('chaque cycle monte monotone (↓ vers les cordes aiguës) puis redescend (↑) par les mêmes cordes', () => {
    for (const id of PURE_SWEEPS) {
      const e = get(id);
      const { n, chunks } = cycles(e);
      for (const c of chunks) {
        const s = c.map((x) => note(x).string as number);
        const up = s.slice(0, n);
        const down = s.slice(n - 1);
        // montée : numéros de cordes strictement décroissants (grave → aigu), une note par corde
        for (let i = 1; i < up.length; i++) expect(up[i], id).toBeLessThan(up[i - 1]!);
        // retour : strictement croissant, mêmes cordes
        for (let i = 1; i < down.length; i++) expect(down[i], id).toBeGreaterThan(down[i - 1]!);
        expect(down, id).toEqual([...up].reverse());
        // sens du médiator
        expect(
          c.map((x) => x.above),
          id,
        ).toEqual([...Array(n).fill('↓'), ...Array(n - 1).fill('↑')]);
      }
    }
  });
  it('un seul geste par direction : aucun changement de sens au milieu d’un balayage', () => {
    for (const id of PURE_SWEEPS) {
      const d = dirs(get(id));
      // la suite des directions est constante par blocs de longueur n puis n − 1
      const { n } = cycles(get(id));
      const switches = d.filter((x, i) => i > 0 && x !== d[i - 1]).length;
      expect(switches, id).toBe((d.length / (2 * n - 1)) * 2 - 1);
    }
  });
  it('la montée est strictement croissante en hauteur (arpège)', () => {
    for (const id of PURE_SWEEPS.filter((x) => x !== 'sweep-gesture-three-strings-muted')) {
      const e = get(id);
      const { n, chunks } = cycles(e);
      for (const c of chunks) {
        const p = c.slice(0, n).map((x) => midiAt(note(x).string, note(x).fret));
        for (let i = 1; i < p.length; i++) expect(p[i]!, id).toBeGreaterThan(p[i - 1]!);
      }
    }
  });
  it('geste seul : notes étouffées (x), cordes 3-2-1, aucune hauteur à vérifier', () => {
    const e = get('sweep-gesture-three-strings-muted');
    expect(e.steps.every((s) => note(s).dead)).toBe(true);
    expect(sorted(new Set(strings(e)))).toEqual([1, 2, 3]);
    expect(SHRED_EXERCISES.filter((x) => x.id !== e.id).every((x) => x.steps.every((s) => !note(s).dead))).toBe(true);
  });
  it('arpèges : accords exacts (hauteurs via midiAt)', () => {
    expect(pcs(get('sweep-am-three-strings-barre'))).toEqual(new Set(AM));
    expect(pitches(get('sweep-am-three-strings-barre')).slice(0, 3)).toEqual([60, 64, 69]); // Do4 Mi4 La4
    expect(pitches(get('sweep-am-three-strings-8th-position')).slice(0, 3)).toEqual([64, 69, 72]); // Mi4 La4 Do5
    expect(sorted(pcs(get('sweep-am-three-strings-8th-position')))).toEqual(AM);
    expect(pitches(get('sweep-c-major-three-strings')).slice(0, 3)).toEqual([64, 67, 72]); // Mi4 Sol4 Do5
    expect(sorted(pcs(get('sweep-c-major-three-strings')))).toEqual(CM);
    expect(pitches(get('sweep-am-five-strings-12th-position')).slice(0, 5)).toEqual([57, 64, 69, 72, 76]); // La3 Mi4 La4 Do5 Mi5
    expect(sorted(pcs(get('sweep-am-five-strings-12th-position')))).toEqual(AM);
    expect(pitches(get('sweep-a-major-five-strings-12th-position')).slice(0, 5)).toEqual([57, 64, 69, 73, 76]); // … Do♯5
    expect(sorted(pcs(get('sweep-a-major-five-strings-12th-position')))).toEqual(AMAJ);
  });
  it('arpèges de septième : m7, maj7, 7 exacts', () => {
    expect(sorted(pcs(get('sweep-am7-four-strings')))).toEqual(pcSet(9, 0, 4, 7));
    expect(pitches(get('sweep-am7-four-strings')).slice(0, 4)).toEqual([57, 64, 67, 72]);
    expect(sorted(pcs(get('sweep-c-major-7-four-strings')))).toEqual(pcSet(0, 4, 7, 11));
    expect(pitches(get('sweep-c-major-7-four-strings')).slice(0, 4)).toEqual([60, 64, 67, 71]);
    expect(sorted(pcs(get('sweep-c7-four-strings')))).toEqual(pcSet(0, 4, 7, 10));
    expect(pitches(get('sweep-c7-four-strings')).slice(0, 4)).toEqual([60, 64, 67, 70]);
    // maj7 → 7 : seul le sommet baisse d'un demi-ton
    const a = pitches(get('sweep-c-major-7-four-strings'));
    const b = pitches(get('sweep-c7-four-strings'));
    a.forEach((m, i) => expect(m - b[i]!).toBe(m === 71 ? 1 : 0));
  });
  it('progression Am – F – C – E : chaque cycle est le bon accord', () => {
    const e = get('sweep-progression-am-f-c-e');
    const { chunks } = cycles(e);
    expect(chunks.length).toBe(4);
    const expected = [AM, FM, CM, EM_MAJ];
    chunks.forEach((c, i) => {
      const set = sorted(new Set(c.map((x) => midiAt(note(x).string, note(x).fret) % 12)));
      expect(set).toEqual(expected[i]);
    });
    // les quatre accords restent dans la zone des frettes 7 à 10 (main gauche peu déplacée)
    const frets = e.steps.map((s) => note(s).fret);
    expect(Math.min(...frets)).toBeGreaterThanOrEqual(7);
    expect(Math.max(...frets)).toBeLessThanOrEqual(10);
  });
  it('cohérence des doigts : une même corde garde le même doigt dans un cycle', () => {
    for (const id of PURE_SWEEPS) {
      const e = get(id);
      const { chunks } = cycles(e);
      let k = 0;
      for (const c of chunks) {
        const map = new Map<number, string>();
        c.forEach((s, i) => {
          const f = e.fingers![k + i]!;
          const st = note(s).string;
          if (map.has(st)) expect(map.get(st), `${id} corde ${st}`).toBe(f);
          map.set(st, f);
        });
        k += c.length;
      }
    }
  });
  it('legato final : ↓↓↓ puis h, p sur la corde 1, puis ↑↑ ; la montée par h est plus aiguë, le p retombe', () => {
    const e = get('sweep-am-three-strings-legato-finish');
    const one = e.steps.slice(0, 7);
    expect(one.map((s) => note(s).string)).toEqual([3, 2, 1, 1, 1, 2, 3]);
    expect(one.map((s) => note(s).link ?? '')).toEqual(['', '', '', 'h', 'p', '', '']);
    expect(one.map((s) => s.above)).toEqual(['↓', '↓', '↓', undefined, undefined, '↑', '↑']);
    expect(midiAt(1, note(one[3]!).fret)).toBeGreaterThan(midiAt(1, note(one[2]!).fret));
    expect(note(one[4]!).fret).toBe(note(one[2]!).fret);
    expect(sorted(pcs(e))).toEqual(AM);
  });
  it('sweep + alterné : alternance stricte puis deux ↑ de sweep ; notes de la pentatonique La mineure', () => {
    const e = get('sweep-then-alternate-picking');
    const one = e.steps.slice(0, 7);
    expect(one.map((s) => s.above)).toEqual(['↓', '↑', '↓', '↑', '↓', '↑', '↑']);
    expect(one.map((s) => note(s).string)).toEqual([3, 3, 2, 2, 1, 2, 3]);
    expect(sorted(pcs(e)).every((p) => AM_PENT.includes(p))).toBe(true);
    // le sweep final (↑↑) repasse par des notes de l'arpège La mineur
    expect(one.slice(4).map((s) => midiAt(note(s).string, note(s).fret) % 12)).toEqual([0, 9, 4]);
  });
  it('les exercices de sweep courants couvrent mineur, majeur, 5 cordes, septièmes, legato, progression', () => {
    expect(byTech('sweep').length).toBeGreaterThanOrEqual(8);
    const text = byTech('sweep')
      .map((e) => e.title)
      .join(' | ');
    for (const w of ['mineur', 'majeur', '5 cordes', 'mineur 7', 'majeur 7', 'Do 7', 'legato', 'Progression']) {
      expect(text.toLowerCase()).toContain(w.toLowerCase().replace('legato', 'hammer'));
    }
  });
});

describe('skipping : sauts, alternance, hauteurs', () => {
  const picked = (e: Exercise) => e.steps.map((s, i) => ({ s, i })).filter(({ s }) => !note(s).link);

  it('alternance ↓ ↑ stricte sur les notes piquées, qui commence par ↓ et boucle proprement', () => {
    for (const e of byTech('skipping')) {
      const p = picked(e).map(({ s }) => s.above);
      p.forEach((d, i) => expect(d, e.id).toBe(i % 2 === 0 ? '↓' : '↑'));
      expect(p.length % 2, `${e.id} boucle`).toBe(0);
      // les notes liées n'ont pas de sens de médiator
      e.steps.forEach((s) => note(s).link && expect(s.above).toBeUndefined());
    }
  });
  it('chaque exercice contient de vrais sauts (au moins la moitié des changements de corde passent ≥ 1 corde)', () => {
    for (const e of byTech('skipping')) {
      const s = strings(e);
      const jumps = s.slice(1).map((x, i) => Math.abs(x - s[i]!));
      expect(jumps.filter((j) => j >= 2).length, e.id).toBeGreaterThanOrEqual(jumps.filter((j) => j === 1).length);
    }
  });
  it('cordes à vide : sauts d’une corde exactement, hauteurs vérifiées', () => {
    const e = get('skipping-open-strings-one-string');
    expect(e.steps.every((s) => note(s).fret === 0)).toBe(true);
    const s = strings(e);
    s.forEach((x, i) => i % 2 === 1 && expect(s[i - 1]! - x).toBe(2));
    expect(pitches(e).slice(0, 2)).toEqual([50, 59]);
  });
  it('octaves : chaque paire sonne à l’octave exacte, en sautant une corde', () => {
    const e = get('skipping-octaves-one-string');
    const p = pitches(e);
    const s = strings(e);
    for (let i = 0; i < p.length; i += 2) {
      expect(p[i + 1]! - p[i]!, `paire ${i}`).toBe(12);
      expect(s[i]! - s[i + 1]!).toBe(2);
    }
  });
  it('quartes empilées : toutes en frette 5, groupes 6-4-5-3 / 5-3-4-2 / 4-2-3-1', () => {
    const e = get('skipping-stacked-fourths-fret-5');
    expect(e.steps.every((s) => note(s).fret === 5)).toBe(true);
    expect(strings(e)).toEqual([6, 4, 5, 3, 5, 3, 4, 2, 4, 2, 3, 1]);
    const p = pitches(e);
    const expected = [
      [5, 5, 5],
      [5, 5, 4],
      [5, 4, 5],
    ];
    for (let g = 0; g < 3; g++) {
      const grp = [...p.slice(g * 4, g * 4 + 4)].sort((a, b) => a - b);
      expect(
        grp.slice(1).map((x, i) => x - grp[i]!),
        `groupe ${g}`,
      ).toEqual(expected[g]);
    }
  });
  it('pentatoniques : notes exactes (La mineure boîte 1, Sol majeure ouverte), sauts d’une corde', () => {
    const am = get('skipping-pentatonic-minor-one-string');
    const g = get('skipping-pentatonic-major-one-string');
    expect(sorted(pcs(am))).toEqual(AM_PENT);
    expect(sorted(pcs(g))).toEqual(sorted(new Set(G_PENT)));
    expect(strings(am)).toEqual(strings(g));
    expect(strings(am)).toEqual([6, 4, 6, 4, 5, 3, 5, 3, 4, 2, 4, 2, 3, 1, 3, 1]);
    // la plupart des changements sautent exactement une corde (écart 2)
    const s = strings(am);
    const gaps = s.slice(1).map((x, i) => Math.abs(x - s[i]!));
    expect(gaps.filter((x) => x === 2).length).toBeGreaterThanOrEqual(12);
    // les deux cycles de 8 notes : paire de départ + paire décalée d'une corde
    expect(midiAt(6, 5)).toBe(45);
  });
  it('triade de Sol 1-5-3-8 : ordre des cordes, notes Sol Ré Si Sol', () => {
    const e = get('skipping-triad-1-5-3-8-open-g');
    expect(strings(e)).toEqual([6, 4, 5, 3, 5, 3, 4, 2]);
    expect(pitches(e).slice(0, 4)).toEqual([43, 50, 47, 55]); // Sol2 Ré3 Si2 Sol3
    expect(sorted(pcs(e))).toEqual(pcSet(7, 11, 2));
  });
  it('zigzag La mineur : cordes 5-3-4-2-3-1-2-4, arpège Do-Mi-La exact', () => {
    const e = get('skipping-am-zigzag-arpeggio');
    expect(strings(e)).toEqual([5, 3, 4, 2, 3, 1, 2, 4]);
    expect(sorted(pcs(e))).toEqual(AM);
    expect(pitches(e)).toEqual([45, 57, 52, 60, 57, 64, 60, 52]);
  });
  it('legato + saut : paires h / p sur la même corde, h monte, p descend, 4 notes piquées', () => {
    const e = get('skipping-legato-and-jump-am-pentatonic');
    expect(picked(e).length).toBe(4);
    expect(strings(e)).toEqual([6, 6, 4, 4, 2, 2, 3, 3]);
    e.steps.forEach((s, i) => {
      const n = note(s);
      if (n.link === 'h') {
        expect(midiAt(n.string, n.fret)).toBeGreaterThan(midiAt(note(e.steps[i - 1]!).string, note(e.steps[i - 1]!).fret));
        expect(note(e.steps[i - 1]!).string).toBe(n.string);
      }
      if (n.link === 'p') {
        expect(midiAt(n.string, n.fret)).toBeLessThan(midiAt(note(e.steps[i - 1]!).string, note(e.steps[i - 1]!).fret));
        expect(note(e.steps[i - 1]!).string).toBe(n.string);
      }
    });
    expect(e.steps.filter((s) => note(s).link).length).toBe(4);
    expect(sorted(pcs(e)).every((p) => AM_PENT.includes(p))).toBe(true);
  });
  it('sauts de deux cordes : arpège de Mi mineur (Mi Sol Si), aller-retour', () => {
    const e = get('skipping-two-strings-em-arpeggio');
    expect(strings(e)).toEqual([6, 3, 5, 2, 4, 1, 1, 4, 2, 5, 3, 6]);
    expect(sorted(pcs(e))).toEqual(pcSet(4, 7, 11));
    const s = strings(e);
    // les sauts « de deux cordes » (écart 3) alternent avec des écarts de 2
    expect(s.slice(1).map((x, i) => Math.abs(x - s[i]!))).toEqual([3, 2, 3, 2, 3, 0, 3, 2, 3, 2, 3]);
    const p = pitches(e);
    expect(p.slice(0, 6)).toEqual([...p.slice(6).reverse()]);
  });
  it('pentatonique en sauts de deux cordes : paires 6-3, 5-2, 4-1, notes de La mineur pentatonique', () => {
    const e = get('skipping-pentatonic-two-strings');
    expect(strings(e)).toEqual([6, 3, 6, 3, 5, 2, 5, 2, 4, 1, 4, 1]);
    expect(sorted(pcs(e))).toEqual(AM_PENT);
    const s = strings(e);
    expect(
      s
        .slice(1)
        .map((x, i) => Math.abs(x - s[i]!))
        .filter((g) => g === 3).length,
    ).toBeGreaterThanOrEqual(8);
  });
  it('même fret = même doigt (position fixe) dans les exercices en boîte', () => {
    const fixed = [
      'skipping-stacked-fourths-fret-5',
      'skipping-pentatonic-minor-one-string',
      'skipping-pentatonic-major-one-string',
      'skipping-triad-1-5-3-8-open-g',
      'skipping-legato-and-jump-am-pentatonic',
      'skipping-pentatonic-two-strings',
    ];
    for (const id of fixed) {
      const e = get(id);
      const map = new Map<number, string>();
      e.steps.forEach((s, i) => {
        const f = note(s).fret;
        if (f === 0) return;
        const finger = e.fingers![i]!;
        if (id === 'skipping-triad-1-5-3-8-open-g') return; // forme d'accord : doigts propres à chaque corde
        if (map.has(f)) expect(map.get(f), `${id} frette ${f}`).toBe(finger);
        map.set(f, finger);
      });
    }
  });
});
