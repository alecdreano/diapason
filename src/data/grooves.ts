/**
 * Rythmiques corsées du jeu « Rythme » (funk, jazz, syncopes) : accents, coups étouffés, motifs sur une ou deux mesures.
 * Le jeu les ajoute aux rythmiques de base ; les cartes de Technique gardent les motifs simples d'une mesure.
 *
 * Écriture : une lettre par case, les temps séparés par une espace, les mesures par « | ».
 *  `d` / `u` = coup vers le bas / haut, `D` / `U` = le même, accentué, `x` = coup étouffé, `.` = la main passe sans toucher.
 */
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
  // ───── avancé ─────
  [
    'funk-16',
    3,
    4,
    95,
    'D.xu .ux. xuD. xuxu',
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
    95,
    'D.x. x.dU .ux. Dux. | .uD. xux. d.xU .ux.',
    [
      'Funk en deux mesures',
      'Une question, une réponse : aucune mesure ne se répète.',
      'Apprends chaque mesure séparément, puis enchaîne.',
    ],
    ['Two-bar funk', 'A call and an answer: no bar repeats.', 'Learn each bar on its own, then chain them.'],
  ],
  [
    'son-clave',
    3,
    2,
    105,
    'D. .U x. d. | x. D. D. x.',
    ['Clave 3-2', 'La clave cubaine : trois accents puis deux.', 'Écoute d’abord, frappe la clave dans tes mains, puis joue.'],
    ['3-2 clave', 'The Cuban clave: three accents, then two.', 'Listen first, clap the clave, then play.'],
  ],
  [
    'tresillo',
    3,
    4,
    95,
    'D..U ..D. D..U ..Dx',
    ['Tresillo 3-3-2', 'Des groupes de 3, 3 et 2 doubles croches.', 'Compte « 1-2-3, 1-2-3, 1-2 » sur les doubles croches.'],
    ['Tresillo 3-3-2', 'Groups of 3, 3 and 2 sixteenths.', 'Count “1-2-3, 1-2-3, 1-2” on the sixteenths.'],
  ],
  [
    'threes',
    3,
    4,
    80,
    'DuxUxuDuxUxuDuxU',
    [
      'Accents par trois',
      'Un accent toutes les trois cases sur un débit continu.',
      'Les accents glissent contre la pulsation : garde le pied sur les temps.',
    ],
    [
      'Accents in threes',
      'One accent every three slots over a constant stream.',
      'The accents drift against the beat: keep tapping your foot.',
    ],
  ],
  [
    'jazz-push',
    3,
    3,
    140,
    '..U ... D.. ..U | ... D.. ..U ...',
    [
      'Comping jazz',
      'Des accords posés en anticipation, avec beaucoup de silences.',
      'Les silences comptent : la main continue à battre le temps sans toucher.',
    ],
    [
      'Jazz comping',
      'Chords pushed ahead of the beat, with lots of space.',
      'The rests matter: keep your hand marking time without touching.',
    ],
  ],
  [
    'jazz-anticipation',
    3,
    3,
    150,
    '... ..U ... ..U | D.. ..U ... D..',
    [
      'Anticipations bebop',
      'Presque tout tombe juste avant le temps.',
      'Écoute la batterie : le charleston balancé donne la place exacte des coups.',
    ],
    [
      'Bebop anticipations',
      'Almost everything lands just before the beat.',
      'Listen to the drums: the swung hi-hat shows exactly where the strokes go.',
    ],
  ],
  [
    'neo-soul',
    3,
    4,
    75,
    'D..x ..d. xu.U ..xu',
    ['Neo-soul', 'Un groove lent et irrégulier, très en retenue.', 'Joue derrière le temps, coups légers sauf les accents.'],
    ['Neo-soul', 'A slow, uneven, laid-back groove.', 'Play behind the beat, light strokes except for the accents.'],
  ],
  [
    'disco-gallop',
    3,
    4,
    110,
    'xuDu xuDu x.dU DuxU',
    [
      'Disco-funk',
      'Rapide et continu, avec l’accent au milieu du temps.',
      'Petit mouvement de poignet : à ce tempo, l’amplitude te ralentit.',
    ],
    ['Disco funk', 'Fast and continuous, with the accent mid-beat.', 'Small wrist motion: at this tempo, big swings slow you down.'],
  ],
  [
    'broken-funk',
    3,
    4,
    90,
    '.uD. ..xU D.xu .U.x | D..u .ux. .uD. xuxu',
    [
      'Funk cassé',
      'Des départs à contretemps et des trous inattendus.',
      'Repère d’abord où tombent les quatre temps, puis place les coups autour.',
    ],
    ['Broken funk', 'Off-beat entries and unexpected gaps.', 'Find the four beats first, then place the strokes around them.'],
  ],
];

export const GROOVES: readonly RhythmPattern[] = DEFS.map(([id, level, perBeat, bpm, notation, fr, en]) => ({
  id,
  level,
  beats: 4,
  perBeat,
  bpm,
  bars: notation.includes('|') ? 2 : 1,
  ...parseGroove(notation, perBeat),
  name: fr[0],
  summary: fr[1],
  tip: fr[2],
  en: { name: en[0], summary: en[1], tip: en[2] },
}));
