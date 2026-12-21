import { type ComponentType, type ReactNode, Suspense, useState } from 'react';
import { usePreferences } from '@/app/preferences';
import { stopAll } from '@/audio/engine';
import { useI18n } from '@/i18n';
import { href } from './router';
import { GAMES } from '@/modules/home/games';
import { PLAY } from '@/modules/home/play';
import { MiniMetronome } from '@/modules/home/MiniMetronome';
import { MiniTuner } from '@/modules/home/MiniTuner';
import { ChordDictionary } from '@/modules/home/tools/ChordDictionary';
import { ScaleDictionary } from '@/modules/home/tools/ScaleDictionary';
import { Modal } from '@/ui/Modal';
import '@/modules/home/home.css';
import '@/modules/home/launcher.css';

interface Entry {
  id: string;
  titleKey: string;
  blurbKey: string;
  icon: ReactNode;
  Component: ComponentType<{ sub?: string }>;
  size?: 'sm' | 'md' | 'lg';
  fixed?: boolean;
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
];

const EAR: Entry[] = GAMES.map((g) =>
  g.id === 'pitch' ? { ...g, size: 'sm' as const, fixed: true } : { ...g, size: 'lg' as const },
);
const PLAYING: Entry[] = PLAY.map((p) => ({ ...p }));

/** `bare` : sans description (les outils parlent d'eux-mêmes). */
function Tile({ e, onOpen, bare = false }: { e: Entry; onOpen: () => void; bare?: boolean }) {
  const { t } = useI18n();
  return (
    <button type="button" className={'hl-tile' + (bare ? ' bare' : '')} onClick={onOpen} aria-haspopup="dialog">
      <span className="hl-icon">{e.icon}</span>
      <b>{t(e.titleKey)}</b>
      {!bare && <span className="hl-blurb">{t(e.blurbKey)}</span>}
      <span className="hl-go" aria-hidden="true">
        →
      </span>
    </button>
  );
}

export function Home({ initialOpen = null, sub }: { initialOpen?: string | null; sub?: string }) {
  const { t } = useI18n();
  const [openId, setOpenId] = useState<string | null>(initialOpen);
  const { level } = usePreferences();
  const tools = TOOLS;
  const playing = PLAYING.filter((e) => e.id !== 'improvise' || level >= 3); // Improvise : niveau avancé
  const all = [...tools, ...EAR, ...playing];
  const current = all.find((e) => e.id === openId) ?? null;
  const close = () => {
    stopAll();
    setOpenId(null);
    if (initialOpen) window.location.replace(href('/')); // ouvert par une adresse /jouer/… : on revient à l'accueil
  };
  return (
    <div className="hm-page">
      <section className="hl-section" aria-labelledby="hl-tools">
        <h2 id="hl-tools" className="hm-section-title">
          {t('home.tools')}
        </h2>
        <div className="hl-grid hl-tools">
          {tools.map((e) => (
            <Tile key={e.id} e={e} bare onOpen={() => setOpenId(e.id)} />
          ))}
        </div>
      </section>

      <section className="hl-section" aria-labelledby="hl-ear">
        <h2 id="hl-ear" className="hm-section-title">
          {t('home.ear')}
        </h2>
        <div className="hl-grid hl-games">
          {EAR.map((e) => (
            <Tile key={e.id} e={e} onOpen={() => setOpenId(e.id)} />
          ))}
        </div>
      </section>

      <section className="hl-section" aria-labelledby="hl-play">
        <h2 id="hl-play" className="hm-section-title">
          {t('home.play')}
        </h2>
        <div className="hl-grid hl-games">
          {playing.map((e) => (
            <Tile key={e.id} e={e} onOpen={() => setOpenId(e.id)} />
          ))}
        </div>
      </section>

      <Modal
        open={current !== null}
        onClose={close}
        title={current ? t(current.titleKey) : ''}
        size={current?.size ?? 'md'}
        fixed={current?.fixed}
      >
        {current && (
          <div className="hl-content" data-id={current.id}>
            <Suspense fallback={<p className="muted">{t('home.loading')}</p>}>
              <current.Component sub={sub} />
            </Suspense>
          </div>
        )}
      </Modal>
    </div>
  );
}
