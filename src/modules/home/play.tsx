import { type ComponentType, type ReactNode } from 'react';
import { ChordPractice } from '@/modules/chords/ChordPractice';
import { Quiz } from '@/modules/manche/Quiz';
import { BackingTrack } from '@/modules/home/tools/BackingTrack';
import './play.css';

/** Entrée du volet « Travaille ton jeu » : `sub` est le sous-choix éventuel de l'adresse (ex. la technique). */
export interface PlayDef {
  id: string;
  titleKey: string;
  blurbKey: string;
  icon: ReactNode;
  Component: ComponentType<{ sub?: string; onClose?: () => void }>;
  size?: 'md' | 'lg';
}

const svg = (children: ReactNode) => (
  <svg viewBox="0 0 48 32" aria-hidden="true">
    {children}
  </svg>
);

/** Quiz du manche : la question est toujours visible en entier, sans faire glisser le manche. */
function FretQuiz() {
  return <Quiz />;
}

export const PLAY: readonly PlayDef[] = [
  {
    id: 'chord-practice',
    titleKey: 'home.play-chordtrain-title',
    blurbKey: 'home.play-chordtrain-blurb',
    Component: ChordPractice,
    size: 'lg',
    icon: svg(
      <>
        <path d="M10 4 V28 M20 4 V28 M30 4 V28 M40 4 V28 M6 10 H44 M6 20 H44" />
        <circle cx="20" cy="15" r="2.6" />
        <circle cx="30" cy="25" r="2.6" />
      </>,
    ),
  },
  {
    id: 'fret-quiz',
    titleKey: 'home.play-fretquiz-title',
    blurbKey: 'home.play-fretquiz-blurb',
    Component: FretQuiz,
    size: 'lg',
    icon: svg(
      <>
        <path d="M4 6 H44 M4 13 H44 M4 20 H44 M4 27 H44" />
        <path d="M14 4 V29 M26 4 V29 M38 4 V29" />
        <circle cx="20" cy="13" r="3" />
      </>,
    ),
  },
  /** Réservé au niveau avancé. */
  {
    id: 'improvise',
    titleKey: 'home.play-improvise-title',
    blurbKey: 'home.play-improvise-blurb',
    Component: BackingTrack,
    size: 'lg',
    icon: svg(
      <>
        {/* Baguette et étoiles : la magie de l'improvisation */}
        <path d="M5 28 L24 14" />
        <path d="M34 3 C34.8 8 36 9.2 41 10 C36 10.8 34.8 12 34 17 C33.2 12 32 10.8 27 10 C32 9.2 33.2 8 34 3 Z" />
        <path d="M42 22 V28 M39 25 H45" />
        <path d="M13 5 V11 M10 8 H16" />
      </>,
    ),
  },
];
