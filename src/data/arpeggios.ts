/**
 * Motifs d'arpège du jeu « Arpèges ». Les motifs de Technique (une note à la fois) servent aux niveaux débutant et intermédiaire ;
 * les motifs avancés ci-dessous ajoutent des notes pincées ensemble, des silences, des triolets et des doubles croches.
 *
 * Écriture : une case par groupe, séparées par des espaces. `p` = basse, `q` = seconde basse (pouce), `i` `m` `a` = cordes 3, 2, 1,
 * plusieurs lettres = notes pincées ensemble, `.` = on laisse sonner.
 */
import { type FingerPattern, type Role } from './fingerPatterns';
import type { Level } from './levels';

export interface ArpeggioPattern {
  id: string;
  name: string;
  level: Level;
  beats: 3 | 4;
  perBeat: 1 | 2 | 3 | 4;
  /** Notes de chaque case (aucune : silence). */
  steps: readonly (readonly Role[])[];
  /** Tempo conseillé pour commencer. */
  bpm?: number;
  summary: string;
  tip: string;
  en: { name: string; summary: string; tip: string };
}

const ROLE: Record<string, Role> = { p: 'b1', q: 'b2', i: 3, m: 2, a: 1 };

export const parseArpeggio = (notation: string): Role[][] =>
  notation.split(/\s+/).map((cell) => (cell === '.' ? [] : [...cell].map((c) => ROLE[c]!)));

/** Un motif de Technique dans la forme du jeu. Ses motifs « avancés », réguliers, comptent ici en intermédiaire. */
export const fromFinger = (p: FingerPattern): ArpeggioPattern => ({
  ...p,
  level: p.level === 3 ? 2 : p.level,
  steps: p.steps.map((r) => [r]),
});

type Def = [
  id: string,
  perBeat: 2 | 3 | 4,
  bpm: number,
  notation: string,
  fr: [name: string, summary: string, tip: string],
  en: [name: string, summary: string, tip: string],
  beats?: 3 | 4,
  level?: 2 | 3,
];

const DEFS: readonly Def[] = [
  [
    'tremolo',
    4,
    65,
    'p a m i p a m i q a m i q a m i',
    [
      'Trémolo p-a-m-i',
      'Le trémolo de la guitare classique, en doubles croches.',
      'Les quatre notes doivent être parfaitement égales : travaille très lentement.',
    ],
    ['p-a-m-i tremolo', 'The classical guitar tremolo, in sixteenths.', 'All four notes must be perfectly even: practise very slowly.'],
  ],
  [
    'pinch-travis',
    2,
    80,
    'pa i q m p i qa .',
    ['Travis pincé', 'Basse alternée, avec deux pincements et un silence.', 'Pince la basse et l’aigu exactement ensemble.'],
    ['Pinched Travis', 'Alternating bass with two pinches and a rest.', 'Pinch the bass and the treble exactly together.'],
    4,
    2,
  ],
  [
    'syncopated-16',
    4,
    70,
    'p . i m q . a . p i . m q a i .',
    ['Picking syncopé', 'Des doubles croches trouées, à la manière du folk moderne.', 'Le pouce reste sur les temps : appuie-toi dessus.'],
    ['Syncopated picking', 'Sixteenths with gaps, modern folk style.', 'The thumb stays on the beats: lean on it.'],
  ],
  [
    'triplet-roll',
    3,
    85,
    'p i m a m i q i m a m i',
    [
      'Rouleau en 12/8',
      'Des triolets qui montent et redescendent, avec deux basses.',
      'Pense « 1-ti-ple » et garde le balancement régulier.',
    ],
    ['12/8 roll', 'Triplets rising and falling over two basses.', 'Think “1-trip-let” and keep the sway even.'],
  ],
  [
    'sixteenth-roll',
    4,
    65,
    'p i m a m i m i q i m a m i m i',
    [
      'Rouleau en doubles croches',
      'Un débit continu où l’index et le majeur travaillent sans relâche.',
      'Garde la main immobile : seuls les doigts bougent.',
    ],
    ['Sixteenth roll', 'A constant stream that keeps index and middle busy.', 'Keep your hand still: only the fingers move.'],
  ],
  [
    'pinch-ballad',
    2,
    70,
    'pm i a i qa i m i',
    ['Ballade pincée', 'Une mélodie dans l’aigu, pincée avec la basse.', 'Fais chanter les notes pincées au-dessus de l’accompagnement.'],
    ['Pinched ballad', 'A treble melody pinched with the bass.', 'Let the pinched notes sing above the accompaniment.'],
    4,
    2,
  ],
  [
    'tresillo-pick',
    4,
    70,
    'p i a q i m pa . p i a q i m qa .',
    ['Picking 3-3-2', 'Des groupes de trois et deux, fermés par un pincement.', 'Accentue le début de chaque groupe.'],
    ['3-3-2 picking', 'Groups of three and two, closed by a pinch.', 'Accent the start of each group.'],
  ],
  [
    'gallop-pick',
    4,
    75,
    'p . i m q . a m p . i m q . a m',
    ['Galop au doigt', 'Une note longue puis deux courtes, à chaque temps.', 'Le pouce pose le temps, les deux doigts filent ensuite.'],
    ['Fingerstyle gallop', 'One long note then two short ones on every beat.', 'The thumb marks the beat, then the two fingers run.'],
  ],
  [
    'chord-melody',
    4,
    65,
    'pa . m i q m a . pm i . a q i m a',
    ['Mélodie et basse', 'Une petite mélodie qui se déplace au-dessus des basses.', 'Repère d’abord la ligne aiguë, puis ajoute le reste.'],
    ['Melody and bass', 'A little melody moving above the bass.', 'Learn the top line first, then add the rest.'],
  ],
  [
    'waltz-pinch',
    4,
    70,
    'pa . i m q i a m q i m i',
    ['Valse ornée', 'Trois temps en doubles croches, avec un pincement au départ.', 'Laisse sonner le pincement du premier temps.'],
    ['Ornamented waltz', 'Three beats in sixteenths, opening on a pinch.', 'Let the first-beat pinch ring.'],
    3,
  ],
  [
    'travis-16',
    4,
    65,
    'p i qm a p . qi m pa i q m p a qi m',
    [
      'Travis en doubles croches',
      'La basse alternée deux fois plus serrée, avec pincements.',
      'Installe d’abord le pouce seul au tempo, puis ajoute les doigts.',
    ],
    [
      'Sixteenth-note Travis',
      'Alternating bass twice as tight, with pinches.',
      'Set the thumb alone at tempo first, then add the fingers.',
    ],
  ],
  [
    'cross-16',
    4,
    70,
    'pa m i a q i m a p a i m q a m i',
    ['Doigts croisés', 'Le trajet des doigts change à chaque temps.', 'Apprends un temps à la fois, puis raccorde.'],
    ['Cross fingering', 'The finger path changes on every beat.', 'Learn one beat at a time, then join them.'],
  ],
];

export const ADVANCED_ARPEGGIOS: readonly ArpeggioPattern[] = DEFS.map(([id, perBeat, bpm, notation, fr, en, beats = 4, level = 3]) => ({
  id,
  level,
  beats,
  perBeat,
  bpm,
  steps: parseArpeggio(notation),
  name: fr[0],
  summary: fr[1],
  tip: fr[2],
  en: { name: en[0], summary: en[1], tip: en[2] },
}));
