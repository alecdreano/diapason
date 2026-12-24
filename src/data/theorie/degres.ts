import { build, ear, opt, recap, t } from './helpers';
import type { Card, EarOption, ProgressionStep, Text, TheoryCourse } from './types';

const KEYS = ['C', 'G', 'D', 'A', 'E'];
const prog = (
  title: Text,
  text: Text,
  steps: readonly ProgressionStep[],
  extra: { keys?: string[]; mode?: 'major' | 'minor' } = {},
): Card => ({
  kind: 'prog',
  title,
  text,
  steps,
  keys: extra.keys ?? KEYS,
  ...(extra.mode ? { mode: extra.mode } : {}),
});
const d = (...degrees: number[]): ProgressionStep[] => degrees.map((degree) => ({ degree }));

const roman = ['I', 'ii', 'iii', 'IV', 'V', 'vi'];
const deg = (n: number): EarOption => opt(roman[n]!, t(roman[n]!, roman[n]!), ['P1'], n);

export const DEGRES: TheoryCourse = {
  id: 'degres',
  title: t('Les degrés', 'Degrees'),
  blurb: t(
    'Penser en chiffres : comprendre et transposer n’importe quelle chanson.',
    'Think in numbers: understand and transpose any song.',
  ),
  lessons: [
    {
      id: 'numeroter',
      level: 1,
      title: t('Numéroter la gamme', 'Numbering the scale'),
      cards: [
        {
          kind: 'ladder',
          root: 'C',
          scale: true,
          title: t('Chaque note a un rang', 'Every note has a rank'),
          text: t('1, 2, 3… jusqu’à 7.', '1, 2, 3… up to 7.'),
          variants: [{ iv: ['P1', 'M2', 'M3', 'P4', 'P5', 'M6', 'M7'] }],
        },
        {
          kind: 'find',
          title: t('Trouve le degré', 'Find the degree'),
          text: t('Le 5e degré est une quinte au-dessus du 1er.', 'The 5th degree is a fifth above the 1st.'),
          targets: [
            { root: 'C', iv: 'P5' },
            { root: 'G', iv: 'P4' },
            { root: 'D', iv: 'M3' },
          ],
        },
        recap(
          'Le rang, pas le nom',
          'The rank, not the name',
          '« La 5e note » veut dire la même chose dans toutes les tonalités.',
          '“The 5th note” means the same in every key.',
        ),
      ],
    },
    {
      id: 'accords-de-la-gamme',
      level: 2,
      title: t('Les 7 accords de la gamme', 'The 7 chords of the scale'),
      cards: [
        prog(
          t('Un accord par note', 'One chord per note'),
          t('Empile une note sur deux à partir de chaque degré.', 'Stack every other note from each degree.'),
          d(0, 1, 2, 3, 4, 5, 6),
        ),
        {
          kind: 'tips',
          title: t('L’ordre à retenir', 'The order to remember'),
          tips: [
            t('I, IV, V : majeurs (en majuscules).', 'I, IV, V: major (upper case).'),
            t('ii, iii, vi : mineurs (en minuscules).', 'ii, iii, vi: minor (lower case).'),
            t('vii° : diminué, plus rare.', 'vii°: diminished, rarer.'),
          ],
        },
        build([
          ['D', ['P1', 'm3', 'P5'], t('Le ii en {C}', 'The ii chord in {C}')],
          ['E', ['P1', 'm3', 'P5'], t('Le vi en {G}', 'The vi chord in {G}')],
        ]),
        recap(
          'M m m M M m °',
          'M m m M M m °',
          'Le même dessin dans toutes les tonalités majeures.',
          'The same pattern in every major key.',
        ),
      ],
    },
    {
      id: 'fonctions',
      level: 2,
      title: t('Repos, mouvement, tension', 'Rest, movement, tension'),
      cards: [
        prog(
          t('Trois rôles', 'Three roles'),
          t('I : chez soi. IV : on part. V : on veut rentrer.', 'I: home. IV: leaving. V: wanting back.'),
          d(0, 3, 4, 0),
        ),
        {
          kind: 'tips',
          title: t('La famille', 'The families'),
          tips: [
            t('Repos : I, vi, iii.', 'Rest: I, vi, iii.'),
            t('Mouvement : IV, ii.', 'Movement: IV, ii.'),
            t('Tension : V, vii°.', 'Tension: V, vii°.'),
          ],
        },
        ear('degree', [deg(0), deg(3), deg(4)]),
        recap(
          'Repos → mouvement → tension',
          'Rest → movement → tension',
          'Puis retour au repos : toute une chanson.',
          'Then back to rest: a whole song.',
        ),
      ],
    },
    {
      id: 'un-quatre-cinq',
      level: 1,
      title: t('I – IV – V', 'I – IV – V'),
      cards: [
        prog(
          t('Trois accords', 'Three chords'),
          t('Folk, rock, blues. Change de tonalité.', 'Folk, rock, blues. Change the key.'),
          d(0, 3, 4, 0),
        ),
        {
          kind: 'neck',
          root: 'G',
          iv: ['P1', 'P4', 'P5'],
          show: 'note',
          title: t('La forme sur le manche', 'The shape on the neck'),
          text: t('Sur les cordes graves, les trois basses se touchent.', 'On the low strings, the three roots sit together.'),
        },
        ear('degree', [deg(0), deg(3), deg(4)]),
        {
          kind: 'practice',
          title: t('À toi de jouer', 'Your turn'),
          steps: [
            t('Choisis une tonalité.', 'Pick a key.'),
            t('Joue I, IV, V, I : quatre temps chacun.', 'Play I, IV, V, I: four beats each.'),
          ],
          goal: t('Sans t’arrêter entre les accords.', 'No stopping between chords.'),
          seconds: 60,
        },
        recap('I · IV · V', 'I · IV · V', 'Des milliers de chansons tiennent là-dedans.', 'Thousands of songs fit in there.'),
      ],
    },
    {
      id: 'pop',
      level: 2,
      title: t('I – V – vi – IV', 'I – V – vi – IV'),
      cards: [
        prog(
          t('La suite pop', 'The pop progression'),
          t('Tu l’as déjà entendue cent fois.', 'You have heard it a hundred times.'),
          d(0, 4, 5, 3),
        ),
        prog(
          t('Commencer ailleurs', 'Start elsewhere'),
          t('En partant du vi : tout devient mélancolique.', 'Starting on vi: everything turns wistful.'),
          d(5, 3, 0, 4),
        ),
        prog(t('Années 50', 'The 1950s'), t('I – vi – IV – V : le doo-wop.', 'I – vi – IV – V: doo-wop.'), d(0, 5, 3, 4)),
        ear('degree', [deg(0), deg(3), deg(4), deg(5)]),
        recap(
          '4 accords, 1000 chansons',
          '4 chords, 1000 songs',
          'L’ordre change l’humeur, pas les notes.',
          'The order changes the mood, not the notes.',
        ),
      ],
    },
    {
      id: 'deux-cinq-un',
      level: 2,
      title: t('ii – V – I', 'ii – V – I'),
      cards: [
        {
          ...(prog(t('L’enchaînement du jazz', 'The jazz move'), t('En accords de septième.', 'With seventh chords.'), [
            { degree: 1 },
            { degree: 4 },
            { degree: 0 },
          ]) as Extract<Card, { kind: 'prog' }>),
          sevenths: true,
        },
        {
          kind: 'shapes',
          title: t('En {C}', 'In {C}'),
          shapes: [
            { root: 'D', type: 'minor7' },
            { root: 'G', type: 'dominant7' },
            { root: 'C', type: 'major7' },
          ],
        },
        ear('degree', [deg(0), deg(1), deg(4)]),
        recap('ii → V → I', 'ii → V → I', 'La fondamentale descend de quinte en quinte.', 'The root falls by fifths.'),
      ],
    },
    {
      id: 'mineur',
      level: 3,
      title: t('Les degrés en mineur', 'Degrees in minor'),
      cards: [
        prog(
          t('Les 7 accords mineurs', 'The 7 chords in minor'),
          t('Même méthode, sur la gamme mineure.', 'Same method, on the minor scale.'),
          d(0, 1, 2, 3, 4, 5, 6),
          {
            keys: ['A', 'E', 'D'],
            mode: 'minor',
          },
        ),
        prog(t('i – VI – III – VII', 'i – VI – III – VII'), t('Ample et dramatique.', 'Wide and dramatic.'), d(0, 5, 2, 6), {
          keys: ['A', 'E', 'D'],
          mode: 'minor',
        }),
        prog(
          t('La cadence andalouse', 'The Andalusian cadence'),
          t('Le V devient majeur.', 'The V turns major.'),
          [...d(0, 6, 5), { degree: 4, type: 'major' }],
          {
            keys: ['A', 'E', 'D'],
            mode: 'minor',
          },
        ),
        build([['E', ['P1', 'M3', 'P5'], t('Le V majeur de {Am}', 'The major V of {Am}')]]),
        recap(
          'i ii° III iv v VI VII',
          'i ii° III iv v VI VII',
          'Les mêmes accords que la relative majeure, autre maison.',
          'Same chords as the relative major, different home.',
        ),
      ],
    },
    {
      id: 'transposer',
      level: 2,
      title: t('Transposer', 'Transposing'),
      cards: [
        prog(
          t('Les chiffres ne bougent pas', 'The numbers stay put'),
          t('Change de tonalité : I – V – vi – IV reste I – V – vi – IV.', 'Change key: I – V – vi – IV stays I – V – vi – IV.'),
          d(0, 4, 5, 3),
          {
            keys: ['C', 'D', 'E', 'F', 'G', 'A'],
          },
        ),
        {
          kind: 'tips',
          title: t('En 3 gestes', 'In 3 steps'),
          tips: [
            t('Traduis la chanson en degrés.', 'Turn the song into degrees.'),
            t('Choisis la tonalité qui convient à ta voix.', 'Choose the key that suits your voice.'),
            t('Retraduis en accords, ou pose un capo.', 'Turn them back into chords, or use a capo.'),
          ],
        },
        build([
          ['A', ['P1', 'M3', 'P5'], t('Le V en {D}', 'The V chord in {D}')],
          ['B', ['P1', 'm3', 'P5'], t('Le vi en {D}', 'The vi chord in {D}')],
        ]),
        recap(
          'Degrés d’abord',
          'Degrees first',
          'Une chanson apprise en degrés se joue partout.',
          'A song learnt in degrees plays in any key.',
        ),
      ],
    },
    {
      id: 'emprunts',
      level: 3,
      title: t('Les accords empruntés', 'Borrowed chords'),
      cards: [
        prog(t('♭VII : le rock', '♭VII: rock'), t('Un accord venu d’à côté.', 'A chord from next door.'), [
          { degree: 0 },
          { degree: 6, flat: true, type: 'major' },
          { degree: 3 },
          { degree: 0 },
        ]),
        prog(t('iv : la nostalgie', 'iv: nostalgia'), t('Le IV devient mineur avant de rentrer.', 'The IV turns minor on the way home.'), [
          { degree: 0 },
          { degree: 3 },
          { degree: 3, type: 'minor' },
          { degree: 0 },
        ]),
        prog(t('II7 : l’élan', 'II7: the push'), t('Il propulse vers le V.', 'It drives towards the V.'), [
          { degree: 0 },
          { degree: 1, type: 'dominant7' },
          { degree: 4 },
          { degree: 0 },
        ]),
        build([['Bb', ['P1', 'M3', 'P5'], t('Le ♭VII en {C}', 'The ♭VII in {C}')]]),
        recap(
          'Une couleur, puis retour',
          'A splash of colour, then home',
          'Hors de la gamme, mais jamais par hasard.',
          'Outside the scale, but never by chance.',
        ),
      ],
    },
  ],
};
