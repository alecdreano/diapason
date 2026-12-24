import { build, ear, find, opt, recap, snd, t } from './helpers';
import type { Card, TheoryCourse } from './types';

const MAJ = t('Majeur', 'Major');
const MIN = t('Mineur', 'Minor');
const oMaj = opt('maj', MAJ, ['P1', 'M3', 'P5']);
const oMin = opt('min', MIN, ['P1', 'm3', 'P5']);
const o7 = opt('7', t('7', '7'), ['P1', 'M3', 'P5', 'm7']);
const oMaj7 = opt('maj7', t('maj7', 'maj7'), ['P1', 'M3', 'P5', 'M7']);
const oMin7 = opt('m7', t('m7', 'm7'), ['P1', 'm3', 'P5', 'm7']);

const practice = (steps: readonly [string, string][], goalFr: string, goalEn: string, seconds?: number): Card => ({
  kind: 'practice',
  title: t('À toi de jouer', 'Your turn'),
  text: t('Prends ta guitare.', 'Grab your guitar.'),
  steps: steps.map(([fr, en]) => t(fr, en)),
  goal: t(goalFr, goalEn),
  ...(seconds ? { seconds } : {}),
});

export const ACCORDS: TheoryCourse = {
  id: 'accords',
  title: t('Les accords', 'Chords'),
  blurb: t('De la triade aux renversements, barrés compris.', 'From the triad to inversions, barre chords included.'),
  lessons: [
    {
      id: 'triade',
      level: 1,
      title: t('La triade', 'The triad'),
      cards: [
        {
          kind: 'listen',
          title: t('Trois notes, pas moins', 'Three notes, no fewer'),
          text: t('Écoute-les arriver, puis sonner ensemble.', 'Hear them arrive, then ring together.'),
          sounds: [
            snd(t('Une par une', 'One by one'), ['P1', 'M3', 'P5'], 'melodic', 'C'),
            snd(t('L’accord', 'The chord'), ['P1', 'M3', 'P5'], 'chord', 'C'),
          ],
        },
        {
          kind: 'ladder',
          root: 'C',
          title: t('Une note sur deux', 'Every other note'),
          text: t('Fondamentale, tierce, quinte.', 'Root, third, fifth.'),
          variants: [{ iv: ['P1', 'M3', 'P5'] }],
        },
        {
          kind: 'shapes',
          title: t('Jusqu’à 6 cordes, 3 notes', 'Up to 6 strings, 3 notes'),
          text: t('La guitare les répète. Touche chaque corde.', 'The guitar repeats them. Tap each string.'),
          shapes: [
            { root: 'C', type: 'major' },
            { root: 'G', type: 'major' },
          ],
        },
        build([['C', ['P1', 'M3', 'P5'], t('La triade de {C}', 'The {C} triad')]]),
        recap('1 · 3 · 5', '1 · 3 · 5', 'Tout accord part de là.', 'Every chord starts here.'),
      ],
    },
    {
      id: 'majeur',
      level: 1,
      title: t('L’accord majeur', 'The major chord'),
      cards: [
        {
          kind: 'ladder',
          root: 'A',
          title: t('4 puis 3', '4 then 3'),
          text: t('Tierce majeure, puis tierce mineure.', 'Major third, then minor third.'),
          variants: [{ iv: ['P1', 'M3', 'P5'] }],
        },
        {
          kind: 'shapes',
          title: t('Les ouverts', 'Open shapes'),
          text: t('Cinq formes qui font des milliers de chansons.', 'Five shapes behind thousands of songs.'),
          shapes: ['C', 'A', 'G', 'E', 'D'].map((root) => ({ root, type: 'major' as const })),
        },
        build([
          ['G', ['P1', 'M3', 'P5'], t('{G} majeur', '{G} major')],
          ['D', ['P1', 'M3', 'P5'], t('{D} majeur', '{D} major')],
        ]),
        recap(
          'Majeur = 1 · 3 · 5',
          'Major = 1 · 3 · 5',
          'Lumineux, posé. On l’écrit juste avec sa note : {C}.',
          'Bright, settled. Written with just its note: {C}.',
        ),
      ],
    },
    {
      id: 'mineur',
      level: 1,
      title: t('L’accord mineur', 'The minor chord'),
      cards: [
        {
          kind: 'guess',
          title: t('Lequel est le plus sombre ?', 'Which one is darker?'),
          text: t('Écoute les deux, puis choisis.', 'Listen to both, then choose.'),
          sounds: [snd(MIN, ['P1', 'm3', 'P5']), snd(MAJ, ['P1', 'M3', 'P5'])],
          right: t('Oui ! C’est le mineur.', 'Yes! That is the minor one.'),
        },
        {
          kind: 'ladder',
          root: 'A',
          title: t('Une case change tout', 'One fret changes everything'),
          text: t('Seule la tierce bouge. Essaie.', 'Only the third moves. Try it.'),
          variants: [
            { label: MAJ, iv: ['P1', 'M3', 'P5'] },
            { label: MIN, iv: ['P1', 'm3', 'P5'] },
          ],
        },
        {
          kind: 'shapes',
          title: t('Tes 3 premiers mineurs', 'Your first 3 minor chords'),
          text: t('En bleu : la tierce, celle qui assombrit.', 'In blue: the third, the one that darkens.'),
          shapes: [
            { root: 'A', type: 'minor' },
            { root: 'E', type: 'minor' },
            { root: 'D', type: 'minor' },
          ],
        },
        ear('chord', [oMaj, oMin]),
        find([
          ['A', 'm3'],
          ['E', 'm3'],
          ['D', 'm3'],
        ]),
        recap(
          'Mineur = 1 · ♭3 · 5',
          'Minor = 1 · ♭3 · 5',
          'La tierce est un demi-ton plus bas que dans le majeur.',
          'The third sits one semitone lower than in a major chord.',
        ),
      ],
    },
    {
      id: 'barre',
      level: 1,
      title: t('Le barré : le geste', 'The barre: the technique'),
      cards: [
        {
          kind: 'shapes',
          title: t('Un doigt, toutes les cordes', 'One finger, all the strings'),
          text: t('L’index devient un sillet mobile.', 'Your index becomes a movable nut.'),
          shapes: [{ root: 'F', type: 'major' }],
        },
        {
          kind: 'tips',
          title: t('5 conseils', '5 tips'),
          tips: [
            t('Index collé à la frette, pas au milieu de la case.', 'Index right against the fret, not mid-space.'),
            t(
              'Roule-le un peu sur le côté : l’os appuie mieux que la pulpe.',
              'Roll it slightly on its side: bone presses better than flesh.',
            ),
            t('Pouce derrière le manche, face à l’index.', 'Thumb behind the neck, opposite your index.'),
            t('Tire avec le bras plutôt que de serrer la main.', 'Pull with your arm instead of squeezing your hand.'),
            t('Commence à la 5e case : c’est plus souple qu’à la 1re.', 'Start at the 5th fret: it is easier than the 1st.'),
          ],
        },
        {
          kind: 'tips',
          title: t('Une corde sonne mal ?', 'A string sounds dead?'),
          tips: [
            t('Joue les cordes une par une pour la trouver.', 'Play the strings one by one to find it.'),
            t(
              'Décale l’index d’un millimètre vers le haut ou le bas : un pli tombe sur la corde.',
              'Shift your index a millimetre up or down: a crease sits on the string.',
            ),
            t('Relâche dès que ça fait mal. Peu, mais tous les jours.', 'Let go as soon as it hurts. A little, every day.'),
          ],
        },
        practice(
          [
            ['Barre les 6 cordes à la 5e case, l’index seul.', 'Barre all 6 strings at the 5th fret, index only.'],
            ['Fais sonner corde par corde.', 'Ring each string in turn.'],
            ['Serre 5 secondes, relâche 5 secondes.', 'Press for 5 seconds, release for 5.'],
          ],
          'Les 6 cordes sonnent clair.',
          'All 6 strings ring clear.',
          60,
        ),
        recap('Près de la frette', 'Close to the fret', 'C’est la place qui compte, pas la force.', 'Placement matters, not strength.'),
      ],
    },
    {
      id: 'barre-mi',
      level: 2,
      title: t('Barrés forme de Mi', 'E-shape barre chords'),
      cards: [
        {
          kind: 'shapes',
          title: t('Un {Em} et un {E} qui glissent', '{E} and {Em} that slide'),
          text: t('Le barré remplace le sillet.', 'The barre replaces the nut.'),
          shapes: [
            { root: 'E', type: 'major' },
            { root: 'F', type: 'major', form: 'E' },
          ],
        },
        {
          kind: 'neck',
          root: 'F',
          iv: ['P1'],
          frets: 12,
          show: 'note',
          title: t('La corde 6 donne le nom', 'String 6 names the chord'),
          text: t('Frette 1 = {F}, 3 = {G}, 5 = {A}.', 'Fret 1 = {F}, 3 = {G}, 5 = {A}.'),
        },
        {
          kind: 'shapes',
          title: t('Majeur, mineur, 7', 'Major, minor, 7'),
          text: t('Lève un doigt pour changer de couleur.', 'Lift a finger to change colour.'),
          shapes: [
            { root: 'G', type: 'major', form: 'E' },
            { root: 'G', type: 'minor', form: 'E' },
            { root: 'G', type: 'dominant7', form: 'E' },
          ],
        },
        practice(
          [
            ['Joue {G} (3e case), puis {A} (5e), puis {G}.', 'Play {G} (3rd fret), then {A} (5th), then {G}.'],
            ['Glisse la main sans défaire la forme.', 'Slide your hand without breaking the shape.'],
            ['Descends vers {F} en dernier.', 'Go down to {F} last.'],
          ],
          '4 allers-retours propres en 1 minute.',
          '4 clean round trips in 1 minute.',
          60,
        ),
        recap('Forme de Mi', 'E shape', 'La note sur la corde 6 donne le nom de l’accord.', 'The note on string 6 names the chord.'),
      ],
    },
    {
      id: 'barre-la',
      level: 2,
      title: t('Barrés forme de La', 'A-shape barre chords'),
      cards: [
        {
          kind: 'shapes',
          title: t('Un {A} et un {Am} qui glissent', '{A} and {Am} that slide'),
          text: t('La fondamentale passe sur la corde 5.', 'The root moves to string 5.'),
          shapes: [
            { root: 'C', type: 'major', form: 'A' },
            { root: 'B', type: 'minor', form: 'A' },
          ],
        },
        {
          kind: 'tips',
          title: t('Le piège de l’annulaire', 'The ring-finger trap'),
          tips: [
            t('En majeur, l’annulaire peut barrer les cordes 4, 3 et 2.', 'In major, the ring finger can barre strings 4, 3 and 2.'),
            t('La corde 1 peut alors rester muette : c’est permis.', 'String 1 may then stay silent: that is fine.'),
            t('La corde 6 ne sonne pas : touche-la du bout de l’index.', 'String 6 must not ring: touch it with your index tip.'),
          ],
        },
        find([
          ['A', 'P4'],
          ['A', 'P5'],
          ['A', 'm3'],
        ]),
        practice(
          [
            [
              'Enchaîne {C} forme de La (3e case) et {G} forme de Mi (3e case).',
              'Switch between A-shape {C} and E-shape {G}, both at fret 3.',
            ],
            ['Garde l’index en place : seuls les autres doigts bougent.', 'Keep your index put: only the other fingers move.'],
          ],
          '10 changements propres.',
          '10 clean changes.',
          60,
        ),
        recap(
          'Mi ou La',
          'E or A',
          'Deux formes, et tous les accords sont à portée de main.',
          'Two shapes, and every chord is within reach.',
        ),
      ],
    },
    {
      id: 'power-sus',
      level: 2,
      title: t('Power chord, sus2, sus4', 'Power chords, sus2, sus4'),
      cards: [
        {
          kind: 'ladder',
          root: 'A',
          title: t('Sans tierce', 'No third'),
          text: t('Ni majeur ni mineur : le rock adore.', 'Neither major nor minor: rock loves it.'),
          variants: [
            { label: t('Power', 'Power'), iv: ['P1', 'P5'] },
            { label: t('sus2', 'sus2'), iv: ['P1', 'M2', 'P5'] },
            { label: t('sus4', 'sus4'), iv: ['P1', 'P4', 'P5'] },
          ],
        },
        {
          kind: 'shapes',
          title: t('Deux doigts, trois doigts', 'Two fingers, three fingers'),
          shapes: [
            { root: 'G', type: 'power', form: 'E' },
            { root: 'D', type: 'sus2' },
            { root: 'D', type: 'sus4' },
          ],
        },
        ear('chord', [oMaj, opt('sus2', t('sus2', 'sus2'), ['P1', 'M2', 'P5']), opt('sus4', t('sus4', 'sus4'), ['P1', 'P4', 'P5'])]),
        recap(
          '5 · sus2 · sus4',
          '5 · sus2 · sus4',
          'La tierce disparaît, ou cède sa place à la 2 ou à la 4.',
          'The third goes, or gives its place to the 2 or the 4.',
        ),
      ],
    },
    {
      id: 'septieme',
      level: 2,
      title: t('L’accord 7', 'The 7 chord'),
      cards: [
        {
          kind: 'ladder',
          root: 'G',
          title: t('Une 4e note', 'A 4th note'),
          text: t('Un majeur plus une septième mineure.', 'A major chord plus a minor seventh.'),
          variants: [
            { label: MAJ, iv: ['P1', 'M3', 'P5'] },
            { label: t('7', '7'), iv: ['P1', 'M3', 'P5', 'm7'] },
          ],
        },
        {
          kind: 'shapes',
          title: t('Les 7 ouverts', 'Open 7 chords'),
          shapes: ['G', 'C', 'D', 'A', 'E', 'B'].map((root) => ({ root, type: 'dominant7' as const })),
        },
        {
          kind: 'prog',
          keys: ['C', 'G', 'D'],
          title: t('Il appelle la suite', 'It calls for what follows'),
          text: t('Écoute le V7 se résoudre sur le I.', 'Hear the V7 resolve to the I.'),
          steps: [{ degree: 4, type: 'dominant7' }, { degree: 0 }],
        },
        ear('chord', [oMaj, o7]),
        build([['G', ['P1', 'M3', 'P5', 'm7'], t('{G7}', '{G7}')]]),
        recap('7 = 1 · 3 · 5 · ♭7', '7 = 1 · 3 · 5 · ♭7', 'L’accord du blues et de la tension.', 'The chord of blues and tension.'),
      ],
    },
    {
      id: 'maj7-m7',
      level: 2,
      title: t('maj7 et m7', 'maj7 and m7'),
      cards: [
        {
          kind: 'ladder',
          root: 'C',
          title: t('Trois cousins', 'Three cousins'),
          text: t('Seules la tierce et la septième changent.', 'Only the third and the seventh change.'),
          variants: [
            { label: t('maj7', 'maj7'), iv: ['P1', 'M3', 'P5', 'M7'] },
            { label: t('7', '7'), iv: ['P1', 'M3', 'P5', 'm7'] },
            { label: t('m7', 'm7'), iv: ['P1', 'm3', 'P5', 'm7'] },
          ],
        },
        {
          kind: 'shapes',
          title: t('Doux et jazzy', 'Soft and jazzy'),
          shapes: [
            { root: 'C', type: 'major7' },
            { root: 'F', type: 'major7' },
            { root: 'A', type: 'minor7' },
            { root: 'E', type: 'minor7' },
          ],
        },
        ear('chord', [oMaj7, o7, oMin7]),
        build([
          ['C', ['P1', 'M3', 'P5', 'M7'], t('{Cmaj7}', '{Cmaj7}')],
          ['A', ['P1', 'm3', 'P5', 'm7'], t('{Am7}', '{Am7}')],
        ]),
        recap(
          'maj7 rêve · 7 tire · m7 coule',
          'maj7 dreams · 7 pulls · m7 flows',
          'Trois couleurs à reconnaître.',
          'Three colours to recognise.',
        ),
      ],
    },
    {
      id: 'six-add9',
      level: 2,
      title: t('6 et add9', '6 and add9'),
      cards: [
        {
          kind: 'ladder',
          root: 'C',
          title: t('Une note en plus', 'One extra note'),
          text: t('La 6 réchauffe, la 9 fait briller.', 'The 6 warms, the 9 sparkles.'),
          variants: [
            { label: t('6', '6'), iv: ['P1', 'M3', 'P5', 'M6'] },
            { label: t('add9', 'add9'), iv: ['P1', 'M3', 'P5', 'M9'] },
          ],
        },
        {
          kind: 'shapes',
          title: t('À essayer', 'Try them'),
          shapes: [
            { root: 'C', type: 'major6' },
            { root: 'C', type: 'add9' },
            { root: 'G', type: 'add9' },
            { root: 'A', type: 'minor6' },
          ],
        },
        ear('chord', [oMaj, opt('6', t('6', '6'), ['P1', 'M3', 'P5', 'M6']), opt('add9', t('add9', 'add9'), ['P1', 'M3', 'P5', 'M9'])]),
        recap('6 · add9', '6 · add9', '« add » : on ajoute la note sans la septième.', '“add”: the note is added without the seventh.'),
      ],
    },
    {
      id: 'diminue',
      level: 3,
      title: t('Diminué et demi-diminué', 'Diminished and half-diminished'),
      cards: [
        {
          kind: 'ladder',
          root: 'B',
          title: t('La quinte baisse', 'The fifth drops'),
          text: t('Deux tierces mineures : un accord inquiet.', 'Two minor thirds: an uneasy chord.'),
          variants: [
            { label: t('°', '°'), iv: ['P1', 'm3', 'd5'] },
            { label: t('m7♭5', 'm7♭5'), iv: ['P1', 'm3', 'd5', 'm7'] },
          ],
        },
        {
          kind: 'shapes',
          title: t('Les formes', 'The shapes'),
          shapes: [
            { root: 'B', type: 'diminished' },
            { root: 'B', type: 'halfDiminished' },
          ],
        },
        {
          kind: 'listen',
          title: t('Et l’augmenté ?', 'And augmented?'),
          text: t('L’inverse : la quinte monte. Il flotte.', 'The opposite: the fifth rises. It floats.'),
          sounds: [
            snd(t('Diminué', 'Diminished'), ['P1', 'm3', 'd5'], 'chord', 'C'),
            snd(t('Augmenté', 'Augmented'), ['P1', 'M3', 'A5'], 'chord', 'C'),
          ],
        },
        ear('chord', [
          oMin,
          opt('dim', t('Diminué', 'Diminished'), ['P1', 'm3', 'd5']),
          opt('aug', t('Augmenté', 'Augmented'), ['P1', 'M3', 'A5']),
        ]),
        recap(
          '° = 1 · ♭3 · ♭5',
          '° = 1 · ♭3 · ♭5',
          'Souvent de passage, entre deux accords stables.',
          'Often a passing chord between two stable ones.',
        ),
      ],
    },
    {
      id: 'neuvieme',
      level: 3,
      title: t('La neuvième et 7sus4', 'The ninth and 7sus4'),
      cards: [
        {
          kind: 'ladder',
          root: 'E',
          title: t('Le 9 du funk', 'The funk 9'),
          text: t('Un accord 7, plus la neuvième.', 'A 7 chord, plus the ninth.'),
          variants: [
            { label: t('7', '7'), iv: ['P1', 'M3', 'P5', 'm7'] },
            { label: t('9', '9'), iv: ['P1', 'M3', 'P5', 'm7', 'M9'] },
          ],
        },
        {
          kind: 'shapes',
          title: t('À jouer', 'To play'),
          shapes: [
            { root: 'G', type: 'dominant9' },
            { root: 'A', type: 'sus7' },
            { root: 'E', type: 'sus7' },
          ],
        },
        ear('chord', [
          o7,
          opt('9', t('9', '9'), ['P1', 'M3', 'P5', 'm7', 'M9']),
          opt('7sus4', t('7sus4', '7sus4'), ['P1', 'P4', 'P5', 'm7']),
        ]),
        recap(
          '9 = 7 + la 9',
          '9 = 7 + the 9',
          'Sur guitare, on laisse souvent tomber la quinte.',
          'On guitar, the fifth is often left out.',
        ),
      ],
    },
    {
      id: 'renversements',
      level: 3,
      title: t('Renversements et basse', 'Inversions and bass notes'),
      cards: [
        {
          kind: 'shapes',
          title: t('Même accord, autre basse', 'Same chord, other bass'),
          text: t('{C}/{E} : un {C} avec {E} en bas.', '{C}/{E}: a {C} with {E} at the bottom.'),
          shapes: [
            { root: 'C', type: 'major' },
            { root: 'C', type: 'major', name: '{C}/{E}', voicing: { frets: [0, 3, 2, 0, 1, 0], fingers: [null, 3, 2, null, 1, null] } },
            { root: 'C', type: 'major', name: '{C}/{G}', voicing: { frets: [3, 3, 2, 0, 1, 0], fingers: [3, 4, 2, null, 1, null] } },
          ],
        },
        {
          kind: 'shapes',
          title: t('La basse qui marche', 'The walking bass'),
          text: t('{C}, {G}/{B}, {Am} : la basse descend pas à pas.', '{C}, {G}/{B}, {Am}: the bass steps down.'),
          shapes: [
            { root: 'C', type: 'major' },
            {
              root: 'G',
              type: 'major',
              name: '{G}/{B}',
              voicing: { frets: [null, 2, 0, 0, 0, 3], fingers: [null, 1, null, null, null, 2] },
            },
            { root: 'A', type: 'minor' },
          ],
        },
        practice(
          [
            ['Joue {C}, {G}/{B}, {Am} en grattant.', 'Strum {C}, {G}/{B}, {Am}.'],
            ['Fais ressortir la basse à chaque changement.', 'Bring out the bass on every change.'],
          ],
          'On entend la basse descendre.',
          'You can hear the bass walk down.',
        ),
        recap('Accord/basse', 'Chord/bass', 'Après la barre : la note la plus grave.', 'After the slash: the lowest note.'),
      ],
    },
    {
      id: 'voicings',
      level: 3,
      title: t('Ouvrir, alléger, omettre', 'Spreading and trimming voicings'),
      cards: [
        {
          kind: 'shapes',
          title: t('Écarter les notes', 'Spread the notes'),
          text: t('Moins de cordes, plus d’air.', 'Fewer strings, more air.'),
          shapes: [
            { root: 'C', type: 'major' },
            {
              root: 'C',
              type: 'major',
              name: '{C}',
              voicing: { frets: [null, 3, null, 0, 1, 0], fingers: [null, 3, null, null, 1, null] },
            },
          ],
        },
        {
          kind: 'shapes',
          title: t('Le strict nécessaire', 'Just the essentials'),
          text: t('1, 3 et 7 suffisent : la quinte peut sortir.', '1, 3 and 7 are enough: the fifth can go.'),
          shapes: [
            { root: 'G', type: 'dominant7', voicing: { frets: [3, null, 3, 4, null, null], fingers: [1, null, 2, 3, null, null] } },
            { root: 'C', type: 'major7', voicing: { frets: [null, 3, 2, 4, null, null], fingers: [null, 2, 1, 3, null, null] } },
          ],
        },
        practice(
          [
            ['Joue les deux formes allégées aux doigts.', 'Fingerpick both slim shapes.'],
            ['Étouffe les cordes inutiles.', 'Mute the unused strings.'],
          ],
          'Seules les bonnes cordes sonnent.',
          'Only the right strings ring.',
        ),
        recap('La 3ce et la 7e d’abord', '3rd and 7th first', 'Ce sont elles qui disent la couleur.', 'They are what tells the colour.'),
      ],
    },
    {
      id: 'conduite',
      level: 3,
      title: t('La conduite des voix', 'Voice leading'),
      cards: [
        {
          kind: 'shapes',
          title: t('Bouger le moins possible', 'Move as little as possible'),
          text: t('4 accords sur 3 cordes, sans sauter.', '4 chords on 3 strings, no jumps.'),
          shapes: [
            { root: 'C', type: 'major', voicing: { frets: [null, null, null, 0, 1, 0], fingers: [null, null, null, null, 1, null] } },
            { root: 'A', type: 'minor', voicing: { frets: [null, null, null, 2, 1, 0], fingers: [null, null, null, 2, 1, null] } },
            { root: 'F', type: 'major', voicing: { frets: [null, null, null, 2, 1, 1], fingers: [null, null, null, 2, 1, 1] } },
            { root: 'G', type: 'major', voicing: { frets: [null, null, null, 4, 3, 3], fingers: [null, null, null, 2, 1, 1] } },
          ],
        },
        {
          kind: 'tips',
          title: t('La méthode', 'The method'),
          tips: [
            t('Garde les notes communes en place.', 'Keep shared notes where they are.'),
            t('Les autres vont à la note la plus proche.', 'Send the others to the nearest note.'),
            t('Choisis le renversement qui évite le saut.', 'Pick the inversion that avoids the jump.'),
          ],
        },
        practice(
          [
            ['Enchaîne les 4 formes sur les cordes 3, 2 et 1.', 'Play the 4 shapes on strings 3, 2 and 1.'],
            ['Repère quelle note reste d’un accord au suivant.', 'Spot which note stays from one chord to the next.'],
          ],
          'La suite coule sans trou.',
          'The sequence flows without gaps.',
        ),
        recap(
          'Le plus court chemin',
          'The shortest path',
          'C’est le secret des accompagnements élégants.',
          'It is the secret of elegant accompaniment.',
        ),
      ],
    },
  ],
};
