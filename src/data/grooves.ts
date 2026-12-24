/**
 * Rythmiques corsées du jeu « Rythme » (funk, jazz, syncopes) : accents, coups étouffés, motifs sur une ou deux mesures.
 * Le jeu les ajoute aux rythmiques de base ; les cartes de Technique gardent les motifs simples d'une mesure.
 *
 * Écriture : une lettre par case, les temps séparés par une espace, les mesures par « | ».
 *  `d` / `u` = coup vers le bas / haut, `D` / `U` = le même, accentué, `x` = coup étouffé, `.` = la main passe sans toucher.
 */
import type { GenreStyle } from './genreChords';
import type { Level } from './levels';
import type { StrumPattern } from './strumPatterns';

export type Mark = 'D' | 'U' | null;

export interface RhythmPattern {
  id: string;
  name: string;
  level: Level;
  beats: 3 | 4;
  /** Cases par temps : 2 = croches, 3 = triolets (swing), 4 = doubles croches. */
  perBeat: 2 | 3 | 4;
  /** Nombre de mesures du motif. */
  bars: 1 | 2;
  slots: readonly Mark[];
  accents: ReadonlySet<number>;
  mutes: ReadonlySet<number>;
  /** Tempo conseillé pour commencer. */
  bpm?: number;
  /** Genre : décide des accords proposés avec ce motif (sans genre : accords ouverts courants). */
  style?: GenreStyle;
  summary: string;
  tip: string;
  en: { name: string; summary: string; tip: string };
}

/** Coup étouffé : le sens suit le balancement de la main (bas sur les cases paires, bas sur le temps en triolets). */
const muteWay = (i: number, perBeat: number): Mark => ((perBeat === 3 ? i % 3 === 0 : i % 2 === 0) ? 'D' : 'U');

export function parseGroove(notation: string, perBeat: 2 | 3 | 4) {
  const cells = notation.replace(/[\s|]/g, '').split('');
  const accents = new Set<number>();
  const mutes = new Set<number>();
  const slots = cells.map((c, i): Mark => {
    if (c === '.') return null;
    if (c === 'x') {
      mutes.add(i);
      return muteWay(i, perBeat);
    }
    if (c === 'D' || c === 'U') accents.add(i);
    return c.toUpperCase() as Mark;
  });
  return { slots, accents, mutes };
}

/** Une rythmique de base (une mesure, sans accent ni étouffé) dans la forme du jeu. */
export const fromStrum = (p: StrumPattern): RhythmPattern => ({ ...p, bars: 1, accents: new Set(), mutes: new Set() });

type Def = [
  id: string,
  level: 2 | 3,
  perBeat: 2 | 3 | 4,
  bpm: number,
  notation: string,
  fr: [name: string, summary: string, tip: string],
  en: [name: string, summary: string, tip: string],
];

const DEFS: readonly Def[] = [
  // ───── intermédiaire ─────
  [
    'funk-light',
    2,
    4,
    70,
    'D.x. ..du .ux. d.xu',
    [
      'Funk léger',
      'Des doubles croches trouées, avec des coups étouffés.',
      'La main ne s’arrête jamais : seuls les contacts changent. Étouffe en relâchant la main gauche.',
    ],
    [
      'Light funk',
      'Sixteenths full of gaps, with muted strokes.',
      'Your hand never stops: only the contacts change. Mute by relaxing your fretting hand.',
    ],
  ],
  [
    'percussive',
    2,
    2,
    90,
    'D. xu .u xu',
    ['Pop percussive', 'Un « tchac » étouffé sur les temps 2 et 4.', 'Le coup étouffé sonne comme une caisse claire : sec et fort.'],
    ['Percussive pop', 'A muted “chk” on beats 2 and 4.', 'The muted stroke plays the snare: short and loud.'],
  ],
  [
    'charleston',
    2,
    3,
    110,
    'D.. ..U x.. x..',
    ['Charleston (swing)', 'Le temps 1, puis le « et » balancé du 2.', 'Pense en triolets : le coup du 2 arrive tard, juste avant le 3.'],
    ['Charleston (swing)', 'Beat 1, then the swung “and” of 2.', 'Think in triplets: the stroke of beat 2 comes late, just before 3.'],
  ],
  [
    'rumba',
    2,
    2,
    100,
    'D. xu .u x.',
    ['Rumba', 'Un accent franc, des étouffés et deux coups en l’air.', 'L’accent du temps 1 doit nettement ressortir.'],
    ['Rumba', 'A firm accent, muted strokes and two upstrokes.', 'Make the accent on beat 1 stand out clearly.'],
  ],
  [
    'ska',
    2,
    2,
    130,
    '.U xU .U xu',
    ['Ska', 'Des coups vers le haut rapides sur les « & ».', 'Coups courts : relâche la main gauche juste après chaque accord.'],
    ['Ska', 'Fast upstrokes on the “&”s.', 'Short strokes: release your fretting hand right after each chord.'],
  ],
  [
    'manouche',
    2,
    2,
    140,
    'd. xu d. xu',
    [
      'Pompe manouche',
      'La pompe du jazz manouche : grave au temps, sec au contretemps.',
      'Poignet très libre, coup étouffé aussitôt après l’accord.',
    ],
    ['Gypsy jazz pump', 'The gypsy jazz “pompe”: full on the beat, dry after it.', 'Very loose wrist, mute right after the chord.'],
  ],
  [
    'bossa-pick',
    2,
    4,
    70,
    'd..u ..d. .u.. d...',
    [
      'Bossa au médiator',
      'Des coups décalés qui flottent autour des temps.',
      'Compte les doubles croches à voix haute avant d’augmenter le tempo.',
    ],
    ['Bossa with a pick', 'Offset strokes floating around the beats.', 'Count the sixteenths out loud before speeding up.'],
  ],
  [
    'son-clave',
    2,
    2,
    105,
    'D. .U x. d. | x. D. D. x.',
    ['Clave 3-2', 'La clave cubaine : trois accents puis deux.', 'Écoute d’abord, frappe la clave dans tes mains, puis joue.'],
    ['3-2 clave', 'The Cuban clave: three accents, then two.', 'Listen first, clap the clave, then play.'],
  ],
  [
    'tresillo',
    2,
    4,
    90,
    'D..U ..D. D..U ..Dx',
    ['Tresillo 3-3-2', 'Des groupes de 3, 3 et 2 doubles croches.', 'Compte « 1-2-3, 1-2-3, 1-2 » sur les doubles croches.'],
    ['Tresillo 3-3-2', 'Groups of 3, 3 and 2 sixteenths.', 'Count “1-2-3, 1-2-3, 1-2” on the sixteenths.'],
  ],
  // ───── avancé ─────
  [
    'funk-16',
    3,
    4,
    100,
    'D.xu .ux. xuDx xuxU',
    [
      'Funk serré',
      'Seize cases, des étouffés partout et des accents déplacés.',
      'Travaille lentement d’abord : la netteté des étouffés fait tout le groove.',
    ],
    ['Tight funk', 'Sixteen slots, mutes everywhere and shifted accents.', 'Work slowly first: crisp mutes make the whole groove.'],
  ],
  [
    'funk-2bars',
    3,
    4,
    100,
    'D.xx x.dU .ux. Duxu | .uDx xux. d.xU .uxU',
    [
      'Funk en deux mesures',
      'Une question, une réponse : aucune mesure ne se répète.',
      'Apprends chaque mesure séparément, puis enchaîne.',
    ],
    ['Two-bar funk', 'A call and an answer: no bar repeats.', 'Learn each bar on its own, then chain them.'],
  ],
  [
    'broken-funk',
    3,
    4,
    95,
    '.uD. xxxU D.xu .Uxx | Dx.u .uxU .uDx xuxu',
    [
      'Funk cassé',
      'Des départs à contretemps et des trous inattendus.',
      'Repère d’abord où tombent les quatre temps, puis place les coups autour.',
    ],
    ['Broken funk', 'Off-beat entries and unexpected gaps.', 'Find the four beats first, then place the strokes around them.'],
  ],
  [
    'funk-chicken',
    3,
    4,
    105,
    'xxDu xUxx Dxxu xuDx | xUxx Duxx .uDu xxDU',
    [
      'Chicken picking funk',
      'Un accord bref noyé dans les étouffés, jamais au même endroit.',
      'Seuls les accents doivent chanter : presse la main gauche juste à ce moment-là.',
    ],
    [
      'Chicken-scratch funk',
      'Short chords buried in mutes, never in the same place.',
      'Only the accents should ring: press your fretting hand just then.',
    ],
  ],
  [
    'disco-gallop',
    3,
    4,
    115,
    'xuDu xuDx x.dU DuxU | xuDu xUxu Dx.U xuDU',
    [
      'Disco-funk',
      'Rapide et continu, avec des accents qui changent de place.',
      'Petit mouvement de poignet : à ce tempo, l’amplitude te ralentit.',
    ],
    ['Disco funk', 'Fast and continuous, with accents that keep moving.', 'Small wrist motion: at this tempo, big swings slow you down.'],
  ],
  [
    'neo-soul',
    3,
    4,
    80,
    'D..x ..dU xu.U ..xu | .u.U x.xU ..dx .U.u',
    ['Neo-soul', 'Un groove lent et irrégulier, très en retenue.', 'Joue derrière le temps, coups légers sauf les accents.'],
    ['Neo-soul', 'A slow, uneven, laid-back groove.', 'Play behind the beat, light strokes except for the accents.'],
  ],
  [
    'soul-push',
    3,
    4,
    90,
    'D.xu .U.u x.dU x.xU | .ux. D..U .uD. xUxu',
    [
      'Soul anticipée',
      'Les accords arrivent une double croche avant le temps.',
      'Garde le pied sur les temps : les accents tombent juste avant.',
    ],
    ['Pushed soul', 'Chords land one sixteenth before the beat.', 'Keep your foot on the beats: the accents come just before.'],
  ],
  [
    'threes',
    3,
    4,
    95,
    'DuxUxuDuxUxuDuxU | xUxuDuxUxuDuxUxu',
    [
      'Accents par trois',
      'Un accent toutes les trois cases, qui ne retombe qu’après deux mesures.',
      'Les accents glissent contre la pulsation : garde le pied sur les temps.',
    ],
    [
      'Accents in threes',
      'One accent every three slots, resolving only after two bars.',
      'The accents drift against the beat: keep tapping your foot.',
    ],
  ],
  [
    'jazz-comping',
    3,
    3,
    160,
    '..U ..U D.x ..U | x.U D.. ..U D.U',
    ['Comping swing', 'Des anticipations serrées à tempo vif.', 'Coups courts : relâche la main gauche après chaque accord.'],
    ['Swing comping', 'Tight anticipations at a brisk tempo.', 'Short strokes: release your fretting hand after each chord.'],
  ],
  [
    'jazz-anticipation',
    3,
    3,
    180,
    'x.U ..U x.. D.U | D.U x.. ..U x.U',
    [
      'Anticipations bebop',
      'Presque tout tombe juste avant le temps, à toute allure.',
      'Écoute la batterie : le charleston balancé donne la place exacte des coups.',
    ],
    [
      'Bebop anticipations',
      'Almost everything lands just before the beat, fast.',
      'Listen to the drums: the swung hi-hat shows exactly where the strokes go.',
    ],
  ],
  [
    'partido-alto',
    3,
    4,
    95,
    'x.Dx .uxU .xDu x.xU | .uxU x.D. .UxU xuD.',
    [
      'Partido alto',
      'La samba syncopée : tout est entre les temps.',
      'Compte les doubles croches et pose les accents sans regarder la main.',
    ],
    [
      'Partido alto',
      'Syncopated samba: everything sits between the beats.',
      'Count the sixteenths and place the accents without watching your hand.',
    ],
  ],
  [
    'bossa-advanced',
    3,
    4,
    80,
    'D..U ..D. .uD. ..D. | .u.. D..U ..D. .u..',
    [
      'Bossa en deux mesures',
      'Le balancement complet de la bossa, qui ne retombe qu’à la seconde mesure.',
      'Étouffe entre les accords : chaque coup doit respirer.',
    ],
    ['Two-bar bossa', 'The full bossa sway, resolving only in the second bar.', 'Damp between chords: every stroke must breathe.'],
  ],
  [
    'gypsy-advanced',
    3,
    4,
    95,
    'D.x. xuDu x.xu Dux. | Duxu x.xU xuDu x.xu',
    [
      'Pompe et roulements',
      'La pompe manouche coupée de roulements en doubles croches.',
      'Poignet très libre : les roulements partent sans préparation.',
    ],
    ['Pump and rolls', 'The gypsy pump broken up by sixteenth rolls.', 'Very loose wrist: the rolls start with no wind-up.'],
  ],
];

const STYLE: Record<string, GenreStyle> = {
  'funk-light': 'funk',
  'funk-16': 'funk',
  'funk-2bars': 'funk',
  'broken-funk': 'funk',
  'funk-chicken': 'funk',
  'disco-gallop': 'funk',
  threes: 'funk',
  'neo-soul': 'soul',
  'soul-push': 'soul',
  charleston: 'jazz',
  'jazz-comping': 'jazz',
  'jazz-anticipation': 'jazz',
  'bossa-pick': 'latin',
  'son-clave': 'latin',
  tresillo: 'latin',
  'partido-alto': 'latin',
  'bossa-advanced': 'latin',
  manouche: 'gypsy',
  'gypsy-advanced': 'gypsy',
};

export const GROOVES: readonly RhythmPattern[] = DEFS.map(([id, level, perBeat, bpm, notation, fr, en]) => ({
  id,
  level,
  beats: 4,
  perBeat,
  bpm,
  style: STYLE[id],
  bars: notation.includes('|') ? 2 : 1,
  ...parseGroove(notation, perBeat),
  name: fr[0],
  summary: fr[1],
  tip: fr[2],
  en: { name: en[0], summary: en[1], tip: en[2] },
}));
