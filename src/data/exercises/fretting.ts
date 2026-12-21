import type { StringNumber } from '@/theory';
import type { Link, TabNoteSpec, TabStep } from '../tablature';
import { type Exercise, type ExerciseBase, type ExerciseLevel, type TechniqueId, withEnglish } from './types';
import { EN_FRETTING_EXERCISES } from './en/fretting';

/**
 * Exercices de main gauche : legato, glissés, bends, tapping, harmoniques.
 * Un peu de notation compacte pour que les motifs restent lisibles :
 * chaque « colonne » = une note (ou un accord), son doigt (main gauche), un repère au-dessus, une durée en temps.
 */

interface Col {
  notes: TabNoteSpec[];
  fg: string;
  ab?: string;
  b: number;
}
interface Opt {
  ab?: string;
  b?: number;
  vib?: boolean;
  ghost?: boolean;
  harmonic?: boolean;
  pinch?: boolean;
}

const note = (string: StringNumber, fret: number, link?: Link, o: Opt = {}): TabNoteSpec => ({
  string,
  fret,
  ...(link ? { link } : {}),
  ...(o.vib ? { vib: true } : {}),
  ...(o.ghost ? { ghost: true } : {}),
  ...(o.harmonic ? { harmonic: true } : {}),
  ...(o.pinch ? { pinch: true } : {}),
});
const col = (notes: TabNoteSpec[], fg: string, o: Opt = {}): Col => ({ notes, fg, ab: o.ab, b: o.b ?? 0.5 });
const n = (s: StringNumber, f: number, fg: string, link?: Link, o: Opt = {}): Col => col([note(s, f, link, o)], fg, o);

/** Note piquée (↓ ou ↑). */
const pk = (s: StringNumber, f: number, fg: string, ab: string, b = 0.5, o: Opt = {}): Col => n(s, f, fg, undefined, { ...o, ab, b });
/** Hammer-on (note liée montante). */
const hm = (s: StringNumber, f: number, fg: string, b = 0.5): Col => n(s, f, fg, 'h', { b });
/** Pull-off (note liée descendante). */
const po = (s: StringNumber, f: number, fg: string, b = 0.5): Col => n(s, f, fg, 'p', { b });
/** Glissé vers la frette f (montant `/`, descendant `\`). */
const sl = (s: StringNumber, f: number, fg: string, b = 1, down = false): Col => n(s, f, fg, down ? '\\' : '/', { b });
/** Bend vers la frette f (la hauteur d’arrivée est celle de cette frette). */
const bd = (s: StringNumber, f: number, fg: string, b = 1, o: Opt = {}): Col => n(s, f, fg, 'b', { ...o, b });
/** Relâché vers la frette f. */
const rl = (s: StringNumber, f: number, fg: string, b = 1): Col => n(s, f, fg, 'r', { b });
/** Note frappée de la main droite (tapping). */
const tp = (s: StringNumber, f: number, b = 0.5): Col => n(s, f, '', 't', { ab: 'tap', b });
/** Harmonique naturelle. */
const hn = (s: StringNumber, f: number, ab: string | undefined, b = 1, fg = '1'): Col => n(s, f, fg, undefined, { ab, b, harmonic: true });
/** Harmonique artificielle (note appuyée f, sonne une octave plus haut). */
const ah = (s: StringNumber, f: number, fg: string, b = 1, ab?: string): Col => n(s, f, fg, undefined, { ab, b, pinch: true });

const dir = (k: number): string => (k % 2 === 0 ? '↓' : '↑');
const rep = <T>(xs: T[], k: number): T[] => Array.from({ length: k }, () => xs).flat();

function mk(
  meta: {
    id: string;
    technique: TechniqueId;
    title: string;
    level: ExerciseLevel;
    goal: string;
    how: string[];
    tips: string[];
    bpm: { start: number; target: number };
    reps?: number;
  },
  cols: Col[],
): ExerciseBase {
  const steps: TabStep[] = cols.map((c) => ({ notes: c.notes, beats: c.b, ...(c.ab ? { above: c.ab } : {}) }));
  const bars: number[] = [];
  let beats = 0;
  cols.forEach((c, i) => {
    if (i > 0 && beats > 0 && beats % 4 === 0) bars.push(i);
    beats += c.b;
  });
  return { ...meta, steps, bars, fingers: cols.map((c) => c.fg) };
}

/* ------------------------------------------------------------------ LEGATO */

/** Paires (a, b) d’une même corde : a piquée, b liée. */
const hammerPairs = (s: StringNumber, pairs: [number, number][], fa: string, fb: string): Col[] => {
  let k = 0;
  return pairs.flatMap(([a, b]) => [pk(s, a, fa, dir(k++)), hm(s, b, fb), pk(s, a, fa, dir(k++)), hm(s, b, fb)]);
};
const pullPairs = (s: StringNumber, pairs: [number, number][], fa: string, fb: string): Col[] => {
  let k = 0;
  return pairs.flatMap(([hi, lo]) => [pk(s, hi, fa, dir(k++)), po(s, lo, fb), pk(s, hi, fa, dir(k++)), po(s, lo, fb)]);
};
/** Trille : a piquée une fois, puis b (hammer) / a (pull) en alternance, 8 colonnes. */
const trill8 = (s: StringNumber, a: number, b: number, fa: string, fb: string, ab: string): Col[] => [
  pk(s, a, fa, ab),
  hm(s, b, fb),
  po(s, a, fa),
  hm(s, b, fb),
  po(s, a, fa),
  hm(s, b, fb),
  po(s, a, fa),
  hm(s, b, fb),
];

/** Gamme de Sol majeur, 3 notes par corde : [corde, frettes, doigts]. */
const G_MAJOR_3NPS: [StringNumber, [number, number, number], [string, string, string]][] = [
  [6, [3, 5, 7], ['1', '3', '4']],
  [5, [3, 5, 7], ['1', '3', '4']],
  [4, [4, 5, 7], ['1', '2', '4']],
  [3, [4, 5, 7], ['1', '2', '4']],
  [2, [5, 7, 8], ['1', '3', '4']],
  [1, [5, 7, 8], ['1', '3', '4']],
];
const gMajorUp: Col[] = G_MAJOR_3NPS.flatMap(([s, [a, b, c], [fa, fb, fc]], i) => [pk(s, a, fa, dir(i)), hm(s, b, fb), hm(s, c, fc)]);
gMajorUp[17] = hm(1, 8, '4', 1.5); // la note la plus aiguë dure un peu plus
const gMajorDown: Col[] = [...G_MAJOR_3NPS]
  .reverse()
  .flatMap(([s, [a, b, c], [fa, fb, fc]], i) => [pk(s, c, fc, dir(i)), po(s, b, fb), po(s, a, fa)]);
gMajorDown[gMajorDown.length - 1] = po(6, 3, '1', 1.5);

/** Pentatonique de La mineur, position 5 : [corde, frette basse, frette haute, doigt haut]. */
const AM_PENT: [StringNumber, number, number, string][] = [
  [6, 5, 8, '4'],
  [5, 5, 7, '3'],
  [4, 5, 7, '3'],
  [3, 5, 7, '3'],
  [2, 5, 8, '4'],
  [1, 5, 8, '4'],
];
const amPentUp: Col[] = AM_PENT.flatMap(([s, lo, hi, fh], i) => [pk(s, lo, '1', dir(i)), hm(s, hi, fh)]);
const amPentDown: Col[] = [...AM_PENT].reverse().flatMap(([s, lo, hi, fh], i) => [pk(s, hi, fh, dir(i)), po(s, lo, '1')]);

const chrom = (s: StringNumber, up: boolean, ab: string): Col[] =>
  up ? [pk(s, 5, '1', ab), hm(s, 6, '2'), hm(s, 7, '3'), hm(s, 8, '4')] : [pk(s, 8, '4', ab), po(s, 7, '3'), po(s, 6, '2'), po(s, 5, '1')];

const LEGATO: ExerciseBase[] = [
  mk(
    {
      id: 'legato-trill-1-3',
      technique: 'legato',
      title: 'Trille 5–7, doigts 1-3',
      level: 1,
      goal: 'Apprendre le va-et-vient hammer-on / pull-off sur une seule note piquée, avec les doigts 1 et 3.',
      how: [
        'Pique la note de la frette 5 (corde 2) avec l’index, puis laisse la main gauche faire le reste : l’annulaire frappe la frette 7 (h), puis tu l’arraches (p) vers la frette 5.',
        'Le hammer-on : le doigt tombe « de haut », pile derrière la frette, avec de la force. Le pull-off : ne lève pas le doigt, tire-le légèrement vers le sol pour pincer la corde.',
        'Garde l’index appuyé sur la frette 5 pendant toute la trille. Commence très lentement : toutes les notes doivent avoir le même volume.',
      ],
      tips: [
        'Notes liées trop faibles ou muettes : frappe plus fort et plus près de la frette, pas plus vite.',
        'Ne décolle pas les doigts de la corde : un doigt qui s’envole ralentit la trille.',
      ],
      bpm: { start: 60, target: 84 },
      reps: 2,
    },
    [pk(2, 5, '1', '↓', 1), ...rep([hm(2, 7, '3'), po(2, 5, '1')], 3)],
  ),
  mk(
    {
      id: 'legato-hammer-ons-only',
      technique: 'legato',
      title: 'Hammer-ons seuls, doigts 1-3, quatre positions',
      level: 1,
      goal: 'Rendre le hammer-on aussi fort et net que la note piquée, sur toute la longueur du manche.',
      how: [
        'Pique la première note de chaque paire (alternance ↓ ↑), puis frappe la seconde avec l’annulaire : un seul coup de médiator par paire.',
        'La position se décale d’une frette toutes les deux paires (5-7, 6-8, 7-9, 8-10) : garde index et annulaire, déplace toute la main.',
        'Écoute : la note liée doit sonner aussi fort que la piquée. Si elle est plus faible, frappe plus franchement.',
      ],
      tips: [
        'Frapper la corde sur le côté de la frette (trop loin) donne un son étouffé : vise juste derrière la barre.',
        'Ne crispe pas le pouce : il suit la main sans serrer le manche.',
      ],
      bpm: { start: 56, target: 76 },
    },
    hammerPairs(
      3,
      [
        [5, 7],
        [6, 8],
        [7, 9],
        [8, 10],
      ],
      '1',
      '3',
    ),
  ),
  mk(
    {
      id: 'legato-pull-offs-only',
      technique: 'legato',
      title: 'Pull-offs seuls, doigts 3-1, quatre positions',
      level: 1,
      goal: 'Travailler le pull-off isolé : la note d’arrivée doit sonner nette, sans médiator.',
      how: [
        'Pose les deux doigts (annulaire sur la note haute, index sur la note basse) avant de piquer la note haute.',
        'En relevant l’annulaire, tire la corde vers le bas (vers le sol) : c’est ce petit « pincement » qui fait sonner l’index.',
        'Les paires descendent le manche : 8-10 devient 7-9, puis 6-8, puis 5-7. Alterne ↓ ↑ pour piquer.',
      ],
      tips: [
        'Si la note d’arrivée est muette, ton index n’appuie pas assez : il doit être posé avant le pull-off.',
        'Ne frotte pas les cordes voisines en tirant : le geste est court, vers le bas, jamais vers l’avant.',
      ],
      bpm: { start: 56, target: 76 },
    },
    pullPairs(
      3,
      [
        [10, 8],
        [9, 7],
        [8, 6],
        [7, 5],
      ],
      '3',
      '1',
    ),
  ),
  mk(
    {
      id: 'legato-trill-1-4',
      technique: 'legato',
      title: 'Trille 5–8, doigts 1-4 (écart de trois frettes)',
      level: 2,
      goal: 'Muscler l’auriculaire et la précision de l’écart index–auriculaire avec le legato.',
      how: [
        'Index sur la frette 5, auriculaire sur la frette 8 : le majeur et l’annulaire restent légèrement au-dessus des cordes, prêts à servir.',
        'Une seule note piquée par groupe de huit : le reste est joué à la main gauche. Deuxième groupe une frette plus haut (6-9).',
        'Commence à un tempo où la trille est parfaitement régulière. L’auriculaire est le plus faible : il ne doit pas hésiter ni s’aplatir.',
      ],
      tips: [
        'Si l’auriculaire s’écrase, arrondis-le et frappe avec la pointe, pas à plat.',
        'Ne fais pas pivoter le poignet pour atteindre : garde la main stable et laisse les doigts s’étirer.',
      ],
      bpm: { start: 60, target: 92 },
    },
    [...trill8(2, 5, 8, '1', '4', '↓'), ...trill8(2, 6, 9, '1', '4', '↑')],
  ),
  mk(
    {
      id: 'legato-trills-1-2-2-3-3-4',
      technique: 'legato',
      title: 'Trilles par doigts voisins : 1-2, 2-3, 3-4',
      level: 2,
      goal: 'Rendre indépendants tous les couples de doigts voisins en legato.',
      how: [
        'Chaque groupe est une trille de huit notes jouée avec une seule attaque : 5-6 (doigts 1-2), 6-7 (2-3), 7-8 (3-4), puis retour en 6-7.',
        'Garde le doigt bas de la trille appuyé en permanence et frappe avec l’autre : il n’y a qu’un seul doigt qui travaille à la fois.',
        'Les couples 3-4 et 2-3 sont les plus difficiles : consacre-leur plus de répétitions.',
      ],
      tips: [
        'Les doigts 3 et 4 bougent ensemble par réflexe : sépare-les en ralentissant jusqu’à ce qu’ils soient indépendants.',
        'Garde le pouce derrière le manche, vers le milieu, sans le crisper.',
      ],
      bpm: { start: 60, target: 96 },
    },
    [
      ...trill8(2, 5, 6, '1', '2', '↓'),
      ...trill8(2, 6, 7, '2', '3', '↑'),
      ...trill8(2, 7, 8, '3', '4', '↓'),
      ...trill8(2, 6, 7, '2', '3', '↑'),
    ],
  ),
  mk(
    {
      id: 'legato-chromatic-1234-one-string',
      technique: 'legato',
      title: 'Chromatique legato 1-2-3-4, une corde',
      level: 2,
      goal: 'Monter et descendre quatre frettes consécutives en legato, un doigt par frette.',
      how: [
        'Pique la frette 5 (index), puis frappe 6, 7, 8 avec majeur, annulaire, auriculaire (h h h), et redescends 7, 6 en pull-offs (p p).',
        'Le motif dure six notes : un seul coup de médiator tous les six temps de croche, en alternant ↓ ↑ d’un cycle à l’autre.',
        'Garde l’index appuyé sur la frette 5 pendant tout le motif : il sert de base aux pull-offs.',
      ],
      tips: [
        'Le doigt qui vient de frapper doit rester près de la corde, prêt à tirer : ne le laisse pas voler.',
        'Si les pull-offs sont plus faibles que les hammer-ons, tire un peu plus fort vers le bas.',
      ],
      bpm: { start: 60, target: 96 },
    },
    rep([pk(2, 5, '1', '↓'), hm(2, 6, '2'), hm(2, 7, '3'), hm(2, 8, '4'), po(2, 7, '3'), po(2, 6, '2')], 4).map((c, i) =>
      c.ab ? { ...c, ab: dir(i / 6) } : c,
    ),
  ),
  mk(
    {
      id: 'legato-chromatic-1234-two-strings',
      technique: 'legato',
      title: 'Chromatique legato 1-2-3-4, deux cordes',
      level: 2,
      goal: 'Enchaîner deux cordes en legato : une attaque au médiator à chaque changement de corde.',
      how: [
        'Corde 3 : pique la frette 5, puis h h h jusqu’à la frette 8. Corde 2 : pique la frette 8, puis p p p jusqu’à la frette 5.',
        'Le médiator ne joue qu’au changement de corde : ↓ à la première, ↑ à la suivante. Deuxième passage sur les cordes 2 et 1.',
        'Garde les quatre doigts en forme au-dessus du manche : ils doivent retomber chacun sur « leur » frette, sans chercher.',
      ],
      tips: [
        'Le pull-off final doit laisser la note de la frette 5 sonner : tire bien la corde vers le bas.',
        'Étouffe la corde précédente avec le plat du doigt qui joue, pour éviter les notes parasites.',
      ],
      bpm: { start: 60, target: 100 },
    },
    [...chrom(3, true, '↓'), ...chrom(2, false, '↑'), ...chrom(2, true, '↓'), ...chrom(1, false, '↑')],
  ),
  mk(
    {
      id: 'legato-pentatonic-am-two-per-string',
      technique: 'legato',
      title: 'Pentatonique La mineur en legato intégral (position 5)',
      level: 2,
      goal: 'Jouer toute une boîte de pentatonique avec une attaque par corde, à la montée et à la descente.',
      how: [
        'Boîte 1 de La mineur, position 5 : sur chaque corde, pique la note basse puis frappe la note haute (hammer-on) à la montée ; à la descente, pique la note haute et tire vers la basse (pull-off).',
        'Doigts : 1 et 4 sur les cordes 6, 2 et 1 (frettes 5 et 8) ; 1 et 3 sur les cordes 5, 4 et 3 (frettes 5 et 7).',
        'Alterne ↓ ↑ pour toutes les attaques. Les hammer-ons et pull-offs doivent avoir le même volume que les notes piquées.',
      ],
      tips: [
        'Quand tu changes de corde, étouffe la précédente avec le doigt qui vient de jouer : sinon les cordes se mélangent.',
        'Le volume baisse souvent aux pull-offs : tire davantage plutôt que d’accélérer.',
      ],
      bpm: { start: 60, target: 100 },
    },
    [...amPentUp, ...amPentDown],
  ),
  mk(
    {
      id: 'legato-pull-off-cascade',
      technique: 'legato',
      title: 'Cascade de pull-offs 4-3-2-1',
      level: 2,
      goal: 'Descendre quatre frettes avec une seule attaque, puis déplacer le motif vers les graves.',
      how: [
        'Pose les quatre doigts (frettes 8, 7, 6, 5 de la corde 2), pique la frette 8, puis relâche successivement l’auriculaire, l’annulaire et le majeur en tirant légèrement.',
        'Le motif redescend d’une frette à chaque reprise (8-5, 7-4, 6-3, 5-2) : garde le même geste partout.',
        'Alterne ↓ ↑ pour piquer la première note de chaque cascade.',
      ],
      tips: [
        'Chaque doigt doit être posé avant de piquer : sinon une des notes de la cascade sera muette.',
        'Un pull-off trop mou rend la cascade inaudible : exagère le petit geste de tirage au début.',
      ],
      bpm: { start: 60, target: 96 },
    },
    [0, 1, 2, 3].flatMap((k) => {
      const top = 8 - k; // cascades 8-5, 7-4, 6-3, 5-2
      return [pk(2, top, '4', dir(k)), po(2, top - 1, '3'), po(2, top - 2, '2'), po(2, top - 3, '1')];
    }),
  ),
  mk(
    {
      id: 'legato-chromatic-1234-four-strings',
      technique: 'legato',
      title: 'Chromatique legato en serpent sur quatre cordes',
      level: 3,
      goal: 'Monter et descendre quatre frettes en changeant de corde à chaque groupe, sans perdre la régularité.',
      how: [
        'Corde 4 : pique la frette 5, puis h h h jusqu’à 8. Corde 3 : pique la frette 8, puis p p p jusqu’à 5. Corde 2 : de nouveau vers le haut. Corde 1 : de nouveau vers le bas.',
        'Une attaque par corde, en alternant ↓ ↑ ↓ ↑ : le sens du médiator suit simplement le sens de la montée de cordes.',
        'Attention au passage d’une corde à l’autre : le doigt qui vient de jouer étouffe la corde précédente en s’aplatissant légèrement.',
      ],
      tips: [
        'Entraîne d’abord deux cordes (exercice précédent) avant d’enchaîner quatre cordes.',
        'Ralentis aux changements de corde : c’est là que le rythme se détraque.',
      ],
      bpm: { start: 60, target: 104 },
    },
    [...chrom(4, true, '↓'), ...chrom(3, false, '↑'), ...chrom(2, true, '↓'), ...chrom(1, false, '↑')],
  ),
  mk(
    {
      id: 'legato-g-major-three-notes-per-string',
      technique: 'legato',
      title: 'Sol majeur, 3 notes par corde, legato intégral',
      level: 3,
      goal: 'Parcourir une gamme majeure sur six cordes avec une seule attaque par corde, montée et descente.',
      how: [
        'Gamme de Sol majeur (frettes 3 à 8). Cordes 6 et 5 : frettes 3-5-7 (doigts 1-3-4). Cordes 4 et 3 : 4-5-7 (1-2-4). Cordes 2 et 1 : 5-7-8 (1-3-4).',
        'À la montée : une attaque par corde, puis h h. À la descente : pique la note haute, puis p p. Alterne ↓ ↑ pour les attaques.',
        'Les deux notes de chaque groupe de trois doivent sonner aussi fort que la piquée. Prends le temps de les écouter.',
      ],
      tips: [
        'Les écarts changent d’une corde à l’autre (1-2-4 ou 1-3-4) : repère-les avant de jouer vite.',
        'Si le volume chute à la descente, c’est que tu tires trop doucement : insiste sur le pull-off.',
      ],
      bpm: { start: 56, target: 108 },
    },
    [...gMajorUp, ...gMajorDown],
  ),
];

/* ------------------------------------------------------------------ GLISSÉS */

const slideLoop = (s: StringNumber, a: number, b: number, fg = '1', beats = 1): Col[] => [
  pk(s, a, fg, '↓', beats),
  sl(s, b, fg, beats),
  pk(s, b, fg, '↑', beats),
  sl(s, a, fg, beats, true),
];

const SLIDES: ExerciseBase[] = [
  mk(
    {
      id: 'slides-semitone',
      technique: 'slides',
      title: 'Glissé d’un demi-ton (une frette)',
      level: 1,
      goal: 'Sentir le plus petit glissé : une frette, sans lâcher la corde.',
      how: [
        'Pique la frette 7 de la corde 2 avec l’index ; sans décoller le doigt, glisse-le jusqu’à la frette 8 (/), puis re-pique et redescends (\\).',
        'Garde la pression : assez pour que la corde sonne, pas trop pour que le doigt glisse librement.',
        'Écoute la hauteur d’arrivée : la frette 8 doit sonner juste (compare avec la note piquée).',
      ],
      tips: [
        'Si la note s’éteint pendant le glissé, tu relâches la pression : maintiens-la.',
        'Garde le pouce relâché derrière le manche pour que la main puisse se déplacer sans à-coups.',
      ],
      bpm: { start: 50, target: 80 },
    },
    slideLoop(2, 7, 8),
  ),
  mk(
    {
      id: 'slides-whole-tone',
      technique: 'slides',
      title: 'Glissé d’un ton (deux frettes)',
      level: 1,
      goal: 'Viser avec précision une note située deux frettes plus loin.',
      how: [
        'Pique la frette 5 de la corde 2, glisse jusqu’à la frette 7 (/), re-pique la frette 7, puis redescends (\\) jusqu’à la frette 5.',
        'Le doigt reste le même du début à la fin : l’index (ou l’annulaire) glisse sans se lever.',
        'Le geste vient de l’avant-bras, pas du poignet : la main reste dans le prolongement du bras.',
      ],
      tips: [
        'Compte les barres de frettes avec le bout du doigt pour mesurer la distance, sans regarder.',
        'Un glissé trop court donne une note fausse : si tu hésites, joue la note d’arrivée à vide pour l’avoir en tête.',
      ],
      bpm: { start: 50, target: 80 },
    },
    slideLoop(2, 5, 7),
  ),
  mk(
    {
      id: 'slides-two-tones',
      technique: 'slides',
      title: 'Glissé de deux tons (quatre frettes)',
      level: 1,
      goal: 'Étendre le geste : franchir quatre frettes d’un seul mouvement.',
      how: [
        'Pique la frette 5 de la corde 2, glisse jusqu’à la frette 9 (/), re-pique et redescends jusqu’à la frette 5 (\\).',
        'Accélère légèrement le mouvement au milieu du glissé, puis ralentis à l’arrivée pour viser juste.',
        'Garde la pression constante : tu dois entendre la note monter de façon continue.',
      ],
      tips: [
        'Ne regarde pas la main : repère la frette d’arrivée au toucher et à l’oreille.',
        'Si tu t’arrêtes trop tôt ou trop tard, joue d’abord la note cible pour l’entendre.',
      ],
      bpm: { start: 50, target: 80 },
    },
    slideLoop(2, 5, 9),
  ),
  mk(
    {
      id: 'slides-long-3-12',
      technique: 'slides',
      title: 'Longue glissade de la frette 3 à la frette 12',
      level: 2,
      goal: 'Parcourir toute une octave d’un seul geste, et arriver juste sur la frette visée.',
      how: [
        'Pique la frette 3 de la corde 1 avec l’index, glisse jusqu’à la frette 12 en deux temps (la glissade dure deux temps), puis re-pique et redescends jusqu’à la frette 3.',
        'Garde le pouce libre et le bras souple : tout le bras accompagne le mouvement, pas seulement les doigts.',
        'Vise le repère des frettes pointillées du manche (frette 12 = double point) pour te situer.',
      ],
      tips: [
        'La corde la plus aiguë glisse très facilement : ne la pince pas trop fort, sinon elle crisse.',
        'Ralentis juste avant d’arriver : le dernier tiers de la glissade doit être contrôlé.',
      ],
      bpm: { start: 50, target: 84 },
    },
    [pk(1, 3, '1', '↓', 2), sl(1, 12, '1', 2), pk(1, 12, '1', '↑', 2), sl(1, 3, '1', 2, true)],
  ),
  mk(
    {
      id: 'slides-pentatonic-scale-degrees',
      technique: 'slides',
      title: 'Glissés dans la gamme : La mineur pentatonique, corde 3',
      level: 2,
      goal: 'Glisser d’une note de la gamme à la suivante en visant juste.',
      how: [
        'Corde 3, pentatonique de La mineur : les notes jouées sont aux frettes 5 (Do), 7 (Ré), 9 (Mi) et 12 (Sol). Pique la frette 5, puis enchaîne trois glissés (7, 9, 12).',
        'Au deuxième temps de la mesure suivante, re-pique la frette 12 puis redescends par glissés (9, 7, 5).',
        'Chaque glissé est une note de la gamme : à l’arrivée, tu dois entendre un degré clair, pas un « presque ».',
      ],
      tips: [
        'Les distances changent (2, 2, puis 3 frettes) : adapte le geste à chacune.',
        'Si l’enchaînement s’éteint, re-pique la note comme indiqué : c’est normal, la corde meurt.',
      ],
      bpm: { start: 56, target: 88 },
    },
    [
      pk(3, 5, '1', '↓', 1),
      sl(3, 7, '1'),
      sl(3, 9, '1'),
      sl(3, 12, '1'),
      pk(3, 12, '1', '↑', 1),
      sl(3, 9, '1', 1, true),
      sl(3, 7, '1', 1, true),
      sl(3, 5, '1', 1, true),
    ],
  ),
  mk(
    {
      id: 'slides-position-shift-3-frets',
      technique: 'slides',
      title: 'Changer de position en glissant (décalage de 3 frettes)',
      level: 2,
      goal: 'Utiliser le glissé pour passer d’une boîte de pentatonique à la suivante sans rupture.',
      how: [
        'Mesure 1, position 5 : joue Do Ré (corde 3, frettes 5 et 7), puis Mi (corde 2, frette 5) et glisse l’index jusqu’à la frette 8 (Sol).',
        'Mesure 2, position 8 : joue Do Ré (corde 1, frettes 8 et 10), re-pique Sol (corde 2, frette 8) et glisse l’index vers la frette 5 pour revenir.',
        'La main suit le glissé : à l’arrivée, elle est déjà dans la nouvelle position, doigts prêts. Alterne ↓ ↑.',
      ],
      tips: [
        'Décide du doigt qui glisse avant de jouer : toujours l’index ici, pour garder le même geste.',
        'Le glissé de trois frettes ne doit pas déplacer le pouce en retard : bouge tout d’un bloc.',
      ],
      bpm: { start: 56, target: 92 },
    },
    [
      pk(3, 5, '1', '↓', 1),
      pk(3, 7, '3', '↑', 1),
      pk(2, 5, '1', '↓', 1),
      sl(2, 8, '1'),
      pk(1, 8, '1', '↑', 1),
      pk(1, 10, '3', '↓', 1),
      pk(2, 8, '1', '↑', 1),
      sl(2, 5, '1', 1, true),
    ],
  ),
  mk(
    {
      id: 'slides-slide-in-slide-out',
      technique: 'slides',
      title: 'Slide-in et slide-out',
      level: 2,
      goal: 'Arriver sur une note en glissant depuis en dessous, et la quitter en glissant vers le bas.',
      how: [
        'Slide-in : la note entre parenthèses est à peine jouée ; tu pars de deux ou trois frettes plus bas et tu glisses (/) vers la note d’arrivée, qui sonne ensuite normalement.',
        'Slide-out : après avoir re-piqué la note, laisse-la glisser vers le bas (\\) sans viser de frette précise ; la note s’éteint en descendant.',
        'Mesure 1 sur la corde 3 (index sur la frette 3 ou annulaire sur la 7), mesure 2 sur la corde 2 : garde le même doigt pour tout glissé.',
      ],
      tips: [
        'Le slide-in doit être court et rapide : on veut une « ligature », pas un long glissando.',
        'Le slide-out est libre : pas besoin de s’arrêter sur une frette précise.',
      ],
      bpm: { start: 56, target: 88 },
    },
    [
      n(3, 4, '3', undefined, { ghost: true, ab: '↓', b: 0.5 }),
      sl(3, 7, '3', 1.5),
      pk(3, 7, '3', '↑', 1),
      sl(3, 3, '3', 1, true),
      n(2, 6, '3', undefined, { ghost: true, ab: '↓', b: 0.5 }),
      sl(2, 8, '3', 1.5),
      pk(2, 8, '3', '↑', 1),
      sl(2, 4, '3', 1, true),
    ],
  ),
  mk(
    {
      id: 'slides-double-stop-fourths',
      technique: 'slides',
      title: 'Double glissé sur deux cordes (quartes parallèles)',
      level: 3,
      goal: 'Glisser deux cordes ensemble avec un seul doigt (barré), sans que l’une soit en retard sur l’autre.',
      how: [
        'Pose l’index à plat (petit barré) sur les cordes 2 et 1 à la frette 5, pique les deux cordes ensemble (↓), puis glisse tout le barré jusqu’aux frettes 7, 9 et 12.',
        'Mesure 2 : re-pique à la frette 12 (↑) et redescends par glissés (9, 7, 5).',
        'Le barré doit rester à plat pendant le glissé : les deux cordes montent au même rythme et à la même distance.',
      ],
      tips: [
        'Si une corde étouffe, ton barré n’est pas assez à plat : applique davantage de la phalange.',
        'Garde la pression constante pour ne pas faire crisser les deux cordes.',
      ],
      bpm: { start: 60, target: 96 },
    },
    [
      col([note(2, 5), note(1, 5)], '1', { ab: '↓', b: 1 }),
      col([note(2, 7, '/'), note(1, 7, '/')], '1', { b: 1 }),
      col([note(2, 9, '/'), note(1, 9, '/')], '1', { b: 1 }),
      col([note(2, 12, '/'), note(1, 12, '/')], '1', { b: 1 }),
      col([note(2, 12), note(1, 12)], '1', { ab: '↑', b: 1 }),
      col([note(2, 9, '\\'), note(1, 9, '\\')], '1', { b: 1 }),
      col([note(2, 7, '\\'), note(1, 7, '\\')], '1', { b: 1 }),
      col([note(2, 5, '\\'), note(1, 5, '\\')], '1', { b: 1 }),
    ],
  ),
  mk(
    {
      id: 'slides-scale-on-one-string',
      technique: 'slides',
      title: 'Gamme de Sol majeur en glissant sur la corde 6',
      level: 3,
      goal: 'Parcourir une gamme entière sur une seule corde, uniquement en glissant d’une note à l’autre.',
      how: [
        'Corde 6, Sol majeur : frettes 3, 5, 7, 8, 10, 12, 14, 15 (Sol La Si Do Ré Mi Fa♯ Sol). Pique la frette 3 puis glisse de note en note jusqu’à la 15.',
        'Au sommet, re-pique la frette 15 (↑) et redescends en glissant : 14, 12, 10, 8, 7, 5, 3.',
        'Les distances varient : 2, 2, 1, 2, 2, 2, 1 frettes. Ne les confonds pas, et écoute chaque note d’arrivée.',
      ],
      tips: [
        'La corde meurt vite en montant : garde une pression ferme et un doigt fixe tout le long.',
        'Entraîne d’abord par moitiés : 3 à 8, puis 10 à 15.',
      ],
      bpm: { start: 60, target: 100 },
    },
    [
      pk(6, 3, '1', '↓', 1),
      ...[5, 7, 8, 10, 12, 14, 15].map((f) => sl(6, f, '1')),
      pk(6, 15, '1', '↑', 1),
      ...[14, 12, 10, 8, 7, 5, 3].map((f) => sl(6, f, '1', 1, true)),
    ],
  ),
];

/* ------------------------------------------------------------------ BENDS */

const BENDS: ExerciseBase[] = [
  mk(
    {
      id: 'bends-half-step',
      technique: 'bends',
      title: 'Bend d’un demi-ton (une frette)',
      level: 1,
      goal: 'Pousser la corde pour atteindre exactement la hauteur de la frette suivante.',
      how: [
        'Corde 2, frette 8, annulaire (soutenu par l’index et le majeur sur les frettes 6 et 7). Pique la note, puis pousse la corde vers le haut jusqu’à la hauteur de la frette 9 (bend d’un demi-ton).',
        'Maintiens le bend un instant, puis relâche (r) lentement jusqu’à la note de départ.',
        'Contrôle à l’oreille : joue la frette 9 normalement, puis essaie d’atteindre la même hauteur en bendant.',
      ],
      tips: [
        'Le bend vient de la rotation de l’avant-bras (comme tourner une poignée), pas de la seule force du doigt.',
        'Bend trop court ou trop long : joue la note cible avant de bender et compare.',
      ],
      bpm: { start: 50, target: 70 },
    },
    [pk(2, 8, '3', '↓', 1), bd(2, 9, '3'), rl(2, 8, '3'), pk(2, 8, '3', '↑', 1)],
  ),
  mk(
    {
      id: 'bends-whole-step',
      technique: 'bends',
      title: 'Bend d’un ton (deux frettes), avec note repère',
      level: 1,
      goal: 'Bender d’un ton juste (la frette 10) avec l’annulaire soutenu par les autres doigts.',
      how: [
        'Pique d’abord la note cible (corde 2, frette 10, La) pour l’avoir en tête. Puis pique la frette 8 (annulaire, soutenu par index et majeur sur 6 et 7).',
        'Bende la frette 8 pour qu’elle atteigne exactement la hauteur de la frette 10, puis relâche lentement.',
        'Le pouce peut passer au-dessus du manche pour servir d’appui. Répète sans précipiter.',
      ],
      tips: [
        'Bend sous-tendu (trop bas) = la note sonne faux ; essaie de le tenir jusqu’à ce que les deux notes soient identiques.',
        'Garde la main souple : un bend crispé fatigue et sonne mal.',
      ],
      bpm: { start: 50, target: 72 },
    },
    [pk(2, 10, '4', '↓', 1), pk(2, 8, '3', '↑', 1), bd(2, 10, '3'), rl(2, 8, '3')],
  ),
  mk(
    {
      id: 'bends-vibrato-controlled',
      technique: 'bends',
      title: 'Vibrato contrôlé (index et auriculaire)',
      level: 1,
      goal: 'Faire osciller une note tenue de façon régulière, avec une largeur maîtrisée.',
      how: [
        'Corde 2 : frette 5 (index) puis frette 8 (auriculaire). Tiens chaque note deux temps et fais vibrer la corde par de petits mouvements réguliers du poignet (comme tourner une clé).',
        'Largeur : petite (un quart de ton) pour la frette 5, un peu plus ample pour la frette 8. Chaque oscillation doit être égale à la précédente.',
        'Entraîne-toi sur un pouls régulier : une oscillation par croche, par exemple.',
      ],
      tips: [
        'Vibrato trop large : il sonne comme un tremblement, pas comme un chant. Moins, c’est mieux.',
        'Le vibrato part du poignet ou de l’avant-bras, pas du doigt seul.',
      ],
      bpm: { start: 50, target: 66 },
    },
    [
      pk(2, 5, '1', '↓', 2, { vib: true }),
      pk(2, 8, '4', '↑', 2, { vib: true }),
      pk(2, 5, '1', '↓', 2, { vib: true }),
      pk(2, 8, '4', '↑', 2, { vib: true }),
    ],
  ),
  mk(
    {
      id: 'bends-bend-release-bend',
      technique: 'bends',
      title: 'Bend, relâché, bend (corde 2, un ton)',
      level: 2,
      goal: 'Garder la note en vie et à la bonne hauteur pendant plusieurs bends enchaînés sans re-piquer.',
      how: [
        'Pique la frette 8 (corde 2) une seule fois, puis enchaîne bend d’un ton (hauteur de la 10), relâché (retour à la 8), trois fois, sans jamais re-piquer.',
        'Chaque bend arrive à la même hauteur : écoute-la comme si c’était une note jouée.',
        'À la fin, re-pique la frette 8 (↑) pour repartir proprement.',
      ],
      tips: [
        'Ne relâche pas complètement la pression pendant les bends : la corde s’éteindrait.',
        'Garde la corde en contact avec les doigts de soutien (index et majeur) pour la contrôler.',
      ],
      bpm: { start: 50, target: 80 },
    },
    [pk(2, 8, '3', '↓', 1), ...rep([bd(2, 10, '3'), rl(2, 8, '3')], 3), pk(2, 8, '3', '↑', 1)],
  ),
  mk(
    {
      id: 'bends-pentatonic-blues-phrase',
      technique: 'bends',
      title: 'Phrase blues en La mineur pentatonique avec un bend',
      level: 2,
      goal: 'Intégrer un bend dans une vraie phrase : le monter, le relâcher, puis descendre la gamme.',
      how: [
        'Mesure 1 : corde 2, frette 8 (Sol) bendée d’un ton vers La (frette 10), puis relâchée ; termine par Ré (corde 3, frette 7).',
        'Mesure 2 : redescends la boîte : Do (corde 3, frette 5), La (corde 4, 7), Sol (corde 4, 5), Mi (corde 5, 7).',
        'Alterne ↓ ↑ pour les attaques. Pour le bend, tiens-le un temps plein avant de relâcher.',
      ],
      tips: [
        'Le bend doit être le moment fort de la phrase : donne-lui du temps et du volume.',
        'Relâche lentement : un relâché abrupt casse le phrasé.',
      ],
      bpm: { start: 60, target: 88 },
    },
    [
      pk(2, 8, '3', '↓', 1),
      bd(2, 10, '3'),
      rl(2, 8, '3'),
      pk(3, 7, '3', '↑', 1),
      pk(3, 5, '1', '↓', 1),
      pk(4, 7, '3', '↑', 1),
      pk(4, 5, '1', '↓', 1),
      pk(5, 7, '3', '↑', 1),
    ],
  ),
  mk(
    {
      id: 'bends-target-scale-degrees',
      technique: 'bends',
      title: 'Bender vers une note de la gamme (La mineur pentatonique)',
      level: 2,
      goal: 'Viser un degré précis de la gamme : bender pour atteindre exactement la note que tu entends.',
      how: [
        'Pour chaque mesure : pique la note cible (frette d’arrivée), pique la note de départ, bende d’un ton jusqu’à la cible, puis relâche.',
        'Quatre bends d’un ton : corde 3 (7 vers 9, Ré vers Mi), corde 2 (8 vers 10, Sol vers La), corde 1 (8 vers 10, Do vers Ré) puis corde 1 (10 vers 12, Ré vers Mi).',
        'Ferme les yeux sur le bend : tu dois atteindre la note de la cible sans corriger après coup.',
      ],
      tips: [
        'Utilise toujours l’annulaire pour bender, soutenu par index et majeur.',
        'Plus la corde est aiguë, plus le bend est facile : commence par les cordes 1 et 2 si besoin.',
      ],
      bpm: { start: 60, target: 84 },
    },
    (
      [
        [3, 7, 9],
        [2, 8, 10],
        [1, 8, 10],
        [1, 10, 12],
      ] as [StringNumber, number, number][]
    ).flatMap(([s, a, t]) => [pk(s, t, '3', '↓', 1), pk(s, a, '3', '↑', 1), bd(s, t, '3'), rl(s, a, '3')]),
  ),
  mk(
    {
      id: 'bends-one-and-a-half-steps',
      technique: 'bends',
      title: 'Bend d’un ton et demi (corde 1, frette 12 vers 15)',
      level: 3,
      goal: 'Atteindre une tierce mineure par bend : le bend « large » du blues et du rock.',
      how: [
        'Corde 1, frette 12 (Mi), annulaire soutenu par l’index et le majeur sur 10 et 11. Bende jusqu’à la hauteur de la frette 15 (Sol).',
        'Avant de bender, pique la note cible (frette 15, en déplaçant la main) pour la mémoriser, puis reviens sur la frette 12.',
        'Tiens le bend deux temps, relâche en deux temps. Le bend est plus facile sur la corde 1, haut sur le manche.',
      ],
      tips: [
        'N’essaie pas ce bend sur des cordes épaisses : il est très physique.',
        'Pousse avec tout l’avant-bras, pas seulement le doigt, et appuie le pouce sur le manche.',
      ],
      bpm: { start: 60, target: 92 },
    },
    [pk(1, 15, '4', '↓', 1), pk(1, 12, '3', '↑', 1), bd(1, 15, '3', 2), rl(1, 12, '3', 2), pk(1, 12, '3', '↓', 2)],
  ),
  mk(
    {
      id: 'bends-pre-bend-release',
      technique: 'bends',
      title: 'Pre-bend puis relâché',
      level: 3,
      goal: 'Bender la corde avant de la piquer : la note sonne déjà haute, puis redescend.',
      how: [
        'Pose l’annulaire sur la frette 8 de la corde 2, bende en silence jusqu’à la hauteur de la frette 10 sans piquer, puis pique la note ainsi bendée.',
        'Relâche lentement vers la hauteur de la frette 8 : à l’écoute, c’est une note haute qui redescend.',
        'Sur la tablature, ce qui est entendu est noté : « 10 puis relâché à 8 ». La main, elle, reste sur la frette 8 et bende avant d’attaquer.',
      ],
      tips: [
        'Le pre-bend est plus dur que le bend : la hauteur doit être juste dès l’attaque. Vérifie avec la note cible.',
        'Relâche à un rythme régulier, sur toute la durée de la note.',
      ],
      bpm: { start: 50, target: 88 },
    },
    [pk(2, 10, '3', '↓', 2), rl(2, 8, '3', 2), pk(2, 10, '3', '↑', 2), rl(2, 8, '3', 2)],
  ),
  mk(
    {
      id: 'bends-unison',
      technique: 'bends',
      title: 'Bend à l’unisson (corde 2 vers la hauteur de la corde 1)',
      level: 3,
      goal: 'Bender une corde jusqu’à la hauteur d’une autre corde : l’unisson doit sonner comme une seule note.',
      how: [
        'Pique d’abord la corde 1, frette 5 (La), puis la corde 2, frette 10 (La) : tu entends la hauteur à atteindre.',
        'Joue ensemble la corde 2, frette 8 et la corde 1, frette 5 : bende la frette 8 d’un ton jusqu’à la hauteur de la frette 10, pour que les deux cordes sonnent à l’unisson.',
        'Tiens trois temps : si les deux cordes battent (un « wouah wouah »), ajuste le bend jusqu’à ce que ça se stabilise. Relâche à la fin.',
      ],
      tips: [
        'Le battement entre les deux cordes est ton meilleur guide : il disparaît quand l’unisson est juste.',
        'Un bend légèrement trop haut ou trop bas s’entend tout de suite ici : c’est un excellent exercice d’oreille.',
      ],
      bpm: { start: 50, target: 88 },
    },
    [
      pk(1, 5, '1', '↓', 1),
      pk(2, 10, '4', '↑', 1),
      col([note(2, 8), note(1, 5)], '3+1', { ab: '↓', b: 1 }),
      bd(2, 10, '3', 3),
      rl(2, 8, '3', 2),
    ],
  ),
  mk(
    {
      id: 'bends-bend-then-vibrato',
      technique: 'bends',
      title: 'Bend puis vibrato (le « chant » du solo)',
      level: 3,
      goal: 'Enchaîner un bend, un vibrato tenu sur la note bendée, puis un vibrato sur la note de départ.',
      how: [
        'Corde 2, frette 8 : pique, bende d’un ton (hauteur de la 10), puis fais vibrer la note bendée en oscillant légèrement autour de cette hauteur.',
        'Relâche lentement, puis re-pique la frette 8 et fais-la vibrer deux temps.',
        'Le vibrato écrit « 10~ » s’exécute sur la note bendée : le doigt oscille sans lâcher le bend.',
      ],
      tips: [
        'Le vibrato après bend demande de la force : entraîne-toi d’abord sans bend, puis ajoute-le progressivement.',
        'Vibrato régulier : compte les oscillations (une par croche) pour éviter de te précipiter.',
      ],
      bpm: { start: 50, target: 92 },
    },
    [pk(2, 8, '3', '↓', 1), bd(2, 10, '3', 3, { vib: true }), rl(2, 8, '3', 2), pk(2, 8, '3', '↑', 2, { vib: true })],
  ),
];

/* ------------------------------------------------------------------ TAPPING */

const TAPPING: ExerciseBase[] = [
  mk(
    {
      id: 'tapping-open-string-trill',
      technique: 'tapping',
      title: 'Tapping sur corde à vide (12 et corde à vide)',
      level: 1,
      goal: 'Apprendre le geste du tapping sans la complexité de la main gauche : taper et arracher vers la corde à vide.',
      how: [
        'Pique la corde 1 à vide. Avec le majeur de la main droite, frappe la frette 12 fermement, puis arrache le doigt vers le bas (pull-off) pour faire sonner la corde à vide.',
        'Le doigt qui frappe tombe de haut, avec la pulpe ou le côté de l’ongle ; en le retirant, tire légèrement la corde vers le sol.',
        'La main gauche reste sur le manche pour étouffer les autres cordes. Répète en continu.',
      ],
      tips: [
        'Si le son est faible, frappe plus fort et plus près de la frette.',
        'Étouffe les cordes graves avec la main gauche pour éviter les bruits parasites.',
      ],
      bpm: { start: 50, target: 80 },
    },
    [pk(1, 0, '', '↓', 1), ...rep([tp(1, 12), po(1, 0, '')], 3)],
  ),
  mk(
    {
      id: 'tapping-5-12-one-finger',
      technique: 'tapping',
      title: 'Tapping 5–12, un doigt à la main gauche',
      level: 1,
      goal: 'Associer taper et arracher avec une note tenue à la main gauche.',
      how: [
        'Corde 1 : pose l’index gauche sur la frette 5 et pique la note. Avec le majeur droit, frappe la frette 12 (hammer), puis arrache vers la frette 5 (pull-off), trois fois de suite.',
        'Le pull-off tire la corde vers le sol : c’est lui qui fait sonner la note de la main gauche.',
        'Garde le tapping régulier : chaque note frappée doit sonner aussi fort que la précédente.',
      ],
      tips: [
        'Si la note de la main gauche est muette, appuie plus fort avec l’index et arrache vers le bas.',
        'Garde les cordes graves étouffées avec le plat de la main gauche.',
      ],
      bpm: { start: 50, target: 80 },
    },
    [pk(1, 5, '1', '↓', 1), ...rep([tp(1, 12), po(1, 5, '1')], 3)],
  ),
  mk(
    {
      id: 'tapping-5-8-12-three-notes',
      technique: 'tapping',
      title: 'Tapping 3 notes : 5, 8, 12 (hammer, tap, pull, pull)',
      level: 2,
      goal: 'Enchaîner trois notes (5-8-12) avec la main gauche qui monte en hammer-on et la droite qui tape.',
      how: [
        'Corde 1 : pique la frette 5 (index), frappe la frette 8 (auriculaire, hammer-on), puis tape la frette 12 avec le majeur droit.',
        'À la descente, arrache successivement la frette 12 vers la 8 puis la 8 vers la 5 (p p), puis remonte : 8 (h), 12 (tap), 8 (p).',
        'Alterne ↓ ↑ pour piquer la frette 5 à chaque reprise : deux cycles.',
      ],
      tips: [
        'Garde toujours les doigts 1 et 4 posés pendant le tapping : ils sont la base de la descente.',
        'Les quatre notes de chaque groupe doivent avoir le même volume : travaille le tapping lentement d’abord.',
      ],
      bpm: { start: 60, target: 100 },
    },
    rep([pk(1, 5, '1', '↓'), hm(1, 8, '4'), tp(1, 12), po(1, 8, '4'), po(1, 5, '1'), hm(1, 8, '4'), tp(1, 12), po(1, 8, '4')], 2).map(
      (c, i) => (c.ab === '↓' ? { ...c, ab: i === 0 ? '↓' : '↑' } : c),
    ),
  ),
  mk(
    {
      id: 'tapping-cascade-12-10-8',
      technique: 'tapping',
      title: 'Cascade en tapping 12-10-8',
      level: 2,
      goal: 'Descendre trois notes avec deux pull-offs successifs, puis remonter d’un hammer-on.',
      how: [
        'Corde 1 : main gauche sur la frette 8 (index) et la frette 10 (annulaire). Frappe la frette 12 avec le majeur droit, puis arrache vers la 10, puis la 8.',
        'Remonte avec un hammer-on (10) et recommence : le motif est une boucle de quatre notes.',
        'Les doigts gauches restent posés pendant toute la boucle : ils servent de « marches » aux pull-offs.',
      ],
      tips: [
        'Si un des pull-offs ne sonne pas, vérifie que le doigt de la note d’arrivée est déjà bien posé.',
        'Garde le tapping régulier : ne précipite pas le hammer-on de remontée.',
      ],
      bpm: { start: 60, target: 104 },
    },
    rep([tp(1, 12), po(1, 10, '3'), po(1, 8, '1'), hm(1, 10, '3')], 4),
  ),
  mk(
    {
      id: 'tapping-octave-5-17',
      technique: 'tapping',
      title: 'Tapping à l’octave : 5 et 17',
      level: 2,
      goal: 'Tapper très loin (douze frettes plus haut) en gardant la précision du geste.',
      how: [
        'Corde 1 : index gauche sur la frette 5, pique-la. Avec le majeur droit, frappe la frette 17 (même note, une octave plus haut), puis arrache vers la frette 5.',
        'Les frettes sont plus serrées en haut du manche : vise avec précision, juste derrière la barre.',
        'Ce motif est plus difficile à l’oreille aussi : la note tapée et la note de la main gauche sont à l’octave, assure-toi qu’elles sont équilibrées.',
      ],
      tips: [
        'Si ta guitare n’a pas 17 frettes accessibles, joue une octave plus bas (frettes 5 et 12 avec une autre note de départ).',
        'Évite de plier le poignet : le doigt qui tape part du bras, pas du poignet cassé.',
      ],
      bpm: { start: 56, target: 92 },
    },
    [pk(1, 5, '1', '↓'), ...rep([tp(1, 17), po(1, 5, '1')], 3), tp(1, 17)],
  ),
  mk(
    {
      id: 'tapping-pentatonic-run',
      technique: 'tapping',
      title: 'Montée et descente pentatonique en tapping simple',
      level: 2,
      goal: 'Parcourir une gamme sur une corde avec des notes tapées de la main droite.',
      how: [
        'Corde 1 : pique la frette 5 (index), frappe la 8 (auriculaire), puis tape successivement 10, 12 et 15 avec le majeur droit.',
        'À la descente, tape 12 puis 10, puis arrache vers la frette 8 (la main gauche tient toujours la 8).',
        'Deuxième cycle avec ↑ pour re-piquer la frette 5. Les notes sont celles de la pentatonique de La mineur : La, Do, Ré, Mi, Sol.',
      ],
      tips: [
        'Quand tu tapes plusieurs notes à la suite, garde le doigt près des cordes pour éviter les gestes parasites.',
        'Étouffe toujours les cordes graves avec le plat de la main gauche.',
      ],
      bpm: { start: 56, target: 96 },
    },
    rep([pk(1, 5, '1', '↓'), hm(1, 8, '4'), tp(1, 10), tp(1, 12), tp(1, 15), tp(1, 12), tp(1, 10), po(1, 8, '4')], 2).map((c, i) =>
      c.ab === '↓' ? { ...c, ab: i === 0 ? '↓' : '↑' } : c,
    ),
  ),
  mk(
    {
      id: 'tapping-arpeggio-am-two-strings',
      technique: 'tapping',
      title: 'Arpège de La mineur en tapping sur 2 cordes',
      level: 3,
      goal: 'Jouer un arpège sur deux cordes en tapant les notes de la main droite.',
      how: [
        'Pique la frette 5 de la corde 2 (Mi), puis tape la frette 10 de la même corde (La). Passe à la corde 1 : tape la frette 8 (Do) puis la 12 (Mi).',
        'Redescends : tape 8 (corde 1), 10 (corde 2), puis arrache vers la frette 5 (corde 2, main gauche) et retape 10.',
        'Les notes sont toutes dans l’accord de La mineur (La, Do, Mi). Deux cycles : alterne ↓ ↑ pour piquer la frette 5.',
      ],
      tips: [
        'Étouffe les cordes inutilisées avec le plat de la main gauche et l’index de la main droite.',
        'Ne cherche pas la vitesse : la clarté des notes passe avant tout.',
      ],
      bpm: { start: 60, target: 104 },
    },
    rep([pk(2, 5, '1', '↓'), tp(2, 10), tp(1, 8), tp(1, 12), tp(1, 8), tp(2, 10), po(2, 5, '1'), tp(2, 10)], 2).map((c, i) =>
      c.ab === '↓' ? { ...c, ab: i === 0 ? '↓' : '↑' } : c,
    ),
  ),
  mk(
    {
      id: 'tapping-two-strings-pull-offs',
      technique: 'tapping',
      title: 'Tapping sur deux cordes avec pull-offs (5, 8, 10)',
      level: 3,
      goal: 'Reproduire le même motif tapé sur deux cordes successives, en déplaçant la main gauche.',
      how: [
        'Corde 2 : main gauche sur les frettes 5 (index) et 8 (auriculaire). Tape la frette 10, arrache vers la 8, puis vers la 5, puis remonte en hammer-on sur la 8 : boucle de quatre notes, deux fois.',
        'Même motif sur la corde 1 : déplace la main gauche d’une corde vers le bas (les frettes restent les mêmes).',
        'Pense au déplacement : la main gauche bouge pendant que la droite tape sur la nouvelle corde.',
      ],
      tips: [
        'Ne perds pas la position des doigts 1 et 4 au changement de corde : garde-les alignés.',
        'Si une note est muette, elle est souvent mal appuyée : ralentis jusqu’à ce que chaque note sonne.',
      ],
      bpm: { start: 60, target: 108 },
    },
    [
      ...rep([tp(2, 10), po(2, 8, '4'), po(2, 5, '1'), hm(2, 8, '4')], 2),
      ...rep([tp(1, 10), po(1, 8, '4'), po(1, 5, '1'), hm(1, 8, '4')], 2),
    ],
  ),
  mk(
    {
      id: 'tapping-5-8-12-15-lick',
      technique: 'tapping',
      title: 'Motif en tapping : 5, 8, 12, 15 puis retour',
      level: 3,
      goal: 'Appliquer le tapping à un motif musical : montée avec hammer-on et taps, retour en pull-offs.',
      how: [
        'Corde 1 : pique la frette 5, frappe la 8 (auriculaire), tape ensuite la 12 puis la 15 avec le majeur droit, puis revient en tapant la 12.',
        'Arrache vers la 8, puis vers la 5, puis remonte en hammer-on sur la 8. Le motif boucle.',
        'Deux cycles, ↓ puis ↑ pour la première note. Les notes sont celles de la pentatonique de La mineur.',
      ],
      tips: [
        'Si deux taps successifs sonnent mal, ralentis : la main droite doit être aussi stable que la gauche.',
        'Garde le coude droit près du corps pour garder la précision du tap.',
      ],
      bpm: { start: 60, target: 112 },
    },
    rep([pk(1, 5, '1', '↓'), hm(1, 8, '4'), tp(1, 12), tp(1, 15), tp(1, 12), po(1, 8, '4'), po(1, 5, '1'), hm(1, 8, '4')], 2).map((c, i) =>
      c.ab === '↓' ? { ...c, ab: i === 0 ? '↓' : '↑' } : c,
    ),
  ),
];

/* ------------------------------------------------------------------ HARMONIQUES */

/** Repère main droite (fingerstyle) par corde. */
const RH: Record<StringNumber, string> = { 6: 'p', 5: 'p', 4: 'p', 3: 'i', 2: 'm', 1: 'a' };
const STRINGS_6_TO_1: StringNumber[] = [6, 5, 4, 3, 2, 1];

const sixHarmonics = (fret: number): Col[] => STRINGS_6_TO_1.map((s, i) => hn(s, fret, RH[s], i === 5 ? 3 : 1));

const HARMONICS: ExerciseBase[] = [
  mk(
    {
      id: 'harmonics-natural-fret-12',
      technique: 'harmonics',
      title: 'Harmoniques naturelles, frette 12, des graves aux aigus',
      level: 1,
      goal: 'Produire la harmonique la plus facile (frette 12, une octave au-dessus de la corde à vide) sur chaque corde.',
      how: [
        'Pose le doigt à plat, très légèrement, au-dessus de la barre de la frette 12 (sans appuyer la corde) ; pique la corde et retire le doigt tout de suite : le son cristallin résonne.',
        'Joue les six cordes, de la plus grave à la plus aiguë (p p p i m a). Sur la dernière, tiens la note trois temps.',
        'L’endroit exact est au-dessus de la barre de frette, pas au milieu de la case.',
      ],
      tips: [
        'Trop appuyé : tu obtiens une note étouffée. Trop loin de la barre : un son sourd.',
        'Retire le doigt dès l’attaque : sinon la corde est étouffée.',
      ],
      bpm: { start: 50, target: 70 },
    },
    sixHarmonics(12),
  ),
  mk(
    {
      id: 'harmonics-natural-fret-7',
      technique: 'harmonics',
      title: 'Harmoniques naturelles, frette 7',
      level: 1,
      goal: 'Trouver l’harmonique de la frette 7 (octave et quinte au-dessus) sur les six cordes.',
      how: [
        'Même geste qu’à la frette 12 : touche la corde juste au-dessus de la barre de la frette 7, pique, retire.',
        'Joue les six cordes de la plus grave à la plus aiguë, la dernière tenue trois temps.',
        'Compare le son avec la frette 12 : la hauteur est plus aiguë, la quinte au-dessus de l’octave.',
      ],
      tips: ['La frette 7 est plus étroite : vise précisément la barre.', 'Laisse la corde sonner : n’étouffe pas avec la main droite.'],
      bpm: { start: 50, target: 70 },
    },
    sixHarmonics(7),
  ),
  mk(
    {
      id: 'harmonics-natural-fret-5',
      technique: 'harmonics',
      title: 'Harmoniques naturelles, frette 5',
      level: 2,
      goal: 'Maîtriser l’harmonique la plus aiguë et la plus exigeante en précision : la frette 5.',
      how: [
        'Touche la corde au-dessus de la barre de la frette 5, pique, retire le doigt : le son est deux octaves au-dessus de la corde à vide.',
        'Joue les six cordes de la plus grave à la plus aiguë, dernière tenue trois temps.',
        'Le point exact est très précis : si le son ne sort pas, bouge légèrement le doigt vers la barre.',
      ],
      tips: [
        'L’harmonique 5 est très proche de la barre : un millimètre trop loin et elle ne sonne pas.',
        'Pique près du chevalet pour renforcer le son de l’harmonique.',
      ],
      bpm: { start: 50, target: 76 },
    },
    sixHarmonics(5),
  ),
  mk(
    {
      id: 'harmonics-natural-12-7-5-each-string',
      technique: 'harmonics',
      title: 'Frettes 12, 7 et 5 sur chaque corde',
      level: 2,
      goal: 'Passer d’une frette à l’autre sur une même corde, puis sur toutes les cordes, en trouvant chaque point sans chercher.',
      how: [
        'Sur chaque corde, joue l’harmonique de la frette 12, puis celle de la 7, puis celle de la 5 : le son monte de plus en plus haut.',
        'Fais ce triplet sur les six cordes, de la plus grave à la plus aiguë, la dernière note tenue trois temps.',
        'Mémorise la position des trois points : la frette 5 est la plus proche de la tête, la 12 est au milieu du manche.',
      ],
      tips: [
        'Passe d’un point au suivant sans regarder : la main sait où se placer au toucher des barres.',
        'Si une harmonique ne sort pas, vérifie que ton doigt est bien juste au-dessus de la barre.',
      ],
      bpm: { start: 50, target: 80 },
    },
    STRINGS_6_TO_1.flatMap((s, i) => [12, 7, 5].map((f, j) => hn(s, f, RH[s], i === 5 && j === 2 ? 3 : 1))),
  ),
  mk(
    {
      id: 'harmonics-tune-with-5-7',
      technique: 'harmonics',
      title: 'Accorder avec les harmoniques 5 et 7',
      level: 2,
      goal: 'Utiliser l’harmonique de la frette 5 d’une corde et celle de la frette 7 de la suivante pour accorder la guitare.',
      how: [
        'Joue l’harmonique de la frette 5 de la corde 6, puis celle de la frette 7 de la corde 5 : ces deux notes sont à l’unisson si les cordes sont accordées.',
        'Puis joue les deux ensemble : tu entends un battement (wouah-wouah) si l’accord est juste ; il disparaît quand les deux cordes sont à l’unisson.',
        'Même chose pour les cordes 5 et 4, puis 4 et 3. Les cordes 3 et 2 s’accordent autrement (frettes 5 et 7 ne sont pas à l’unisson).',
      ],
      tips: [
        'Ajuste toujours la corde la plus aiguë de la paire : la corde de référence est celle que tu as accordée au diapason.',
        'Ne tourne pas la mécanique trop vite : l’oreille a besoin d’un battement lent pour juger.',
      ],
      bpm: { start: 44, target: 72 },
    },
    [
      [6, 5],
      [5, 4],
      [4, 3],
    ].flatMap(([a, b]) => [
      hn(a as StringNumber, 5, 'p', 1),
      hn(b as StringNumber, 7, 'p', 1),
      col([note(a as StringNumber, 5, undefined, { harmonic: true }), note(b as StringNumber, 7, undefined, { harmonic: true })], '1+2', {
        ab: 'p',
        b: 2,
      }),
    ]),
  ),
  mk(
    {
      id: 'harmonics-melody-em-g',
      technique: 'harmonics',
      title: 'Mélodie à harmoniques naturelles : arpèges Mi mineur et Sol majeur',
      level: 2,
      goal: 'Utiliser les harmoniques naturelles pour jouer deux arpèges clairs, comme un carillon.',
      how: [
        'Mesures 1 et 2 : Mi mineur avec les harmoniques de la frette 12 (Mi, Sol, Si, Mi) et de la frette 7 (Mi) ; montée puis descente.',
        'Mesures 3 et 4 : Sol majeur avec la frette 12 (Ré, Sol, Si) et les frettes 7 et 5 de la corde 3 (Ré, Sol aigus).',
        'Laisse chaque note sonner jusqu’à la suivante : ces harmoniques forment des arpèges qui résonnent ensemble.',
      ],
      tips: [
        'Les harmoniques sonnent mieux en laissant les cordes vibrer : relâche le doigt dès l’attaque.',
        'Pique plus près du chevalet pour un son plus clair.',
      ],
      bpm: { start: 56, target: 84 },
    },
    [
      hn(6, 12, 'p'),
      hn(5, 7, 'p'),
      hn(3, 12, 'i'),
      hn(2, 12, 'm'),
      hn(1, 12, 'a'),
      hn(2, 12, 'm'),
      hn(3, 12, 'i'),
      hn(5, 7, 'p'),
      hn(4, 12, 'p'),
      hn(3, 12, 'i'),
      hn(2, 12, 'm'),
      hn(3, 7, 'i'),
      hn(3, 5, 'i'),
      hn(3, 7, 'i'),
      hn(2, 12, 'm'),
      hn(3, 12, 'i'),
    ],
  ),
  mk(
    {
      id: 'harmonics-artificial-three-notes',
      technique: 'harmonics',
      title: 'Harmoniques artificielles : Sol, La, Si sur la corde 3',
      level: 2,
      goal: 'Découvrir l’harmonique artificielle : la main gauche appuie une note, la main droite fait sonner l’octave.',
      how: [
        'Appuie la note avec la main gauche (corde 3, frettes 0, 2, 4). Avec l’index droit, effleure la corde douze frettes plus haut ; pique avec le pouce ou le médiator juste derrière.',
        'La note qui sonne est une octave au-dessus de la note appuyée : Sol, La, Si, puis La.',
        'Tablature : la frette entre chevrons est celle de la main droite (12, 14, 16) ; la main gauche, elle, appuie la frette 0, 2, 4.',
      ],
      tips: [
        'Le geste demande de la précision : le doigt de la main droite est toujours douze frettes au-dessus de la main gauche.',
        'Si le son est sourd, déplace légèrement le doigt droit ; le bon point est très précis.',
      ],
      bpm: { start: 44, target: 64 },
    },
    [ah(3, 0, '', 2, 'A.H.'), ah(3, 2, '1', 2), ah(3, 4, '2', 2), ah(3, 2, '1', 2)],
  ),
  mk(
    {
      id: 'harmonics-artificial-g-major-scale',
      technique: 'harmonics',
      title: 'Gamme de Sol majeur en harmoniques artificielles',
      level: 3,
      goal: 'Jouer une gamme entière avec des harmoniques artificielles, sur la corde 3.',
      how: [
        'Corde 3 : la main gauche appuie les frettes 0, 2, 4, 5, 7 (Sol, La, Si, Do, Ré) ; la main droite effleure douze frettes plus haut ; chaque note sonne une octave plus haut.',
        'Redescends : 5, 4, 2. La gamme est celle de Sol majeur, une octave plus haut que les notes appuyées.',
        'Doigts : index sur la frette 2, majeur sur la 4, annulaire sur la 5, auriculaire sur la 7.',
      ],
      tips: [
        'Travaille d’abord quelques notes seulement, puis allonge peu à peu.',
        'Garde la main droite stable : seul le doigt qui effleure bouge, à chaque note.',
      ],
      bpm: { start: 50, target: 80 },
    },
    [ah(3, 0, '', 1, 'A.H.'), ah(3, 2, '1'), ah(3, 4, '2'), ah(3, 5, '3'), ah(3, 7, '4'), ah(3, 5, '3'), ah(3, 4, '2'), ah(3, 2, '1')],
  ),
  mk(
    {
      id: 'harmonics-artificial-arpeggio-am',
      technique: 'harmonics',
      title: 'Arpège de La mineur en harmoniques artificielles',
      level: 3,
      goal: 'Jouer un petit motif musical en harmoniques artificielles sur trois cordes.',
      how: [
        'Appuie La (corde 3, frette 2), Do (corde 2, frette 1), Mi (corde 1, à vide) : ces notes sonnent une octave plus haut avec la main droite.',
        'Le motif est un arpège de La mineur : La, Do, Mi, Do, répété deux fois. Garde la main gauche en forme d’accord.',
        'Laisse les notes résonner ensemble : le résultat est un arpège cristallin.',
      ],
      tips: [
        'La corde 1 à vide demande de bien repérer la frette 12 de la main droite : l’harmonique artificielle est douze frettes plus haut.',
        'Ne tire pas trop fort sur la corde : une pression légère suffit pour faire sonner l’harmonique.',
      ],
      bpm: { start: 50, target: 84 },
    },
    rep([ah(3, 2, '2', 1, 'A.H.'), ah(2, 1, '1'), ah(1, 0, ''), ah(2, 1, '1')], 2),
  ),
];

export const FRETTING_EXERCISES: readonly Exercise[] = withEnglish(
  [...LEGATO, ...SLIDES, ...BENDS, ...TAPPING, ...HARMONICS],
  EN_FRETTING_EXERCISES,
);
