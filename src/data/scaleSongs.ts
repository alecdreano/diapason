/**
 * Des morceaux très connus où chaque gamme (ou mode) s'entend vraiment.
 *
 * Ce sont des IDENTIFICATIONS (« le morceau joue sur cette gamme »), pas des transcriptions :
 * ni paroles, ni riff note à note. Quand l'analyse est discutée, la note `what` le dit.
 * Les tonalités sont celles des enregistrements d'origine ; les degrés sont en chiffres romains
 * (minuscule = accord mineur), relatifs à la tonique indiquée.
 * Un `songId` renvoie vers la grille complète du module Morceaux ; s'il n'existe pas (ou plus), l'interface
 * n'affiche simplement pas le lien (aucune erreur).
 */
import type { L10n } from '@/i18n/locale';
import type { ScaleId } from '@/theory';

export interface ScaleSongExample {
  /** Titre (nom propre : une chaîne, sauf titre traduit usuellement). */
  title: string | L10n;
  artist: string | L10n;
  /** Année de l'enregistrement (ou de la création pour une pièce classique ou traditionnelle). */
  year: number | null;
  key: {
    /** Tonique en notation anglaise (« A », « F# »), lisible par `parseNote`. Absente si elle varie selon les versions. */
    tonic?: string;
    /** « mineur pentatonique », « dorien »… */
    label: L10n;
  };
  /** Progression de degrés caractéristique, en chiffres romains. */
  degrees?: readonly string[];
  /** Une phrase d'explication (originale), avec les réserves éventuelles. */
  what: L10n;
  /** Id d'un morceau de `songs.ts` pour renvoyer vers sa grille. */
  songId?: string;
}

export interface ScaleSongs {
  /** Mot honnête sur la gamme elle-même (rareté, ambiguïté…). */
  caveat?: L10n;
  examples: readonly ScaleSongExample[];
}

export const SCALE_SONGS: Record<ScaleId, ScaleSongs> = {
  pentatonicMinor: {
    examples: [
      {
        title: 'Stairway to Heaven (solo)',
        artist: 'Led Zeppelin',
        year: 1971,
        key: { tonic: 'A', label: { fr: 'mineur pentatonique', en: 'minor pentatonic' } },
        what: {
          fr: 'Le solo s’ouvre sur une phrase bluesy qui reste dans la pentatonique mineure de La, avec quelques notes de passage de la mineure naturelle ; c’est une boîte 1 à la frette 5.',
          en: 'The solo opens with a bluesy phrase that stays in the A minor pentatonic, with a few passing notes from natural minor; it is box 1 at the 5th fret.',
        },
      },
      {
        title: 'Back in Black',
        artist: 'AC/DC',
        year: 1980,
        key: { tonic: 'E', label: { fr: 'mineur pentatonique', en: 'minor pentatonic' } },
        degrees: ['I', '♭VII', 'IV'],
        what: {
          fr: 'Riff et solos de rock pur : les notes viennent presque toutes de la pentatonique mineure de Mi, posée sur des accords majeurs (ce mélange est typique du rock).',
          en: 'Pure rock riff and solos: nearly every note comes from the E minor pentatonic, played over major chords (a blend typical of rock).',
        },
      },
    ],
  },
  pentatonicMajor: {
    examples: [
      {
        title: 'My Girl',
        artist: 'The Temptations',
        year: 1964,
        key: { tonic: 'C', label: { fr: 'majeur pentatonique', en: 'major pentatonic' } },
        what: {
          fr: 'La célèbre ligne de guitare d’introduction est une petite phrase de pentatonique majeure de Do : cinq notes, aucune dissonance, un son tout de suite joyeux.',
          en: 'The famous guitar intro line is a short phrase in the C major pentatonic: five notes, no dissonance, an instantly happy sound.',
        },
      },
      {
        title: 'Brown Eyed Girl',
        artist: 'Van Morrison',
        year: 1967,
        key: { tonic: 'G', label: { fr: 'majeur pentatonique', en: 'major pentatonic' } },
        degrees: ['I', 'IV', 'I', 'V'],
        what: {
          fr: 'Le riff d’introduction puise surtout dans la pentatonique majeure de Sol, sur la grille I – IV – I – V du couplet.',
          en: 'The intro riff draws mostly on the G major pentatonic, over the I – IV – I – V progression of the verse.',
        },
        songId: 'brown-eyed-girl',
      },
    ],
  },
  major: {
    examples: [
      {
        title: 'Let It Be',
        artist: 'The Beatles',
        year: 1970,
        key: { tonic: 'C', label: { fr: 'majeur', en: 'major' } },
        degrees: ['I', 'V', 'vi', 'IV'],
        what: {
          fr: 'Les quatre accords sont ceux de la gamme de Do majeur, sans aucune note étrangère : la progression la plus répandue de la pop.',
          en: 'All four chords come from the C major scale, with no foreign notes: the most common progression in pop.',
        },
        songId: 'let-it-be',
      },
      {
        title: { fr: 'Ode à la joie', en: 'Ode to Joy' },
        artist: { fr: 'Beethoven (9ᵉ symphonie)', en: 'Beethoven (9th Symphony)' },
        year: 1824,
        key: { tonic: 'D', label: { fr: 'majeur', en: 'major' } },
        what: {
          fr: 'Le thème avance presque uniquement par degrés conjoints : on entend la gamme majeure monter et descendre, presque telle quelle.',
          en: 'The theme moves almost entirely by step: you can hear the major scale going up and down, almost as it stands.',
        },
      },
    ],
  },
  naturalMinor: {
    examples: [
      {
        title: 'Zombie',
        artist: 'The Cranberries',
        year: 1994,
        key: { tonic: 'E', label: { fr: 'mineur naturel', en: 'natural minor' } },
        degrees: ['i', '♭VI', '♭III', '♭VII'],
        what: {
          fr: 'Em – C – G – D : les accords sont ceux de la gamme de Mi mineur naturel, avec les trois accords majeurs ♭VI, ♭III et ♭VII qui font le son « mineur épique ».',
          en: 'Em – C – G – D: the chords come from the E natural minor scale, with the three major chords ♭VI, ♭III and ♭VII giving that “epic minor” sound.',
        },
        songId: 'zombie',
      },
      {
        title: 'Losing My Religion',
        artist: 'R.E.M.',
        year: 1991,
        key: { tonic: 'A', label: { fr: 'mineur naturel', en: 'natural minor' } },
        degrees: ['i', 'v', '♭VII'],
        what: {
          fr: 'Le thème tourne sur La mineur avec un v mineur (Mi mineur), signature du mineur naturel : en mineur harmonique, cet accord serait majeur.',
          en: 'The theme circles around A minor with a minor v chord (E minor), the signature of natural minor: in harmonic minor, that chord would be major.',
        },
      },
    ],
  },
  blues: {
    examples: [
      {
        title: 'Smoke on the Water (riff)',
        artist: 'Deep Purple',
        year: 1972,
        key: { tonic: 'G', label: { fr: 'blues', en: 'blues' } },
        what: {
          fr: 'Le riff le plus célèbre du rock est joué sur la gamme blues de Sol : écoute la « note bleue » (♭5) qui s’intercale entre la quarte et la quinte.',
          en: 'Rock’s most famous riff is played on the G blues scale: listen for the “blue note” (♭5) slipping in between the fourth and the fifth.',
        },
      },
      {
        title: 'Johnny B. Goode',
        artist: 'Chuck Berry',
        year: 1958,
        key: { tonic: 'B♭', label: { fr: 'blues (12 mesures)', en: 'blues (12 bars)' } },
        degrees: ['I', 'I', 'I', 'I', 'IV', 'IV', 'I', 'I', 'V', 'IV', 'I', 'I'],
        what: {
          fr: 'Un blues de 12 mesures en Si♭ : les accords suivent la grille I – IV – V, et les phrases de guitare piochent dans la gamme blues.',
          en: 'A 12-bar blues in B♭: the chords follow the I – IV – V pattern, and the guitar phrases dip into the blues scale.',
        },
      },
    ],
  },
  dorian: {
    examples: [
      {
        title: 'Oye Como Va',
        artist: { fr: 'Santana (d’après Tito Puente)', en: 'Santana (after Tito Puente)' },
        year: 1970,
        key: { tonic: 'A', label: { fr: 'dorien', en: 'Dorian' } },
        degrees: ['i7', 'IV7'],
        what: {
          fr: 'Deux accords seulement, La mineur 7 et Ré 7 : le Ré majeur (sixte majeure du mode) est la couleur dorienne par excellence.',
          en: 'Just two chords, A minor 7 and D7: the major D chord (the mode’s major sixth) is the Dorian colour par excellence.',
        },
      },
      {
        title: 'So What',
        artist: 'Miles Davis',
        year: 1959,
        key: { tonic: 'D', label: { fr: 'dorien', en: 'Dorian' } },
        what: {
          fr: 'Tout le morceau est sur Ré dorien, puis une section un demi-ton plus haut (Mi♭ dorien) : le mode de jazz modal par excellence.',
          en: 'The whole tune is on D Dorian, then a section a semitone higher (E♭ Dorian): the modal jazz mode par excellence.',
        },
      },
      {
        title: 'Scarborough Fair',
        artist: {
          fr: 'chanson traditionnelle (reprise par Simon & Garfunkel, 1966)',
          en: 'traditional song (covered by Simon & Garfunkel, 1966)',
        },
        year: null,
        key: {
          label: { fr: 'dorien (tonalité variable selon les versions)', en: 'Dorian (key varies between versions)' },
        },
        what: {
          fr: 'La mélodie est une ballade en mode dorien : la sixte majeure garde le mineur lumineux au lieu de le rendre sombre.',
          en: 'The melody is a ballad in Dorian mode: the major sixth keeps the minor sound bright instead of making it dark.',
        },
      },
    ],
  },
  phrygian: {
    caveat: {
      fr: 'Le phrygien « pur » est rare dans la pop : on l’entend surtout dans le flamenco et la cadence andalouse, où l’accord de tonique est souvent majeur.',
      en: 'Pure Phrygian is rare in pop: you mostly hear it in flamenco and the Andalusian cadence, where the tonic chord is often major.',
    },
    examples: [
      {
        title: 'Entre dos aguas',
        artist: 'Paco de Lucía',
        year: 1973,
        key: {
          tonic: 'A',
          label: { fr: 'cadence andalouse (mode phrygien de Mi)', en: 'Andalusian cadence (E Phrygian mode)' },
        },
        degrees: ['i', '♭VII', '♭VI', 'V'],
        what: {
          fr: 'La cadence andalouse La m – Sol – Fa – Mi descend vers Mi : les notes sont celles de Mi phrygien, avec une seconde mineure Mi–Fa caractéristique. Le Mi final est un accord majeur (couleur « phrygien dominant »).',
          en: 'The Andalusian cadence Am – G – F – E descends to E: the notes are those of E Phrygian, with its characteristic minor second E–F. The final E is a major chord (the “Phrygian dominant” colour).',
        },
      },
      {
        title: 'Hit the Road Jack',
        artist: 'Ray Charles',
        year: 1961,
        key: { tonic: 'A', label: { fr: 'mineur, cadence andalouse', en: 'minor, Andalusian cadence' } },
        degrees: ['i', '♭VII', '♭VI', 'V'],
        what: {
          fr: 'La même descente Am – G – F – E donne le refrain de ce classique ; ici le morceau reste plus « mineur » que phrygien, mais c’est la même cadence.',
          en: 'The same Am – G – F – E descent drives the chorus of this classic; here the song sounds more “minor” than Phrygian, but it is the same cadence.',
        },
      },
    ],
  },
  lydian: {
    caveat: {
      fr: 'Les exemples lydiens sont surtout mélodiques ; en pop, il y en a peu et les analyses divergent parfois.',
      en: 'Lydian examples are mostly melodic; there are few in pop, and analyses sometimes differ.',
    },
    examples: [
      {
        title: { fr: 'Thème des Simpson', en: 'The Simpsons Theme' },
        artist: 'Danny Elfman',
        year: 1989,
        key: { tonic: 'C', label: { fr: 'lydien', en: 'Lydian' } },
        what: {
          fr: 'Les premières notes de la mélodie contiennent la quarte augmentée (Fa♯ sur Do), qui donne ce côté rêveur et ensoleillé. Quelques analystes y entendent aussi une septième mineure : le lydien est la lecture la plus courante.',
          en: 'The first notes of the melody contain the raised fourth (F♯ over C), which gives that dreamy, sunny quality. Some analysts also hear a flat seventh: Lydian is the most common reading.',
        },
      },
    ],
  },
  mixolydian: {
    examples: [
      {
        title: 'Louie Louie',
        artist: 'Richard Berry / The Kingsmen',
        year: 1963,
        key: { tonic: 'A', label: { fr: 'mixolydien', en: 'Mixolydian' } },
        degrees: ['I', 'IV', 'v', 'IV'],
        what: {
          fr: 'La – Ré – Mi mineur – Ré : le Mi mineur contient la septième mineure (Sol) de La mixolydien, une marque de ce mode.',
          en: 'A – D – E minor – D: the E minor chord contains the flat seventh (G) of A Mixolydian, a hallmark of this mode.',
        },
        songId: 'louie-louie',
      },
      {
        title: 'Sweet Home Alabama',
        artist: 'Lynyrd Skynyrd',
        year: 1974,
        key: { tonic: 'D', label: { fr: 'mixolydien (lecture courante)', en: 'Mixolydian (common reading)' } },
        degrees: ['I', '♭VII', 'IV'],
        what: {
          fr: 'Ré – Do – Sol : le Do majeur (♭VII) est l’accord mixolydien classique. Certains entendent plutôt Sol majeur (V – IV – I) ; les deux lectures sont défendables.',
          en: 'D – C – G: the C major chord (♭VII) is the classic Mixolydian chord. Some hear G major instead (V – IV – I); both readings are defensible.',
        },
      },
    ],
  },
  locrian: {
    caveat: {
      fr: 'Le locrien est quasiment absent de la musique populaire : son accord de tonique est diminué, donc instable. Il sert surtout comme gamme de passage sur l’accord de septième degré.',
      en: 'Locrian is almost absent from popular music: its tonic chord is diminished, hence unstable. It is mostly used as a passing scale over the chord on the seventh degree.',
    },
    examples: [
      {
        title: 'Army of Me',
        artist: 'Björk',
        year: 1995,
        key: { label: { fr: 'locrien (basse, tonique ambiguë)', en: 'Locrian (bass line, ambiguous tonic)' } },
        what: {
          fr: 'La ligne de basse est l’exemple le plus cité de mode locrien dans un titre connu, mais sa tonique est discutée : prends-le comme une illustration, pas comme une preuve.',
          en: 'The bass line is the most-cited example of Locrian in a well-known track, but its tonic is debated: take it as an illustration, not as proof.',
        },
      },
    ],
  },
  harmonicMinor: {
    examples: [
      {
        title: 'Hotel California',
        artist: 'Eagles',
        year: 1976,
        key: { tonic: 'B', label: { fr: 'mineur harmonique', en: 'harmonic minor' } },
        degrees: ['i', 'V7', '♭VII', 'IV', '♭VI', '♭III', 'iv', 'V7'],
        what: {
          fr: 'Dans la grille Si m – Fa♯7 – La – Mi – Sol – Ré – Mi m – Fa♯7, l’accord de Fa♯7 contient un La♯ : c’est la sensible de la mineure harmonique.',
          en: 'In the progression Bm – F♯7 – A – E – G – D – Em – F♯7, the F♯7 chord contains an A♯: the leading note of harmonic minor.',
        },
        songId: 'hotel-california',
      },
      {
        title: 'The House of the Rising Sun',
        artist: {
          fr: 'chanson traditionnelle (version The Animals, 1964)',
          en: 'traditional song (The Animals version, 1964)',
        },
        year: null,
        key: { tonic: 'A', label: { fr: 'mineur harmonique', en: 'harmonic minor' } },
        degrees: ['i', '♭III', 'IV', '♭VI', 'i', 'V'],
        what: {
          fr: 'Am – C – D – F – Am – E : l’accord de Mi majeur à la fin de chaque tour contient un Sol♯, la septième majeure caractéristique de la gamme harmonique.',
          en: 'Am – C – D – F – Am – E: the E major chord at the end of each round contains a G♯, the major seventh characteristic of the harmonic scale.',
        },
      },
    ],
  },
};
