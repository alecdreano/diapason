/**
 * Photos libres de droits (Wikimedia Commons), stockées dans `public/photos/` en 900 px de large.
 * Les licences CC BY / CC BY-SA imposent de citer l'auteur et la licence : l'interface affiche toujours ce crédit.
 */
export interface PhotoInfo {
  file: string;
  alt: string;
  author: string;
  license: string;
  licenseUrl: string;
  /** Page du fichier sur Wikimedia Commons. */
  source: string;
}

const CC = {
  by2: ['CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'],
  bysa3: ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'],
  bysa4: ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
  cc0: ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'],
  pd: ['Domaine public', 'https://commons.wikimedia.org/wiki/Commons:Licensing'],
} as const;

const C = 'https://commons.wikimedia.org/wiki/File:';
const photo = (file: string, alt: string, author: string, lic: readonly [string, string], commonsName: string): PhotoInfo => ({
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
    'Guitare acoustique folk sur son support',
    'Elmschrat',
    CC.bysa4,
    '00_Walden_Acoustic_Guitar_D310e_01.jpg',
  ),
  electric: photo(
    'electric.jpg',
    'Guitare électrique de type Stratocaster sur son support',
    'Elmschrat',
    CC.bysa4,
    'Isonez_Stratocaster_Type_electric_guitar_01.jpg',
  ),
  headstock: photo(
    'headstock.jpg',
    'Tête d’une guitare électrique vue de dos, avec ses six mécaniques',
    'Elmschrat',
    CC.bysa4,
    'Epiphone_Les_Paul_Special_II_headstock_and_tuners.jpg',
  ),
  tuningPeg: photo(
    'tuning-peg.jpg',
    'Mécanique de guitare en gros plan : la vis sans fin et son engrenage',
    'keith ellwood',
    CC.by2,
    'Acoustic_guitar_tuning_pegs_(14433071079).jpg',
  ),
  picks: photo(
    'picks.jpg',
    'Vingt-quatre médiators de formes, de couleurs et d’épaisseurs différentes',
    'Urban Versis 32',
    CC.bysa4,
    '26_Assorted_Guitar_Picks.jpg',
  ),
  ampSmall: photo(
    'amp-small.jpg',
    'Petit ampli de guitare : entrée jack, réglages de volume, de gain et de tonalité en haut de la façade',
    'Elmschrat',
    CC.bysa4,
    '00_Fender_Frontman_15G_guitar_Amplifier.jpg',
  ),
  ampPanel: photo(
    'amp-panel.jpg',
    'Façade d’un ampli de guitare avec ses boutons : volume, gain, aigus, médiums, graves, effets',
    'TheSaturnLover',
    CC.cc0,
    'Fender_Champion_II_50_Amplifier.jpg',
  ),
  bridgePins: photo(
    'bridge-pins.jpg',
    'Six chevilles de chevalet de guitare acoustique, avec leur rainure pour la corde',
    'Hsw1976',
    CC.pd,
    'Acoustic_guitar_string-pin.JPG',
  ),
  classicalBridge: photo(
    'classical-bridge.jpg',
    'Chevalet de guitare classique : les cordes passent sous elles-mêmes et se nouent',
    'Cassie Powlison',
    CC.bysa4,
    'Classical_guitar_bridge,_showing_tied_strings.jpg',
  ),
  interface: photo(
    'interface.jpg',
    'Interface audio USB Focusrite Forte, avec son gros bouton de volume',
    'Matt Vanacoro',
    CC.by2,
    'Focusrite_Forte_2x4_USB_audio_interface_-_2014_NAMM_Show_(by_Matt_Vanacoro).jpg',
  ),
  capo: photo('capo.jpg', 'Capo à pince de type Shubb', 'KayEss (Wikipédia anglophone)', CC.bysa3, 'Guitar_capo_(shubb)-KayEss-1.jpeg'),
  pedalboard: photo(
    'pedalboard.jpg',
    'Pédalier de guitare avec une douzaine de pédales d’effets',
    'Sidebart',
    CC.bysa4,
    'Large_pedal_board.jpg',
  ),
} as const satisfies Record<string, PhotoInfo>;

export type PhotoId = keyof typeof PHOTOS;
