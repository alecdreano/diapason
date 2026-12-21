import type { CSSProperties, ReactNode } from 'react';
import './wheel.css';

export interface WheelItem {
  id: string;
  /** Abréviation (3m, 4J…) : toujours affichée. */
  short: string;
  /** Nom complet : affiché dans la case quand il y a la place, et lu par les lecteurs d'écran. */
  name: string;
}

export type WheelState = 'ok' | 'ko' | 'dim' | 'sel' | undefined;

/** Rayon de l'anneau des réponses, en fraction de la largeur de la roue. */
const RING = 0.4;
/** Au-delà de ce nombre d'intervalles, les cases sont trop petites pour afficher le nom en plus de l'abréviation. */
const MAX_NAMED = 9;

/**
 * Roue de réponses : tous les intervalles possibles sont posés autour d'un cercle (du plus petit au plus grand, dans le sens des
 * aiguilles d'une montre depuis le haut) ; un appui sur le bon envoie la réponse. Le centre reste libre (écoute, résultat).
 * Les cases s'adaptent au nombre d'intervalles : grandes (avec le nom) pour un débutant, serrées (abréviation seule) pour tous les intervalles.
 */
export function IntervalWheel({
  items,
  stateOf,
  onPick,
  disabled,
  center,
  label,
}: {
  items: readonly WheelItem[];
  stateOf: (id: string) => WheelState;
  onPick: (id: string) => void;
  disabled: boolean;
  center: ReactNode;
  label: string;
}) {
  const n = items.length;
  const chord = n > 1 ? 2 * RING * Math.sin(Math.PI / n) : 0.3;
  const size = Math.min(0.27, chord * 0.9); // côté d'une case, en fraction de la largeur
  return (
    <div
      className="rw"
      role="group"
      aria-label={label}
      data-named={n <= MAX_NAMED}
      style={{ ['--size' as string]: `${(size * 100).toFixed(2)}%` } as CSSProperties}
    >
      <div className="rw-ring" aria-hidden="true" />
      {items.map((it, i) => {
        const a = (i / n) * 2 * Math.PI - Math.PI / 2;
        return (
          <button
            key={it.id}
            type="button"
            className="rw-item"
            data-state={stateOf(it.id)}
            style={{ left: `${(50 + RING * 100 * Math.cos(a)).toFixed(2)}%`, top: `${(50 + RING * 100 * Math.sin(a)).toFixed(2)}%` }}
            aria-label={it.name || it.short}
            title={it.name || it.short}
            data-long={it.short.length > 3}
            disabled={disabled}
            onClick={() => onPick(it.id)}
          >
            <b>{it.short}</b>
            {n <= MAX_NAMED && it.name && it.name !== it.short && <small>{it.name}</small>}
          </button>
        );
      })}
      <div className="rw-center">{center}</div>
    </div>
  );
}
