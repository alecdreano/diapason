import { type ComponentType, type ReactNode, useState } from 'react';
import { usePreferences } from '@/app/preferences';
import { exercisesAt, techniqueText, techniquesFor } from '@/data/exercises';
import { useI18n } from '@/i18n';
import { ChordPractice } from '@/modules/chords/ChordPractice';
import { Quiz } from '@/modules/manche/Quiz';
import { RhythmModule } from '@/modules/rhythm/RhythmModule';
import { ChangesTool } from '@/modules/technique/ChangesTool';
import { ExerciseLibrary } from '@/modules/technique/ExerciseLibrary';
import { FingerpickingTool } from '@/modules/technique/FingerpickingTool';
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

/** Choix de la technique (cartes), puis ses exercices : un entonnoir en deux temps. */
function TechniqueFunnel({ sub }: { sub?: string }) {
  const { t, tp, locale } = useI18n();
  const { level } = usePreferences();
  const techniques = techniquesFor(level);
  const [tech, setTech] = useState<string | null>(() => techniques.find((x) => x.id === sub)?.id ?? null);
  if (tech === null)
    return (
      <div className="pl-funnel">
        <p className="pl-lede">{t('home.play-technique-pick')}</p>
        <div className="pl-cards">
          {techniques.map((x) => {
            const text = techniqueText(locale, x);
            return (
              <button key={x.id} type="button" className="pl-card" onClick={() => setTech(x.id)}>
                <b>{text.title}</b>
                <span>{text.blurb}</span>
                <small>{tp('home.play-exercises', exercisesAt(x.id, level).length)}</small>
              </button>
            );
          })}
        </div>
      </div>
    );
  return (
    <div className="pl-funnel">
      <button type="button" className="pl-back" onClick={() => setTech(null)}>
        ← {t('home.play-technique-back')}
      </button>
      <ExerciseLibrary initial={tech} />
    </div>
  );
}

/** Quiz du manche : même fenêtre glissante que l'explorateur. */
function FretQuiz() {
  const [start, setStart] = useState(0);
  const { minFret, maxFret } = panWindow(start);
  return <Quiz minFret={minFret} maxFret={maxFret} onPan={setStart} />;
}

export const PLAY: readonly PlayDef[] = [
  {
    id: 'technique',
    titleKey: 'home.play-technique-title',
    blurbKey: 'home.play-technique-blurb',
    Component: TechniqueFunnel,
    size: 'lg',
    icon: svg(
      <>
        <path d="M4 8 H44 M4 16 H44 M4 24 H44" />
        <circle cx="14" cy="16" r="3" />
        <circle cx="26" cy="8" r="3" />
        <circle cx="36" cy="24" r="3" />
      </>,
    ),
  },
  {
    id: 'changes',
    titleKey: 'home.play-changes-title',
    blurbKey: 'home.play-changes-blurb',
    Component: ChangesTool,
    size: 'lg',
    icon: svg(
      <>
        <path d="M8 4 V28 M16 4 V28 M24 4 V28 M8 12 H24" />
        <path d="M30 16 H44 M40 11 L45 16 L40 21" />
      </>,
    ),
  },
  {
    id: 'fingerpicking',
    titleKey: 'home.play-fingerpicking-title',
    blurbKey: 'home.play-fingerpicking-blurb',
    Component: FingerpickingTool,
    size: 'lg',
    icon: svg(
      <>
        <path d="M4 6 H44 M4 12 H44 M4 18 H44 M4 24 H44" />
        <path d="M10 24 V8 M18 18 V8 M26 12 V8 M34 24 V8" />
      </>,
    ),
  },
  {
    id: 'rhythm',
    titleKey: 'home.play-rhythm-title',
    blurbKey: 'home.play-rhythm-blurb',
    Component: () => <RhythmModule embedded />,
    size: 'lg',
    icon: svg(
      <>
        <path d="M10 6 V26 M10 26 L6 21 M10 26 L14 21" />
        <path d="M24 26 V6 M24 6 L20 11 M24 6 L28 11" />
        <path d="M38 6 V26 M38 26 L34 21 M38 26 L42 21" />
      </>,
    ),
  },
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
];
