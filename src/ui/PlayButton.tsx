import type { ReactNode } from 'react';
import { usePlayToggle } from '@/audio/usePlayToggle';
import { useI18n } from '@/i18n';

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
  const { t } = useI18n();
  return (
    <button
      type="button"
      className={className}
      onClick={() => play(start)}
      disabled={disabled}
      aria-pressed={playing}
      aria-label={playing ? t('ui.stop') : ariaLabel}
    >
      {playing ? t('ui.stopBtn') : children}
    </button>
  );
}
