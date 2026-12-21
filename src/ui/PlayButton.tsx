import type { ReactNode } from 'react';
import { usePlayToggle } from '@/audio/usePlayToggle';

/** Bouton d'écoute à bascule : un clic lance l'extrait, un second clic le coupe (et un nouvel appui repart de zéro). */
export function PlayButton({
  start,
  children,
  className = 'btn',
  ariaLabel,
  disabled,
}: {
  start: () => void;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  disabled?: boolean;
}) {
  const { playing, play } = usePlayToggle();
  return (
    <button
      type="button"
      className={className}
      onClick={() => play(start)}
      disabled={disabled}
      aria-pressed={playing}
      aria-label={playing ? 'Couper le son' : ariaLabel}
    >
      {playing ? '■ Couper' : children}
    </button>
  );
}
