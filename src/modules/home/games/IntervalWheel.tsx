import type { CSSProperties, ReactNode } from 'react';
import './wheel.css';

export interface WheelItem {
  id: string;
  /** Abréviation (3m, 4J…) : toujours affichée. */
  short: string;
  /** Nom complet : lu par les lecteurs d'écran et en infobulle (la case n'affiche que l'abréviation). */
  name: string;
}

export type WheelState = 'ok' | 'ko' | 'dim' | 'sel' | undefined;

/**
 * Roue de réponses : tous les intervalles possibles sont posés autour d'un cercle (du plus petit au plus grand, dans le sens des
 * aiguilles d'une montre depuis le haut) ; un appui sur le bon envoie la réponse. Le centre reste libre (écoute, résultat).
 * Les cases s'adaptent au nombre d'intervalles : grandes (avec le nom) pour un débutant, serrées (abréviation seule) pour tous les intervalles.
 */
/** « 3m » → « 3 » + « m » (la qualité plus petite et colorée) ; les autres libellés (Dor, maj7…) restent tels quels. */
function splitShort(short: string): ReactNode {
  const m = /^(\d+)([mMJ+°]+)$/.exec(short);
  return m ? (
    <>
      {m[1]}
      <i>{m[2]}</i>
    </>
  ) : (
    short
  );
}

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
  // Cases les plus grandes possible, sans se chevaucher ni dépasser du carré de la roue :
  // côté s, rayon de l'anneau r = 0,49 − s/2 (le bord de la case reste dans le carré), corde entre deux cases voisines = 2·r·sin(π/n).
  const k = n > 1 ? 2 * Math.sin(Math.PI / n) * 0.93 : 0.3;
  const size = Math.min(0.29, (0.49 * k) / (1 + k / 2)); // côté d'une case, en fraction de la largeur
  const RING = 0.49 - size / 2; // rayon de l'anneau des cases, en fraction de la largeur
  return (
    <div className="rw" role="group" aria-label={label} style={{ ['--size' as string]: `${(size * 100).toFixed(2)}%` } as CSSProperties}>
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
            <b>{splitShort(it.short)}</b>
          </button>
        );
      })}
      <div className="rw-center">{center}</div>
    </div>
  );
}
