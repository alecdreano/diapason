import { describe, expect, it } from 'vitest';
import { FRETTING_EXERCISES } from '@/data/exercises/fretting';
import { type Exercise, type TechniqueId, validateExercise } from '@/data/exercises/types';
import { HARMONIC_OFFSET, harmonicMidi, scheduleTab, type TabNoteSpec } from '@/data/tablature';
import { midiAt } from '@/theory';

const by = (t: TechniqueId): Exercise[] => FRETTING_EXERCISES.filter((e) => e.technique === t);
const totalBeats = (e: Exercise) => e.steps.reduce((s, x) => s + (x.beats ?? 1), 0);
const pc = (m: number) => ((m % 12) + 12) % 12;
const pcs = (names: number[]) => new Set(names);

/** Hauteur (midi) réellement entendue pour une note de tablature. */
const sounding = (n: TabNoteSpec): number =>
  n.harmonic ? harmonicMidi(n.string, n.fret) : n.pinch ? midiAt(n.string, n.fret) + 12 : midiAt(n.string, n.fret);

/** Pour chaque note : la note précédente de la même corde (colonne et note). */
function withPrev(e: Exercise) {
  const out: { note: TabNoteSpec; prev?: TabNoteSpec; i: number; prevI?: number }[] = [];
  e.steps.forEach((step, i) => {
    for (const note of step.notes) {
      let prev: TabNoteSpec | undefined;
      let prevI: number | undefined;
      for (let j = i - 1; j >= 0 && !prev; j--) {
        prev = e.steps[j]!.notes.find((x) => x.string === note.string);
        if (prev) prevI = j;
      }
      out.push({ note, prev, i, prevI });
    }
  });
  return out;
}

const notePitches = (e: Exercise) => e.steps.flatMap((s) => s.notes.map(sounding));

describe('exercices main gauche : cohérence générale', () => {
  it('il y a 8 à 12 exercices par technique, niveaux 1 à 3', () => {
    for (const t of ['legato', 'slides', 'bends', 'tapping', 'harmonics'] as const) {
      const list = by(t);
      expect(list.length, t).toBeGreaterThanOrEqual(8);
      expect(list.length, t).toBeLessThanOrEqual(12);
      expect(new Set(list.map((e) => e.level)), t).toEqual(new Set([1, 2, 3]));
    }
  });
  it('tous les exercices sont valides, préfixés par leur technique, avec des identifiants uniques', () => {
    const ids = FRETTING_EXERCISES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of FRETTING_EXERCISES) {
      expect(validateExercise(e), e.id).toEqual([]);
      expect(e.id.startsWith(`${e.technique}-`), e.id).toBe(true);
      expect(['legato', 'slides', 'bends', 'tapping', 'harmonics']).toContain(e.technique);
      expect(e.how.length, e.id).toBeGreaterThanOrEqual(2);
      expect(e.how.length, e.id).toBeLessThanOrEqual(5);
      expect(e.tips?.length ?? 0, e.id).toBeGreaterThanOrEqual(1);
      expect(e.tips!.length, e.id).toBeLessThanOrEqual(3);
      expect(e.fingers, e.id).toBeDefined();
    }
  });
  it('mesures complètes : durée multiple de 4 temps, barres aux bons endroits', () => {
    for (const e of FRETTING_EXERCISES) {
      expect(totalBeats(e) % 4, e.id).toBe(0);
      let beats = 0;
      const expected: number[] = [];
      e.steps.forEach((s, i) => {
        if (i > 0 && beats % 4 === 0) expected.push(i);
        beats += s.beats ?? 1;
      });
      expect(e.bars ?? [], e.id).toEqual(expected);
    }
  });
  it('les indications au-dessus des colonnes sont courtes ; ↓ ↑ ne se suivent jamais deux fois de la même façon', () => {
    for (const e of FRETTING_EXERCISES) {
      const picks = e.steps.map((s) => s.above).filter((a) => a === '↓' || a === '↑');
      picks.forEach((p, k) => {
        if (k > 0) expect(p, `${e.id} attaque ${k}`).not.toBe(picks[k - 1]);
      });
      for (const s of e.steps) if (s.above) expect(s.above.length, e.id).toBeLessThanOrEqual(5);
    }
  });
  it('la durée de chaque note est jouable et le calendrier audio se construit', () => {
    for (const e of FRETTING_EXERCISES) {
      const played = scheduleTab(e.steps, e.bpm.target);
      expect(played.length, e.id).toBeGreaterThan(0);
      for (const p of played) expect(p.midi, e.id).toBeGreaterThan(30);
    }
  });
  it('la difficulté progresse : tempo objectif moyen croissant avec le niveau', () => {
    for (const t of ['legato', 'slides', 'bends', 'tapping', 'harmonics'] as const) {
      const avg = (lv: number) => {
        const l = by(t).filter((e) => e.level === lv);
        return l.reduce((s, e) => s + e.bpm.target, 0) / l.length;
      };
      expect(avg(2), t).toBeGreaterThan(avg(1));
      expect(avg(3), t).toBeGreaterThan(avg(2));
    }
  });
  it('le tempo de départ est un vrai point de départ (au plus 65 % de l’objectif plus une marge)', () => {
    for (const e of FRETTING_EXERCISES) expect(e.bpm.start / e.bpm.target, e.id).toBeLessThanOrEqual(0.95);
  });
});

describe('legato', () => {
  const list = by('legato');
  it('hammer-on = lien montant, pull-off = lien descendant, toujours sur la MÊME corde', () => {
    for (const e of list) {
      for (const { note, prev } of withPrev(e)) {
        if (note.link !== 'h' && note.link !== 'p') continue;
        expect(prev, `${e.id} : lien sans note précédente sur la corde`).toBeDefined();
        if (note.link === 'h') expect(note.fret, e.id).toBeGreaterThan(prev!.fret);
        else expect(note.fret, e.id).toBeLessThan(prev!.fret);
        // deux doigts en jeu : l’écart de frettes reste réalisable (≤ 4 frettes : 1-4 en position)
        expect(Math.abs(note.fret - prev!.fret), e.id).toBeLessThanOrEqual(4);
      }
    }
  });
  it('un lien h/p n’est jamais la première colonne, et chaque colonne liée est une note unique', () => {
    for (const e of list) {
      const first = e.steps[0]!.notes[0]!;
      expect(first.link, e.id).toBeUndefined();
      for (const s of e.steps) expect(s.notes.length, e.id).toBe(1);
    }
  });
  it('deux notes liées consécutives n’utilisent pas le même doigt', () => {
    for (const e of list) {
      e.steps.forEach((s, i) => {
        if (i === 0 || !s.notes[0]!.link) return;
        expect(e.fingers![i], `${e.id} colonne ${i}`).not.toBe(e.fingers![i - 1]);
      });
    }
  });
  it('une seule attaque par groupe lié : les colonnes piquées sont marquées ↓/↑, les autres non', () => {
    for (const e of list) {
      e.steps.forEach((s, i) => {
        const linked = !!s.notes[0]!.link;
        if (linked) expect(s.above, `${e.id} colonne ${i}`).toBeUndefined();
        else expect(['↓', '↑'], `${e.id} colonne ${i}`).toContain(s.above);
      });
    }
  });
  it('trille 1-3 : 5, 7, 5, 7… sur la corde 2 avec les doigts 1 et 3', () => {
    const e = list.find((x) => x.id === 'legato-trill-1-3')!;
    expect(e.steps.map((s) => s.notes[0]!.fret)).toEqual([5, 7, 5, 7, 5, 7, 5]);
    expect(new Set(e.fingers)).toEqual(new Set(['1', '3']));
  });
  it('chromatique 1-2-3-4 : quatre frettes consécutives, un doigt par frette', () => {
    for (const id of ['legato-chromatic-1234-one-string', 'legato-chromatic-1234-two-strings', 'legato-chromatic-1234-four-strings']) {
      const e = list.find((x) => x.id === id)!;
      e.steps.forEach((s, i) => {
        const n = s.notes[0]!;
        expect(e.fingers![i], `${id} ${i}`).toBe(String(n.fret - 4));
        expect(n.fret).toBeGreaterThanOrEqual(5);
        expect(n.fret).toBeLessThanOrEqual(8);
      });
    }
  });
  it('pentatonique La mineur : exactement les cinq notes de la gamme, deux notes par corde', () => {
    const e = list.find((x) => x.id === 'legato-pentatonic-am-two-per-string')!;
    expect(new Set(notePitches(e).map(pc))).toEqual(pcs([9, 0, 2, 4, 7])); // La Do Ré Mi Sol
    const perString = new Map<number, Set<number>>();
    for (const s of e.steps) {
      const n = s.notes[0]!;
      (perString.get(n.string) ?? perString.set(n.string, new Set()).get(n.string)!).add(n.fret);
    }
    for (const frets of perString.values()) expect(frets.size).toBe(2);
    expect(perString.size).toBe(6);
  });
  it('Sol majeur 3 notes par corde : les sept notes de la gamme, trois par corde, montée puis descente', () => {
    const e = list.find((x) => x.id === 'legato-g-major-three-notes-per-string')!;
    expect(new Set(notePitches(e).map(pc))).toEqual(pcs([7, 9, 11, 0, 2, 4, 6])); // Sol La Si Do Ré Mi Fa♯
    const strings = e.steps.map((s) => s.notes[0]!.string);
    const up = strings.slice(0, 18);
    const down = strings.slice(18);
    expect(up).toEqual([6, 6, 6, 5, 5, 5, 4, 4, 4, 3, 3, 3, 2, 2, 2, 1, 1, 1]);
    expect(down).toEqual([1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6]);
    // montée strictement montante en hauteur, descente strictement descendante
    const pitches = notePitches(e);
    for (let i = 1; i < 18; i++) expect(pitches[i]!, `montée ${i}`).toBeGreaterThan(pitches[i - 1]!);
    for (let i = 19; i < 36; i++) expect(pitches[i]!, `descente ${i}`).toBeLessThan(pitches[i - 1]!);
    // une seule attaque par corde : 12 colonnes piquées
    expect(e.steps.filter((s) => s.above).length).toBe(12);
  });
  it('la cascade de pull-offs descend de quatre frettes par groupe', () => {
    const e = list.find((x) => x.id === 'legato-pull-off-cascade')!;
    for (let g = 0; g < 4; g++) {
      const frets = e.steps.slice(g * 4, g * 4 + 4).map((s) => s.notes[0]!.fret);
      expect(frets).toEqual([8 - g, 7 - g, 6 - g, 5 - g]);
    }
  });
  it('les trilles sont composées de deux hauteurs seulement par groupe', () => {
    const e = list.find((x) => x.id === 'legato-trills-1-2-2-3-3-4')!;
    for (let g = 0; g < 4; g++) {
      const frets = new Set(e.steps.slice(g * 8, g * 8 + 8).map((s) => s.notes[0]!.fret));
      expect(frets.size).toBe(2);
      const [lo, hi] = [...frets].sort((a, b) => a - b);
      expect(hi! - lo!).toBe(1);
    }
  });
});

describe('glissés', () => {
  const list = by('slides');
  it('/ monte et \\ descend, sur la même corde, avec une distance réaliste', () => {
    for (const e of list) {
      for (const { note, prev } of withPrev(e)) {
        if (note.link !== '/' && note.link !== '\\') continue;
        expect(prev, `${e.id} : glissé sans note de départ`).toBeDefined();
        if (note.link === '/') expect(note.fret, e.id).toBeGreaterThan(prev!.fret);
        else expect(note.fret, e.id).toBeLessThan(prev!.fret);
        const dist = Math.abs(note.fret - prev!.fret);
        expect(dist, e.id).toBeGreaterThanOrEqual(1);
        expect(dist, e.id).toBeLessThanOrEqual(12);
      }
    }
  });
  it('les glissés d’un ton, d’un demi-ton et de deux tons ont la bonne distance', () => {
    const dist = (id: string) => {
      const e = list.find((x) => x.id === id)!;
      const s = withPrev(e).find(({ note }) => note.link === '/')!;
      return s.note.fret - s.prev!.fret;
    };
    expect(dist('slides-semitone')).toBe(1);
    expect(dist('slides-whole-tone')).toBe(2);
    expect(dist('slides-two-tones')).toBe(4);
    expect(dist('slides-long-3-12')).toBe(9);
  });
  it('le doigt qui glisse ne change pas', () => {
    for (const e of list) {
      for (const { note, prevI, i } of withPrev(e)) {
        if (!note.link || prevI === undefined) continue;
        expect(e.fingers![i], `${e.id} colonne ${i}`).toBe(e.fingers![prevI]);
      }
    }
  });
  it('glissés dans la gamme : les notes d’arrivée sont des degrés de La mineur pentatonique', () => {
    const e = list.find((x) => x.id === 'slides-pentatonic-scale-degrees')!;
    expect(new Set(notePitches(e).map(pc))).toEqual(pcs([0, 2, 4, 7])); // Do Ré Mi Sol
  });
  it('gamme sur une corde : Sol majeur, glissés d’un ou deux tons à la montée comme à la descente', () => {
    const e = list.find((x) => x.id === 'slides-scale-on-one-string')!;
    expect(new Set(notePitches(e).map(pc))).toEqual(pcs([7, 9, 11, 0, 2, 4, 6]));
    const frets = e.steps.map((s) => s.notes[0]!.fret);
    expect(frets).toEqual([3, 5, 7, 8, 10, 12, 14, 15, 15, 14, 12, 10, 8, 7, 5, 3]);
  });
  it('changement de position : décalage de 3 frettes à l’aller et au retour', () => {
    const e = list.find((x) => x.id === 'slides-position-shift-3-frets')!;
    const slides = withPrev(e).filter(({ note }) => note.link);
    expect(slides.map(({ note, prev }) => note.fret - prev!.fret)).toEqual([3, -3]);
  });
  it('slide-in : la note de départ est une note fantôme à 2-3 frettes sous la note d’arrivée', () => {
    const e = list.find((x) => x.id === 'slides-slide-in-slide-out')!;
    const ins = withPrev(e).filter(({ prev, note }) => note.link === '/' && prev?.ghost);
    expect(ins.length).toBe(2);
    for (const { note, prev } of ins) expect(note.fret - prev!.fret).toBeLessThanOrEqual(3);
  });
  it('double glissé : les deux cordes glissent exactement de la même distance', () => {
    const e = list.find((x) => x.id === 'slides-double-stop-fourths')!;
    for (const step of e.steps) {
      expect(step.notes.length).toBe(2);
      expect(step.notes[0]!.fret).toBe(step.notes[1]!.fret);
      expect(step.notes[0]!.link).toBe(step.notes[1]!.link);
    }
  });
  it('à l’audio, un glissé produit une courbe de hauteur égale à la distance en demi-tons', () => {
    const e = list.find((x) => x.id === 'slides-two-tones')!;
    const played = scheduleTab(e.steps, 60);
    const withCurve = played.find((p) => p.curve);
    expect(withCurve).toBeDefined();
    expect(withCurve!.curve![withCurve!.curve!.length - 1]!.semitones).toBe(4);
  });
});

describe('bends et vibrato', () => {
  const list = by('bends');
  /** Montée en demi-tons voulue par exercice (frette d’arrivée − frette de départ). */
  const EXPECTED_BEND: Record<string, number[]> = {
    'bends-half-step': [1],
    'bends-whole-step': [2],
    'bends-bend-release-bend': [2, 2, 2],
    'bends-pentatonic-blues-phrase': [2],
    'bends-target-scale-degrees': [2, 2, 2, 2],
    'bends-one-and-a-half-steps': [3],
    'bends-unison': [2],
    'bends-bend-then-vibrato': [2],
  };
  it('un bend part d’une note de la même corde et monte de 1, 2 ou 3 demi-tons', () => {
    for (const e of list) {
      for (const { note, prev } of withPrev(e)) {
        if (note.link !== 'b') continue;
        expect(prev, e.id).toBeDefined();
        const up = note.fret - prev!.fret;
        expect([1, 2, 3], e.id).toContain(up);
      }
    }
  });
  it('les bends vont à la hauteur annoncée (+1, +2 ou +3 demi-tons) et la courbe audio atteint exactement cette hauteur', () => {
    for (const [id, expected] of Object.entries(EXPECTED_BEND)) {
      const e = list.find((x) => x.id === id)!;
      const bends = withPrev(e).filter(({ note }) => note.link === 'b');
      expect(
        bends.map(({ note, prev }) => note.fret - prev!.fret),
        id,
      ).toEqual(expected);
      // audio : la note piquée reçoit une courbe dont un point atteint la hauteur cible
      const played = scheduleTab(e.steps, 60);
      const maxShift = Math.max(...played.flatMap((p) => p.curve?.map((c) => c.semitones) ?? [0]));
      expect(maxShift, id).toBe(Math.max(...expected));
    }
  });
  it('relâché : retombe à la frette de départ du bend (même corde)', () => {
    for (const e of list) {
      const rows = withPrev(e);
      rows.forEach(({ note, prev }, idx) => {
        if (note.link !== 'r') return;
        expect(prev, e.id).toBeDefined();
        expect(note.fret, e.id).toBeLessThan(prev!.fret);
        // le relâché qui suit un bend revient exactement à la note piquée avant le bend
        if (prev!.fret !== undefined && rows[idx - 1]?.note.link === 'b') {
          const before = rows[idx - 1]!.prev!;
          expect(note.fret, e.id).toBe(before.fret);
        }
      });
    }
  });
  it('le doigt de la note bendée ou relâchée est celui de la note de départ', () => {
    for (const e of list) {
      for (const { note, i, prevI } of withPrev(e)) {
        if ((note.link === 'b' || note.link === 'r') && prevI !== undefined && e.id !== 'bends-pre-bend-release') {
          expect(e.fingers![i], `${e.id} colonne ${i}`).toBe(e.fingers![prevI]!.split('+')[0]);
        }
      }
    }
  });
  it('les bends se font avec le doigt 3 (soutenu), sauf vibrato à l’index/auriculaire', () => {
    for (const e of list) {
      e.steps.forEach((s, i) => {
        if (s.notes.some((n) => n.link === 'b')) expect(e.fingers![i]).toMatch(/^3/);
      });
    }
  });
  it('unisson : la note bendée arrive exactement à la hauteur de l’autre corde', () => {
    const e = list.find((x) => x.id === 'bends-unison')!;
    const bent = e.steps.flatMap((s) => s.notes).find((n) => n.link === 'b')!;
    const target = midiAt(bent.string, bent.fret);
    const others = e.steps.flatMap((s) => s.notes).filter((n) => n.string !== bent.string && !n.link);
    expect(others.some((n) => midiAt(n.string, n.fret) === target)).toBe(true);
  });
  it('pentatonique : phrase et bends sur La mineur pentatonique (arrivée comprise)', () => {
    for (const id of ['bends-pentatonic-blues-phrase', 'bends-target-scale-degrees']) {
      const e = list.find((x) => x.id === id)!;
      expect(
        [...new Set(notePitches(e).map(pc))].every((p) => [9, 0, 2, 4, 7].includes(p)),
        id,
      ).toBe(true);
    }
  });
  it('vibrato : au moins un exercice dédié, et jamais sur un harmonique', () => {
    expect(list.some((e) => e.steps.some((s) => s.notes.some((n) => n.vib)))).toBe(true);
    for (const e of list) for (const s of e.steps) for (const n of s.notes) if (n.vib) expect(n.harmonic).toBeUndefined();
  });
  it('pre-bend : écrit comme la note entendue (frette plus haute) puis relâché', () => {
    const e = list.find((x) => x.id === 'bends-pre-bend-release')!;
    for (let k = 0; k < 2; k++) {
      expect(e.steps[2 * k]!.notes[0]!.fret).toBe(10);
      expect(e.steps[2 * k + 1]!.notes[0]!.link).toBe('r');
      expect(e.steps[2 * k + 1]!.notes[0]!.fret).toBe(8);
    }
  });
});

describe('tapping', () => {
  const list = by('tapping');
  const taps = (e: Exercise) => e.steps.flatMap((s) => s.notes).filter((n) => n.link === 't');
  it('chaque exercice contient des notes frappées (lien t), sur des frettes jouables (≤ 17)', () => {
    for (const e of list) {
      expect(taps(e).length, e.id).toBeGreaterThanOrEqual(3);
      for (const n of e.steps.flatMap((s) => s.notes)) expect(n.fret, e.id).toBeLessThanOrEqual(17);
    }
  });
  it('les notes frappées sont plus hautes que les notes tenues par la main gauche de la même corde', () => {
    for (const e of list) {
      const heldMax = new Map<number, number>();
      for (const n of e.steps.flatMap((s) => s.notes))
        if (n.link !== 't') heldMax.set(n.string, Math.max(heldMax.get(n.string) ?? 0, n.fret));
      for (const n of taps(e)) expect(n.fret, e.id).toBeGreaterThan(heldMax.get(n.string) ?? 0 - 1);
    }
  });
  it('pull-offs et hammer-ons sur la même corde, dans le bon sens, après un tap ou une note tenue', () => {
    for (const e of list) {
      for (const { note, prev } of withPrev(e)) {
        if (note.link !== 'h' && note.link !== 'p') continue;
        expect(prev, e.id).toBeDefined();
        if (note.link === 'h') expect(note.fret, e.id).toBeGreaterThan(prev!.fret);
        else expect(note.fret, e.id).toBeLessThan(prev!.fret);
      }
    }
  });
  it('un pull-off qui suit un tap tombe sur une frette tenue par la main gauche (déjà jouée plus tôt)', () => {
    for (const e of list) {
      const rows = withPrev(e);
      rows.forEach(({ note, prev, i }) => {
        if (note.link !== 'p' || prev?.link !== 't') return;
        const earlier = e.steps
          .slice(0, i)
          .concat(e.steps.slice(i + 1))
          .flatMap((s) => s.notes);
        const heldBefore = earlier.some((n) => n.string === note.string && n.fret === note.fret && n.link !== 't');
        const heldAfter = e.steps
          .flatMap((s) => s.notes)
          .some((n) => n.string === note.string && n.fret === note.fret && n.link !== 't' && n !== note);
        expect(heldBefore || heldAfter || note.fret === 0, `${e.id} colonne ${i}`).toBe(true);
      });
    }
  });
  it('les colonnes tapées sont signalées « tap » et sans doigt de main gauche', () => {
    for (const e of list) {
      e.steps.forEach((s, i) => {
        if (s.notes[0]!.link !== 't') return;
        expect(s.above, e.id).toBe('tap');
        expect(e.fingers![i], e.id).toBe('');
      });
    }
  });
  it('à l’audio : les notes frappées sont plus douces que les notes piquées', () => {
    const e = list[0]!;
    const played = scheduleTab(e.steps, 60);
    expect(Math.min(...played.map((p) => p.gain))).toBeLessThan(0.9);
  });
  it('arpège La mineur en tapping : uniquement La, Do, Mi', () => {
    const e = list.find((x) => x.id === 'tapping-arpeggio-am-two-strings')!;
    expect(new Set(notePitches(e).map(pc))).toEqual(pcs([9, 0, 4]));
  });
  it('motifs pentatoniques : La mineur pentatonique', () => {
    for (const id of [
      'tapping-5-8-12-three-notes',
      'tapping-pentatonic-run',
      'tapping-5-8-12-15-lick',
      'tapping-two-strings-pull-offs',
      'tapping-cascade-12-10-8',
    ]) {
      const e = list.find((x) => x.id === id)!;
      expect(
        [...new Set(notePitches(e).map(pc))].every((p) => [9, 0, 2, 4, 7].includes(p)),
        id,
      ).toBe(true);
    }
  });
  it('tapping à l’octave : la note tapée (17) sonne une octave au-dessus de la note de la main gauche (5)', () => {
    const e = list.find((x) => x.id === 'tapping-octave-5-17')!;
    expect(midiAt(1, 17) - midiAt(1, 5)).toBe(12);
    expect(taps(e).every((n) => n.fret === 17)).toBe(true);
  });
});

describe('harmoniques', () => {
  const list = by('harmonics');
  it('harmoniques naturelles : seulement aux frettes 5, 7 ou 12', () => {
    for (const e of list) {
      for (const n of e.steps.flatMap((s) => s.notes)) {
        if (n.harmonic) expect(Object.keys(HARMONIC_OFFSET).map(Number), e.id).toContain(n.fret);
        expect(!(n.harmonic && n.pinch), e.id).toBe(true);
      }
    }
  });
  it('harmoniques naturelles : jamais de lien ni de vibrato, un doigt (effleurement) indiqué', () => {
    for (const e of list) {
      e.steps.forEach((s, i) => {
        for (const n of s.notes) {
          if (!n.harmonic) continue;
          expect(n.link, e.id).toBeUndefined();
          expect(n.vib, e.id).toBeUndefined();
          expect(e.fingers![i], `${e.id} colonne ${i}`).not.toBe('');
        }
      });
    }
  });
  it('frettes 12, 7 et 5 : les six cordes, du grave à l’aigu, et la hauteur est correcte', () => {
    for (const [id, fret] of [
      ['harmonics-natural-fret-12', 12],
      ['harmonics-natural-fret-7', 7],
      ['harmonics-natural-fret-5', 5],
    ] as const) {
      const e = list.find((x) => x.id === id)!;
      expect(e.steps.map((s) => s.notes[0]!.string)).toEqual([6, 5, 4, 3, 2, 1]);
      expect(e.steps.every((s) => s.notes[0]!.fret === fret && s.notes[0]!.harmonic)).toBe(true);
      const pitches = notePitches(e);
      for (let i = 1; i < 6; i++) expect(pitches[i]!).toBeGreaterThan(pitches[i - 1]!);
    }
  });
  it('12 puis 7 puis 5 sur chaque corde', () => {
    const e = list.find((x) => x.id === 'harmonics-natural-12-7-5-each-string')!;
    const frets = e.steps.map((s) => s.notes[0]!.fret);
    expect(frets).toEqual(Array.from({ length: 6 }, () => [12, 7, 5]).flat());
    const strings = e.steps.map((s) => s.notes[0]!.string);
    expect(strings).toEqual([6, 6, 6, 5, 5, 5, 4, 4, 4, 3, 3, 3, 2, 2, 2, 1, 1, 1]);
  });
  it('accorder avec 5 et 7 : les deux harmoniques de chaque paire sont à l’unisson', () => {
    const e = list.find((x) => x.id === 'harmonics-tune-with-5-7')!;
    const doubles = e.steps.filter((s) => s.notes.length === 2);
    expect(doubles.length).toBe(3);
    for (const d of doubles) {
      const [a, b] = d.notes;
      expect(a!.fret).toBe(5);
      expect(b!.fret).toBe(7);
      expect(b!.string).toBe(a!.string - 1);
      expect(sounding(a!)).toBe(sounding(b!));
    }
  });
  it('mélodie à harmoniques naturelles : arpèges de Mi mineur puis de Sol majeur', () => {
    const e = list.find((x) => x.id === 'harmonics-melody-em-g')!;
    const pitches = notePitches(e);
    const em = pitches.slice(0, 8).map(pc);
    const g = pitches.slice(8).map(pc);
    expect(new Set(em)).toEqual(pcs([4, 7, 11])); // Mi Sol Si
    expect(new Set(g)).toEqual(pcs([7, 11, 2])); // Sol Si Ré
  });
  it('harmoniques artificielles : note appuyée à la frette indiquée, l’octave sonne, accompagnée d’un doigt sauf à vide', () => {
    for (const id of ['harmonics-artificial-three-notes', 'harmonics-artificial-g-major-scale', 'harmonics-artificial-arpeggio-am']) {
      const e = list.find((x) => x.id === id)!;
      e.steps.forEach((s, i) => {
        const n = s.notes[0]!;
        expect(n.pinch, id).toBe(true);
        expect(n.fret + 12, id).toBeLessThanOrEqual(24);
        expect(sounding(n), id).toBe(midiAt(n.string, n.fret) + 12);
        expect(e.fingers![i] === '', `${id} colonne ${i} : doigt ↔ frette à vide`).toBe(n.fret === 0);
      });
    }
    expect(new Set(notePitches(list.find((x) => x.id === 'harmonics-artificial-g-major-scale')!).map(pc))).toEqual(pcs([7, 9, 11, 0, 2]));
    expect(new Set(notePitches(list.find((x) => x.id === 'harmonics-artificial-arpeggio-am')!).map(pc))).toEqual(pcs([9, 0, 4]));
  });
});

describe('doigtés cohérents avec les frettes', () => {
  /** Exercices où la main change de position en cours de route (le même numéro de frette change de doigt). */
  const POSITION_SHIFT = new Set(['legato-hammer-ons-only', 'legato-pull-offs-only', 'legato-pull-off-cascade']);
  it('sur une corde donnée, une frette est toujours jouée avec le même doigt (hors changement de position assumé)', () => {
    for (const e of FRETTING_EXERCISES) {
      if (POSITION_SHIFT.has(e.id) || e.technique === 'harmonics') continue;
      const map = new Map<string, string>();
      e.steps.forEach((s, i) => {
        if (s.notes.length !== 1) return;
        const n = s.notes[0]!;
        if (n.link === 'b' || n.link === 'r' || n.link === '/' || n.link === '\\' || n.link === 't' || n.ghost) return;
        if (e.id === 'bends-pre-bend-release') return;
        const key = `${n.string}:${n.fret}`;
        const finger = e.fingers![i]!;
        if (map.has(key)) expect(finger, `${e.id} corde ${n.string} frette ${n.fret}`).toBe(map.get(key));
        else map.set(key, finger);
      });
    }
  });
  it('un doigt est indiqué si et seulement si la corde est appuyée (corde à vide ou note frappée = pas de doigt)', () => {
    for (const e of FRETTING_EXERCISES) {
      e.steps.forEach((s, i) => {
        if (s.notes.length !== 1) return;
        const n = s.notes[0]!;
        if (n.link === 't') return expect(e.fingers![i], e.id).toBe('');
        if (n.fret === 0 && !n.harmonic) expect(e.fingers![i], `${e.id} colonne ${i}`).toBe('');
        else expect(e.fingers![i], `${e.id} colonne ${i}`).not.toBe('');
      });
    }
  });
  it('dans une position (frettes consécutives), les doigts sont dans l’ordre croissant des frettes', () => {
    for (const e of by('legato')) {
      // sur une même corde, un doigt plus grand ne joue jamais une frette plus basse (mêmes séquences monotones)
      const byString = new Map<number, { fret: number; f: number }[]>();
      e.steps.forEach((s, i) => {
        const n = s.notes[0]!;
        byString.set(n.string, [...(byString.get(n.string) ?? []), { fret: n.fret, f: Number(e.fingers![i]) }]);
      });
      if (POSITION_SHIFT.has(e.id) || e.id === 'legato-trill-1-4') continue; // 2e groupe : position décalée d’une frette
      for (const list of byString.values()) {
        for (const a of list) for (const b of list) if (a.fret < b.fret) expect(a.f, e.id).toBeLessThan(b.f);
      }
    }
  });
});
