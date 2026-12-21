import { describe, expect, it } from 'vitest';
import {
  CHORD_TYPES,
  INTERVALS,
  SCALES,
  chordNotes,
  degreeLabel,
  enharmonicNames,
  formatNote as format,
  intervalName,
  midiAt,
  midiToFrequency,
  openStringMidi,
  parseNote,
  pitchClass,
  positionsOfNote,
  scaleTones,
  transpose,
  voicingBassPitchClass,
  voicingMatches,
  voicingMidi,
  type Voicing,
} from '@/theory';

// Les tests s'écrivent en notation anglaise par défaut (plus compacte) ; le français est testé explicitement.
const formatNote = (n: Parameters<typeof format>[0], notation: 'en' | 'fr' = 'en') => format(n, notation);
const names = (notes: { letter: number; accidental: number }[], n: 'en' | 'fr' = 'en') =>
  notes.map((x) => formatNote(x as never, n)).join(' ');
const scale = (root: string, id: keyof typeof SCALES) => names(scaleTones(parseNote(root), SCALES[id]).map((t) => t.note));

describe('notes et enharmonie', () => {
  it('lit les notations anglaise et française', () => {
    expect(formatNote(parseNote('F#'))).toBe('F♯');
    expect(formatNote(parseNote('F#'), 'fr')).toBe('Fa♯');
    expect(formatNote(parseNote('Réb'), 'fr')).toBe('Ré♭');
    expect(formatNote(parseNote('sol#'), 'fr')).toBe('Sol♯');
  });
  it('Fa♯ et Sol♭ sont la même hauteur mais pas la même note', () => {
    expect(pitchClass(parseNote('F#'))).toBe(pitchClass(parseNote('Gb')));
    expect(formatNote(parseNote('F#'))).not.toBe(formatNote(parseNote('Gb')));
  });
  it('propose une ou deux orthographes par classe de hauteur', () => {
    expect(names(enharmonicNames(0))).toBe('C');
    expect(names(enharmonicNames(6))).toBe('F♯ G♭');
    expect(names(enharmonicNames(10))).toBe('A♯ B♭');
  });
  it('rejette les notes illisibles', () => {
    expect(() => parseNote('H')).toThrow();
  });
});

describe('fréquences', () => {
  it('La4 = 440 Hz, Do4 ≈ 261,63 Hz, Mi2 ≈ 82,41 Hz', () => {
    expect(midiToFrequency(69)).toBeCloseTo(440, 6);
    expect(midiToFrequency(60)).toBeCloseTo(261.626, 2);
    expect(midiToFrequency(40)).toBeCloseTo(82.407, 2);
  });
  it('une octave double la fréquence', () => {
    expect(midiToFrequency(81) / midiToFrequency(69)).toBeCloseTo(2, 10);
  });
  it('respecte un diapason différent', () => {
    expect(midiToFrequency(69, 432)).toBeCloseTo(432, 6);
  });
});

describe('accordage standard et manche', () => {
  it('cordes à vide : Mi La Ré Sol Si Mi (corde 6 → 1)', () => {
    const open = ([6, 5, 4, 3, 2, 1] as const).map((s) => formatNote(enharmonicNames(openStringMidi(s) % 12)[0]!));
    expect(open).toEqual(['E', 'A', 'D', 'G', 'B', 'E']);
  });
  it('la corde 1 est la plus aiguë', () => {
    expect(openStringMidi(1)).toBeGreaterThan(openStringMidi(6));
    expect(openStringMidi(1)).toBe(64); // Mi4
    expect(openStringMidi(6)).toBe(40); // Mi2
  });
  it('frette 12 = octave de la corde à vide', () => {
    for (const s of [1, 2, 3, 4, 5, 6] as const) expect(midiAt(s, 12) - midiAt(s, 0)).toBe(12);
  });
  it('relations classiques entre cordes (corde 5 frette 5 = corde 4 à vide, corde 2 frette 4 → corde 3 : 5ᵉ frette)', () => {
    expect(midiAt(6, 5)).toBe(midiAt(5, 0));
    expect(midiAt(5, 5)).toBe(midiAt(4, 0));
    expect(midiAt(4, 5)).toBe(midiAt(3, 0));
    expect(midiAt(3, 4)).toBe(midiAt(2, 0)); // exception de l'accordage : 4 frettes
    expect(midiAt(2, 5)).toBe(midiAt(1, 0));
  });
  it('rejette les frettes invalides', () => {
    expect(() => midiAt(1, -1)).toThrow();
    expect(() => midiAt(1, 1.5)).toThrow();
  });
  it('les positions du Mi sont exactes', () => {
    const pos = positionsOfNote(parseNote('E'))
      .map((p) => `${p.string}:${p.fret}`)
      .sort();
    expect(pos).toEqual(['1:0', '1:12', '2:5', '3:9', '4:2', '5:7', '6:0', '6:12'].sort());
  });
  it('une note naturelle apparaît sur chaque corde ; Fa♯ et Sol♭ ont les mêmes positions', () => {
    const fs = positionsOfNote(parseNote('F#'));
    const gb = positionsOfNote(parseNote('Gb'));
    expect(fs).toEqual(gb);
    expect(fs.length).toBeGreaterThanOrEqual(6);
  });
});

describe('intervalles', () => {
  it('nomme les qualités', () => {
    expect(intervalName(INTERVALS.P5)).toBe('P5');
    expect(intervalName(INTERVALS.m3)).toBe('m3');
    expect(intervalName(INTERVALS.M7)).toBe('M7');
    expect(intervalName(INTERVALS.d5)).toBe('d5');
    expect(intervalName(INTERVALS.A4)).toBe('A4');
    expect(intervalName(INTERVALS.P8)).toBe('P8');
  });
  it('distingue quarte augmentée et quinte diminuée (même son, noms différents)', () => {
    expect(INTERVALS.A4.semitones).toBe(INTERVALS.d5.semitones);
    expect(formatNote(transpose(parseNote('C'), INTERVALS.A4))).toBe('F♯');
    expect(formatNote(transpose(parseNote('C'), INTERVALS.d5))).toBe('G♭');
  });
  it("transpose avec l'orthographe correcte", () => {
    expect(formatNote(transpose(parseNote('F#'), INTERVALS.M3))).toBe('A♯');
    expect(formatNote(transpose(parseNote('Bb'), INTERVALS.M3))).toBe('D');
    expect(formatNote(transpose(parseNote('F#'), INTERVALS.M7))).toBe('E♯');
    expect(formatNote(transpose(parseNote('E'), INTERVALS.m3))).toBe('G');
  });
  it('étiquette les degrés de gamme', () => {
    expect(degreeLabel(INTERVALS.m3)).toBe('♭3');
    expect(degreeLabel(INTERVALS.d5)).toBe('♭5');
    expect(degreeLabel(INTERVALS.m7)).toBe('♭7');
    expect(degreeLabel(INTERVALS.P5)).toBe('5');
  });
});

describe('gammes', () => {
  it('pentatonique mineure de La', () => expect(scale('A', 'pentatonicMinor')).toBe('A C D E G'));
  it('pentatonique majeure de Do', () => expect(scale('C', 'pentatonicMajor')).toBe('C D E G A'));
  it("blues de La : la blue note s'écrit Mi♭", () => expect(scale('A', 'blues')).toBe('A C D E♭ E G'));
  it('Fa♯ majeur contient Mi♯ (pas Fa)', () => expect(scale('F#', 'major')).toBe('F♯ G♯ A♯ B C♯ D♯ E♯'));
  it('Si♭ majeur', () => expect(scale('Bb', 'major')).toBe('B♭ C D E♭ F G A'));
  it('Ré♭ majeur', () => expect(scale('Db', 'major')).toBe('D♭ E♭ F G♭ A♭ B♭ C'));
  it('Mi♭ mineur naturel', () => expect(scale('Eb', 'naturalMinor')).toBe('E♭ F G♭ A♭ B♭ C♭ D♭'));
  it('chaque gamme heptatonique utilise sept lettres différentes, pour les 12 fondamentales usuelles', () => {
    for (const r of ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']) {
      for (const id of ['major', 'naturalMinor'] as const) {
        const letters = scaleTones(parseNote(r), SCALES[id]).map((t) => t.note.letter);
        expect(new Set(letters).size, `${r} ${id}`).toBe(7);
      }
    }
  });
  it('les sons de la gamme de Do majeur sont les touches blanches', () => {
    expect(scaleTones(parseNote('C'), SCALES.major).map((t) => pitchClass(t.note))).toEqual([0, 2, 4, 5, 7, 9, 11]);
  });
});

describe('accords', () => {
  it('notes des accords', () => {
    const n = (r: string, t: keyof typeof CHORD_TYPES) => names(chordNotes(parseNote(r), CHORD_TYPES[t]));
    expect(n('C', 'major')).toBe('C E G');
    expect(n('A', 'minor')).toBe('A C E');
    expect(n('G', 'dominant7')).toBe('G B D F');
    expect(n('F#', 'major')).toBe('F♯ A♯ C♯');
    expect(n('C', 'major7')).toBe('C E G B');
    expect(n('D', 'minor7')).toBe('D F A C');
    expect(n('E', 'power')).toBe('E B');
  });

  const open = (frets: Voicing['frets']): Voicing => ({ frets });
  const cases: [string, string, keyof typeof CHORD_TYPES, Voicing][] = [
    ['Do', 'C', 'major', open([null, 3, 2, 0, 1, 0])],
    ['La mineur', 'A', 'minor', open([null, 0, 2, 2, 1, 0])],
    ['Sol', 'G', 'major', open([3, 2, 0, 0, 0, 3])],
    ['Mi', 'E', 'major', open([0, 2, 2, 1, 0, 0])],
    ['Ré', 'D', 'major', open([null, null, 0, 2, 3, 2])],
    ['Mi mineur', 'E', 'minor', open([0, 2, 2, 0, 0, 0])],
    ['Fa barré (forme de Mi)', 'F', 'major', open([1, 3, 3, 2, 1, 1])],
    ['Si mineur barré (forme de La)', 'B', 'minor', open([null, 2, 4, 4, 3, 2])],
    ['Sol7', 'G', 'dominant7', open([3, 2, 0, 0, 0, 1])],
    ['Do maj7', 'C', 'major7', open([null, 3, 2, 0, 0, 0])],
    ['La m7', 'A', 'minor7', open([null, 0, 2, 0, 1, 0])],
    ['Mi5 (power chord)', 'E', 'power', open([0, 2, 2, null, null, null])],
    ['La5 (power chord, corde 5)', 'A', 'power', open([null, 0, 2, 2, null, null])],
  ];
  for (const [label, root, type, v] of cases) {
    it(`doigté « ${label} » = notes de l'accord`, () => {
      expect(voicingMatches(v, parseNote(root), CHORD_TYPES[type])).toBe(true);
    });
  }
  it('détecte un doigté faux (note étrangère ou manquante)', () => {
    expect(voicingMatches(open([null, 3, 2, 0, 1, 1]), parseNote('C'), CHORD_TYPES.major)).toBe(false); // Fa en trop
    expect(voicingMatches(open([null, 3, 2, 0, 0, 0]), parseNote('C'), CHORD_TYPES.major)).toBe(false); // Si en trop (c'est un Do maj7)
    expect(voicingMatches(open([null, 0, 2, 2, 1, 0]), parseNote('A'), CHORD_TYPES.major)).toBe(false); // Am joué comme La majeur
  });
  it('la quinte peut être omise dans un accord de 4 notes (Do7 x32310), pas dans une triade', () => {
    expect(voicingMatches(open([null, 3, 2, 3, 1, 0]), parseNote('C'), CHORD_TYPES.dominant7)).toBe(true);
    expect(voicingMatches(open([null, 3, 2, 0, 1, 0]), parseNote('C'), CHORD_TYPES.major7)).toBe(false); // il manque la septième
    expect(voicingMatches(open([null, 3, null, null, 1, 0]), parseNote('C'), CHORD_TYPES.major)).toBe(false); // il manque la quinte (G)
  });
  it('corde étouffée ≠ corde à vide', () => {
    expect(voicingMidi(open([null, 3, 2, 0, 1, 0])).length).toBe(5);
    expect(voicingMidi(open([0, 3, 2, 0, 1, 0])).length).toBe(6);
  });
  it("la basse d'un accord est la note la plus grave jouée", () => {
    expect(voicingBassPitchClass(open([null, 3, 2, 0, 1, 0]))).toBe(0); // Do
    expect(voicingBassPitchClass(open([3, 2, 0, 0, 0, 3]))).toBe(7); // Sol
  });
});
