import { type ComponentType, type ReactNode, lazy } from 'react';
import { useI18n } from '@/i18n';

const MelodyGame = lazy(() => import('@/modules/ear/MelodyGame').then((m) => ({ default: m.MelodyGame })));

// Les jeux sont chargés à la demande (un fichier par jeu).
const files = import.meta.glob<Record<string, ComponentType<{ sub?: string; onClose?: () => void }>>>('./games/*Game.tsx');
const game = (file: string, name: string) =>
  lazy<ComponentType<{ sub?: string; onClose?: () => void }>>(async () => {
    const load = files[`./games/${file}.tsx`];
    if (!load)
      return {
        default: function Soon() {
          const { t } = useI18n();
          return <p className="muted">{t('home.game-soon')}</p>;
        },
      };
    return { default: (await load())[name]! };
  });

export interface GameDef {
  id: string;
  /** Clés de dictionnaire (`home.game-<id>-title` / `-blurb`) : les textes dépendent de la langue. */
  titleKey: string;
  blurbKey: string;
  icon: ReactNode;
  Component: ComponentType<{ sub?: string; onClose?: () => void }>;
}

export const GAMES: readonly GameDef[] = [
  {
    id: 'recognize',
    titleKey: 'home.game-recognize-title',
    blurbKey: 'home.game-recognize-blurb',
    Component: game('RecognizeGame', 'RecognizeGame'),
    icon: (
      <svg viewBox="0 0 48 32" aria-hidden="true">
        <path d="M4 24 L16 24 M16 24 L28 10 M28 10 L44 10" />
        <circle cx="4" cy="24" r="3" />
        <circle cx="16" cy="24" r="3" />
        <circle cx="28" cy="10" r="3" />
        <circle cx="44" cy="10" r="3" />
      </svg>
    ),
  },
  {
    id: 'pitch',
    titleKey: 'home.game-pitch-title',
    blurbKey: 'home.game-pitch-blurb',
    Component: game('PitchMatchGame', 'PitchMatchGame'),
    icon: (
      <svg viewBox="0 0 48 32" aria-hidden="true">
        <path d="M2 16 Q8 2 14 16 T26 16 T38 16 T50 16" />
        <path className="b" d="M2 16 Q8 5 14 16 T26 16 T38 16 T50 16" />
      </svg>
    ),
  },
  {
    id: 'tempo',
    titleKey: 'home.game-tempo-title',
    blurbKey: 'home.game-tempo-blurb',
    Component: game('TempoGame', 'TempoGame'),
    icon: (
      <svg viewBox="0 0 48 32" aria-hidden="true">
        <circle cx="10" cy="16" r="4" />
        <circle cx="24" cy="16" r="4" />
        <circle cx="38" cy="16" r="4" />
        <path d="M2 28 H46" />
      </svg>
    ),
  },
  {
    id: 'melody',
    titleKey: 'home.game-melody-title',
    blurbKey: 'home.game-melody-blurb',
    Component: MelodyGame,
    icon: (
      <svg viewBox="0 0 48 32" aria-hidden="true">
        <path d="M2 24 H46 M2 18 H46 M2 12 H46" />
        <circle cx="10" cy="18" r="3" />
        <circle cx="22" cy="12" r="3" />
        <circle cx="34" cy="24" r="3" />
      </svg>
    ),
  },
];
