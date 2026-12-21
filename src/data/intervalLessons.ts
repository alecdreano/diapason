import { INTERVALS, type Interval, intervalNameFr } from '@/theory';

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
}

const lesson = (
  id: string,
  short: string,
  interval: Interval,
  summary: string,
  character: string,
  examples: readonly SongExample[],
  name = intervalNameFr(interval),
): IntervalLesson => ({ id, short, name, interval, summary, character, examples });

export const INTERVAL_LESSONS: readonly IntervalLesson[] = [
  lesson(
    'P1',
    '1',
    INTERVALS.P1,
    'Deux fois la même note : 0 demi-ton.',
    'Aucune distance. Sert à vérifier que deux notes sont identiques, ou à accorder deux cordes à l’unisson.',
    [{ title: 'Joyeux anniversaire', direction: 'up', from: 'G4', to: 'G4', where: 'les deux premières syllabes' }],
  ),
  lesson(
    'm2',
    '2m',
    INTERVALS.m2,
    '1 demi-ton, soit 1 frette sur une même corde : la plus petite distance du manche.',
    'Tendue et dissonante : la note semble vouloir se résoudre.',
    [
      { title: 'Les Dents de la mer', direction: 'up', from: 'E4', to: 'F4' },
      { title: 'Für Élise', direction: 'down', from: 'E5', to: 'D#5' },
    ],
  ),
  lesson(
    'M2',
    '2M',
    INTERVALS.M2,
    '2 demi-tons (un ton), soit 2 frettes sur une même corde.',
    'Neutre et mobile : c’est le « pas » de base des gammes majeure et pentatonique.',
    [
      { title: 'Frère Jacques', direction: 'up', from: 'C4', to: 'D4' },
      { title: 'Mary Had a Little Lamb', direction: 'down', from: 'E4', to: 'D4' },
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
      { title: 'Greensleeves', direction: 'up', from: 'A3', to: 'C4' },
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
      { title: 'When the Saints Go Marching In', direction: 'up', from: 'C4', to: 'E4' },
      { title: 'Symphonie n° 5 de Beethoven', direction: 'down', from: 'G4', to: 'Eb4', where: 'des trois notes répétées vers la grave' },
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
      { title: 'Ah ! vous dirai-je, maman (Twinkle Twinkle)', direction: 'up', from: 'C4', to: 'G4', where: 'entre la 2ᵉ et la 3ᵉ note' },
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
export const PRESETS: readonly { id: string; label: string; intervals: readonly string[] }[] = [
  { id: 'beginner', label: 'Débutant', intervals: ['m3', 'M3', 'P4', 'P5', 'P8'] },
  { id: 'intermediate', label: 'Intermédiaire', intervals: ['m2', 'M2', 'm3', 'M3', 'P4', 'P5', 'M6', 'm7', 'P8'] },
  { id: 'all', label: 'Tous', intervals: INTERVAL_LESSONS.filter((l) => l.id !== 'P1').map((l) => l.id) },
];
