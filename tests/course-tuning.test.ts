import { describe, expect, it } from 'vitest';
import {
  ALT_TUNING_INFO,
  BEAT_BASE_HZ,
  BEAT_SEGMENTS,
  FIFTH_FRET_STEPS,
  STANDARD_STRINGS,
  beatRate,
  formatHz,
  semitoneShift,
  tuningById,
} from '@/data/courseTuning';
import { formatNote, midiAt, midiToFrequency, pitchClass, type StringNumber } from '@/theory';

describe('cours Accorder : accordage standard', () => {
  it('six cordes, de la 6 à la 1, notes Mi La Ré Sol Si Mi', () => {
    expect(STANDARD_STRINGS.map((s) => s.string)).toEqual([6, 5, 4, 3, 2, 1]);
    expect(STANDARD_STRINGS.map((s) => formatNote(s.note, 'fr'))).toEqual(['Mi', 'La', 'Ré', 'Sol', 'Si', 'Mi']);
    expect(STANDARD_STRINGS.map((s) => s.octave)).toEqual([2, 2, 3, 3, 3, 4]);
  });
  it('fréquences connues (La4 = 440 Hz)', () => {
    const hz = STANDARD_STRINGS.map((s) => s.hz);
    const expected = [82.41, 110, 146.83, 196, 246.94, 329.63];
    hz.forEach((h, i) => expect(h).toBeCloseTo(expected[i]!, 1));
    expect(midiToFrequency(69)).toBe(440);
  });
  it('la corde 1 est deux octaves au-dessus de la 6', () => {
    expect(STANDARD_STRINGS[5]!.hz / STANDARD_STRINGS[0]!.hz).toBeCloseTo(4, 10);
  });
  it('formatage français', () => {
    expect(formatHz(82.4069)).toBe('82,41 Hz');
  });
});

describe('cours Accorder : méthode de la 5ᵉ frette', () => {
  it('la note appuyée égale la corde voisine à vide', () => {
    for (const st of FIFTH_FRET_STEPS) {
      expect(st.target).toBe(st.string - 1);
      expect(midiAt(st.string, st.fret), `étape ${st.step}`).toBe(midiAt(st.target, 0));
    }
  });
  it('frette 5 sauf corde 3 → frette 4', () => {
    for (const st of FIFTH_FRET_STEPS) expect(st.fret).toBe(st.string === 3 ? 4 : 5);
  });
});

describe('cours Accorder : battements', () => {
  it('le battement ralentit à mesure qu’on se rapproche, puis disparaît', () => {
    const rates = BEAT_SEGMENTS.map((s) => beatRate(BEAT_BASE_HZ, s.hz));
    expect(rates).toEqual([6, 3, 1, 0]);
  });
});

describe('cours Accorder : accordages alternatifs', () => {
  const shift = (id: string) => semitoneShift(id);
  it('Drop D : seule la corde 6 descend d’un ton', () => {
    expect(shift('dropD')).toEqual({ 6: -2, 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
  });
  it('demi-ton plus bas : toutes les cordes de −1', () => {
    expect(Object.values(shift('halfDown'))).toEqual([-1, -1, -1, -1, -1, -1]);
  });
  it('DADGAD : Ré La Ré Sol La Ré', () => {
    const t = tuningById('dadgad');
    expect(([6, 5, 4, 3, 2, 1] as StringNumber[]).map((s) => formatNote(t.notes[s], 'fr'))).toEqual(['Ré', 'La', 'Ré', 'Sol', 'La', 'Ré']);
  });
  it('Sol ouvert : les cordes à vide forment Sol Si Ré', () => {
    const t = tuningById('openG');
    const pcs = new Set(([1, 2, 3, 4, 5, 6] as StringNumber[]).map((s) => t.midi[s] % 12));
    expect([...pcs].sort((a, b) => a - b)).toEqual([2, 7, 11]);
  });
  it('Ré ouvert : les cordes à vide forment Ré Fa♯ La', () => {
    const t = tuningById('openD');
    const pcs = new Set(([1, 2, 3, 4, 5, 6] as StringNumber[]).map((s) => t.midi[s] % 12));
    expect([...pcs].sort((a, b) => a - b)).toEqual([2, 6, 9]);
  });
  it('Drop D : cordes 6-5-4 à vide forment Ré La Ré (power chord)', () => {
    const t = tuningById('dropD');
    expect([t.midi[6] % 12, t.midi[5] % 12, t.midi[4] % 12]).toEqual([2, 9, 2]);
  });
  it('les notes orthographiées correspondent aux hauteurs MIDI', () => {
    for (const info of ALT_TUNING_INFO) {
      const t = tuningById(info.id);
      for (const s of [1, 2, 3, 4, 5, 6] as StringNumber[]) expect(pitchClass(t.notes[s])).toBe(t.midi[s] % 12);
    }
  });
});
