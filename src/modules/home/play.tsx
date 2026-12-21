import { type ComponentType, type ReactNode, useState } from 'react';
import { ChordPractice } from '@/modules/chords/ChordPractice';
import { Quiz } from '@/modules/manche/Quiz';
import { BackingTrack } from '@/modules/home/tools/BackingTrack';
import { panWindow } from '@/ui/neckWindow';
import './play.css';

/** Entrée du volet « Travaille ton jeu » : `sub` est le sous-choix éventuel de l'adresse (ex. la technique). */
export interface PlayDef {
  id: string;
  titleKey: string;
  blurbKey: string;
  icon: ReactNode;
  Component: ComponentType<{ sub?: string }>;
  size?: 'md' | 'lg';
}

const svg = (children: ReactNode) => (
  <svg viewBox="0 0 48 32" aria-hidden="true">
    {children}
  </svg>
);

/** Quiz du manche : même fenêtre glissante que l'explorateur. */
function FretQuiz() {
  const [start, setStart] = useState(0);
  const { minFret, maxFret } = panWindow(start);
  return <Quiz minFret={minFret} maxFret={maxFret} onPan={setStart} />;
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
        <path d="M4 24 H44" />
        <path d="M8 24 V14 M16 24 V8 M24 24 V16 M32 24 V6 M40 24 V12" />
      </>,
    ),
  },
];
