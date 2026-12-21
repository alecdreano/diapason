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
  it('chaque préréglage a des noms cohérents avec ses hauteurs', async () => {
    const { TUNER_PRESETS, STRING_NUMBERS, pitchClass } = await import('@/theory');
    expect(TUNER_PRESETS.length).toBeGreaterThanOrEqual(10);
    expect(new Set(TUNER_PRESETS.map((t) => t.id)).size).toBe(TUNER_PRESETS.length);
    for (const t of TUNER_PRESETS) for (const s of STRING_NUMBERS) expect(pitchClass(t.notes[s])).toBe(t.midi[s] % 12);
  });
  it('accordage libre : borné, orthographié, dièse ou bémol au choix', async () => {
    const { customTuning, formatNote, midiOctave } = await import('@/theory');
    const sharp = customTuning([39, 45, 50, 55, 59, 64]);
    const flat = customTuning([39, 45, 50, 55, 59, 64], true);
    expect(formatNote(sharp.notes[6])).toBe('Ré♯');
    expect(formatNote(flat.notes[6])).toBe('Mi♭');
    expect(customTuning([0, 45, 50, 55, 59, 200]).midi[6]).toBe(24);
    expect(midiOctave(40)).toBe(2);
    expect(midiOctave(69)).toBe(4);
  });
  it('analyse un son contre un accordage libre', async () => {
    const { customTuning, midiToFrequency } = await import('@/theory');
    const { analyzeAgainstTuning } = await import('@/audio/pitch');
    const t = customTuning([38, 45, 50, 55, 59, 64]);
    const a = analyzeAgainstTuning(midiToFrequency(38) * 1.01, t);
    expect(a.string).toBe(6);
    expect(a.cents).toBeGreaterThan(10);
  });
});
