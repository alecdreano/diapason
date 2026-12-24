/**
 * Changer ses cordes : type de guitare, tirant conseillé selon l'accordage, marques, étapes du cours.
 * Données pédagogiques (vérifiées par `tests/restringing.test.ts`). Sources et réserves : docs/STATUS.md.
 */
import { TUNER_PRESETS_6, TUNER_PRESETS_7, clampShift, findTunerPreset, transposeMidi } from '@/theory';

export type GuitarType = 'classical' | 'folk' | 'electric';
export const GUITAR_TYPES: readonly GuitarType[] = ['classical', 'folk', 'electric'];

/** Tête : 3 mécaniques de chaque côté, 6 côté graves (type Stratocaster) ou 6 côté aigus (tête inversée). */
export type Headstock = 'three' | 'six' | 'reverse';
export const HEADSTOCKS: readonly Headstock[] = ['three', 'six', 'reverse'];

export interface GuitarSetup {
  guitar: GuitarType;
  /** 7 cordes : électrique seulement. */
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
}

export const DEFAULT_SETUP: GuitarSetup = {
  guitar: 'folk',
  strings: 6,
  head: 'three',
  locking: false,
  floyd: false,
  tuning: 'standard',
  shift: 0,
};

export const SHIFTS: readonly number[] = [0, -1, -2];

export const tuningsFor = (strings: 6 | 7) => (strings === 7 ? TUNER_PRESETS_7 : TUNER_PRESETS_6);

/** Valide ce qui a été sauvegardé et remet la configuration en cohérence avec le type de guitare. */
export function sanitizeSetup(raw: unknown): GuitarSetup {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Partial<GuitarSetup>;
  const guitar = GUITAR_TYPES.includes(s.guitar!) ? s.guitar! : DEFAULT_SETUP.guitar;
  const electric = guitar === 'electric';
  const strings = electric && s.strings === 7 ? 7 : 6;
  const tunings = tuningsFor(strings);
  const tuning = tunings.some((p) => p.id === s.tuning) ? s.tuning! : tunings[0]!.id;
  return {
    guitar,
    strings,
    head: guitar !== 'classical' && HEADSTOCKS.includes(s.head!) ? s.head! : 'three',
    locking: electric && s.locking === true,
    floyd: electric && s.floyd === true,
    tuning,
    shift: SHIFTS.includes(s.shift!) ? clampShift(findTunerPreset(tuning)!.midi, s.shift!) : 0,
  };
}

/** Effet de l'accordage sur la tension, par rapport à l'accordage standard. */
export type Load = 'lighter' | 'regular' | 'heavier';

/**
 * Un accordage globalement au-dessus du standard → tirant plus léger. Trois cordes ou plus descendues, une corde descendue
 * d'un ton et demi ou plus, ou tout l'accordage un ton plus bas → tirant plus fort. Sinon le tirant habituel.
 */
export function tuningLoad(setup: Pick<GuitarSetup, 'strings' | 'tuning' | 'shift'>): Load {
  const standard = tuningsFor(setup.strings)[0]!.midi;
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
  /** Tirant : « 12-53 » (pouces, de la corde aiguë à la grave) ; `normal` / `hard` : tension des cordes nylon. */
  gauge: string;
  /** Autre tirant courant, plus doux pour les doigts. */
  softer?: string;
  sets: readonly StringSet[];
}

const s = (brand: string, name: string, gauge?: string): StringSet => ({ brand, name, gauge });

/** Trois marques par famille et par tirant. Hors tirant de référence, on cite la gamme sans numéro de référence. */
const SETS: Record<
  'classical' | 'folk' | 'electric6' | 'electric7',
  Record<Load, { gauge: string; softer?: string; sets: StringSet[] }>
> = {
  classical: {
    regular: {
      gauge: 'normal',
      sets: [s('D’Addario', 'Pro-Arté EJ45'), s('Savarez', 'New Cristal Corum 500CR'), s('Augustine', 'Classic Red')],
    },
    heavier: {
      gauge: 'hard',
      sets: [s('D’Addario', 'Pro-Arté EJ46'), s('Savarez', 'Cristal Corum (tension forte)'), s('Augustine', 'Classic Blue')],
    },
    lighter: {
      gauge: 'normal',
      sets: [s('D’Addario', 'Pro-Arté EJ45'), s('Savarez', 'New Cristal Corum 500CR'), s('Augustine', 'Classic Red')],
    },
  },
  folk: {
    regular: {
      gauge: '12-53',
      softer: '11-52',
      sets: [
        s('D’Addario', 'Phosphor Bronze EJ16'),
        s('Elixir', 'Phosphor Bronze Nanoweb 16052'),
        s('Martin', 'Authentic SP MA540', '12-54'),
      ],
    },
    heavier: {
      gauge: '13-56',
      sets: [s('D’Addario', 'Phosphor Bronze'), s('Elixir', 'Phosphor Bronze Nanoweb'), s('Martin', 'Authentic SP')],
    },
    lighter: {
      gauge: '11-52',
      sets: [s('D’Addario', 'Phosphor Bronze'), s('Elixir', 'Phosphor Bronze Nanoweb'), s('Martin', 'Authentic SP')],
    },
  },
  electric6: {
    regular: {
      gauge: '10-46',
      softer: '9-42',
      sets: [s('D’Addario', 'XL Nickel EXL110'), s('Ernie Ball', 'Regular Slinky 2221'), s('Elixir', 'Nanoweb 12052')],
    },
    heavier: {
      gauge: '11-49',
      sets: [s('D’Addario', 'XL Nickel'), s('Ernie Ball', 'Slinky'), s('Elixir', 'Nanoweb')],
    },
    lighter: {
      gauge: '9-42',
      sets: [s('D’Addario', 'XL Nickel EXL120'), s('Ernie Ball', 'Super Slinky 2223'), s('Elixir', 'Nanoweb')],
    },
  },
  electric7: {
    regular: {
      gauge: '10-56',
      softer: '9-54',
      sets: [s('D’Addario', 'XL Nickel EXL110-7', '10-59'), s('Ernie Ball', 'Regular Slinky 7 (2621)'), s('Elixir', 'Nanoweb 7 cordes')],
    },
    heavier: {
      gauge: '10-59',
      sets: [s('D’Addario', 'XL Nickel EXL110-7'), s('Ernie Ball', 'Slinky 7 cordes'), s('Elixir', 'Nanoweb 7 cordes')],
    },
    lighter: {
      gauge: '9-54',
      sets: [s('D’Addario', 'XL Nickel EXL120-7'), s('Ernie Ball', 'Slinky 7 cordes'), s('Elixir', 'Nanoweb 7 cordes')],
    },
  },
};

export function advise(setup: GuitarSetup): Advice {
  const load = tuningLoad(setup);
  const family = setup.guitar === 'electric' ? (setup.strings === 7 ? 'electric7' : 'electric6') : setup.guitar;
  return { load, ...SETS[family][load] };
}

/** Écrans du cours, dans l'ordre. `floyd` termine le parcours (vibrato non géré). */
export type StepId =
  'type' | 'setup' | 'hardware' | 'strings' | 'floyd' | 'remove' | 'bridge' | 'length' | 'post' | 'direction' | 'stretch' | 'tune';

export function stepsFor(setup: GuitarSetup): StepId[] {
  const start: StepId[] =
    setup.guitar === 'classical'
      ? ['type', 'strings']
      : setup.guitar === 'folk'
        ? ['type', 'setup', 'strings']
        : ['type', 'setup', 'hardware', 'strings'];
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
