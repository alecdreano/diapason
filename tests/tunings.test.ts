import { describe, expect, it } from 'vitest';
import {
  CHORD_TYPES,
  COMMON_ROOTS,
  TUNINGS,
  findVoicings,
  formatNote,
  midiAt,
  mod,
  parseNote,
  positionsOfPitchClass,
  voicingMatches,
  voicingBassPitchClass,
  pitchClass,
} from '@/theory';

const std = TUNINGS.find((t) => t.id === 'standard')!;
const t = (id: string) => TUNINGS.find((x) => x.id === id)!;

describe('théorie en accordage alternatif', () => {
  it("midiAt sans accordage = standard ; avec accordage = cordes de l'accordage", () => {
    expect(midiAt(6, 0)).toBe(40);
    expect(midiAt(6, 0, std)).toBe(40);
    expect(midiAt(6, 0, t('dropD'))).toBe(38);
    expect(midiAt(6, 2, t('dropD'))).toBe(40);
    expect(midiAt(1, 3, t('dadgad'))).toBe(65);
  });
  it('Drop D : le Ré grave est à vide (corde 6), pas à la frette 5', () => {
    expect(
      positionsOfPitchClass(2, 12, t('dropD'))
        .filter((p) => p.string === 6)
        .map((p) => p.fret),
    ).toEqual([0, 12]);
  });
  it('les accordages déclarent des hauteurs cohérentes avec leurs noms de notes', () => {
    for (const tu of TUNINGS)
      for (let s = 1; s <= 6; s++) {
        expect(mod(tu.midi[s as 1], 12), `${tu.id} corde ${s}`).toBe(pitchClass(tu.notes[s as 1]));
      }
  });
});

describe('recherche de doigtés calculés', () => {
  it('en accordage standard, retrouve Do majeur x32010 et Sol majeur 320003', () => {
    const c = findVoicings(parseNote('C'), CHORD_TYPES.major, std, 12, 200).map((f) => f.voicing.frets.join(','));
    expect(c).toContain(',3,2,0,1,0');
    const g = findVoicings(parseNote('G'), CHORD_TYPES.major, std, 12, 200).map((f) => f.voicing.frets.join(','));
    expect(g).toContain('3,2,0,0,0,3');
  });
  it('Sol ouvert : les six cordes à vide forment Sol majeur', () => {
    const r = findVoicings(parseNote('G'), CHORD_TYPES.major, t('openG'), 12, 1000).map((f) => f.voicing.frets.join(','));
    expect(r).toContain('0,0,0,0,0,0');
  });
  it('Ré ouvert : cordes à vide = Ré majeur ; DADGAD : cordes à vide = Ré sus4', () => {
    expect(findVoicings(parseNote('D'), CHORD_TYPES.major, t('openD'), 12, 1000).map((f) => f.voicing.frets.join(','))).toContain(
      '0,0,0,0,0,0',
    );
    expect(findVoicings(parseNote('D'), CHORD_TYPES.sus4, t('dadgad'), 12, 1000).map((f) => f.voicing.frets.join(','))).toContain(
      '0,0,0,0,0,0',
    );
  });
  it('tous les doigtés trouvés sont justes, enracinés et jouables, dans chaque accordage', () => {
    for (const tu of TUNINGS)
      for (const root of [COMMON_ROOTS[0]!, COMMON_ROOTS[7]!, COMMON_ROOTS[2]!, COMMON_ROOTS[9]!])
        for (const type of [CHORD_TYPES.major, CHORD_TYPES.minor, CHORD_TYPES.dominant7]) {
          const results = findVoicings(root, type, tu, 12, 6);
          for (const r of results) {
            const label = `${tu.id} ${formatNote(root, 'en')}${type.suffix} ${r.voicing.frets.join(',')}`;
            expect(voicingMatches(r.voicing, root, type, tu), label).toBe(true);
            expect(r.rootInBass, label).toBe(voicingBassPitchClass(r.voicing, tu) === pitchClass(root));
            expect(r.voicing.frets.filter((f) => f !== null).length, label).toBeGreaterThanOrEqual(3);
          }
        }
  });
  it("classe d'abord les doigtés où la fondamentale est à la basse", () => {
    const r = findVoicings(parseNote('C'), CHORD_TYPES.major, std, 12, 6);
    expect(r[0]!.rootInBass).toBe(true);
  });
  it('trouve au moins un doigté pour les accords courants dans tous les accordages', () => {
    for (const tu of TUNINGS)
      for (const root of COMMON_ROOTS)
        expect(findVoicings(root, CHORD_TYPES.major, tu, 12, 3).length, `${tu.id} ${formatNote(root, 'en')}`).toBeGreaterThan(0);
  });
});

describe('accordages de l’accordeur', () => {
  it('préréglages : ids uniques, 6 ou 7 cordes, du grave à l’aigu', async () => {
    const { TUNER_PRESETS_6, TUNER_PRESETS_7, TUNER_PRESETS_ALL } = await import('@/theory');
    expect(new Set(TUNER_PRESETS_ALL.map((t) => t.id)).size).toBe(TUNER_PRESETS_ALL.length);
    for (const t of TUNER_PRESETS_6) expect(t.midi).toHaveLength(6);
    for (const t of TUNER_PRESETS_7) expect(t.midi).toHaveLength(7);
    for (const t of TUNER_PRESETS_ALL)
      expect(
        [...t.midi].sort((a, b) => a - b),
        t.id,
      ).toEqual([...t.midi]);
  });
  it('transposition : bornée pour garder les cordes dans la plage', async () => {
    const { shiftRange, clampShift, transposeMidi, TUNER_MIDI_MIN, TUNER_MIDI_MAX } = await import('@/theory');
    const std = [40, 45, 50, 55, 59, 64];
    expect(shiftRange(std)).toEqual({ min: -12, max: 12 });
    expect(shiftRange([33, 40, 45, 50, 55, 59, 64]).min).toBe(TUNER_MIDI_MIN - 33);
    expect(clampShift(std, 99)).toBe(12);
    expect(clampShift(std, -99)).toBe(-12);
    const { min, max } = shiftRange([26, 45, 85]);
    expect(26 + min).toBeGreaterThanOrEqual(TUNER_MIDI_MIN);
    expect(85 + max).toBeLessThanOrEqual(TUNER_MIDI_MAX);
    expect(transposeMidi(std, -2)).toEqual([38, 43, 48, 53, 57, 62]);
  });
  it('orthographe : bémols ou dièses au choix', async () => {
    const { buildTuning, formatNote } = await import('@/theory');
    expect(buildTuning([39, 44]).notes.map((n) => formatNote(n))).toEqual(['Ré♯', 'Sol♯']);
    expect(buildTuning([39, 44], true).notes.map((n) => formatNote(n))).toEqual(['Mi♭', 'La♭']);
  });
  it('accordage libre : passer de 6 à 7 cordes ajoute une corde grave, et inversement', async () => {
    const { resizeCustom, defaultCustomMidi } = await import('@/theory');
    const six = defaultCustomMidi(6);
    const seven = resizeCustom(six, 7);
    expect(seven).toEqual([35, 40, 45, 50, 55, 59, 64]);
    expect(resizeCustom(seven, 6)).toEqual(six);
    expect(resizeCustom(six, 6)).toEqual(six);
  });
  it('analyse un son contre 6 ou 7 cordes', async () => {
    const { analyzeAgainstStrings, midiToFrequency, TUNER_PRESETS_7 } = await import('@/theory');
    const a = analyzeAgainstStrings(midiToFrequency(35) * 1.01, TUNER_PRESETS_7[0]!.midi);
    expect(a.index).toBe(0);
    expect(a.cents).toBeGreaterThan(10);
    const b = analyzeAgainstStrings(midiToFrequency(64), TUNER_PRESETS_7[0]!.midi);
    expect(b.index).toBe(6);
    expect(Math.abs(b.cents)).toBeLessThan(0.01);
  });
});
