import type { L10n } from '@/i18n/locale';

/**
 * Photos libres de droits (Wikimedia Commons), stockées dans `public/photos/` en 900 px de large.
 * Les licences CC BY / CC BY-SA imposent de citer l'auteur et la licence : l'interface affiche toujours ce crédit.
 */
export interface PhotoInfo {
  file: string;
  alt: L10n;
  author: string | L10n;
  license: string | L10n;
  licenseUrl: string;
  /** Page du fichier sur Wikimedia Commons. */
  source: string;
}

const CC = {
  by2: ['CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'],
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
} as const satisfies Record<string, PhotoInfo>;

export type PhotoId = keyof typeof PHOTOS;
