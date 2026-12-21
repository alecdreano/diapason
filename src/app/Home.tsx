import { type ComponentType, type ReactNode, Suspense, useState } from 'react';
import { stopAll } from '@/audio/engine';
import { GAMES } from '@/modules/home/games';
import { MiniMetronome } from '@/modules/home/MiniMetronome';
import { MiniTuner } from '@/modules/home/MiniTuner';
import { ChordDictionary } from '@/modules/home/tools/ChordDictionary';
import { ScaleDictionary } from '@/modules/home/tools/ScaleDictionary';
import { Modal } from '@/ui/Modal';
import '@/modules/home/home.css';
import '@/modules/home/launcher.css';

interface Entry {
  id: string;
  title: string;
  blurb: string;
  icon: ReactNode;
  Component: ComponentType;
  size?: 'md' | 'lg';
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
    title: 'Accordeur',
    blurb: 'Au micro, ou avec des notes de référence.',
    Component: MiniTuner,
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
    title: 'Métronome',
    blurb: 'Tempo, mesure, subdivisions, tap tempo.',
    Component: MiniMetronome,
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
    title: 'Dictionnaire d’accords',
    blurb: 'Tous les accords et leurs doigtés.',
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
    title: 'Dictionnaire de gammes',
    blurb: 'Les notes de chaque gamme sur le manche.',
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

const EAR: Entry[] = GAMES.map((g) => ({ ...g, size: 'lg' as const }));

function Tile({ e, onOpen }: { e: Entry; onOpen: () => void }) {
  return (
    <button type="button" className="hl-tile" onClick={onOpen} aria-haspopup="dialog">
      <span className="hl-icon">{e.icon}</span>
      <b>{e.title}</b>
      <span className="hl-blurb">{e.blurb}</span>
      <span className="hl-go" aria-hidden="true">
        →
      </span>
    </button>
  );
}

export function Home() {
  const [openId, setOpenId] = useState<string | null>(null);
  const all = [...TOOLS, ...EAR];
  const current = all.find((e) => e.id === openId) ?? null;
  const close = () => {
    stopAll();
    setOpenId(null);
  };
  return (
    <div className="hm-page">
      <section className="hl-section" aria-labelledby="hl-tools">
        <h2 id="hl-tools" className="hm-section-title">
          Outils
        </h2>
        <div className="hl-grid hl-tools">
          {TOOLS.map((e) => (
            <Tile key={e.id} e={e} onOpen={() => setOpenId(e.id)} />
          ))}
        </div>
      </section>

      <section className="hl-section" aria-labelledby="hl-ear">
        <h2 id="hl-ear" className="hm-section-title">
          Travaille ton oreille
        </h2>
        <div className="hl-grid hl-games">
          {EAR.map((e) => (
            <Tile key={e.id} e={e} onOpen={() => setOpenId(e.id)} />
          ))}
        </div>
      </section>

      <Modal
        open={current !== null}
        onClose={close}
        title={current?.title ?? ''}

        size={current?.size ?? 'md'}
        fixed={current?.fixed}
      >
        {current && (
          <div className="hl-content" data-id={current.id}>
            <Suspense fallback={<p className="muted">Chargement…</p>}>
              <current.Component />
            </Suspense>
          </div>
        )}
      </Modal>
    </div>
  );
}
