import { build, ear, find, opt, recap, snd, t } from './helpers';
import type { TheoryCourse } from './types';

const m2 = t('Seconde mineure', 'Minor second');
const M2 = t('Seconde majeure', 'Major second');
const m3 = t('Tierce mineure', 'Minor third');
const M3 = t('Tierce majeure', 'Major third');
const P4 = t('Quarte', 'Fourth');
const P5 = t('Quinte', 'Fifth');
const TT = t('Triton', 'Tritone');
const m6 = t('Sixte mineure', 'Minor sixth');
const M6 = t('Sixte majeure', 'Major sixth');
const m7 = t('Septième mineure', 'Minor seventh');
const M7 = t('Septième majeure', 'Major seventh');
const P8 = t('Octave', 'Octave');

export const INTERVALLES: TheoryCourse = {
  id: 'intervalles',
  title: t('Les intervalles', 'Intervals'),
  blurb: t('La distance entre deux notes : la brique de tout le reste.', 'The distance between two notes: the brick of everything else.'),
  lessons: [
    {
      id: 'demi-ton',
      level: 1,
      title: t('Demi-ton et ton', 'Semitone and tone'),
      cards: [
        {
          kind: 'listen',
          title: t('La plus petite distance', 'The smallest distance'),
          text: t('Deux notes voisines. Puis deux notes un peu plus loin.', 'Two neighbouring notes. Then two a bit further apart.'),
          sounds: [snd(t('Demi-ton', 'Semitone'), ['P1', 'm2'], 'melodic'), snd(t('Ton', 'Tone'), ['P1', 'M2'], 'melodic')],
        },
        {
          kind: 'ladder',
          root: 'A',
          title: t('Une case = un demi-ton', 'One fret = one semitone'),
          text: t('Un ton, c’est deux cases.', 'A tone is two frets.'),
          variants: [
            { label: t('Demi-ton', 'Semitone'), iv: ['P1', 'm2'] },
            { label: t('Ton', 'Tone'), iv: ['P1', 'M2'] },
          ],
        },
        {
          kind: 'neck',
          root: 'E',
          iv: ['P1', 'm2', 'M2'],
          show: 'note',
          title: t('Deux exceptions à retenir', 'Two exceptions to remember'),
          text: t('{E}–{F} et {B}–{C} sont collés : une seule case.', '{E}–{F} and {B}–{C} touch: just one fret.'),
        },
        find([
          ['A', 'M2'],
          ['E', 'm2'],
          ['D', 'M2'],
        ]),
        recap(
          '1 case = ½ ton',
          '1 fret = ½ tone',
          '2 cases = 1 ton. 12 cases = on revient à la même note.',
          '2 frets = 1 tone. 12 frets = the same note again.',
        ),
      ],
    },
    {
      id: 'seconde',
      level: 1,
      title: t('La seconde', 'The second'),
      cards: [
        {
          kind: 'guess',
          title: t('Laquelle frotte le plus ?', 'Which one rubs more?'),
          sounds: [snd(m2, ['P1', 'm2'], 'both'), snd(M2, ['P1', 'M2'], 'both')],
          right: t('Oui : la seconde mineure grince.', 'Yes: the minor second grinds.'),
        },
        {
          kind: 'ladder',
          root: 'C',
          title: t('1 ou 2 cases', '1 or 2 frets'),
          text: t('C’est le pas des mélodies.', 'It is the step melodies walk with.'),
          variants: [
            { label: t('Mineure', 'Minor'), iv: ['P1', 'm2'] },
            { label: t('Majeure', 'Major'), iv: ['P1', 'M2'] },
          ],
        },
        ear('both', [opt('m2', m2, ['P1', 'm2']), opt('M2', M2, ['P1', 'M2'])]),
        recap('2de mineure 1 · majeure 2', 'Minor 2nd 1 · major 2nd 2', 'En demi-tons.', 'In semitones.'),
      ],
    },
    {
      id: 'tierces',
      level: 1,
      title: t('Les deux tierces', 'The two thirds'),
      cards: [
        {
          kind: 'guess',
          title: t('Laquelle est la plus sombre ?', 'Which one is darker?'),
          sounds: [snd(m3, ['P1', 'm3'], 'both'), snd(M3, ['P1', 'M3'], 'both')],
          right: t('Oui : la tierce mineure assombrit.', 'Yes: the minor third darkens.'),
        },
        {
          kind: 'ladder',
          root: 'A',
          title: t('3 ou 4 cases', '3 or 4 frets'),
          text: t('La tierce décide de l’humeur d’un accord.', 'The third sets the mood of a chord.'),
          variants: [
            { label: t('Mineure', 'Minor'), iv: ['P1', 'm3'] },
            { label: t('Majeure', 'Major'), iv: ['P1', 'M3'] },
          ],
        },
        ear('both', [opt('m3', m3, ['P1', 'm3']), opt('M3', M3, ['P1', 'M3'])]),
        find([
          ['A', 'm3'],
          ['C', 'M3'],
          ['D', 'm3'],
        ]),
        recap('Mineure 3 · majeure 4', 'Minor 3 · major 4', 'En demi-tons. Sombre ou lumineux.', 'In semitones. Dark or bright.'),
      ],
    },
    {
      id: 'quarte-quinte',
      level: 1,
      title: t('Quarte et quinte', 'Fourth and fifth'),
      cards: [
        {
          kind: 'listen',
          title: t('Stables et ouvertes', 'Stable and open'),
          text: t('Ni tristes ni joyeuses : solides.', 'Neither sad nor happy: solid.'),
          sounds: [snd(P4, ['P1', 'P4'], 'both'), snd(P5, ['P1', 'P5'], 'both')],
        },
        {
          kind: 'ladder',
          root: 'E',
          title: t('5 et 7 cases', '5 and 7 frets'),
          variants: [
            { label: P4, iv: ['P1', 'P4'] },
            { label: P5, iv: ['P1', 'P5'] },
          ],
        },
        {
          kind: 'neck',
          root: 'A',
          iv: ['P1', 'P5'],
          title: t('La forme à connaître', 'The shape to know'),
          text: t(
            'La quinte : corde suivante, deux cases plus haut (sauf de Sol à Si).',
            'The fifth: next string, two frets up (except G to B).',
          ),
        },
        ear('both', [opt('P4', P4, ['P1', 'P4']), opt('P5', P5, ['P1', 'P5']), opt('M3', M3, ['P1', 'M3'])]),
        recap('Quarte 5 · quinte 7', 'Fourth 5 · fifth 7', 'La quinte fait le power chord.', 'The fifth makes the power chord.'),
      ],
    },
    {
      id: 'triton',
      level: 2,
      title: t('Le triton', 'The tritone'),
      cards: [
        {
          kind: 'guess',
          title: t('Lequel veut bouger ?', 'Which one wants to move?'),
          sounds: [snd(TT, ['P1', 'd5'], 'both'), snd(P5, ['P1', 'P5'], 'both')],
          right: t('Oui : le triton est tendu.', 'Yes: the tritone is tense.'),
        },
        {
          kind: 'ladder',
          root: 'C',
          title: t('6 cases : pile la moitié', '6 frets: exactly half'),
          text: t('Trois tons, d’où son nom.', 'Three tones, hence the name.'),
          variants: [{ iv: ['P1', 'd5'] }],
        },
        {
          kind: 'listen',
          title: t('Tension, puis repos', 'Tension, then rest'),
          text: t('Écoute comme le second apaise le premier.', 'Hear how the second soothes the first.'),
          sounds: [snd(t('Tension', 'Tension'), ['P1', 'd5'], 'chord', 'B'), snd(t('Repos', 'Rest'), ['P1', 'M3'], 'chord', 'C')],
        },
        ear('both', [opt('TT', TT, ['P1', 'd5']), opt('P4', P4, ['P1', 'P4']), opt('P5', P5, ['P1', 'P5'])]),
        recap(
          'Triton = 6',
          'Tritone = 6',
          'Entre la quarte et la quinte. Il appelle une résolution.',
          'Between fourth and fifth. It calls for resolution.',
        ),
      ],
    },
    {
      id: 'sixtes-septiemes',
      level: 2,
      title: t('Sixtes et septièmes', 'Sixths and sevenths'),
      cards: [
        {
          kind: 'ladder',
          root: 'C',
          title: t('Les sixtes : 8 et 9', 'Sixths: 8 and 9'),
          text: t('Larges et chantantes.', 'Wide and singing.'),
          variants: [
            { label: t('Mineure', 'Minor'), iv: ['P1', 'm6'] },
            { label: t('Majeure', 'Major'), iv: ['P1', 'M6'] },
          ],
        },
        {
          kind: 'ladder',
          root: 'C',
          title: t('Les septièmes : 10 et 11', 'Sevenths: 10 and 11'),
          text: t(
            'La majeure tire vers l’octave ; la mineure aime redescendre.',
            'Major pulls up to the octave; minor likes to step down.',
          ),
          variants: [
            { label: t('Mineure', 'Minor'), iv: ['P1', 'm7'] },
            { label: t('Majeure', 'Major'), iv: ['P1', 'M7'] },
          ],
        },
        ear('melodic', [
          opt('m6', m6, ['P1', 'm6']),
          opt('M6', M6, ['P1', 'M6']),
          opt('m7', m7, ['P1', 'm7']),
          opt('M7', M7, ['P1', 'M7']),
        ]),
        find([
          ['C', 'M6'],
          ['G', 'm7'],
          ['D', 'M7'],
        ]),
        recap('6te 8-9 · 7e 10-11', '6th 8-9 · 7th 10-11', 'Mineure d’abord, majeure ensuite.', 'Minor first, then major.'),
      ],
    },
    {
      id: 'renversements',
      level: 2,
      title: t('Octave et renversement', 'Octave and inversion'),
      cards: [
        {
          kind: 'listen',
          title: t('La même note, plus haut', 'The same note, higher'),
          text: t('L’octave : 12 cases.', 'The octave: 12 frets.'),
          sounds: [snd(P8, ['P1', 'P8'], 'melodic'), snd(t('Ensemble', 'Together'), ['P1', 'P8'], 'chord')],
        },
        {
          kind: 'neck',
          root: 'G',
          iv: ['P1'],
          frets: 12,
          show: 'note',
          title: t('Tous les {G}', 'Every {G}'),
          text: t('Repère-les : c’est ta carte du manche.', 'Spot them: it is your fretboard map.'),
        },
        {
          kind: 'listen',
          title: t('Renverser', 'Inverting'),
          text: t(
            'Monte la note grave d’une octave : la tierce devient une sixte.',
            'Raise the lower note an octave: a third becomes a sixth.',
          ),
          sounds: [
            snd(t('{C} puis {E} : tierce', '{C} then {E}: third'), ['P1', 'M3'], 'both', 'C'),
            snd(t('{E} puis {C} : sixte', '{E} then {C}: sixth'), ['P1', 'm6'], 'both', 'E'),
          ],
        },
        build([['E', ['P1', 'P5'], t('{E} et sa quinte', '{E} and its fifth')]]),
        recap(
          'Les deux font 9',
          'The two add up to 9',
          '3ce ↔ 6te, 4te ↔ 5te, 2de ↔ 7e. Majeur ↔ mineur.',
          '3rd ↔ 6th, 4th ↔ 5th, 2nd ↔ 7th. Major ↔ minor.',
        ),
      ],
    },
    {
      id: 'au-dela',
      level: 3,
      title: t('9, 11 et 13', '9, 11 and 13'),
      cards: [
        {
          kind: 'ladder',
          root: 'C',
          title: t('Au-delà de l’octave', 'Beyond the octave'),
          text: t('9 = 2 + 7. 11 = 4 + 7. 13 = 6 + 7.', '9 = 2 + 7. 11 = 4 + 7. 13 = 6 + 7.'),
          variants: [{ iv: ['P1', 'M3', 'P5', 'm7', 'M9'] }],
        },
        {
          kind: 'listen',
          title: t('La couleur de la neuvième', 'The colour of the ninth'),
          sounds: [
            snd(t('Sans', 'Without'), ['P1', 'M3', 'P5'], 'chord', 'C'),
            snd(t('Avec la 9', 'With the 9'), ['P1', 'M3', 'P5', 'M9'], 'chord', 'C'),
          ],
        },
        ear('melodic', [
          opt('m3', m3, ['P1', 'm3']),
          opt('P5', P5, ['P1', 'P5']),
          opt('m7', m7, ['P1', 'm7']),
          opt('P8', P8, ['P1', 'P8']),
        ]),
        build([['G', ['P1', 'M9'], t('{G} et sa neuvième', '{G} and its ninth')]]),
        recap(
          'Degré + 7',
          'Degree + 7',
          'La même note qu’en bas, mais en couleur au-dessus de l’accord.',
          'Same note as below, but as a colour on top of the chord.',
        ),
      ],
    },
  ],
};
