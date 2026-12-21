import type { L10n } from '@/i18n/locale';

/**
 * Chaînes YouTube pour apprendre la guitare (Les bases > Culture guitariste).
 * `url` est l'adresse officielle de la chaîne ; quand l'identifiant (@pseudo) n'a pas pu être confirmé, on garde
 * l'identifiant de chaîne (`/channel/UC…`) ou l'ancienne adresse (`/c/…`, `/user/…`), que YouTube redirige.
 * Les effectifs d'abonnés ne sont volontairement pas affichés (ils changent sans cesse).
 */
export interface Channel {
  id: string;
  name: string;
  url: string;
  lang: 'FR' | 'EN';
  level: L10n;
  blurb: L10n;
}

export interface ChannelGroup {
  id: string;
  title: L10n;
  goal: L10n;
  intro: L10n;
  channels: readonly Channel[];
}

const yt = (h: string) => `https://www.youtube.com/@${h}`;
const lvl = {
  beg: { fr: 'débutant', en: 'beginner' },
  begMid: { fr: 'débutant à intermédiaire', en: 'beginner to intermediate' },
  mid: { fr: 'intermédiaire', en: 'intermediate' },
  midAdv: { fr: 'intermédiaire à avancé', en: 'intermediate to advanced' },
  adv: { fr: 'avancé', en: 'advanced' },
  all: { fr: 'tous niveaux', en: 'all levels' },
} as const;

export const CHANNEL_GROUPS: readonly ChannelGroup[] = [
  {
    id: 'start',
    title: { fr: 'Pour bien démarrer', en: 'Getting started' },
    goal: { fr: 'Les grandes chaînes de cours pour débutants, en anglais.', en: 'The big beginner-lesson channels, in English.' },
    intro: {
      fr: 'Ces chaînes proposent un parcours complet ou des tutoriels de chansons faciles. Elles sont en anglais : active les sous-titres au besoin.',
      en: 'These channels offer a complete path or easy song tutorials.',
    },
    channels: [
      {
        id: 'justinguitar',
        name: 'JustinGuitar',
        url: yt('JustinGuitar'),
        lang: 'EN',
        level: lvl.begMid,
        blurb: {
          fr: 'Des cours gratuits organisés par « grades », très complets, avec un site compagnon : la référence pour un parcours débutant cohérent.',
          en: 'Free lessons organised in “grades”, very complete, with a companion website: the reference for a coherent beginner path.',
        },
      },
      {
        id: 'martymusic',
        name: 'Marty Music',
        url: yt('MartyMusic'),
        lang: 'EN',
        level: lvl.begMid,
        blurb: {
          fr: 'Des tutoriels de chansons très connues (pop, rock, folk) dans un ton accessible, plus des cours de technique.',
          en: 'Tutorials for well-known songs (pop, rock, folk) in an approachable tone, plus technique lessons.',
        },
      },
      {
        id: 'andyguitar',
        name: 'Andy Guitar',
        url: 'https://www.youtube.com/channel/UC9cvVvlvr-qBssphm1EdYGQ',
        lang: 'EN',
        level: lvl.begMid,
        blurb: {
          fr: 'Des cours pas à pas et des chansons faciles, très orientés « premier morceau ».',
          en: 'Step-by-step lessons and easy songs, very focused on your first song.',
        },
      },
      {
        id: 'pauldavids',
        name: 'Paul Davids',
        url: yt('PaulDavids'),
        lang: 'EN',
        level: lvl.mid,
        blurb: {
          fr: 'Des leçons très soignées sur l’acoustique et l’électrique, avec de la théorie intégrée au jeu.',
          en: 'Well-produced lessons on acoustic and electric guitar, with theory built into the playing.',
        },
      },
      {
        id: 'guitarzoom',
        name: 'GuitarZoom (Steve Stine)',
        url: yt('guitarzoom'),
        lang: 'EN',
        level: lvl.all,
        blurb: {
          fr: 'Cours gratuits pour débutants, accords, fingerstyle, théorie et « dans le style de… ».',
          en: 'Free beginner course, chords, fingerstyle, theory and “in the style of…” lessons.',
        },
      },
      {
        id: 'truefire',
        name: 'TrueFire',
        url: yt('TrueFireTV'),
        lang: 'EN',
        level: lvl.all,
        blurb: {
          fr: 'Extraits gratuits de cours de nombreux pédagogues (blues, country, jazz, fingerstyle) : pratique pour goûter à un style.',
          en: 'Free excerpts of courses by many teachers (blues, country, jazz, fingerstyle): handy to taste a style.',
        },
      },
    ],
  },
  {
    id: 'french',
    title: { fr: 'En français', en: 'In French' },
    goal: {
      fr: 'Les chaînes francophones pour apprendre sans sous-titres.',
      en: 'French-language channels for learning without subtitles.',
    },
    intro: {
      fr: 'Des cours gratuits en français, du débutant à l’intermédiaire, souvent adossés à un site avec tablatures.',
      en: 'Free lessons in French, from beginner to intermediate, often backed by a website with tabs.',
    },
    channels: [
      {
        id: 'hguitare',
        name: 'HGuitare',
        url: yt('HguitareCoursdeguitareenligne'),
        lang: 'FR',
        level: lvl.begMid,
        blurb: {
          fr: 'Un parcours organisé par niveau, tous styles, avec une section pour débutants.',
          en: 'A path organised by level, all styles, with a beginners’ section.',
        },
      },
      {
        id: 'myguitare',
        name: 'MyGuitare',
        url: yt('MyGuitare'),
        lang: 'FR',
        level: lvl.begMid,
        blurb: {
          fr: 'Une école en ligne : tutoriels, cours gratuits, solos pour débutants.',
          en: 'An online school: tutorials, free lessons, solos for beginners.',
        },
      },
      {
        id: 'terafab',
        name: 'TerafabGuitare',
        url: yt('TerafabGuitare'),
        lang: 'FR',
        level: lvl.beg,
        blurb: {
          fr: 'Des cours visuels, sans solfège, avec beaucoup de chansons françaises.',
          en: 'Visual lessons, no music reading, with many French songs.',
        },
      },
      {
        id: 'guitorama',
        name: 'Guitorama',
        url: yt('Guitorama'),
        lang: 'FR',
        level: lvl.begMid,
        blurb: {
          fr: 'Une série pour débutants absolus, des tutoriels de morceaux et des tests de matériel.',
          en: 'A series for absolute beginners, song tutorials and gear tests.',
        },
      },
      {
        id: 'tabs4acoustic',
        name: 'Tabs4Acoustic',
        url: yt('tabs4acoustic'),
        lang: 'FR',
        level: lvl.begMid,
        blurb: {
          fr: 'De l’acoustique : accords expliqués, rythmiques et tablatures en vidéo.',
          en: 'Acoustic playing: chords explained, rhythms and tabs on video.',
        },
      },
      {
        id: 'cours2gratte',
        name: 'Cours2gratte',
        url: yt('Cours2gratte'),
        lang: 'FR',
        level: lvl.begMid,
        blurb: {
          fr: 'Accords, gammes, solos et improvisation (blues, soul, rock, funk, folk), avec des PDF gratuits.',
          en: 'Chords, scales, solos and improvisation (blues, soul, rock, funk, folk), with free PDFs.',
        },
      },
      {
        id: 'rooguitar',
        name: 'ROOGUITAR',
        url: 'https://www.youtube.com/c/rooguitar',
        lang: 'FR',
        level: lvl.mid,
        blurb: {
          fr: 'Du blues acoustique (delta) et du travis picking, par un enseignant français.',
          en: 'Acoustic (delta) blues and travis picking, from a French teacher.',
        },
      },
    ],
  },
  {
    id: 'fingerstyle',
    title: { fr: 'Folk, acoustique et fingerstyle', en: 'Folk, acoustic and fingerstyle' },
    goal: { fr: 'Les maîtres de l’acoustique à écouter et à étudier.', en: 'The acoustic masters to listen to and study.' },
    intro: {
      fr: 'Moins des cours que des sources d’inspiration : écoute, regarde les mains, puis essaie.',
      en: 'Less lessons than sources of inspiration: listen, watch the hands, then try.',
    },
    channels: [
      {
        id: 'tommy',
        name: 'Tommy Emmanuel, CGP',
        url: yt('TommyEmmanuel'),
        lang: 'EN',
        level: lvl.midAdv,
        blurb: {
          fr: 'La chaîne officielle d’un maître du fingerstyle : concerts, extraits de leçons et conseils.',
          en: 'The official channel of a fingerstyle master: concerts, lesson excerpts and advice.',
        },
      },
      {
        id: 'andymckee',
        name: 'Andy McKee',
        url: 'https://www.youtube.com/channel/UC4SlCAeLGLONquLmwYBkttA',
        lang: 'EN',
        level: lvl.adv,
        blurb: {
          fr: 'Fingerstyle percussif, accordages alternatifs et tapping : une vitrine plus qu’un cours.',
          en: 'Percussive fingerstyle, alternate tunings and tapping: a showcase more than a course.',
        },
      },
    ],
  },
  {
    id: 'blues-rock',
    title: { fr: 'Blues, rock et électrique', en: 'Blues, rock and electric' },
    goal: { fr: 'Blues, rock et shred : des chaînes pour l’électrique.', en: 'Blues, rock and shred: channels for electric guitar.' },
    intro: {
      fr: 'Pour l’improvisation, les solos et la technique rapide.',
      en: 'For improvising, solos and fast technique.',
    },
    channels: [
      {
        id: 'bluesunleashed',
        name: 'Blues Guitar Unleashed (Griff Hamlin)',
        url: 'https://www.youtube.com/user/bluesguitarunleashed',
        lang: 'EN',
        level: lvl.begMid,
        blurb: {
          fr: 'Des leçons de blues gratuites : grille de douze mesures, turnarounds, jeu acoustique et électrique.',
          en: 'Free blues lessons: twelve-bar form, turnarounds, acoustic and electric playing.',
        },
      },
      {
        id: 'robchapman',
        name: 'Rob Chapman',
        url: yt('RobChappers'),
        lang: 'EN',
        level: lvl.begMid,
        blurb: {
          fr: 'Leçons, techniques et tests de matériel au ton très personnel.',
          en: 'Lessons, techniques and gear tests with a very personal tone.',
        },
      },
      {
        id: 'paulgilbert',
        name: 'Paul Gilbert',
        url: yt('paulgilbertrock'),
        lang: 'EN',
        level: lvl.midAdv,
        blurb: {
          fr: 'La chaîne officielle d’un maître du rock rapide : technique d’alternate picking, pentatonique.',
          en: 'The official channel of a master of fast rock: alternate picking, pentatonic playing.',
        },
      },
      {
        id: 'funkguitarguru',
        name: 'FunkGuitarGuru (Eric Blackmon)',
        url: 'https://www.youtube.com/user/funkguitarguru',
        lang: 'EN',
        level: lvl.mid,
        blurb: {
          fr: 'Funk, soul et blues : strumming, muting et rythmiques.',
          en: 'Funk, soul and blues: strumming, muting and rhythm playing.',
        },
      },
    ],
  },
  {
    id: 'jazz-classical',
    title: { fr: 'Jazz, classique et flamenco', en: 'Jazz, classical and flamenco' },
    goal: { fr: 'Pour explorer des styles plus éloignés du folk.', en: 'To explore styles further from folk.' },
    intro: {
      fr: 'Des styles qui demandent une technique ou une harmonie différentes : utiles même pour un guitariste folk.',
      en: 'Styles that ask for different technique or harmony: useful even for a folk guitarist.',
    },
    channels: [
      {
        id: 'jenslarsen',
        name: 'Jens Larsen',
        url: yt('JensLarsen'),
        lang: 'EN',
        level: lvl.midAdv,
        blurb: {
          fr: 'Du jazz, de la théorie et l’analyse de standards, par un guitariste danois.',
          en: 'Jazz, theory and analysis of standards, from a Danish guitarist.',
        },
      },
      {
        id: 'classicalguitarlessons',
        name: 'Classical Guitar Lessons',
        url: yt('classicalguitarlessons'),
        lang: 'EN',
        level: lvl.begMid,
        blurb: {
          fr: 'Des cours gratuits de guitare classique par deux enseignants.',
          en: 'Free classical guitar lessons from two teachers.',
        },
      },
      {
        id: 'thisisclassical',
        name: 'This is Classical Guitar',
        url: 'https://www.youtube.com/c/Thisisclassicalguitar',
        lang: 'EN',
        level: lvl.begMid,
        blurb: {
          fr: 'Cours gratuits, partitions, avis sur le matériel et prestations de guitare classique.',
          en: 'Free lessons, scores, gear reviews and classical guitar performances.',
        },
      },
      {
        id: 'flamenco',
        name: 'Flamenco Guitar School',
        url: yt('SpanishGuitarSchool'),
        lang: 'EN',
        level: lvl.all,
        blurb: {
          fr: 'Harmonie, techniques de main droite et rythmes (« palos ») du flamenco.',
          en: 'Flamenco harmony, right-hand techniques and rhythms (“palos”).',
        },
      },
      {
        id: 'salbonavita',
        name: 'Sal Bonavita',
        url: yt('salbonavita'),
        lang: 'EN',
        level: lvl.mid,
        blurb: {
          fr: 'Rasgueados, rumba et technique de main droite.',
          en: 'Rasgueados, rumba and right-hand technique.',
        },
      },
    ],
  },
  {
    id: 'theory-gear',
    title: { fr: 'Théorie, oreille et matériel', en: 'Theory, ear and gear' },
    goal: { fr: 'Comprendre la musique et choisir son matériel.', en: 'Understand music and choose your gear.' },
    intro: {
      fr: 'Des chaînes qui élargissent la culture : harmonie, écoute et matériel.',
      en: 'Channels that widen your culture: harmony, listening and gear.',
    },
    channels: [
      {
        id: 'rickbeato',
        name: 'Rick Beato',
        url: yt('RickBeato'),
        lang: 'EN',
        level: lvl.midAdv,
        blurb: {
          fr: 'Harmonie, entraînement de l’oreille, analyses de morceaux et interviews : plus d’écoute que de cours de guitare.',
          en: 'Harmony, ear training, song analysis and interviews: more listening than guitar lessons.',
        },
      },
      {
        id: '12tone',
        name: '12tone',
        url: yt('12tone'),
        lang: 'EN',
        level: lvl.all,
        blurb: {
          fr: 'De la théorie musicale accessible, mais généraliste (pas centrée sur la guitare).',
          en: 'Accessible music theory, but general (not guitar-focused).',
        },
      },
      {
        id: 'rhettshull',
        name: 'Rhett Shull',
        url: 'https://www.youtube.com/c/RhettShull',
        lang: 'EN',
        level: lvl.all,
        blurb: {
          fr: 'Tests de matériel, pédales, conseils et petits tutoriels.',
          en: 'Gear tests, pedals, advice and short tutorials.',
        },
      },
      {
        id: 'thatpedalshow',
        name: 'That Pedal Show',
        url: 'https://www.youtube.com/thatpedalshow',
        lang: 'EN',
        level: lvl.mid,
        blurb: {
          fr: 'Démonstrations et comparaisons de pédales et d’amplis pour construire son son.',
          en: 'Demos and comparisons of pedals and amps to build your sound.',
        },
      },
    ],
  },
];
