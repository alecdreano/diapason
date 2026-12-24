/**
 * Changer ses cordes : type de guitare, tirant conseillé selon l'accordage, marques, étapes du cours.
 * Données pédagogiques (vérifiées par `tests/restringing.test.ts`). Sources et réserves : docs/STATUS.md.
 */
import { TUNER_PRESETS_6, TUNER_PRESETS_7, TUNER_PRESETS_ALL, clampShift, findTunerPreset, transposeMidi } from '@/theory';

export type GuitarType = 'classical' | 'folk' | 'electric';
export const GUITAR_TYPES: readonly GuitarType[] = ['classical', 'folk', 'electric'];

/** Tête : 3 mécaniques de chaque côté, 6 côté graves (type Stratocaster) ou 6 côté aigus (tête inversée). */
export type Headstock = 'three' | 'six' | 'reverse';
export const HEADSTOCKS: readonly Headstock[] = ['three', 'six', 'reverse'];

export interface GuitarSetup {
  guitar: GuitarType;
  /** Déduit de l'accordage (7 cordes : électrique seulement). */
  strings: 6 | 7;
  head: Headstock;
  /** Mécaniques bloquantes (électrique). */
  locking: boolean;
  /** Vibrato Floyd Rose (électrique) : le cours n'est pas géré. */
  floyd: boolean;
  /** Id d'un préréglage de l'accordeur. */
  tuning: string;
  /** Demi-tons vers le grave : 0, −1 ou −2. */
  shift: number;
  /** Ce que cherche le joueur : décale le tirant conseillé. */
  style: Style;
}

export type Style = 'soft' | 'balanced' | 'firm';
export const STYLES: readonly Style[] = ['soft', 'balanced', 'firm'];

export const DEFAULT_SETUP: GuitarSetup = {
  guitar: 'folk',
  strings: 6,
  head: 'three',
  locking: false,
  floyd: false,
  tuning: 'standard',
  shift: 0,
  style: 'balanced',
};

export const SHIFTS: readonly number[] = [0, -1, -2];

/** Accordages proposés : ceux à 7 cordes s'ajoutent pour une électrique. */
export const tuningsFor = (guitar: GuitarType) => (guitar === 'electric' ? TUNER_PRESETS_ALL : TUNER_PRESETS_6);

/** Valide ce qui a été sauvegardé et remet la configuration en cohérence avec le type de guitare. */
export function sanitizeSetup(raw: unknown): GuitarSetup {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Partial<GuitarSetup>;
  const guitar = GUITAR_TYPES.includes(s.guitar!) ? s.guitar! : DEFAULT_SETUP.guitar;
  const electric = guitar === 'electric';
  const tunings = tuningsFor(guitar);
  const tuning = tunings.some((p) => p.id === s.tuning) ? s.tuning! : tunings[0]!.id;
  const strings = TUNER_PRESETS_7.some((p) => p.id === tuning) ? 7 : 6;
  return {
    guitar,
    strings,
    head: guitar !== 'classical' && HEADSTOCKS.includes(s.head!) ? s.head! : 'three',
    locking: electric && s.locking === true,
    floyd: electric && s.floyd === true,
    tuning,
    shift: SHIFTS.includes(s.shift!) ? clampShift(findTunerPreset(tuning)!.midi, s.shift!) : 0,
    style: STYLES.includes(s.style!) ? s.style! : DEFAULT_SETUP.style,
  };
}

/** Effet de l'accordage sur la tension, par rapport à l'accordage standard. */
export type Load = 'lighter' | 'regular' | 'heavier';

/**
 * Un accordage globalement au-dessus du standard → tirant plus léger. Trois cordes ou plus descendues, une corde descendue
 * d'un ton et demi ou plus, ou tout l'accordage un ton plus bas → tirant plus fort. Sinon le tirant habituel.
 */
export function tuningLoad(setup: Pick<GuitarSetup, 'strings' | 'tuning' | 'shift'>): Load {
  const standard = (setup.strings === 7 ? TUNER_PRESETS_7 : TUNER_PRESETS_6)[0]!.midi;
  const preset = findTunerPreset(setup.tuning)!;
  const offsets = transposeMidi(preset.midi, setup.shift).map((m, i) => m - standard[i]!);
  // Somme des écarts : en Do ouvert, une corde monte d'un demi-ton mais l'ensemble descend nettement.
  if (offsets.reduce((sum, o) => sum + o, 0) > 0) return 'lighter';
  const lowered = offsets.filter((o) => o < 0).length;
  if (setup.shift <= -2 || offsets.some((o) => o <= -3) || (setup.shift === 0 && lowered >= 3)) return 'heavier';
  return 'regular';
}

export interface StringSet {
  brand: string;
  /** Nom de la gamme (et référence quand elle a été vérifiée). */
  name: string;
  /** Tirant de ce jeu précis, s'il diffère du tirant affiché. */
  gauge?: string;
}

export interface Advice {
  load: Load;
  /** Tirant : « 12-53 » (millièmes de pouce, de la corde aiguë à la grave) ; `light` / `normal` / `hard` : tension nylon. */
  gauge: string;
  sets: readonly StringSet[];
}

interface Rung {
  gauge: string;
  sets: readonly StringSet[];
}

const s = (brand: string, name: string, gauge?: string): StringSet => ({ brand, name, gauge });
const rung = (gauge: string, ...sets: StringSet[]): Rung => ({ gauge, sets });

/** Par famille, trois tirants du plus souple au plus ferme, avec trois marques chacun. Références vérifiées : docs/STATUS.md. */
const LADDERS: Record<'classical' | 'folk' | 'electric6' | 'electric7', readonly [Rung, Rung, Rung]> = {
  classical: [
    rung('light', s('D’Addario', 'Pro-Arté EJ43'), s('Savarez', '520B'), s('Augustine', 'Classic Black')),
    rung('normal', s('D’Addario', 'Pro-Arté EJ45'), s('Savarez', 'New Cristal Corum 500CR'), s('Augustine', 'Classic Red')),
    rung('hard', s('D’Addario', 'Pro-Arté EJ46'), s('Savarez', 'New Cristal Corum 500CJ'), s('Augustine', 'Classic Blue')),
  ],
  folk: [
    rung('11-52', s('D’Addario', 'Phosphor Bronze EJ26'), s('Elixir', 'Nanoweb 16027'), s('Martin', 'Authentic SP MA535')),
    rung('12-53', s('D’Addario', 'Phosphor Bronze EJ16'), s('Elixir', 'Nanoweb 16052'), s('Martin', 'Authentic SP MA540', '12-54')),
    rung('13-56', s('D’Addario', 'Phosphor Bronze EJ17'), s('Elixir', 'Nanoweb 16102'), s('Martin', 'Authentic SP')),
  ],
  electric6: [
    rung('9-42', s('D’Addario', 'XL Nickel EXL120'), s('Ernie Ball', 'Super Slinky 2223'), s('Elixir', 'Nanoweb')),
    rung('10-46', s('D’Addario', 'XL Nickel EXL110'), s('Ernie Ball', 'Regular Slinky 2221'), s('Elixir', 'Nanoweb 12052')),
    rung('11-49', s('D’Addario', 'XL Nickel EXL115'), s('Ernie Ball', 'Power Slinky 2220', '11-48'), s('Elixir', 'Nanoweb')),
  ],
  electric7: [
    rung('9-52', s('D’Addario', 'XL Nickel EXL120-7', '9-54'), s('Ernie Ball', 'Super Slinky 2623'), s('Elixir', 'Nanoweb 12007')),
    rung('10-56', s('D’Addario', 'XL Nickel EXL110-7', '10-59'), s('Ernie Ball', 'Regular Slinky 2621'), s('Elixir', 'Nanoweb 12057')),
    rung(
      '11-58',
      s('D’Addario', 'XL Nickel EXL110-7', '10-59'),
      s('Ernie Ball', 'Power Slinky 2620'),
      s('Elixir', 'Nanoweb 12106', '11-59'),
    ),
  ],
};

const STYLE_STEP: Record<Style, number> = { soft: -1, balanced: 0, firm: 1 };
const LOAD_STEP: Record<Load, number> = { lighter: -1, regular: 0, heavier: 1 };

/** Tirant du milieu, décalé d'un cran par le jeu recherché et d'un cran par l'accordage. */
export function advise(setup: GuitarSetup): Advice {
  const load = tuningLoad(setup);
  const family = setup.guitar === 'electric' ? (setup.strings === 7 ? 'electric7' : 'electric6') : setup.guitar;
  const index = Math.min(2, Math.max(0, 1 + STYLE_STEP[setup.style] + LOAD_STEP[load]));
  return { load, ...LADDERS[family][index]! };
}

/** Écrans du cours, dans l'ordre. `floyd` termine le parcours (vibrato non géré). */
export type StepId =
  | 'type'
  | 'setup'
  | 'hardware'
  | 'style'
  | 'strings'
  | 'floyd'
  | 'remove'
  | 'bridge'
  | 'length'
  | 'post'
  | 'direction'
  | 'stretch'
  | 'tune';

export function stepsFor(setup: GuitarSetup): StepId[] {
  const start: StepId[] =
    setup.guitar === 'classical'
      ? ['type', 'style', 'strings']
      : setup.guitar === 'folk'
        ? ['type', 'setup', 'style', 'strings']
        : ['type', 'setup', 'hardware', 'style', 'strings'];
  if (setup.floyd) return [...start, 'floyd'];
  const course: StepId[] = ['remove', 'bridge', 'length', 'post', 'direction', 'stretch', 'tune'];
  // Mécaniques bloquantes : pas de longueur à garder pour les tours.
  return [...start, ...course.filter((id) => !(setup.locking && id === 'length'))];
}

/** Sens dans lequel tourne le poteau, tête vue de face et pointée vers le haut (guitare droitière) : la corde arrive par l'intérieur. */
export type Turn = 'cw' | 'ccw';
export const postTurn = (side: 'bass' | 'treble'): Turn => (side === 'bass' ? 'ccw' : 'cw');

/** Côtés de la tête qui portent des mécaniques. */
export const headSides = (head: Headstock): ('bass' | 'treble')[] =>
  head === 'three' ? ['bass', 'treble'] : head === 'six' ? ['bass'] : ['treble'];
