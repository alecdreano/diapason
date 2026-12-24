import type { L10n } from '@/i18n/locale';

/**
 * Photos libres de droits (Wikimedia Commons, sauf mention), stockées dans `public/photos/` en 900 px de large.
 * Les licences CC BY / CC BY-SA imposent de citer l'auteur et la licence : l'interface affiche ce crédit à côté de la photo, ou dans Réglages (`UNCAPTIONED_PHOTOS`).
 */
export interface PhotoInfo {
  file: string;
  alt: L10n;
  author: string | L10n;
  license: string | L10n;
  licenseUrl: string;
  /** Page du fichier (Wikimedia Commons, sauf mention). */
  source: string;
}

const CC = {
  by2: ['CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'],
  by3: ['CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0/'],
  by4: ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'],
  bysa2: ['CC BY-SA 2.0', 'https://creativecommons.org/licenses/by-sa/2.0/'],
  bysa2de: ['CC BY-SA 2.0 DE', 'https://creativecommons.org/licenses/by-sa/2.0/de/'],
  bysa3: ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'],
  bysa4: ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
  cc0: ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'],
  pd: [{ fr: 'Domaine public', en: 'Public domain' }, 'https://commons.wikimedia.org/wiki/Commons:Licensing'],
} as const;

const C = 'https://commons.wikimedia.org/wiki/File:';
const photo = (file: string, alt: L10n, author: string | L10n, lic: readonly [string | L10n, string], commonsName: string): PhotoInfo => ({
  file: `photos/${file}`,
  alt,
  author,
  license: lic[0],
  licenseUrl: lic[1],
  source: C + commonsName,
});

export const PHOTOS = {
  // « Changer ses cordes » : vignettes du choix de guitare, de la tête et du chevalet (recadrages des originaux).
  typeClassical: photo(
    'type-classical.jpg',
    { fr: 'Guitare classique entière', en: 'Whole classical guitar' },
    'ZukLeszc',
    CC.pd,
    'Admira_Juanita.JPG',
  ),
  typeFolk: photo(
    'type-folk.jpg',
    { fr: 'Guitare folk entière', en: 'Whole steel-string acoustic guitar' },
    'Elmschrat',
    CC.bysa4,
    '00_Walden_Acoustic_Guitar_D310e_01.jpg',
  ),
  typeElectric: photo(
    'type-electric.jpg',
    { fr: 'Guitare électrique entière', en: 'Whole electric guitar' },
    'Elmschrat',
    CC.bysa4,
    'Isonez_Stratocaster_Type_electric_guitar_01.jpg',
  ),
  headThree: photo(
    'head-three.jpg',
    { fr: 'Tête à trois mécaniques de chaque côté', en: 'Headstock with three tuners on each side' },
    'Elmschrat',
    CC.bysa4,
    '00_Walden_Acoustic_Guitar_D310e_01.jpg',
  ),
  headSix: photo(
    'head-six.jpg',
    { fr: 'Tête à six mécaniques du même côté', en: 'Headstock with six tuners on one side' },
    'Elmschrat',
    CC.bysa4,
    'Isonez_Stratocaster_Type_electric_guitar_01.jpg',
  ),
  headClassical: photo(
    'head-classical.jpg',
    {
      fr: 'Tête ajourée d’une guitare classique, les cordes enroulées sur les rouleaux',
      en: 'Slotted classical headstock with strings wound on the rollers',
    },
    'Martin Möller',
    CC.bysa2de,
    'Guitar_headstock_front.jpg',
  ),
  bridgeSimple: photo(
    'bridge-simple.jpg',
    { fr: 'Chevalet à vibrato simple', en: 'Simple tremolo bridge' },
    'Elmschrat',
    CC.bysa4,
    'Isonez_Stratocaster_Type_electric_guitar_01.jpg',
  ),
  tunersClassic: photo(
    'tuners-classic.jpg',
    { fr: 'Mécaniques classiques au dos d’une tête', en: 'Standard tuners on the back of a headstock' },
    'Elmschrat',
    CC.bysa4,
    'Epiphone_Les_Paul_Special_II_headstock_and_tuners.jpg',
  ),
  tunersLocking: {
    ...photo(
      'tuners-locking.jpg',
      { fr: 'Mécaniques bloquantes à molette', en: 'Locking tuners with thumbwheels' },
      'Roadside Guitars',
      CC.bysa2,
      '',
    ),
    // Seule photo hors Wikimedia Commons : sa page Flickr.
    source: 'https://www.flickr.com/photos/32742419@N04/3484200402',
  },
  floyd: photo(
    'floyd.jpg',
    { fr: 'Vibrato Floyd Rose et sa tige', en: 'Floyd Rose tremolo with its arm' },
    'Shixart1985',
    CC.by2,
    'Floyd_rose_tremolo_on_an_guitar_closeup.jpg',
  ),
  acoustic: photo(
    'acoustic.jpg',
    { fr: 'Guitare acoustique folk sur son support', en: 'Folk acoustic guitar on its stand' },
    'Elmschrat',
    CC.bysa4,
    '00_Walden_Acoustic_Guitar_D310e_01.jpg',
  ),
  electric: photo(
    'electric.jpg',
    { fr: 'Guitare électrique de type Stratocaster sur son support', en: 'Stratocaster-style electric guitar on its stand' },
    'Elmschrat',
    CC.bysa4,
    'Isonez_Stratocaster_Type_electric_guitar_01.jpg',
  ),
  headstock: photo(
    'headstock.jpg',
    {
      fr: 'Tête d’une guitare électrique vue de dos, avec ses six mécaniques',
      en: 'Back of an electric guitar headstock, showing its six tuning machines',
    },
    'Elmschrat',
    CC.bysa4,
    'Epiphone_Les_Paul_Special_II_headstock_and_tuners.jpg',
  ),
  tuningPeg: photo(
    'tuning-peg.jpg',
    {
      fr: 'Mécanique de guitare en gros plan : la vis sans fin et son engrenage',
      en: 'Close-up of a guitar tuning machine: the worm gear and its wheel',
    },
    'keith ellwood',
    CC.by2,
    'Acoustic_guitar_tuning_pegs_(14433071079).jpg',
  ),
  picks: photo(
    'picks.jpg',
    {
      fr: 'Vingt-quatre médiators de formes, de couleurs et d’épaisseurs différentes',
      en: 'Twenty-four picks of different shapes, colours and thicknesses',
    },
    'Urban Versis 32',
    CC.bysa4,
    '26_Assorted_Guitar_Picks.jpg',
  ),
  ampSmall: photo(
    'amp-small.jpg',
    {
      fr: 'Petit ampli de guitare : entrée jack, réglages de volume, de gain et de tonalité en haut de la façade',
      en: 'Small guitar amp: jack input, volume, gain and tone controls along the top of the front panel',
    },
    'Elmschrat',
    CC.bysa4,
    '00_Fender_Frontman_15G_guitar_Amplifier.jpg',
  ),
  ampPanel: photo(
    'amp-panel.jpg',
    {
      fr: 'Façade d’un ampli de guitare avec ses boutons : volume, gain, aigus, médiums, graves, effets',
      en: 'Front panel of a guitar amp with its knobs: volume, gain, treble, mids, bass, effects',
    },
    'TheSaturnLover',
    CC.cc0,
    'Fender_Champion_II_50_Amplifier.jpg',
  ),
  bridgePins: photo(
    'bridge-pins.jpg',
    {
      fr: 'Six chevilles de chevalet de guitare acoustique, avec leur rainure pour la corde',
      en: 'Six acoustic guitar bridge pins, each with its groove for the string',
    },
    'Hsw1976',
    CC.pd,
    'Acoustic_guitar_string-pin.JPG',
  ),
  classicalBridge: photo(
    'classical-bridge.jpg',
    {
      fr: 'Chevalet de guitare classique : les cordes passent sous elles-mêmes et se nouent',
      en: 'Classical guitar bridge: the strings pass under themselves and are tied off',
    },
    'Cassie Powlison',
    CC.bysa4,
    'Classical_guitar_bridge,_showing_tied_strings.jpg',
  ),
  interface: photo(
    'interface.jpg',
    {
      fr: 'Interface audio USB Focusrite Forte, avec son gros bouton de volume',
      en: 'Focusrite Forte USB audio interface, with its big volume knob',
    },
    'Matt Vanacoro',
    CC.by2,
    'Focusrite_Forte_2x4_USB_audio_interface_-_2014_NAMM_Show_(by_Matt_Vanacoro).jpg',
  ),
  capo: photo(
    'capo.jpg',
    { fr: 'Capo à pince de type Shubb', en: 'Shubb-style clamp capo' },
    { fr: 'KayEss (Wikipédia anglophone)', en: 'KayEss (English Wikipedia)' },
    CC.bysa3,
    'Guitar_capo_(shubb)-KayEss-1.jpeg',
  ),
  pedalboard: photo(
    'pedalboard.jpg',
    { fr: 'Pédalier de guitare avec une douzaine de pédales d’effets', en: 'Guitar pedalboard with a dozen effects pedals' },
    'Sidebart',
    CC.bysa4,
    'Large_pedal_board.jpg',
  ),
  'g-django-reinhardt': photo(
    'g-django-reinhardt.jpg',
    { fr: 'Photo de Django Reinhardt', en: 'Photo of Django Reinhardt' },
    'William P. Gottlieb (restauration : Adam Cuerden)',
    CC.pd,
    'Django Reinhardt (Gottlieb 07301).jpg',
  ),
  'g-chuck-berry': photo(
    'g-chuck-berry.jpg',
    { fr: 'Photo de Chuck Berry', en: 'Photo of Chuck Berry' },
    'V. K. Hietanen',
    CC.by4,
    'Chuck-Berry-1976.jpg',
  ),
  'g-bb-king': photo(
    'g-bb-king.jpg',
    { fr: 'Photo de B.B. King', en: 'Photo of B.B. King' },
    'Stoned59 (F. Antolín Hernandez)',
    CC.by2,
    'B.B. King con Lucille.jpg',
  ),
  'g-jimi-hendrix': photo(
    'g-jimi-hendrix.jpg',
    { fr: 'Photo de Jimi Hendrix', en: 'Photo of Jimi Hendrix' },
    'Detlef Hansen',
    CC.bysa4,
    'Jimi Hendrix beim Festival 1970.jpg',
  ),
  'g-jimmy-page': photo(
    'g-jimmy-page.jpg',
    { fr: 'Photo de Jimmy Page', en: 'Photo of Jimmy Page' },
    'Dana Wullenwaber',
    CC.bysa2,
    'Jimmy Page 1983.jpg',
  ),
  'g-eric-clapton': photo(
    'g-eric-clapton.jpg',
    { fr: 'Photo de Eric Clapton', en: 'Photo of Eric Clapton' },
    'Raph_PH',
    CC.by2,
    'Eric Clapton 2023 (cropped).jpg',
  ),
  'g-eddie-van-halen': photo(
    'g-eddie-van-halen.jpg',
    { fr: 'Photo de Eddie Van Halen', en: 'Photo of Eddie Van Halen' },
    'Carl Lender',
    CC.by2,
    'Eddie Van Halen at the New Haven Coliseum.jpg',
  ),
  'g-slash': photo(
    'g-slash.jpg',
    { fr: 'Photo de Slash', en: 'Photo of Slash' },
    'Raph_PH',
    CC.by2,
    "Slash, Guitarist of Guns N' Roses in 2017.jpg",
  ),
  'g-joe-satriani': photo(
    'g-joe-satriani.jpg',
    { fr: 'Photo de Joe Satriani', en: 'Photo of Joe Satriani' },
    'JaflaumS05',
    CC.bysa4,
    'Joe Satriani in Muziekcentrum, Enschede op 13 april 2023.jpg',
  ),
  'g-steve-vai': photo(
    'g-steve-vai.jpg',
    { fr: 'Photo de Steve Vai', en: 'Photo of Steve Vai' },
    'Glenn Francis (Toglenn)',
    CC.bysa4,
    'Steve Vai 2011.jpg',
  ),
  'g-marty-friedman': photo(
    'g-marty-friedman.jpg',
    { fr: 'Photo de Marty Friedman', en: 'Photo of Marty Friedman' },
    'Takaaki Henmi',
    CC.bysa4,
    'Marty Friedman - 03.jpg',
  ),
  'g-carlos-santana': photo(
    'g-carlos-santana.jpg',
    { fr: 'Photo de Carlos Santana', en: 'Photo of Carlos Santana' },
    'Joho345',
    CC.bysa4,
    'Carlos Santana Mainz 2018.jpeg',
  ),
  'g-paco-de-lucia': photo(
    'g-paco-de-lucia.jpg',
    { fr: 'Photo de Paco de Lucía', en: 'Photo of Paco de Lucía' },
    'Alberto Cabello',
    CC.by2,
    'Paco de Lucia in 2010.jpg',
  ),
  'g-chet-atkins': photo(
    'g-chet-atkins.jpg',
    { fr: 'Photo de Chet Atkins', en: 'Photo of Chet Atkins' },
    'Jack de Nijs / Anefo (Nationaal Archief)',
    CC.cc0,
    'Chet Atkins (1965).jpg',
  ),
  'g-david-gilmour': photo(
    'g-david-gilmour.jpg',
    { fr: 'Photo de David Gilmour', en: 'Photo of David Gilmour' },
    'Lrheath',
    CC.bysa4,
    'David Gilmour, Madison Square Garden, April 2016.jpg',
  ),
  'g-john-butler': photo(
    'g-john-butler.jpg',
    { fr: 'Photo de John Butler', en: 'Photo of John Butler' },
    'Ice Boy Tell',
    CC.bysa4,
    'John Butler Trio (ZMF 2019) IMGP8505.jpg',
  ),
  'g-john-mayer': photo(
    'g-john-mayer.jpg',
    { fr: 'Photo de John Mayer', en: 'Photo of John Mayer' },
    'slgckgc',
    CC.by2,
    'John Mayer in Concert at Madison Square Garden (July 2019).jpg',
  ),
  'g-alexi-laiho': photo(
    'g-alexi-laiho.jpg',
    { fr: 'Photo de Alexi Laiho', en: 'Photo of Alexi Laiho' },
    'Tuomas Vitikainen',
    CC.bysa3,
    'Alexi Laiho - Ilosaarirock 2009.jpg',
  ),
  'g-andre-nieri': photo(
    'g-andre-nieri.jpg',
    { fr: 'Photo de André Nieri', en: 'Photo of André Nieri' },
    'Andre Freitas Nieri',
    CC.bysa4,
    'Andre Nieri + Suhr Classic T signature.jpg',
  ),
  'g-matteo-mancuso': photo(
    'g-matteo-mancuso.jpg',
    { fr: 'Photo de Matteo Mancuso', en: 'Photo of Matteo Mancuso' },
    'Marc Schnurbus',
    CC.bysa4,
    'Matteo Mancuso 2023.jpg',
  ),
  'g-eric-gales': photo(
    'g-eric-gales.jpg',
    { fr: 'Photo de Eric Gales', en: 'Photo of Eric Gales' },
    'Craftonia',
    CC.bysa3,
    'Eric Gales in 2011.jpg',
  ),
  'g-yngwie-malmsteen': photo(
    'g-yngwie-malmsteen.jpg',
    { fr: 'Photo de Yngwie Malmsteen', en: 'Photo of Yngwie Malmsteen' },
    'MickeMaiden',
    CC.bysa3,
    'Yngwie Malmsteen performing i Gävle, Sweden, July 7th 2012.jpg',
  ),
  'g-eric-johnson': photo(
    'g-eric-johnson.jpg',
    { fr: 'Photo de Eric Johnson', en: 'Photo of Eric Johnson' },
    'Ian Abbott',
    CC.by4,
    'Eric Johnson (55288020769).jpg',
  ),
  'g-guthrie-govan': photo(
    'g-guthrie-govan.jpg',
    { fr: 'Photo de Guthrie Govan', en: 'Photo of Guthrie Govan' },
    'JesterWr',
    CC.by3,
    'Guthrie Govan2013.jpg',
  ),
  'g-julian-lage': photo(
    'g-julian-lage.jpg',
    { fr: 'Photo de Julian Lage', en: 'Photo of Julian Lage' },
    'David Becker',
    CC.bysa4,
    'Julian Lage.jpg',
  ),
} as const satisfies Record<string, PhotoInfo>;

export type PhotoId = keyof typeof PHOTOS;

/** Photos affichées sans crédit à côté (« Changer ses cordes ») : leur attribution est dans Réglages > Crédits photos. */
export const UNCAPTIONED_PHOTOS: readonly PhotoId[] = [
  'typeClassical',
  'typeFolk',
  'typeElectric',
  'headThree',
  'headSix',
  'headClassical',
  'bridgeSimple',
  'tunersClassic',
  'tunersLocking',
  'floyd',
];
