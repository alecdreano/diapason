import { INTERVALS, type Interval, intervalNameFr, parseScientific } from '@/theory';
import type { Locale } from '@/i18n/locale';

/**
 * Contenu pédagogique du module Oreille : une fiche par intervalle (0 à 12 demi-tons).
 *
 * Les exemples musicaux sont des « amorces » mnémotechniques : on cite le morceau et le sens de l'intervalle
 * entre deux notes consécutives de la mélodie, sans reproduire ni partition ni paroles (droit d'auteur).
 * `from` et `to` donnent ces deux notes (hauteur scientifique) : un test vérifie qu'elles forment bien
 * l'intervalle annoncé, dans le sens annoncé. Les transcriptions peuvent être transposées : seul l'intervalle compte.
 */
export type Direction = 'up' | 'down';

export interface SongExample {
  title: string;
  direction: Direction;
  from: string;
  to: string;
  /** Précision éventuelle (« entre la 2ᵉ et la 3ᵉ note »). */
  where?: string;
  /**
   * Début de la mélodie, uniquement pour les airs du domaine public (comptines, airs traditionnels, classique) :
   * [note, durée en temps]. Doit contenir `from` suivie immédiatement de `to` (vérifié par test). Les durées donnent le rythme du morceau.
   * Les morceaux protégés n'ont pas de phrase : on joue seulement l'intervalle (les deux notes).
   */
  phrase?: readonly (readonly [string, number])[];
  /** Tempo de la mélodie (battements par minute) ; sinon 84. */
  bpm?: number;
}

/** Version anglaise d'une fiche (les exemples suivent l'ordre de `examples`). */
export interface IntervalLessonEn {
  short: string;
  name: string;
  summary: string;
  character: string;
  examples: readonly { title: string; where?: string }[];
}

export interface IntervalLesson {
  /** Identifiant stable, utilisé pour les statistiques sauvegardées. */
  id: string;
  /** Abréviation française : 2m, 3M, 4J, 5J, TT… */
  short: string;
  /** Nom complet : « Tierce majeure ». */
  name: string;
  interval: Interval;
  /** Une phrase : distance en demi-tons et en frettes. */
  summary: string;
  /** Le caractère sonore et le rôle musical de l'intervalle. */
  character: string;
  examples: readonly SongExample[];
  /** Texte anglais de la fiche (voir `lessonView`). */
  en: IntervalLessonEn;
}

/** Fiche dans la langue demandée : mêmes champs que `IntervalLesson`, textes localisés. */
export interface IntervalLessonView {
  short: string;
  name: string;
  summary: string;
  character: string;
  examples: readonly SongExample[];
}

export function lessonView(locale: Locale, l: IntervalLesson): IntervalLessonView {
  if (locale === 'fr') return l;
  return {
    short: l.en.short,
    name: l.en.name,
    summary: l.en.summary,
    character: l.en.character,
    examples: l.examples.map((ex, i) => ({ ...ex, title: l.en.examples[i]!.title, where: l.en.examples[i]!.where })),
  };
}

const EN: Record<string, IntervalLessonEn> = {
  P1: {
    short: 'P1',
    name: 'Unison',
    summary: 'The same note twice: 0 semitones.',
    character: 'No distance at all. Useful to check that two notes are identical, or to tune two strings in unison.',
    examples: [{ title: 'Happy Birthday', where: 'the first two syllables' }],
  },
  m2: {
    short: 'm2',
    name: 'Minor second',
    summary: '1 semitone, i.e. 1 fret on the same string: the smallest distance on the neck.',
    character: 'Tense and dissonant: the note seems to want to resolve.',
    examples: [{ title: 'Jaws' }, { title: 'Für Elise' }],
  },
  M2: {
    short: 'M2',
    name: 'Major second',
    summary: '2 semitones (one whole tone), i.e. 2 frets on the same string.',
    character: 'Neutral and moving: it is the basic “step” of the major and pentatonic scales.',
    examples: [{ title: 'Frère Jacques' }, { title: 'Mary Had a Little Lamb' }],
  },
  m3: {
    short: 'm3',
    name: 'Minor third',
    summary: '3 semitones, i.e. 3 frets on the same string.',
    character: 'Dark and melancholic: it is the third of a minor chord.',
    examples: [{ title: 'Smoke on the Water' }, { title: 'Greensleeves' }, { title: 'Hey Jude' }],
  },
  M3: {
    short: 'M3',
    name: 'Major third',
    summary: '4 semitones, i.e. 4 frets on the same string. It is the gap between the open G and B strings.',
    character: 'Bright and cheerful: it is the third of a major chord.',
    examples: [
      { title: 'When the Saints Go Marching In' },
      { title: 'Beethoven’s Symphony No. 5', where: 'from the three repeated notes down to the lower one' },
    ],
  },
  P4: {
    short: 'P4',
    name: 'Perfect fourth',
    summary: '5 semitones, i.e. 5 frets. It is the gap between neighbouring open strings (E–A, A–D, D–G, B–E).',
    character: 'Stable but “hanging”, open: it is the sound of sus4 chords.',
    examples: [{ title: 'Bridal Chorus (“Here Comes the Bride”)' }, { title: 'La Marseillaise', where: 'from “Allons” to “enfants”' }],
  },
  TT: {
    short: 'TT',
    name: 'Tritone',
    summary: '6 semitones, i.e. 6 frets: exactly half an octave. Augmented fourth or diminished fifth depending on context.',
    character: 'Unstable, tense: the “tritone”. It sits between the third and the seventh of a dominant seventh chord (B and F in G7).',
    examples: [{ title: 'The Simpsons' }, { title: 'Maria (West Side Story)' }],
  },
  P5: {
    short: 'P5',
    name: 'Perfect fifth',
    summary: '7 semitones, i.e. 7 frets on the same string.',
    character: 'Very stable, wide and powerful: it is the interval of power chords (root + fifth).',
    examples: [{ title: 'Twinkle Twinkle Little Star', where: 'between the 2nd and 3rd notes' }, { title: 'Star Wars (main theme)' }],
  },
  m6: {
    short: 'm6',
    name: 'Minor sixth',
    summary: '8 semitones, i.e. 8 frets on the same string.',
    character: 'Bittersweet, lyrical. It is an inverted major third: 4 + 8 = 12 semitones, an octave.',
    examples: [{ title: 'Love Story (theme)' }],
  },
  M6: {
    short: 'M6',
    name: 'Major sixth',
    summary: '9 semitones, i.e. 9 frets on the same string.',
    character: 'Warm, open. It is an inverted minor third: 3 + 9 = 12 semitones, an octave.',
    examples: [{ title: 'My Bonnie Lies Over the Ocean' }, { title: 'Nobody Knows the Trouble I’ve Seen' }],
  },
  m7: {
    short: 'm7',
    name: 'Minor seventh',
    summary: '10 semitones, i.e. 10 frets on the same string.',
    character: 'Bluesy, gently tense: it is the seventh of dominant seventh chords (F in G7).',
    examples: [{ title: 'Somewhere (West Side Story)' }],
  },
  M7: {
    short: 'M7',
    name: 'Major seventh',
    summary: '11 semitones, i.e. 11 frets: one semitone below the octave.',
    character: 'Bright, tense, dreamy: it is the seventh of maj7 chords. It “calls” for the octave.',
    examples: [{ title: 'Take On Me' }],
  },
  P8: {
    short: 'P8',
    name: 'Octave',
    summary: '12 semitones, i.e. 12 frets: the same note, higher.',
    character: 'The two notes almost melt into one: they share the same name.',
    examples: [{ title: 'Somewhere Over the Rainbow' }],
  },
};

const lesson = (
  id: string,
  short: string,
  interval: Interval,
  summary: string,
  character: string,
  examples: readonly SongExample[],
  name = intervalNameFr(interval),
): IntervalLesson => ({ id, short, name, interval, summary, character, examples, en: EN[id]! });

export const INTERVAL_LESSONS: readonly IntervalLesson[] = [
  lesson(
    'P1',
    '1',
    INTERVALS.P1,
    'Deux fois la même note : 0 demi-ton.',
    'Aucune distance. Sert à vérifier que deux notes sont identiques, ou à accorder deux cordes à l’unisson.',
    [
      {
        title: 'Joyeux anniversaire',
        direction: 'up',
        from: 'G4',
        to: 'G4',
        where: 'les deux premières syllabes',
        phrase: [
          ['G4', 0.75],
          ['G4', 0.25],
          ['A4', 1],
          ['G4', 1],
          ['C5', 1],
          ['B4', 2],
          ['G4', 0.75],
          ['G4', 0.25],
          ['A4', 1],
          ['G4', 1],
          ['D5', 1],
          ['C5', 2],
          ['G4', 0.75],
          ['G4', 0.25],
          ['G5', 1],
          ['E5', 1],
          ['C5', 1],
          ['B4', 1],
          ['A4', 1],
          ['F5', 0.75],
          ['F5', 0.25],
          ['E5', 1],
          ['C5', 1],
          ['D5', 1],
          ['C5', 2],
        ],
        bpm: 100,
      },
    ],
  ),
  lesson(
    'm2',
    '2m',
    INTERVALS.m2,
    '1 demi-ton, soit 1 frette sur une même corde : la plus petite distance du manche.',
    'Tendue et dissonante : la note semble vouloir se résoudre.',
    [
      { title: 'Les Dents de la mer', direction: 'up', from: 'E4', to: 'F4' },
      {
        title: 'Für Élise',
        direction: 'down',
        from: 'E5',
        to: 'D#5',
        phrase: [
          ['E5', 0.5],
          ['D#5', 0.5],
          ['E5', 0.5],
          ['D#5', 0.5],
          ['E5', 0.5],
          ['B4', 0.5],
          ['D5', 0.5],
          ['C5', 0.5],
          ['A4', 1.5],
          ['C4', 0.5],
          ['E4', 0.5],
          ['A4', 0.5],
          ['B4', 1.5],
          ['E4', 0.5],
          ['G#4', 0.5],
          ['B4', 0.5],
          ['C5', 1.5],
          ['E4', 0.5],
          ['E5', 0.5],
          ['D#5', 0.5],
          ['E5', 0.5],
          ['D#5', 0.5],
          ['E5', 0.5],
          ['B4', 0.5],
          ['D5', 0.5],
          ['C5', 0.5],
          ['A4', 1.5],
          ['C4', 0.5],
          ['E4', 0.5],
          ['A4', 0.5],
          ['B4', 1.5],
          ['E4', 0.5],
          ['C5', 0.5],
          ['B4', 0.5],
          ['A4', 3],
        ],
        bpm: 125,
      },
    ],
  ),
  lesson(
    'M2',
    '2M',
    INTERVALS.M2,
    '2 demi-tons (un ton), soit 2 frettes sur une même corde.',
    'Neutre et mobile : c’est le « pas » de base des gammes majeure et pentatonique.',
    [
      {
        title: 'Frère Jacques',
        direction: 'up',
        from: 'C4',
        to: 'D4',
        phrase: [
          ['C4', 1],
          ['D4', 1],
          ['E4', 1],
          ['C4', 1],
          ['C4', 1],
          ['D4', 1],
          ['E4', 1],
          ['C4', 1],
          ['E4', 1],
          ['F4', 1],
          ['G4', 2],
          ['E4', 1],
          ['F4', 1],
          ['G4', 2],
          ['G4', 0.5],
          ['A4', 0.5],
          ['G4', 0.5],
          ['F4', 0.5],
          ['E4', 1],
          ['C4', 1],
          ['G4', 0.5],
          ['A4', 0.5],
          ['G4', 0.5],
          ['F4', 0.5],
          ['E4', 1],
          ['C4', 1],
          ['C4', 1],
          ['G3', 1],
          ['C4', 2],
          ['C4', 1],
          ['G3', 1],
          ['C4', 2],
        ],
        bpm: 104,
      },
      {
        title: 'Mary Had a Little Lamb',
        direction: 'down',
        from: 'E4',
        to: 'D4',
        phrase: [
          ['E4', 1],
          ['D4', 1],
          ['C4', 1],
          ['D4', 1],
          ['E4', 1],
          ['E4', 1],
          ['E4', 2],
          ['D4', 1],
          ['D4', 1],
          ['D4', 2],
          ['E4', 1],
          ['G4', 1],
          ['G4', 2],
          ['E4', 1],
          ['D4', 1],
          ['C4', 1],
          ['D4', 1],
          ['E4', 1],
          ['E4', 1],
          ['E4', 1],
          ['E4', 1],
          ['D4', 1],
          ['D4', 1],
          ['E4', 1],
          ['D4', 1],
          ['C4', 4],
        ],
        bpm: 108,
      },
    ],
  ),
  lesson(
    'm3',
    '3m',
    INTERVALS.m3,
    '3 demi-tons, soit 3 frettes sur une même corde.',
    'Sombre, mélancolique : c’est la tierce de l’accord mineur.',
    [
      { title: 'Smoke on the Water', direction: 'up', from: 'G3', to: 'Bb3' },
      {
        title: 'Greensleeves',
        direction: 'up',
        from: 'A3',
        to: 'C4',
        phrase: [
          ['A3', 1],
          ['C4', 2],
          ['D4', 1],
          ['E4', 1.5],
          ['F4', 0.5],
          ['E4', 1],
          ['D4', 2],
          ['B3', 1],
          ['G3', 1.5],
          ['A3', 0.5],
          ['B3', 1],
          ['C4', 2],
          ['A3', 1],
          ['A3', 1.5],
          ['G#3', 0.5],
          ['A3', 1],
          ['B3', 2],
          ['G#3', 1],
          ['E3', 2],
          ['A3', 1],
          ['C4', 2],
          ['D4', 1],
          ['E4', 1.5],
          ['F4', 0.5],
          ['E4', 1],
          ['D4', 2],
          ['B3', 1],
          ['G3', 1.5],
          ['A3', 0.5],
          ['B3', 1],
          ['C4', 1.5],
          ['B3', 0.5],
          ['A3', 1],
          ['G#3', 1.5],
          ['F#3', 0.5],
          ['G#3', 1],
          ['A3', 3],
        ],
        bpm: 96,
      },
      { title: 'Hey Jude', direction: 'down', from: 'C5', to: 'A4' },
    ],
  ),
  lesson(
    'M3',
    '3M',
    INTERVALS.M3,
    '4 demi-tons, soit 4 frettes sur une même corde. Entre les cordes à vide Sol et Si.',
    'Claire et joyeuse : c’est la tierce de l’accord majeur.',
    [
      {
        title: 'When the Saints Go Marching In',
        direction: 'up',
        from: 'C4',
        to: 'E4',
        phrase: [
          ['C4', 1],
          ['E4', 1],
          ['F4', 1],
          ['G4', 5],
          ['C4', 1],
          ['E4', 1],
          ['F4', 1],
          ['G4', 5],
          ['C4', 1],
          ['E4', 1],
          ['F4', 1],
          ['G4', 2],
          ['E4', 2],
          ['C4', 2],
          ['E4', 2],
          ['D4', 5],
          ['E4', 1],
          ['E4', 1],
          ['D4', 1],
          ['C4', 4],
          ['E4', 2],
          ['G4', 2],
          ['G4', 1],
          ['F4', 5],
          ['E4', 1],
          ['F4', 1],
          ['G4', 2],
          ['E4', 2],
          ['C4', 2],
          ['D4', 2],
          ['C4', 4],
        ],
        bpm: 140,
      },
      {
        title: 'Symphonie n° 5 de Beethoven',
        direction: 'down',
        from: 'G4',
        to: 'Eb4',
        where: 'des trois notes répétées vers la grave',
        phrase: [
          ['G4', 0.5],
          ['G4', 0.5],
          ['G4', 0.5],
          ['Eb4', 3.5],
          ['F4', 0.5],
          ['F4', 0.5],
          ['F4', 0.5],
          ['D4', 4],
        ],
        bpm: 160,
      },
    ],
  ),
  lesson(
    'P4',
    '4J',
    INTERVALS.P4,
    '5 demi-tons, soit 5 frettes. C’est l’écart entre les cordes à vide voisines (Mi–La, La–Ré, Ré–Sol, Si–Mi).',
    'Stable mais « suspendue », ouverte : c’est le son des accords sus4.',
    [
      { title: 'Marche nuptiale (« Here Comes the Bride »)', direction: 'up', from: 'C4', to: 'F4' },
      { title: 'La Marseillaise', direction: 'up', from: 'D4', to: 'G4', where: 'de « Allons » à « enfants »' },
    ],
  ),
  lesson(
    'TT',
    'TT',
    INTERVALS.A4,
    '6 demi-tons, soit 6 frettes : pile la moitié de l’octave. Quarte augmentée ou quinte diminuée selon le contexte.',
    'Instable, tendue : le « triton ». On le trouve entre la tierce et la septième d’un accord de septième (Si et Fa dans Sol7).',
    [
      { title: 'Les Simpson', direction: 'up', from: 'C4', to: 'F#4' },
      { title: 'Maria (West Side Story)', direction: 'up', from: 'C4', to: 'F#4' },
    ],
    'Triton',
  ),
  lesson(
    'P5',
    '5J',
    INTERVALS.P5,
    '7 demi-tons, soit 7 frettes sur une même corde.',
    'Très stable, ample et puissante : c’est l’intervalle des power chords (fondamentale + quinte).',
    [
      {
        title: 'Ah ! vous dirai-je, maman (Twinkle Twinkle)',
        direction: 'up',
        from: 'C4',
        to: 'G4',
        where: 'entre la 2ᵉ et la 3ᵉ note',
        phrase: [
          ['C4', 1],
          ['C4', 1],
          ['G4', 1],
          ['G4', 1],
          ['A4', 1],
          ['A4', 1],
          ['G4', 2],
          ['F4', 1],
          ['F4', 1],
          ['E4', 1],
          ['E4', 1],
          ['D4', 1],
          ['D4', 1],
          ['C4', 2],
          ['G4', 1],
          ['G4', 1],
          ['F4', 1],
          ['F4', 1],
          ['E4', 1],
          ['E4', 1],
          ['D4', 2],
          ['G4', 1],
          ['G4', 1],
          ['F4', 1],
          ['F4', 1],
          ['E4', 1],
          ['E4', 1],
          ['D4', 2],
          ['C4', 1],
          ['C4', 1],
          ['G4', 1],
          ['G4', 1],
          ['A4', 1],
          ['A4', 1],
          ['G4', 2],
          ['F4', 1],
          ['F4', 1],
          ['E4', 1],
          ['E4', 1],
          ['D4', 1],
          ['D4', 1],
          ['C4', 2],
        ],
        bpm: 100,
      },
      { title: 'Star Wars (thème principal)', direction: 'up', from: 'C4', to: 'G4' },
    ],
  ),
  lesson(
    'm6',
    '6m',
    INTERVALS.m6,
    '8 demi-tons, soit 8 frettes sur une même corde.',
    'Douce-amère, lyrique. C’est une tierce majeure « retournée » : 4 + 8 = 12 demi-tons, une octave.',
    [{ title: 'Love Story (thème)', direction: 'up', from: 'C4', to: 'Ab4' }],
  ),
  lesson(
    'M6',
    '6M',
    INTERVALS.M6,
    '9 demi-tons, soit 9 frettes sur une même corde.',
    'Chaleureuse, ouverte. C’est une tierce mineure « retournée » : 3 + 9 = 12 demi-tons, une octave.',
    [
      { title: 'My Bonnie Lies Over the Ocean', direction: 'up', from: 'C4', to: 'A4' },
      { title: 'Nobody Knows the Trouble I’ve Seen', direction: 'down', from: 'A4', to: 'C4' },
    ],
  ),
  lesson(
    'm7',
    '7m',
    INTERVALS.m7,
    '10 demi-tons, soit 10 frettes sur une même corde.',
    'Bluesy, tension douce : c’est la septième des accords de septième (Fa dans Sol7).',
    [{ title: 'Somewhere (West Side Story)', direction: 'up', from: 'C4', to: 'Bb4' }],
  ),
  lesson(
    'M7',
    '7M',
    INTERVALS.M7,
    '11 demi-tons, soit 11 frettes : un demi-ton sous l’octave.',
    'Brillante, tendue, rêveuse : c’est la septième des accords maj7. Elle « appelle » l’octave.',
    [{ title: 'Take On Me', direction: 'up', from: 'C4', to: 'B4' }],
  ),
  lesson(
    'P8',
    '8J',
    INTERVALS.P8,
    '12 demi-tons, soit 12 frettes : la même note, plus aiguë.',
    'Les deux notes se fondent presque en une seule : elles portent le même nom.',
    [{ title: 'Somewhere Over the Rainbow', direction: 'up', from: 'C4', to: 'C5' }],
  ),
];

export const lessonById = (id: string): IntervalLesson => {
  const l = INTERVAL_LESSONS.find((x) => x.id === id);
  if (!l) throw new Error(`Intervalle inconnu : ${id}`);
  return l;
};

/** Parcours de difficulté conseillés pour l'entraînement. */
export const PRESETS: readonly { id: string; label: string; en: string; intervals: readonly string[] }[] = [
  { id: 'beginner', label: 'Débutant', en: 'Beginner', intervals: ['m3', 'M3', 'P4', 'P5', 'P8'] },
  { id: 'intermediate', label: 'Intermédiaire', en: 'Intermediate', intervals: ['m2', 'M2', 'm3', 'M3', 'P4', 'P5', 'M6', 'm7', 'P8'] },
  { id: 'all', label: 'Tous', en: 'All', intervals: INTERVAL_LESSONS.filter((l) => l.id !== 'P1').map((l) => l.id) },
];

export interface ExampleNote {
  midi: number;
  beats: number;
}

/**
 * Notes à jouer pour écouter un exemple : la phrase (airs du domaine public) ou, à défaut, le seul intervalle
 * (deux notes, la seconde tenue plus longtemps) — jamais plus de notes qu'il n'en faut pour reconnaître l'intervalle.
 */
/** Tempo d'écoute d'un exemple. */
export const exampleTempo = (ex: SongExample): number => ex.bpm ?? 84;

export function exampleNotes(ex: SongExample): ExampleNote[] {
  if (ex.phrase) return ex.phrase.map(([name, beats]) => ({ midi: parseScientific(name), beats }));
  return [
    { midi: parseScientific(ex.from), beats: 1 },
    { midi: parseScientific(ex.to), beats: 2 },
  ];
}
