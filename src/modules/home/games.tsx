import { type ComponentType, type ReactNode, lazy } from 'react';

// Les jeux sont chargés à la demande (un fichier par jeu).
const files = import.meta.glob<Record<string, ComponentType>>('./games/*Game.tsx');
const game = (file: string, name: string) =>
  lazy<ComponentType>(async () => {
    const load = files[`./games/${file}.tsx`];
    if (!load) return { default: () => <p className="muted">Ce jeu arrive bientôt.</p> };
    return { default: (await load())[name]! };
  });

export interface GameDef {
  id: string;
  title: string;
  blurb: string;
  icon: ReactNode;
  Component: ComponentType;
}

export const GAMES: readonly GameDef[] = [
  {
    id: 'recognize',
    title: 'Reconnaître',
    blurb: 'Intervalles, gammes, accords et degrés.',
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
    title: 'Retrouver la hauteur',
    blurb: 'Écoute une note, puis retrouve-la.',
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
    title: 'Le bon tempo',
    blurb: 'Devine, tape ou reproduis un tempo.',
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
];
