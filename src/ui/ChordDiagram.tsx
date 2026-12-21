import { useState } from 'react';
import type { StringNumber } from '@/theory';
import './ui-mobile.css';

/**
 * Diagramme d'accord vertical, en SVG. Composant purement visuel (aucune théorie) :
 * le parent fournit les frettes, les doigts, les fondamentales et les étiquettes.
 * Cordes de gauche (corde 6, grave) à droite (corde 1, aiguë). Rond = corde à vide, croix = corde étouffée.
 * Si l'accord est haut sur le manche, seule la zone utile est dessinée, avec son numéro de frette.
 */
export interface DiagramLabel {
  text: string;
  emphasis?: boolean;
}

interface Props {
  /** Ordre corde 6 → corde 1. `null` = étouffée, `0` = à vide. */
  frets: readonly (number | null)[];
  fingers?: readonly (number | null)[];
  barre?: { fret: number; fromString: StringNumber; toString: StringNumber };
  /** Par corde : la note jouée est-elle la fondamentale ? (colorée en vermillon) */
  roots?: readonly boolean[];
  /** Par corde : degré simple (1 à 7) de la note jouée → couleur du degré (`--deg-N`). Prime sur `roots`. */
  degrees?: readonly (number | null)[];
  /** Étiquettes sous les cordes (noms de notes, degrés…). */
  labels?: readonly (DiagramLabel | null)[];
  onStringClick?: (string: StringNumber) => void;
  ariaLabel: string;
}

const X0 = 34,
  GAP = 20,
  NUT_Y = 40,
  ROWS = 5,
  ROW_H = 24,
  W = 172;
const BOTTOM = NUT_Y + ROWS * ROW_H;
const STRINGS_BY_INDEX: readonly StringNumber[] = [6, 5, 4, 3, 2, 1];

export function diagramBaseFret(frets: readonly (number | null)[]): number {
  const fretted = frets.filter((f): f is number => f !== null && f > 0);
  if (fretted.length === 0) return 1;
  return Math.max(...fretted) <= ROWS ? 1 : Math.min(...fretted);
}

export function ChordDiagram({ frets, fingers, barre, roots, degrees, labels, onStringClick, ariaLabel }: Props) {
  const [rings, setRings] = useState<{ id: number; x: number; y: number }[]>([]);
  const base = diagramBaseFret(frets);
  const xs = [0, 1, 2, 3, 4, 5].map((i) => X0 + i * GAP);
  const rowY = (fret: number) => NUT_Y + (fret - base) * ROW_H + ROW_H / 2;
  const height = labels ? BOTTOM + 34 : BOTTOM + 8;

  const click = (idx: number) => {
    const fret = frets[idx];
    if (!onStringClick || fret === null || fret === undefined) return;
    setRings((r) => [...r, { id: performance.now(), x: xs[idx]!, y: fret === 0 ? 29 : rowY(fret) }]);
    onStringClick(STRINGS_BY_INDEX[idx]!);
  };

  return (
    <svg className="chord-diagram" viewBox={`0 0 ${W} ${height}`} role="img" aria-label={ariaLabel}>
      {Array.from({ length: ROWS + 1 }, (_, r) => (
        <line key={r} className="cd-fret" x1={xs[0]} x2={xs[5]} y1={NUT_Y + r * ROW_H} y2={NUT_Y + r * ROW_H} />
      ))}
      {base === 1 ? (
        <line className="cd-nut" x1={xs[0]! - 1} x2={xs[5]! + 1} y1={NUT_Y} y2={NUT_Y} />
      ) : (
        <text className="cd-basefret" x={xs[5]! + 12} y={NUT_Y + ROW_H / 2} dy=".35em">
          {base}fr
        </text>
      )}
      {xs.map((x, i) => (
        <line key={i} className="cd-string" x1={x} x2={x} y1={NUT_Y} y2={BOTTOM} />
      ))}
      {barre && (
        <rect
          className="cd-barre"
          x={xs[6 - barre.fromString]! - 8}
          y={rowY(barre.fret) - 7}
          width={xs[6 - barre.toString]! - xs[6 - barre.fromString]! + 16}
          height={14}
          rx={7}
        />
      )}
      {frets.map((fret, idx) => {
        const x = xs[idx]!;
        const deg = degrees?.[idx];
        const isRoot = deg ? deg === 1 : (roots?.[idx] ?? false);
        const degClass = deg && deg >= 1 && deg <= 7 ? ` d${deg}` : '';
        if (fret === null) {
          return <path key={idx} className="cd-mute" d={`M${x - 4.5} 24.5 L${x + 4.5} 33.5 M${x + 4.5} 24.5 L${x - 4.5} 33.5`} />;
        }
        if (fret === 0) return <circle key={idx} className={'cd-open' + (isRoot ? ' root' : '') + degClass} cx={x} cy={29} r={4.5} />;
        const y = rowY(fret);
        const finger = fingers?.[idx];
        return (
          <g key={idx}>
            <circle className={'cd-dot' + (isRoot ? ' root' : '') + degClass} cx={x} cy={y} r={8} />
            {finger ? (
              <text className="cd-finger" x={x} y={y} dy=".35em">
                {finger}
              </text>
            ) : null}
          </g>
        );
      })}
      {labels &&
        labels.map((l, idx) =>
          l ? (
            <text key={idx} className={'cd-label' + (l.emphasis ? ' emph' : '')} x={xs[idx]} y={BOTTOM + 22}>
              {l.text}
            </text>
          ) : null,
        )}
      {onStringClick &&
        frets.map((fret, idx) =>
          fret === null ? null : (
            <rect key={idx} className="cd-hit" x={xs[idx]! - GAP / 2} y={14} width={GAP} height={BOTTOM - 14} onClick={() => click(idx)} />
          ),
        )}
      {rings.map((r) => (
        <circle
          key={r.id}
          className="cd-ring"
          cx={r.x}
          cy={r.y}
          r={8}
          onAnimationEnd={() => setRings((all) => all.filter((x) => x.id !== r.id))}
        />
      ))}
    </svg>
  );
}
