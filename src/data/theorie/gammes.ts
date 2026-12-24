import { build, ear, find, opt, recap, snd, t } from './helpers';
import type { Iv, TheoryCourse } from './types';

const MAJOR: Iv[] = ['P1', 'M2', 'M3', 'P4', 'P5', 'M6', 'M7'];
const MINOR: Iv[] = ['P1', 'M2', 'm3', 'P4', 'P5', 'm6', 'm7'];
const PENTA_MIN: Iv[] = ['P1', 'm3', 'P4', 'P5', 'm7'];
const PENTA_MAJ: Iv[] = ['P1', 'M2', 'M3', 'P5', 'M6'];
const BLUES: Iv[] = ['P1', 'm3', 'P4', 'd5', 'P5', 'm7'];
const HARMONIC: Iv[] = ['P1', 'M2', 'm3', 'P4', 'P5', 'm6', 'M7'];
const DORIAN: Iv[] = ['P1', 'M2', 'm3', 'P4', 'P5', 'M6', 'm7'];
const MIXO: Iv[] = ['P1', 'M2', 'M3', 'P4', 'P5', 'M6', 'm7'];
const LYDIAN: Iv[] = ['P1', 'M2', 'M3', 'A4', 'P5', 'M6', 'M7'];
const PHRYGIAN: Iv[] = ['P1', 'm2', 'm3', 'P4', 'P5', 'm6', 'm7'];
const LOCRIAN: Iv[] = ['P1', 'm2', 'm3', 'P4', 'd5', 'm6', 'm7'];

const major = t('Majeure', 'Major');
const minor = t('Mineure', 'Minor');

export const GAMMES: TheoryCourse = {
  id: 'gammes',
  title: t('Les gammes', 'Scales'),
  blurb: t('Les notes qui vont ensemble, et comment les trouver.', 'The notes that belong together, and how to find them.'),
  lessons: [
    {
      id: 'formule',
      level: 1,
      title: t('Une gamme est une formule', 'A scale is a formula'),
      cards: [
        {
          kind: 'listen',
          title: t('Une échelle de notes', 'A ladder of notes'),
          text: t('Du grave à l’aigu, jusqu’à retrouver la première.', 'Low to high, until you meet the first one again.'),
          sounds: [
            snd(major, MAJOR, 'scale', 'C'),
            snd(
              t('Toutes les cases', 'Every fret'),
              ['P1', 'm2', 'M2', 'm3', 'M3', 'P4', 'd5', 'P5', 'm6', 'M6', 'm7', 'M7'],
              'scale',
              'C',
            ),
          ],
        },
        {
          kind: 'ladder',
          root: 'C',
          scale: true,
          title: t('Le secret : les écarts', 'The secret: the gaps'),
          text: t('1 = un ton, ½ = un demi-ton.', '1 = a tone, ½ = a semitone.'),
          variants: [{ iv: MAJOR }],
        },
        build([['C', MAJOR, t('La gamme majeure de {C}', 'The {C} major scale')]]),
        recap(
          'Mêmes écarts = même gamme',
          'Same gaps = same scale',
          'Change de départ, garde la formule.',
          'Change the starting note, keep the formula.',
        ),
      ],
    },
    {
      id: 'majeure',
      level: 1,
      title: t('La gamme majeure', 'The major scale'),
      cards: [
        {
          kind: 'ladder',
          root: 'G',
          scale: true,
          title: t('1-1-½-1-1-1-½', '1-1-½-1-1-1-½'),
          text: t('Deux tons, un demi, trois tons, un demi.', 'Two tones, a half, three tones, a half.'),
          variants: [{ iv: MAJOR }],
        },
        {
          kind: 'neck',
          root: 'G',
          iv: MAJOR,
          title: t('Sur le manche', 'On the fretboard'),
          text: t('En vermillon : la fondamentale, ta maison.', 'In vermilion: the root, your home.'),
        },
        build([
          ['G', MAJOR, t('{G} majeur', '{G} major')],
          ['F', MAJOR, t('{F} majeur', '{F} major')],
        ]),
        recap(
          '1 2 3 4 5 6 7',
          '1 2 3 4 5 6 7',
          'La référence : toutes les autres se comparent à elle.',
          'The reference: all others are compared with it.',
        ),
      ],
    },
    {
      id: 'penta-mineure',
      level: 1,
      title: t('La pentatonique mineure', 'The minor pentatonic'),
      cards: [
        {
          kind: 'ladder',
          root: 'A',
          scale: true,
          title: t('5 notes, zéro fausse', '5 notes, no wrong ones'),
          text: t('La gamme des premiers solos.', 'The scale of first solos.'),
          variants: [{ iv: PENTA_MIN }],
        },
        {
          kind: 'neck',
          root: 'A',
          iv: PENTA_MIN,
          frets: 8,
          from: 5,
          title: t('La boîte, case 5', 'The box at fret 5'),
          text: t('Deux notes par corde, entre les cases 5 et 8.', 'Two notes per string, between frets 5 and 8.'),
        },
        find([
          ['A', 'm3'],
          ['A', 'P4'],
          ['A', 'm7'],
        ]),
        {
          kind: 'practice',
          title: t('À toi de jouer', 'Your turn'),
          steps: [
            t('Monte la boîte, puis redescends.', 'Play the box up, then down.'),
            t('Alterne médiator bas et haut.', 'Alternate down and up strokes.'),
          ],
          goal: t('Sans accroc, lentement.', 'No snags, slowly.'),
          seconds: 60,
        },
        recap(
          '1 · ♭3 · 4 · 5 · ♭7',
          '1 · ♭3 · 4 · 5 · ♭7',
          'Elle sonne bien presque partout en rock et en blues.',
          'It sounds good almost anywhere in rock and blues.',
        ),
      ],
    },
    {
      id: 'penta-majeure',
      level: 1,
      title: t('La pentatonique majeure', 'The major pentatonic'),
      cards: [
        {
          kind: 'ladder',
          root: 'C',
          scale: true,
          title: t('La version ensoleillée', 'The sunny version'),
          text: t('La majeure sans le 4 ni le 7.', 'The major scale without the 4 and the 7.'),
          variants: [
            { label: major, iv: MAJOR },
            { label: t('Penta', 'Penta'), iv: PENTA_MAJ },
          ],
        },
        {
          kind: 'neck',
          root: 'C',
          iv: PENTA_MAJ,
          title: t('Sur le manche', 'On the fretboard'),
        },
        ear('scale', [
          opt('pmaj', t('Penta majeure', 'Major penta'), PENTA_MAJ),
          opt('pmin', t('Penta mineure', 'Minor penta'), PENTA_MIN),
        ]),
        build([['G', PENTA_MAJ, t('Penta majeure de {G}', '{G} major pentatonic')]]),
        recap(
          '1 · 2 · 3 · 5 · 6',
          '1 · 2 · 3 · 5 · 6',
          'Country, folk, pop : la couleur joyeuse.',
          'Country, folk, pop: the happy colour.',
        ),
      ],
    },
    {
      id: 'mineure',
      level: 2,
      title: t('La mineure naturelle', 'The natural minor'),
      cards: [
        {
          kind: 'guess',
          title: t('Laquelle est la plus sombre ?', 'Which one is darker?'),
          sounds: [snd(minor, MINOR, 'scale'), snd(major, MAJOR, 'scale')],
          right: t('Oui : la mineure.', 'Yes: the minor one.'),
        },
        {
          kind: 'ladder',
          root: 'A',
          scale: true,
          title: t('Trois notes baissent', 'Three notes drop'),
          text: t('La 3, la 6 et la 7.', 'The 3, the 6 and the 7.'),
          variants: [
            { label: major, iv: MAJOR },
            { label: minor, iv: MINOR },
          ],
        },
        ear('scale', [opt('maj', major, MAJOR), opt('min', minor, MINOR)]),
        build([['A', MINOR, t('{A} mineur', '{A} minor')]]),
        recap(
          '1 2 ♭3 4 5 ♭6 ♭7',
          '1 2 ♭3 4 5 ♭6 ♭7',
          'La penta mineure, plus la 2 et la ♭6.',
          'The minor pentatonic, plus the 2 and the ♭6.',
        ),
      ],
    },
    {
      id: 'relatives',
      level: 2,
      title: t('Les gammes relatives', 'Relative scales'),
      cards: [
        {
          kind: 'listen',
          title: t('Mêmes notes, autre maison', 'Same notes, other home'),
          text: t('{C} majeur et {A} mineur partagent tout.', '{C} major and {A} minor share everything.'),
          sounds: [snd(t('Depuis {C}', 'From {C}'), MAJOR, 'scale', 'C'), snd(t('Depuis {A}', 'From {A}'), MINOR, 'scale', 'A')],
        },
        {
          kind: 'tips',
          title: t('Trouver la relative', 'Finding the relative'),
          tips: [
            t('Du majeur au mineur : descends de 3 cases.', 'Major to minor: go down 3 frets.'),
            t('Du mineur au majeur : monte de 3 cases.', 'Minor to major: go up 3 frets.'),
            t('La maison, c’est la note où la mélodie se pose.', 'Home is the note where the melody settles.'),
          ],
        },
        {
          kind: 'find',
          title: t('Trouve la relative', 'Find the relative'),
          text: t('La relative majeure est une tierce mineure au-dessus.', 'The relative major is a minor third above.'),
          targets: [
            { root: 'A', iv: 'm3' },
            { root: 'E', iv: 'm3' },
            { root: 'D', iv: 'm3' },
          ],
        },
        build([['E', MINOR, t('La relative mineure de {G}', 'The relative minor of {G}')]]),
        recap(
          '6e degré = relative mineure',
          '6th degree = relative minor',
          '{G} ↔ {Em}, {D} ↔ {Bm}, {F} ↔ {Dm}.',
          '{G} ↔ {Em}, {D} ↔ {Bm}, {F} ↔ {Dm}.',
        ),
      ],
    },
    {
      id: 'blues',
      level: 2,
      title: t('La gamme blues', 'The blues scale'),
      cards: [
        {
          kind: 'ladder',
          root: 'A',
          scale: true,
          title: t('Une note en plus', 'One extra note'),
          text: t('La « blue note » : la ♭5.', 'The “blue note”: the ♭5.'),
          variants: [
            { label: t('Penta', 'Penta'), iv: PENTA_MIN },
            { label: t('Blues', 'Blues'), iv: BLUES },
          ],
        },
        {
          kind: 'neck',
          root: 'A',
          iv: BLUES,
          frets: 8,
          from: 5,
          title: t('Sur la boîte', 'On the box'),
          text: t('Passe sur la ♭5 sans t’y arrêter.', 'Pass through the ♭5, do not rest on it.'),
        },
        ear('scale', [opt('penta', t('Penta mineure', 'Minor penta'), PENTA_MIN), opt('blues', t('Blues', 'Blues'), BLUES)]),
        recap('Penta + ♭5', 'Penta + ♭5', 'La note qui pleure, toujours en passant.', 'The crying note, always in passing.'),
      ],
    },
    {
      id: 'harmonique',
      level: 3,
      title: t('La mineure harmonique', 'The harmonic minor'),
      cards: [
        {
          kind: 'ladder',
          root: 'A',
          scale: true,
          title: t('La 7 remonte', 'The 7 goes back up'),
          text: t('Un grand saut d’un ton et demi : couleur d’Orient.', 'A big step and a half: an eastern colour.'),
          variants: [
            { label: t('Naturelle', 'Natural'), iv: MINOR },
            { label: t('Harmonique', 'Harmonic'), iv: HARMONIC },
          ],
        },
        {
          kind: 'prog',
          keys: ['A', 'E', 'D'],
          mode: 'minor',
          title: t('Pourquoi ?', 'Why?'),
          text: t('Elle donne un V majeur, qui ramène fort au i.', 'It gives a major V that pulls hard back to i.'),
          steps: [{ degree: 0 }, { degree: 4, type: 'dominant7' }, { degree: 0 }],
        },
        ear('scale', [opt('nat', t('Naturelle', 'Natural'), MINOR), opt('harm', t('Harmonique', 'Harmonic'), HARMONIC)]),
        build([['A', HARMONIC, t('{A} mineur harmonique', '{A} harmonic minor')]]),
        recap('Mineure avec 7 majeure', 'Minor with a major 7', 'Flamenco, classique, metal.', 'Flamenco, classical, metal.'),
      ],
    },
    {
      id: 'dorien-mixolydien',
      level: 3,
      title: t('Dorien et mixolydien', 'Dorian and Mixolydian'),
      cards: [
        {
          kind: 'ladder',
          root: 'D',
          scale: true,
          title: t('Dorien : mineur lumineux', 'Dorian: a bright minor'),
          text: t('La mineure avec une 6 majeure.', 'Natural minor with a major 6.'),
          variants: [
            { label: minor, iv: MINOR },
            { label: t('Dorien', 'Dorian'), iv: DORIAN },
          ],
        },
        {
          kind: 'ladder',
          root: 'G',
          scale: true,
          title: t('Mixolydien : majeur blues', 'Mixolydian: bluesy major'),
          text: t('La majeure avec une ♭7.', 'Major with a ♭7.'),
          variants: [
            { label: major, iv: MAJOR },
            { label: t('Mixolydien', 'Mixolydian'), iv: MIXO },
          ],
        },
        ear('scale', [
          opt('maj', major, MAJOR),
          opt('mixo', t('Mixolydien', 'Mixolydian'), MIXO),
          opt('dor', t('Dorien', 'Dorian'), DORIAN),
        ]),
        recap(
          'Dorien ♮6 · mixo ♭7',
          'Dorian ♮6 · Mixo ♭7',
          'Deux modes qu’on entend partout en rock et en funk.',
          'Two modes you hear everywhere in rock and funk.',
        ),
      ],
    },
    {
      id: 'modes',
      level: 3,
      title: t('Lydien, phrygien, locrien', 'Lydian, Phrygian, Locrian'),
      cards: [
        {
          kind: 'listen',
          title: t('Trois couleurs fortes', 'Three strong colours'),
          sounds: [
            snd(t('Lydien : rêveur', 'Lydian: dreamy'), LYDIAN, 'scale', 'C'),
            snd(t('Phrygien : espagnol', 'Phrygian: Spanish'), PHRYGIAN, 'scale', 'E'),
            snd(t('Locrien : instable', 'Locrian: unstable'), LOCRIAN, 'scale', 'B'),
          ],
        },
        {
          kind: 'tips',
          title: t('Les 7 modes d’un coup', 'All 7 modes at once'),
          tips: [
            t('Une gamme majeure, 7 points de départ.', 'One major scale, 7 starting notes.'),
            t('Ionien, dorien, phrygien, lydien.', 'Ionian, Dorian, Phrygian, Lydian.'),
            t('Mixolydien, éolien, locrien.', 'Mixolydian, Aeolian, Locrian.'),
          ],
        },
        ear('scale', [
          opt('lyd', t('Lydien', 'Lydian'), LYDIAN),
          opt('phr', t('Phrygien', 'Phrygian'), PHRYGIAN),
          opt('maj', major, MAJOR),
        ]),
        build([['F', LYDIAN, t('{F} lydien', '{F} Lydian')]]),
        recap(
          '♯4 · ♭2 · ♭5',
          '♯4 · ♭2 · ♭5',
          'Lydien, phrygien, locrien : chacun sa note signature.',
          'Lydian, Phrygian, Locrian: each has its signature note.',
        ),
      ],
    },
  ],
};
