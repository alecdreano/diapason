import { STYLES, type StyleId } from './backing';

/**
 * Backing track : quels instruments jouent dans chaque style, et à quel niveau. Données pures (aucun son, aucun DOM) :
 * le lecteur (`audio/backing.ts`) les lit, les tests vérifient leur cohérence avec les fichiers de `public/sounds`.
 *
 * Choix par style (le but : un ensemble qui sonne « vrai », pas une liste d'options) :
 *  - blues      contrebasse + Wurlitzer (le piano électrique des Ray Charles et des blues-rock)
 *  - rock       basse électrique sèche (médiator / sourdine) + orgue un peu saturé
 *  - country    contrebasse + piano (boum-tchak)
 *  - reggae     basse électrique ronde + orgue « bubble » à contretemps + shaker
 *  - funk       basse électrique sèche + Pianet (cousin du clavinet : piqué, nasillard) + shaker léger
 *  - soul       basse au doigt (douce) + Rhodes + claquements de mains
 *  - bossa      contrebasse + Rhodes + shaker
 *  - jazz       contrebasse + piano (le son de référence, inchangé)
 *  - lofi       basse électrique ronde + Rhodes + claquements de doigts, batterie feutrée
 *  - ballad     contrebasse + piano + nappe de cordes synthétique
 *  - drone      basse au doigt + nappe seule
 */
export type BassVoiceId = 'upright' | 'ebass' | 'bassround' | 'bassmute';
export type KeysKind = 'piano' | 'rhodes' | 'wurli' | 'pianet' | 'organ' | 'pad';
/** Banque de notes enregistrées (`audio/voice.ts`) jouée par chaque clavier ; `null` = synthétisé (Web Audio). */
export const KEYS_VOICE = { piano: 'concert', rhodes: 'rhodes', wurli: 'wurli', pianet: 'pianet', organ: null, pad: null } as const;

export interface StyleSound {
  bass: BassVoiceId;
  keys: KeysKind;
  /** Nappe synthétique jouée en plus du clavier (ballade). */
  pad?: boolean;
  /** Orgue saturé (rock). */
  drive?: boolean;
  /** Coupe-haut (Hz) de la batterie pour un rendu feutré ; absent = batterie entière. */
  drumLowpass?: number;
}

export const STYLE_SOUNDS: Record<StyleId, StyleSound> = {
  blues: { bass: 'upright', keys: 'wurli' },
  rock: { bass: 'bassmute', keys: 'organ', drive: true },
  country: { bass: 'upright', keys: 'piano' },
  reggae: { bass: 'bassround', keys: 'organ' },
  funk: { bass: 'bassmute', keys: 'pianet' },
  soul: { bass: 'ebass', keys: 'rhodes' },
  bossa: { bass: 'upright', keys: 'rhodes' },
  jazz: { bass: 'upright', keys: 'piano' },
  lofi: { bass: 'bassround', keys: 'rhodes', drumLowpass: 4200 },
  ballad: { bass: 'upright', keys: 'piano', pad: true, drumLowpass: 9000 },
  drone: { bass: 'ebass', keys: 'pad' },
};

/** Niveau de chaque basse (les notes sont normalisées à la lecture : ces gains règlent l'équilibre entre instruments). */
export const BASS_GAIN: Record<BassVoiceId, number> = { upright: 0.75, ebass: 0.75, bassround: 0.7, bassmute: 0.68 };
/** Niveau d'un accord au clavier (par note), pour un accord tenu (`soft`) ou joué (sinon). */
export const KEYS_GAIN: Record<KeysKind, { soft: number; hit: number }> = {
  piano: { soft: 0.2, hit: 0.28 },
  rhodes: { soft: 0.2, hit: 0.24 },
  wurli: { soft: 0.2, hit: 0.24 },
  pianet: { soft: 0.2, hit: 0.26 },
  organ: { soft: 0.1, hit: 0.12 },
  pad: { soft: 0.18, hit: 0.18 },
};
/** Niveau de la nappe ajoutée sous un clavier (ballade). */
export const PAD_LAYER_GAIN = 0.06;

/** Identifiants (clés i18n `backing.inst-<id>`) des instruments d'un style, dans l'ordre : batterie, percussions, basse, clavier, nappe. */
export function instrumentsOf(styleId: StyleId): string[] {
  const st = STYLES[styleId];
  const s = STYLE_SOUNDS[styleId];
  const hasDrums = [st.kick, st.snare, st.hat].some((p) => p.some((v) => v > 0));
  return [
    ...(hasDrums ? ['drums'] : []),
    ...(st.shaker ? ['shaker'] : []),
    ...(st.clap ? ['clap'] : []),
    s.bass,
    s.keys,
    ...(s.pad ? ['pad'] : []),
  ];
}
