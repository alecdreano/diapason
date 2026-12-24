import { type ComponentType, type ReactNode, Suspense, lazy, useState } from 'react';
import { usePreferences } from '@/app/preferences';
import { stopAll } from '@/audio/engine';
import { useI18n } from '@/i18n';
import { href } from './router';
import { GAMES } from '@/modules/home/games';
import { PLAY } from '@/modules/home/play';
import { MiniMetronome } from '@/modules/home/MiniMetronome';
import { MiniTuner } from '@/modules/home/MiniTuner';
import { Shortcuts } from '@/modules/home/Shortcuts';
import { SeanceLauncher } from '@/modules/home/seance/SeanceLauncher';
import { AlexScene } from '@/modules/home/tools/AlexMode';
import { ChordDictionary } from '@/modules/home/tools/ChordDictionary';
import { ScaleDictionary } from '@/modules/home/tools/ScaleDictionary';
import { FretboardTool } from '@/modules/manche/FretboardTool';
import { Modal } from '@/ui/Modal';
import '@/modules/home/home.css';
import '@/modules/home/launcher.css';

// Chargé à la demande : un cours qu'on n'ouvre que de temps en temps.
const RestringGuide = lazy(() => import('@/modules/home/tools/restring/RestringGuide').then((m) => ({ default: m.RestringGuide })));

interface Entry {
  id: string;
  titleKey: string;
  blurbKey: string;
  icon: ReactNode;
  Component: ComponentType<{ sub?: string; onClose?: () => void }>;
  size?: 'sm' | 'md' | 'lg';
  fixed?: boolean;
  /** Fenêtre « scène » : fond sombre plein cadre (Alex's mode). */
  scene?: boolean;
}

const svg = (children: ReactNode) => (
  <svg viewBox="0 0 48 32" aria-hidden="true">
    {children}
  </svg>
);

const TOOLS: Entry[] = [
  {
    id: 'tuner',
    titleKey: 'home.tool-tuner-title',
    blurbKey: 'home.tool-tuner-blurb',
    Component: MiniTuner,
    size: 'sm',
    icon: svg(
      <>
        <path d="M6 26 A18 18 0 0 1 42 26" />
        <path d="M24 26 L33 12" />
        <circle cx="24" cy="26" r="2.5" />
      </>,
    ),
  },
  {
    id: 'metronome',
    titleKey: 'home.tool-metronome-title',
    blurbKey: 'home.tool-metronome-blurb',
    Component: MiniMetronome,
    size: 'sm',
    icon: svg(
      <>
        <path d="M14 28 L19 4 H29 L34 28 Z" />
        <path d="M24 24 L31 9" />
        <circle cx="31" cy="9" r="2" />
      </>,
    ),
  },
  {
    id: 'chords',
    titleKey: 'home.tool-chords-title',
    blurbKey: 'home.tool-chords-blurb',
    Component: ChordDictionary,
    size: 'lg',
    fixed: true,
    icon: svg(
      <>
        <path d="M12 4 V28 M20 4 V28 M28 4 V28 M36 4 V28 M8 10 H40 M8 20 H40" />
        <circle cx="20" cy="15" r="2.6" />
        <circle cx="28" cy="25" r="2.6" />
      </>,
    ),
  },
  {
    id: 'scales',
    titleKey: 'home.tool-scales-title',
    blurbKey: 'home.tool-scales-blurb',
    Component: ScaleDictionary,
    size: 'lg',
    fixed: true,
    icon: svg(
      <>
        <path d="M4 22 L12 22 L18 12 L26 12 L32 4 L44 4" />
        <circle cx="12" cy="22" r="2.4" />
        <circle cx="26" cy="12" r="2.4" />
        <circle cx="44" cy="4" r="2.4" />
      </>,
    ),
  },
  {
    id: 'fretboard',
    titleKey: 'home.tool-fretboard-title',
    blurbKey: 'home.tool-fretboard-blurb',
    Component: FretboardTool,
    size: 'lg',
    icon: svg(
      <>
        <path d="M4 6 H44 M4 13 H44 M4 20 H44 M4 27 H44" />
        <path d="M14 4 V29 M26 4 V29 M38 4 V29" />
        <circle cx="20" cy="13" r="2.6" />
        <circle cx="32" cy="20" r="2.6" />
      </>,
    ),
  },
  {
    id: 'strings',
    titleKey: 'restring.title',
    blurbKey: 'restring.blurb',
    Component: RestringGuide,
    size: 'md',
    fixed: true,
    icon: svg(
      <>
        {/* Une mécanique, ses tours de corde et le papillon */}
        <path d="M20 3 H28 V21 H20 Z M4 29 L20 17 M20 8 L28 9 M20 12 L28 13 M20 16 L28 17" />
        <path d="M24 21 V25" />
        <ellipse cx="24" cy="28" rx="9" ry="3" />
      </>,
    ),
  },
];

const EAR: Entry[] = GAMES.map((g) =>
  g.id === 'pitch'
    ? { ...g, size: 'sm' as const, fixed: true }
    : g.id === 'tempo'
      ? { ...g, size: 'lg' as const, fixed: true }
      : { ...g, size: 'lg' as const },
);
const PLAYING: Entry[] = PLAY.map((p) => ({ ...p }));

/** Alex's mode : pas de tuile (on y accède par Improvise ou par un raccourci), mais sa propre fenêtre « scène ». */
function AlexWindow({ onClose }: { sub?: string; onClose?: () => void }) {
  return <AlexScene onExit={() => onClose?.()} />;
}
const ALEX: Entry = {
  id: 'alex',
  titleKey: 'backing.alex-title',
  blurbKey: 'backing.alex-desc',
  icon: null,
  Component: AlexWindow,
  size: 'lg',
  fixed: true,
  scene: true,
};

/** `bare` : sans description (les outils parlent d'eux-mêmes). */
function Tile({ e, onOpen, bare = false }: { e: Entry; onOpen: () => void; bare?: boolean }) {
  const { t } = useI18n();
  return (
    <button type="button" className={'hl-tile' + (bare ? ' bare' : '')} onClick={onOpen} aria-haspopup="dialog">
      <span className="hl-icon">{e.icon}</span>
      <b>{t(e.titleKey)}</b>
      {!bare && <span className="hl-blurb">{t(e.blurbKey)}</span>}
    </button>
  );
}

/** Tuile qui ouvre une page (et non une fenêtre). */
function TileLink({ to, titleKey, blurbKey, icon }: { to: string; titleKey: string; blurbKey: string; icon: ReactNode }) {
  const { t } = useI18n();
  return (
    <a className="hl-tile" href={href(to)}>
      <span className="hl-icon">{icon}</span>
      <b>{t(titleKey)}</b>
      <span className="hl-blurb">{t(blurbKey)}</span>
    </a>
  );
}

export function Home({ initialOpen = null, sub }: { initialOpen?: string | null; sub?: string }) {
  const { t } = useI18n();
  const [openId, setOpenId] = useState<string | null>(initialOpen);
  const { level } = usePreferences();
  const tools = TOOLS;
  const playing = PLAYING.filter((e) => e.id !== 'improvise' || level >= 3); // Improvise : niveau avancé
  const all = [...tools, ...EAR, ...PLAYING, ALEX]; // Improvise reste ouvrable par un raccourci (Alex's mode) quel que soit le niveau
  const current = all.find((e) => e.id === openId) ?? null;
  const [curSub, setCurSub] = useState(sub);
  const open = (id: string, s?: string) => {
    setCurSub(s);
    setOpenId(id);
  };
  const icons = Object.fromEntries(all.map((e) => [e.id, e.icon]));
  const close = () => {
    stopAll();
    setOpenId(null);
    if (initialOpen) window.location.replace(href('/')); // ouvert par une adresse /jouer/… : on revient à l'accueil
  };
  return (
    <div className="hm-page">
      <div className="sn-row">
        <SeanceLauncher />
        <Shortcuts icons={icons} onOpen={open} />
      </div>
      <section className="hl-section" aria-labelledby="hl-tools">
        <h2 id="hl-tools" className="hm-section-title">
          {t('home.tools')}
        </h2>
        <div className="hl-grid hl-tools">
          {tools.map((e) => (
            <Tile key={e.id} e={e} bare onOpen={() => open(e.id)} />
          ))}
        </div>
      </section>

      <section className="hl-section" aria-labelledby="hl-ear">
        <h2 id="hl-ear" className="hm-section-title">
          {t('home.ear')}
        </h2>
        <div className="hl-grid hl-games">
          {EAR.map((e) => (
            <Tile key={e.id} e={e} onOpen={() => open(e.id)} />
          ))}
        </div>
      </section>

      <section className="hl-section" aria-labelledby="hl-play">
        <h2 id="hl-play" className="hm-section-title">
          {t('home.play')}
        </h2>
        <div className="hl-grid hl-games">
          {playing.map((e) => (
            <Tile key={e.id} e={e} onOpen={() => open(e.id)} />
          ))}
          <TileLink
            to="/technique"
            titleKey="home.play-technique-title"
            blurbKey="home.play-technique-blurb"
            icon={svg(
              <>
                {/* Trophée : l'entraînement, l'effort, la compétition avec soi-même */}
                <path d="M16 3 H32 V12 C32 18 28 21 24 21 C20 21 16 18 16 12 Z" />
                <path d="M16 6 H10 C10 12 12 14 16 14" />
                <path d="M32 6 H38 C38 12 36 14 32 14" />
                <path d="M24 21 V25 M19 29 H29 M21 25 H27" />
              </>,
            )}
          />
        </div>
      </section>

      <Modal
        open={current !== null}
        onClose={close}
        title={current ? t(current.titleKey) : ''}
        size={current?.size ?? 'md'}
        fixed={current?.fixed}
        scene={current?.scene}
      >
        {current && (
          <div className="hl-content" data-id={current.id}>
            <Suspense fallback={<p className="muted">{t('home.loading')}</p>}>
              <current.Component sub={curSub} onClose={close} />
            </Suspense>
          </div>
        )}
      </Modal>
    </div>
  );
}
