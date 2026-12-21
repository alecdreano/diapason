import type { StringNumber } from '@/theory';
import type { TabNoteSpec, TabStep } from '../tablature';
import { type Exercise, type ExerciseBase, withEnglish } from './types';
import { EN_RIGHT_HAND_EXERCISES } from './en/rightHand';

/**
 * Exercices de main droite : étouffés / palm mute (`muting`) et fingerstyle (`fingerstyle`).
 * Les tablatures sont construites avec de petits assistants pour que les durées, les barres de mesure
 * et les doigts restent cohérents ; tout est revérifié par `tests/exercises-righthand.test.ts`.
 */

const D = '↓';
const U = '↑';

const N = (string: StringNumber, fret: number, extra: Partial<Omit<TabNoteSpec, 'string' | 'fret'>> = {}): TabNoteSpec => ({
  string,
  fret,
  ...extra,
});

interface Col {
  step: TabStep;
  finger: string;
}

const col = (above: string, beats: number, finger: string, ...notes: TabNoteSpec[]): Col => ({ step: { notes, beats, above }, finger });

/** Assemble les colonnes : barres de mesure déduites des durées (erreur si une note chevauche une barre). */
function build(cols: readonly Col[], perBar = 4): { steps: TabStep[]; bars: number[]; fingers?: string[] } {
  const steps = cols.map((c) => c.step);
  const bars: number[] = [];
  let t = 0;
  steps.forEach((s, i) => {
    if (i > 0 && t % perBar === 0) bars.push(i);
    const next = t + (s.beats ?? 1);
    if (Math.floor((next - 1e-9) / perBar) > Math.floor(t / perBar) && next % perBar !== 0)
      throw new Error(`note à cheval sur une barre (colonne ${i})`);
    t = next;
  });
  if (t % perBar !== 0) throw new Error(`mesure incomplète (${t} temps, mesures de ${perBar})`);
  const fingers = cols.map((c) => c.finger);
  return fingers.some((f) => f !== '') ? { steps, bars, fingers } : { steps, bars };
}

/** `count` colonnes égales, de sens de médiator alterné ↓↑ en partant de ↓. */
const run = (count: number, beats: number, note: (i: number) => TabNoteSpec[], finger = ''): Col[] =>
  Array.from({ length: count }, (_, i) => col(i % 2 === 0 ? D : U, beats, finger, ...note(i)));

const rep = <T>(n: number, f: (k: number) => T[]): T[] => Array.from({ length: n }, (_, k) => f(k)).flat();

// ─────────────────────────────────────────────────────────────────────────────
// Étouffés et palm mute
// ─────────────────────────────────────────────────────────────────────────────

const pm = { pm: true } as const;
const dead = { dead: true } as const;

/** Accord « mort » sur les cordes aiguës : frettes de la forme de l'accord, toutes étouffées. */
const deadChord = (frets: readonly [number, number, number]): TabNoteSpec[] => [
  N(3, frets[0], dead),
  N(2, frets[1], dead),
  N(1, frets[2], dead),
];

const mutingPalmEighths = build([...run(8, 0.5, () => [N(6, 0, pm)]), ...run(8, 0.5, () => [N(6, 0)])]);

const mutingPalmSixteenths = build([...run(16, 0.25, () => [N(6, 0, pm)]), ...run(16, 0.25, () => [N(5, 0, pm)])]);

const accentBar = (open: readonly number[]): Col[] => run(8, 0.5, (i) => [N(6, 0, open.includes(i) ? {} : pm)]);
const mutingAccent = build([...accentBar([0, 4]), ...accentBar([0, 3, 6]), ...accentBar([1, 3, 5, 7])]);

const gallopBar = (string: StringNumber): Col[] =>
  rep(4, () => [col(D, 0.5, '', N(string, 0, pm)), col(D, 0.25, '', N(string, 0, pm)), col(U, 0.25, '', N(string, 0, pm))]);
const mutingGallop = build([...gallopBar(6), ...gallopBar(5)]);

const powerBar = (low: StringNumber): Col[] =>
  run(8, 0.5, () => [N(low, 0, pm), N((low - 1) as StringNumber, 2, pm)], '1').map((c) => ({ ...c, step: { ...c.step, above: D } }));
const mutingPowerChords = build([...powerBar(6), ...powerBar(5), ...powerBar(4), ...powerBar(5)]);

const chordSingleBar = (low: StringNumber): Col[] =>
  rep(4, () => [
    col(D, 0.25, '1', N(low, 0, pm), N((low - 1) as StringNumber, 2, pm)),
    col(U, 0.25, '', N(low, 0, pm)),
    col(D, 0.25, '', N(low, 0, pm)),
    col(U, 0.25, '', N(low, 0, pm)),
  ]);
const mutingChordSingle = build([...chordSingleBar(6), ...chordSingleBar(5)]);

const clacBar = (bass1: TabNoteSpec, f1: string, bass2: TabNoteSpec, f2: string, dc: readonly [number, number, number]): Col[] => [
  col(D, 1, f1, bass1),
  col(D, 1, '', ...deadChord(dc)),
  col(D, 1, f2, bass2),
  col(D, 1, '', ...deadChord(dc)),
];
const mutingClac = build([...clacBar(N(5, 0), '', N(6, 0), '', [2, 1, 0]), ...clacBar(N(5, 3), '3', N(6, 3), '4', [0, 1, 0])]);

const chickBar = (bass1: TabNoteSpec, f1: string, bass2: TabNoteSpec, f2: string, dc: readonly [number, number, number]): Col[] => [
  col(D, 1, f1, bass1),
  col(D, 0.5, '', ...deadChord(dc)),
  col(U, 0.5, '', ...deadChord(dc)),
  col(D, 1, f2, bass2),
  col(D, 0.5, '', ...deadChord(dc)),
  col(U, 0.5, '', ...deadChord(dc)),
];
const mutingBoomChick = build([
  ...chickBar(N(6, 3), '2', N(4, 0), '', [0, 0, 3]), // Sol
  ...chickBar(N(4, 0), '', N(5, 0), '', [2, 3, 2]), // Ré
  ...chickBar(N(5, 3), '3', N(6, 3), '4', [0, 1, 0]), // Do
]);

const ghostBar = (real: readonly number[]): Col[] => run(16, 0.25, (i) => [N(4, 2, real.includes(i) ? {} : { ghost: true })], '1');
const mutingGhost = build([...ghostBar([0, 4, 8, 12]), ...ghostBar([0, 3, 6, 8, 11, 14])]);

const C_SILENT = [N(5, 3), N(4, 2), N(3, 0), N(2, 1), N(1, 0)];
const AM_SILENT = [N(5, 0), N(4, 2), N(3, 2), N(2, 1), N(1, 0)];
const strumQuarters = (notes: TabNoteSpec[], f: string): Col[] => rep(4, () => [col(D, 1, f, ...notes)]);
const strumPattern = (notes: TabNoteSpec[], f: string): Col[] =>
  rep(2, () => [col(D, 1, f, ...notes), col(D, 0.5, f, ...notes), col(U, 0.5, f, ...notes)]);
const mutingSilentLow = build([
  ...strumQuarters(C_SILENT, '3+2+1'),
  ...strumPattern(C_SILENT, '3+2+1'),
  ...strumPattern(AM_SILENT, '2+3+1'),
  ...strumPattern(C_SILENT, '3+2+1'),
]);

const staccatoBar = (stac: readonly boolean[]): Col[] =>
  ([0, 2, 3, 2] as const).map((fret, i) => col(D, 1, ['', '1', '2', '1'][i]!, N(5, fret, stac[i] ? pm : {})));
const mutingStaccato = build([
  ...staccatoBar([false, false, false, false]),
  ...staccatoBar([true, true, true, true]),
  ...staccatoBar([false, true, true, false]),
]);

const RIFF_FINGER: Record<number, string> = { 0: '', 3: '1', 5: '3' };
const riffBar = (frets: readonly number[]): Col[] =>
  run(8, 0.5, (i) => [N(6, frets[i]!, frets[i] === 0 ? pm : {})]).map((c, i) => ({ ...c, finger: RIFF_FINGER[frets[i]!]! }));
const mutingRiff = build([
  ...riffBar([0, 0, 0, 3, 0, 0, 5, 3]),
  ...riffBar([0, 0, 0, 0, 0, 5, 3, 0]),
  ...riffBar([0, 0, 0, 3, 0, 0, 5, 3]),
  ...riffBar([0, 0, 3, 0, 5, 3, 0, 0]),
]);

const MUTING: ExerciseBase[] = [
  {
    id: 'muting-palm-mute-single-string-eighths',
    technique: 'muting',
    title: 'Palm mute sur une corde, croches',
    level: 1,
    goal: 'Trouver le bon endroit de la paume et sentir la différence entre une note étouffée et une note libre.',
    how: [
      'Pose le tranchant de la main droite (côté auriculaire) sur les cordes, tout près du chevalet, à la limite entre la corde et la pièce du chevalet.',
      'Joue 8 croches ↓↑ sur la corde de Mi grave à vide, paume posée : le son doit être sourd mais garder une hauteur.',
      'Mesure suivante : relève la paume sans changer de geste de médiator et rejoue 8 croches libres.',
      'Enchaîne les deux mesures sans t’arrêter, en gardant le même volume.',
    ],
    tips: [
      'Trop près du manche, la note disparaît (juste un « tchk ») ; trop près du chevalet, elle sonne presque libre : bouge la paume de quelques millimètres.',
      'Le poignet reste détendu : c’est la main qui pose, pas le bras qui appuie.',
    ],
    ...mutingPalmEighths,
    bpm: { start: 60, target: 90 },
  },
  {
    id: 'muting-silent-low-string-chord',
    technique: 'muting',
    title: 'Accord sans la corde de Mi grave',
    level: 1,
    goal: 'Ne faire sonner que les cordes voulues d’un accord en étouffant la corde de Mi grave.',
    how: [
      'Forme Do (x32010) et laisse la pointe de l’annulaire frôler la corde de Mi grave : elle doit rester muette.',
      'Joue 4 noires ↓ en partant de la corde de La, puis le motif ↓ ↓↑ ↓ ↓↑ sans jamais toucher la corde de Mi grave.',
      'Passe à La mineur (x02210) : ici le pouce de la main gauche peut passer par-dessus le manche pour toucher la corde de Mi grave. Puis reviens à Do.',
    ],
    tips: [
      'Si un bourdonnement grave se fait entendre, la corde de Mi grave vibre : rapproche l’annulaire ou vise mieux avec le médiator.',
      'Ne crispe pas la main gauche : l’annulaire effleure la corde, il ne l’appuie pas.',
    ],
    ...mutingSilentLow,
    bpm: { start: 60, target: 90 },
  },
  {
    id: 'muting-folk-clac-basics',
    technique: 'muting',
    title: 'Le « clac » du folk : basse, accord mort',
    level: 1,
    goal: 'Produire un clac percussif en relâchant la main gauche, en alternance avec une basse nette.',
    how: [
      'Mesure de La mineur : basse La (corde 5 à vide), puis un clac, basse Mi (corde 6 à vide), puis un clac. Mesure de Do : basse Do (corde 5, frette 3), clac, basse Sol (corde 6, frette 3), clac.',
      'Pour le clac, relâche la pression de la main gauche (sans lever les doigts) et gratte les cordes 3-2-1 : tu n’entends que le bruit des cordes étouffées.',
      'Les noires restent régulières : la basse et le clac ont exactement la même durée.',
    ],
    tips: [
      'Si une note résonne pendant le clac, les doigts de la main gauche appuient encore trop.',
      'Le clac doit être aussi fort que la basse : le groove vient de cette alternance.',
    ],
    ...mutingClac,
    bpm: { start: 60, target: 90 },
  },
  {
    id: 'muting-palm-mute-sixteenths',
    technique: 'muting',
    title: 'Palm mute en doubles-croches, sur deux cordes',
    level: 2,
    goal: 'Tenir un palm mute régulier à vitesse de doubles-croches, puis le déplacer sur la corde voisine.',
    how: [
      'Une mesure de 16 doubles-croches ↓↑ sur la corde de Mi grave à vide, paume posée toujours au même endroit.',
      'La mesure suivante : même chose sur la corde de La. La paume ne doit pas bouger quand tu changes de corde.',
      'Commence lentement et accélère seulement quand toutes les notes ont le même volume.',
    ],
    tips: [
      'Les montées (↑) ont souvent moins de volume que les descentes : égalise-les.',
      'Si l’avant-bras se crispe, baisse le tempo : le palm mute rapide demande un geste petit et détendu.',
    ],
    ...mutingPalmSixteenths,
    bpm: { start: 60, target: 90 },
  },
  {
    id: 'muting-palm-mute-open-accent',
    technique: 'muting',
    title: 'Palm mute avec notes ouvertes en accent',
    level: 2,
    goal: 'Soulever la paume juste le temps d’une note pour créer un accent dans un flux étouffé.',
    how: [
      'Toutes les croches sont jouées au palm mute, sauf les notes d’accent : là, soulève la paume juste avant la note et repose-la juste après.',
      'Mesure 1 : l’accent tombe sur les temps 1 et 3. Mesure 2 : groupes 3 + 3 + 2 (accents sur le 1, le « et » du 2 et le 4). Mesure 3 : accents sur tous les contretemps.',
      'Garde les ↓↑ réguliers : seul le contact de la paume change.',
    ],
    tips: [
      'Une paume qui remonte trop tôt ou retombe trop tard fait « baver » les notes voisines.',
      'Les notes d’accent doivent sonner plus fort et plus longtemps : joue-les franchement.',
    ],
    ...mutingAccent,
    bpm: { start: 60, target: 100 },
  },
  {
    id: 'muting-staccato-vs-sustain',
    technique: 'muting',
    title: 'Durée : notes tenues et notes courtes (staccato)',
    level: 2,
    goal: 'Contrôler la durée de chaque note : la laisser sonner ou la couper net.',
    how: [
      'Mélodie sur la corde de La : à vide, frette 2 (index), frette 3 (majeur), frette 2. Mesure 1 : laisse chaque note sonner toute sa durée (tenue).',
      'Mesure 2 : coupe chaque note aussitôt après l’attaque (staccato) en effleurant la corde avec la paume ; la note courte est écrite avec le palm mute.',
      'Mesure 3 : tenue, staccato, staccato, tenue. Les attaques restent à la même place : seule la durée change.',
    ],
    tips: [
      'Ne ralentis pas pour couper : la coupure doit venir de la paume, pas d’un tempo qui flanche.',
      'Pour la note tenue, garde le doigt appuyé jusqu’au bout : lâcher trop tôt rend la note plus courte que prévu.',
    ],
    ...mutingStaccato,
    bpm: { start: 60, target: 100 },
  },
  {
    id: 'muting-palm-mute-gallop',
    technique: 'muting',
    title: 'Palm mute en galop (croche + 2 doubles)',
    level: 2,
    goal: 'Jouer le rythme de galop au palm mute : une croche suivie de deux doubles-croches, à chaque temps.',
    how: [
      'À chaque temps : croche ↓, double ↓, double ↑. Compte « un-et-a, deux-et-a… ».',
      'Mesure 1 sur la corde de Mi grave, mesure 2 sur la corde de La, tout à vide et au palm mute.',
      'Les deux doubles-croches sont exactement deux fois plus rapides que la croche : ne les écrase pas.',
    ],
    tips: [
      'Le ↓ ↓ ↑ ne s’alterne pas comme un ↓↑ classique : la main repart toujours vers le bas au début du temps suivant.',
      'Ne joue pas plus fort la double ↑ : les trois notes ont le même volume.',
    ],
    ...mutingGallop,
    bpm: { start: 60, target: 96 },
  },
  {
    id: 'muting-palm-mute-power-chords',
    technique: 'muting',
    title: 'Palm mute sur power chords',
    level: 2,
    goal: 'Étouffer deux cordes à la fois et enchaîner des power chords en croches régulières.',
    how: [
      'Power chord = deux notes : la fondamentale à vide et la quinte à la frette 2 (index) de la corde voisine. Mesures : Mi5, La5, Ré5, La5.',
      'Joue 8 croches ↓ par mesure, palm mute posé près du chevalet : les deux cordes doivent être étouffées de la même façon.',
      'Change d’accord en gardant le même doigt (index à la frette 2) : seule la paire de cordes change.',
    ],
    tips: [
      'Les cordes non jouées ne doivent pas sonner : si une troisième corde vibre, ton index la touche mal.',
      'Garde la paume à la même distance du chevalet quand tu passes d’une paire de cordes à l’autre.',
    ],
    ...mutingPowerChords,
    bpm: { start: 60, target: 110 },
  },
  {
    id: 'muting-folk-boom-chick-chick',
    technique: 'muting',
    title: 'Basse + claquements en croches (boom-chick-chick)',
    level: 2,
    goal: 'Ajouter un second claquement (↑) au motif basse + clac, comme dans le folk et le country.',
    how: [
      'Chaque moitié de mesure : une basse (1 temps), puis deux claquements ↓ et ↑ en croches (cordes 3-2-1 étouffées).',
      'Mesure Sol : basses Sol et Ré. Mesure Ré : basses Ré et La. Mesure Do : basses Do et Sol.',
      'Les claquements sont étouffés par la main gauche, pas par la droite : relâche la pression, garde les doigts posés.',
    ],
    tips: [
      'Le claquement ↑ doit être plus léger que le ↓ : il pose le groove sans l’écraser.',
      'Si la basse se met à traîner, c’est que tu la joues après le temps : elle tombe exactement sur le 1 et le 3.',
    ],
    ...mutingBoomChick,
    bpm: { start: 60, target: 100 },
  },
  {
    id: 'muting-ghost-notes-sixteenths',
    technique: 'muting',
    title: 'Notes fantômes en doubles-croches',
    level: 2,
    goal: 'Étouffer une note avec la main gauche pour obtenir un son percussif à peine hauteur, entre des notes pleines.',
    how: [
      'Index à la frette 2 de la corde de Ré. Les notes marquées (2) sont fantômes : desserre le doigt juste assez pour étouffer la corde sans la lâcher.',
      'Les ↓↑ de doubles-croches ne s’arrêtent jamais : seules les notes (2) sonnent à peine, les autres sont pleines.',
      'Mesure 1 : une note pleine par temps. Mesure 2 : motif 3 + 3 + 2 pour sentir un groove plus syncopé.',
    ],
    tips: [
      'Trop de pression : la note sonne comme une vraie note. Pas assez : le doigt quitte la corde et elle sonne à vide.',
      'Les notes fantômes sont toujours plus faibles que les notes pleines : c’est cet écart qui crée le rythme.',
    ],
    ...mutingGhost,
    bpm: { start: 50, target: 84 },
  },
  {
    id: 'muting-palm-mute-chord-single-sixteenths',
    technique: 'muting',
    title: 'Palm mute : accent d’accord et doubles-croches',
    level: 3,
    goal: 'Alterner un accent de power chord et trois notes seules au palm mute, en coups alternés rapides.',
    how: [
      'À chaque temps : power chord ↓ (corde basse + quinte), puis trois doubles-croches ↑ ↓ ↑ sur la corde basse seule, le tout au palm mute.',
      'Mesure 1 sur Mi5 (cordes 6-5), mesure 2 sur La5 (cordes 5-4).',
      'Le médiator ne s’arrête jamais : sur la note seule, il ne touche que la corde grave.',
    ],
    tips: [
      'Pour ne jouer que la corde grave sur les doubles, vise avec la pointe : le médiator ne descend pas sur la corde voisine.',
      'L’accent ↓ ne doit pas être beaucoup plus fort : tout le motif reste étouffé.',
    ],
    ...mutingChordSingle,
    bpm: { start: 60, target: 100 },
  },
  {
    id: 'muting-palm-mute-riff-e-minor',
    technique: 'muting',
    title: 'Riff en Mi mineur, palm mute et notes ouvertes',
    level: 3,
    goal: 'Appliquer le palm mute et les accents dans un riff complet en Mi pentatonique mineure (4 mesures).',
    how: [
      'La corde de Mi grave à vide est jouée au palm mute (P.M.) ; les notes Sol (frette 3, index) et La (frette 5, annulaire) sonnent libres : soulève la paume pour elles.',
      'Croches ↓↑ continues, 4 mesures. Fais bien ressortir les notes libres.',
      'Répète la grille en boucle : la dernière note est un Mi étouffé qui ramène à la première.',
    ],
    tips: [
      'Prépare la main gauche pendant la note précédente pour que Sol et La tombent en rythme.',
      'Le passage de P.M. à libre doit être net : ne laisse pas la paume « traîner » sur la note d’accent.',
    ],
    ...mutingRiff,
    bpm: { start: 70, target: 120 },
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Fingerstyle
// ─────────────────────────────────────────────────────────────────────────────

type Pos = readonly [StringNumber, number];
interface Chord {
  /** p1 = basse (fondamentale), p2 = basse alternée ; i, m, a = notes aiguës jouées par défaut. */
  p1: Pos;
  p2: Pos;
  i: Pos;
  m: Pos;
  a: Pos;
  /** Doigt de la main gauche par case (« corde:frette »). */
  ff: Readonly<Record<string, string>>;
}

const CHORDS = {
  C: { p1: [5, 3], p2: [6, 3], i: [3, 0], m: [2, 1], a: [1, 0], ff: { '5:3': '3', '6:3': '4', '2:1': '1' } },
  G: { p1: [6, 3], p2: [4, 0], i: [3, 0], m: [2, 0], a: [1, 3], ff: { '6:3': '2', '1:3': '3' } },
  Am: { p1: [5, 0], p2: [6, 0], i: [3, 2], m: [2, 1], a: [1, 0], ff: { '3:2': '3', '2:1': '1' } },
  Em: { p1: [6, 0], p2: [5, 2], i: [3, 0], m: [2, 0], a: [1, 0], ff: { '5:2': '2' } },
  D: { p1: [4, 0], p2: [5, 0], i: [3, 2], m: [2, 3], a: [1, 2], ff: { '3:2': '1', '2:3': '3', '1:2': '2' } },
} satisfies Record<string, Chord>;
type ChordName = keyof typeof CHORDS;

const FINGER_STRING = { i: 3, m: 2, a: 1 } as const;

/** Colonne fingerstyle : « p1+a » = pouce (basse) et annulaire ensemble ; « a@3 » = annulaire sur la frette 3 de la corde 1. */
function fs(name: ChordName, beats: number, tokens: string): Col {
  const ch: Chord = CHORDS[name];
  const parts = tokens.split('+').map((token) => {
    const [base, fret] = token.split('@') as [string, string | undefined];
    if (base === 'p1' || base === 'p2') return { pos: ch[base], letter: 'p' };
    if (base === 'i' || base === 'm' || base === 'a') {
      const pos: Pos = fret !== undefined ? [FINGER_STRING[base], Number(fret)] : ch[base];
      return { pos, letter: base };
    }
    throw new Error(`rôle inconnu : ${token}`);
  });
  const fingers = [...parts]
    .sort((x, y) => y.pos[0] - x.pos[0])
    .filter((p) => p.pos[1] > 0)
    .map((p) => {
      const f = ch.ff[`${p.pos[0]}:${p.pos[1]}`];
      if (!f) throw new Error(`doigt manquant pour ${name} ${p.pos[0]}:${p.pos[1]}`);
      return f;
    });
  return col(parts.map((p) => p.letter).join('+'), beats, fingers.join('+'), ...parts.map((p) => N(p.pos[0], p.pos[1])));
}

/** Une mesure : une colonne par rôle, toutes de la même durée. */
const fsBar = (name: ChordName, beats: number, ...tokens: string[]): Col[] => tokens.map((t) => fs(name, beats, t));

const fsThumbAlternating = build([
  ...fsBar('C', 1, 'p1', 'p2', 'p1', 'p2'),
  ...fsBar('Am', 1, 'p1', 'p2', 'p1', 'p2'),
  ...fsBar('G', 1, 'p1', 'p2', 'p1', 'p2'),
  ...fsBar('C', 1, 'p1', 'p2', 'p1', 'p2'),
]);

const PI = ['p1', 'i', 'p1', 'i', 'p1', 'i', 'p1', 'i'];
const fsThumbIndex = build([...fsBar('C', 0.5, ...PI), ...fsBar('Am', 0.5, ...PI), ...fsBar('G', 0.5, ...PI)]);

const fsPimaOpen = build([
  col('p', 1, '', N(4, 0)),
  col('i', 1, '', N(3, 0)),
  col('m', 1, '', N(2, 0)),
  col('a', 1, '', N(1, 0)),
  col('a', 1, '', N(1, 0)),
  col('m', 1, '', N(2, 0)),
  col('i', 1, '', N(3, 0)),
  col('p', 1, '', N(4, 0)),
]);

const pinchBar = (name: ChordName): Col[] => [
  fs(name, 1, 'p1+a'),
  fs(name, 0.5, 'i'),
  fs(name, 0.5, 'm'),
  fs(name, 1, 'p2+a'),
  fs(name, 0.5, 'i'),
  fs(name, 0.5, 'm'),
];
const fsPinch = build([...pinchBar('Am'), ...pinchBar('C'), ...pinchBar('G')]);

const waltzBar = (name: ChordName): Col[] => fsBar(name, 1, 'p1', 'i+m+a', 'i+m+a');
const fsWaltz = build([...waltzBar('C'), ...waltzBar('G'), ...waltzBar('Am'), ...waltzBar('Em')], 3);

const PIMAMI = ['p1', 'i', 'm', 'a', 'm', 'i'];
const fsClassic = build(
  (['Am', 'C', 'G', 'Em', 'D'] as const).flatMap((c) => fsBar(c, 0.5, ...PIMAMI)),
  3,
);

const BALLAD68 = ['p1', 'i', 'm', 'p2', 'i', 'm'];
const fsBallad68 = build(
  (['Em', 'D', 'C', 'G'] as const).flatMap((c) => fsBar(c, 0.5, ...BALLAD68)),
  3,
);

const ROLL_FORWARD = ['p1', 'i', 'm', 'p2', 'i', 'm', 'p1', 'i'];
const ROLL_BACK = ['p1', 'a', 'm', 'i', 'p2', 'a', 'm', 'i'];
const fsRolling = build([
  ...fsBar('G', 0.5, ...ROLL_FORWARD),
  ...fsBar('C', 0.5, ...ROLL_FORWARD),
  ...fsBar('D', 0.5, ...ROLL_FORWARD),
  ...fsBar('G', 0.5, ...ROLL_BACK),
]);

const TRAVIS_1 = ['p1', 'i', 'p2', 'i', 'p1', 'i', 'p2', 'i'];
const fsTravis1 = build((['C', 'G', 'C', 'G'] as const).flatMap((c) => fsBar(c, 0.5, ...TRAVIS_1)));

const TRAVIS_2 = ['p1', 'i', 'p2', 'm', 'p1', 'i', 'p2', 'm'];
const fsTravis2 = build((['G', 'Em', 'C', 'D'] as const).flatMap((c) => fsBar(c, 0.5, ...TRAVIS_2)));

/** Travis avec mélodie : pouce sur chaque temps, mélodie en 3 + 3 + 2 (donc en contretemps au milieu). */
const travisMelodyBar = (name: ChordName, e0: string, e3: string, e6: string): Col[] =>
  fsBar(name, 0.5, `p1+${e0}`, 'i', 'p2', e3, 'p1', 'm', `p2+${e6}`, 'i');
const fsTravis3 = build([
  ...travisMelodyBar('C', 'a', 'm', 'a'),
  ...travisMelodyBar('Am', 'a', 'm', 'a'),
  ...travisMelodyBar('G', 'a', 'm', 'a'),
  ...travisMelodyBar('C', 'a', 'm', 'a'),
]);

const independenceBar = (name: ChordName, second: 'p1' | 'p2'): Col[] =>
  [0, 1, 2, 3].flatMap((beat) => fsBar(name, 0.25, `${beat % 2 === 0 ? 'p1' : second}+i`, 'm', 'a', 'm'));
const fsIndependence = build([...independenceBar('Am', 'p2'), ...independenceBar('C', 'p2')]);

const FINGERSTYLE: ExerciseBase[] = [
  {
    id: 'fingerstyle-thumb-alternating-bass',
    technique: 'fingerstyle',
    title: 'Pouce seul : basses alternées Do – Sol',
    level: 1,
    goal: 'Automatiser le pouce qui alterne deux cordes graves, sans aucun autre doigt.',
    how: [
      'Joue uniquement du pouce (p) : une note par temps, qui alterne entre la basse de l’accord et sa seconde basse.',
      'Do : corde 5 (Do, frette 3, annulaire) puis corde 6 (Sol, frette 3, auriculaire). La mineur : cordes 5 et 6 à vide. Sol : corde 6 (frette 3) puis corde 4 à vide.',
      'Les autres doigts de la main droite restent près des cordes aiguës, relâchés. Compte 1-2-3-4 à voix haute.',
    ],
    tips: [
      'Le pouce joue vers le bas (vers la paume), avec son côté et pas seulement la pointe.',
      'Si une note est plus forte que l’autre, régule : la basse alternée doit être égale, c’est la base de tout le fingerstyle.',
    ],
    ...fsThumbAlternating,
    bpm: { start: 50, target: 80 },
  },
  {
    id: 'fingerstyle-thumb-index-fixed-bass',
    technique: 'fingerstyle',
    title: 'Pouce et index : basse fixe, corde 3 en réponse',
    level: 1,
    goal: 'Faire jouer le pouce et l’index en alternance régulière, chacun sur sa corde.',
    how: [
      'Pouce (p) sur la basse de l’accord, index (i) sur la corde 3 : p i p i p i p i, en croches.',
      'Mesures : Do (basse corde 5, frette 3), La mineur (corde 5 à vide, corde 3 frette 2), Sol (corde 6, frette 3).',
      'Le pouce et l’index ne jouent jamais en même temps ici ; chaque doigt revient à sa place après la note.',
    ],
    tips: [
      'L’index joue vers la paume en « tirant » la corde : ne la pince pas dans le vide.',
      'Garde le poignet immobile : seuls les doigts bougent.',
    ],
    ...fsThumbIndex,
    bpm: { start: 50, target: 72 },
  },
  {
    id: 'fingerstyle-pima-open-strings',
    technique: 'fingerstyle',
    title: 'p-i-m-a sur les cordes à vide, montée puis descente',
    level: 1,
    goal: 'Associer chaque doigt de la main droite à sa corde : p sur la 4, i sur la 3, m sur la 2, a sur la 1.',
    how: [
      'Mesure 1 : p i m a (une note par temps), chaque doigt sur sa corde à vide (Ré, Sol, Si, Mi).',
      'Mesure 2 : on redescend, a m i p, avec les mêmes doigts sur les mêmes cordes.',
      'Pose les doigts sur leurs cordes avant de commencer : tu vises avec le doigt avant de jouer.',
    ],
    tips: [
      'Quand la mesure 2 s’enchaîne sur la 1, le pouce est joué deux fois de suite sans aucune pause entre les deux.',
      'Si un doigt « traîne », regarde sa position avant la note : il doit déjà être sur la corde.',
    ],
    ...fsPimaOpen,
    bpm: { start: 50, target: 80 },
  },
  {
    id: 'fingerstyle-pinch-bass-and-treble',
    technique: 'fingerstyle',
    title: 'Pincer : basse et aiguë ensemble',
    level: 1,
    goal: 'Jouer simultanément une basse (pouce) et une note aiguë (annulaire), puis revenir sur i et m.',
    how: [
      'Temps 1 : « pinch » : le pouce joue la basse et l’annulaire joue la corde 1 exactement au même instant.',
      'Puis deux croches : index sur la corde 3, majeur sur la corde 2. Temps 3 : nouveau pinch avec la seconde basse.',
      'Mesures : La mineur, Do, Sol (les basses sont la fondamentale et la seconde basse de chaque accord).',
    ],
    tips: [
      'Les deux notes doivent partir en même temps (sinon on entend un arpège) : les doigts se ferment l’un vers l’autre.',
      'Les doigts i et m ne jouent qu’une note chacun : ne les laisse pas « se coller » aux cordes voisines.',
    ],
    ...fsPinch,
    bpm: { start: 50, target: 72 },
  },
  {
    id: 'fingerstyle-waltz-three-four',
    technique: 'fingerstyle',
    title: 'Valse en 3/4 : basse puis deux accords pincés',
    level: 1,
    goal: 'Jouer la valse du folk : une basse au temps 1, puis les trois cordes aiguës ensemble aux temps 2 et 3.',
    how: [
      'Temps 1 : le pouce joue la basse. Temps 2 et 3 : i, m et a pincent ensemble les cordes 3, 2 et 1.',
      'Mesures : Do, Sol, La mineur, Mi mineur. Compte 1-2-3 : la basse est un peu plus forte.',
      'Les pincés doivent être courts et égaux : les trois cordes partent ensemble.',
    ],
    tips: [
      'Reste léger sur les temps 2 et 3 : ce sont des « tchak » courts, pas des accents.',
      'Le temps 1 doit toujours tomber sur la basse : sinon la valse boite.',
    ],
    ...fsWaltz,
    bpm: { start: 60, target: 90 },
  },
  {
    id: 'fingerstyle-classic-pimami-arpeggio',
    technique: 'fingerstyle',
    title: 'Arpège classique p-i-m-a-m-i (La mineur, Do, Sol, Mi mineur, Ré)',
    level: 2,
    goal: 'Maîtriser l’arpège classique de six croches sur cinq accords courants.',
    how: [
      'Six croches par accord : p i m a m i. Le pouce joue la basse (cordes 4 à 6), i sur la 3, m sur la 2, a sur la 1.',
      'Change d’accord avec la main gauche pendant les deux dernières croches (m i) : prépare le doigté suivant avant que la basse tombe.',
      'Commence lentement, mesure par mesure, puis enchaîne toute la grille.',
    ],
    tips: [
      'Les doigts i m a doivent « se replier » après chaque note : si le majeur reste tendu, le pouce est gêné.',
      'Pour Ré, la basse est la corde 4 : démarre bien sur la corde de Ré, pas sur la La.',
    ],
    ...fsClassic,
    bpm: { start: 50, target: 84 },
  },
  {
    id: 'fingerstyle-ballad-six-eight',
    technique: 'fingerstyle',
    title: 'Ballade en 6/8 : p-i-m, p-i-m',
    level: 2,
    goal: 'Jouer deux groupes de trois croches avec deux basses différentes : le balancement de la ballade en 6/8.',
    how: [
      'Chaque mesure compte six croches en deux groupes de trois : (p i m) (p i m). Le pouce change de basse au second groupe.',
      'Mesures : Mi mineur, Ré, Do, Sol. Ressens deux grands temps par mesure (le 1 et le 4).',
      'Une mesure dure trois temps de métronome (six croches) : un tempo de noire plus lent que d’habitude est normal.',
    ],
    tips: [
      'Appuie légèrement sur la première note de chaque groupe (la basse) : tout le balancement est là.',
      'Le 6/8 se chante « un-deux-trois, quatre-cinq-six » : fredonne-le avant de le jouer.',
    ],
    ...fsBallad68,
    bpm: { start: 50, target: 72 },
  },
  {
    id: 'fingerstyle-rolling-three-three-two',
    technique: 'fingerstyle',
    title: 'Roulades 3-3-2 (rolling) sur Sol, Do, Ré',
    level: 2,
    goal: 'Enchaîner des roulades de doigts en groupes de 3 + 3 + 2 croches, vers l’aigu puis vers le grave.',
    how: [
      'Mesures 1 à 3 : p i m | p i m | p i (roulade « avant »), avec deux basses différentes pour le pouce.',
      'Mesure 4 : retour : p a m i | p a m i (roulade « arrière » : a, m, i remontent vers le pouce).',
      'Accentue le premier temps de chaque groupe pour sentir le 3-3-2.',
    ],
    tips: [
      'Dans une roulade, les doigts jouent en vague : chaque doigt part dès que le précédent est parti.',
      'Si le rythme s’aplatit, chante « 1-2-3, 1-2-3, 1-2 » à voix haute.',
    ],
    ...fsRolling,
    bpm: { start: 50, target: 92 },
  },
  {
    id: 'fingerstyle-travis-c-g',
    technique: 'fingerstyle',
    title: 'Basse alternée (Travis) : Do et Sol',
    level: 2,
    goal: 'Mettre en place le pouce qui alterne deux basses sur les temps, avec l’index en contretemps.',
    how: [
      'Le pouce joue sur chaque temps en alternant les deux basses (Do puis Sol, Sol puis Ré) ; l’index joue la corde 3 entre les temps.',
      'Mesures : Do, Sol, Do, Sol. Le pouce ne s’arrête jamais : même s’il joue seul au début, la basse est ton métronome.',
      'Travaille d’abord le pouce seul (exercice 1), puis ajoute l’index.',
    ],
    tips: ['L’index doit tomber exactement entre deux basses : ni trop tôt ni trop tard.', 'La basse doit rester plus forte que l’index.'],
    ...fsTravis1,
    bpm: { start: 50, target: 92 },
  },
  {
    id: 'fingerstyle-travis-key-of-g',
    technique: 'fingerstyle',
    title: 'Travis dans la tonalité de Sol : Sol, Mi mineur, Do, Ré',
    level: 2,
    goal: 'Étendre la basse alternée aux accords d’une tonalité, avec index et majeur en contretemps.',
    how: [
      'Pouce sur chaque temps, alternant les deux basses de l’accord ; index sur le premier contretemps, majeur sur le second, et ainsi de suite.',
      'Mesures : Sol, Mi mineur, Do, Ré. Change d’accord à la fin de chaque mesure, pendant le contretemps.',
      'Compte les croches « 1-et-2-et-3-et-4-et ».',
    ],
    tips: [
      'Pour Mi mineur, la seconde basse est sur la corde 5 (frette 2, majeur) : ne saute pas sur la corde 4.',
      'Ne regarde pas ta main droite : elle doit trouver seule ses cordes.',
    ],
    ...fsTravis2,
    bpm: { start: 50, target: 92 },
  },
  {
    id: 'fingerstyle-travis-syncopated-melody',
    technique: 'fingerstyle',
    title: 'Travis avec mélodie syncopée (Do, La mineur, Sol, Do)',
    level: 3,
    goal: 'Faire chanter une mélodie en 3 + 3 + 2 au-dessus d’une basse alternée régulière.',
    how: [
      'Le pouce reste sur chaque temps. La mélodie (corde 1 puis corde 2 puis corde 1) tombe sur le 1, sur le « et » du 2 et sur le 4 : le « et » du 2 est la syncope.',
      'Quand la mélodie tombe sur un temps, elle est pincée avec le pouce (basse + aiguë ensemble).',
      'Travaille la basse et la mélodie séparément, puis ensemble très lentement.',
    ],
    tips: [
      'La syncope arrive seule, sans basse : ne la retarde pas pour attendre le pouce.',
      'Les contretemps i et m restent légers : la mélodie doit passer au premier plan.',
    ],
    ...fsTravis3,
    bpm: { start: 50, target: 100 },
  },
  {
    id: 'fingerstyle-independence-sixteenths',
    technique: 'fingerstyle',
    title: 'Indépendance : basse sur les temps, mélodie en doubles-croches',
    level: 3,
    goal: 'Garder le pouce régulier sur les temps pendant que les trois autres doigts jouent des doubles-croches.',
    how: [
      'Le pouce joue sur chaque temps (en alternant deux basses), toujours pincé avec l’index ; puis m, a, m en doubles-croches.',
      'Mesures : La mineur puis Do. Dans chaque temps, les quatre notes sont : p+i, m, a, m.',
      'Commence très lentement (40) et vérifie que le pouce ne s’avance pas : il doit rester sur le temps.',
    ],
    tips: [
      'Le piège classique : le pouce accélère avec les doigts. Regarde-le, ou frappe du pied sur chaque temps.',
      'Si une note saute, ralentis de 10 BPM et reviens à la vitesse avec le métronome.',
    ],
    ...fsIndependence,
    bpm: { start: 40, target: 84 },
  },
];

export const RIGHT_HAND_EXERCISES: readonly Exercise[] = withEnglish([...MUTING, ...FINGERSTYLE], EN_RIGHT_HAND_EXERCISES);
