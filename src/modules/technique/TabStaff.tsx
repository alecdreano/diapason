import { useCallback, useEffect, useRef, useState } from 'react';
import type { StringNumber } from '@/theory';
import './technique.css';

/** Échelle d'affichage : les chiffres restent lisibles (≈ 16 px) ; une longue tablature défile au lieu de rétrécir. */
const SCALE = 1.2;

export interface TabNote {
  string: StringNumber;
  fret: number | null;
  label?: string;
  /** Symbole de liaison dessiné entre cette note et la colonne suivante, sur la même ligne (h, p, /, \\, b, r…). */
  sym?: string;
}

/**
 * Tablature : 6 lignes (corde 1 = Mi aigu en haut), une colonne par note. Composant visuel, sans théorie.
 * `columns[i]` est la liste des notes jouées ensemble dans la colonne i ; `footer[i]` est l'étiquette sous la colonne.
 */
export function TabStaff({
  columns,
  footer,
  above,
  bars,
  active,
  ariaLabel,
}: {
  columns: readonly (readonly TabNote[])[];
  footer?: readonly string[];
  /** Texte au-dessus d'une colonne (nom d'accord, « P.M. »…). */
  above?: readonly (string | undefined)[];
  /** Indices de colonnes devant lesquelles on trace une barre de mesure. */
  bars?: readonly number[];
  active?: number | null;
  ariaLabel: string;
}) {
  const COL = 44,
    LEFT = 30,
    TOP = above ? 28 : 14,
    GAP = 18;
  const W = LEFT + columns.length * COL + 8;
  const H = TOP + GAP * 5 + (footer ? 40 : 22);
  const wrap = useRef<HTMLDivElement>(null);
  // Indice de défilement : bords dégradés là où la tablature continue.
  const [edges, setEdges] = useState({ left: false, right: false });
  const measure = useCallback(() => {
    const el = wrap.current;
    if (!el) return;
    const left = el.scrollLeft > 4;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setEdges((e) => (e.left === left && e.right === right ? e : { left, right }));
  }, []);
  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure, columns.length]);
  // Pendant la lecture, la colonne active reste visible.
  useEffect(() => {
    const el = wrap.current;
    if (!el || active === null || active === undefined) return;
    const x = (LEFT + COL / 2 + active * COL) * SCALE;
    if (x < el.scrollLeft + COL || x > el.scrollLeft + el.clientWidth - COL) el.scrollLeft = Math.max(0, x - el.clientWidth / 2);
  }, [active]);
  const y = (s: StringNumber) => TOP + (s - 1) * GAP;
  const names = ['e', 'B', 'G', 'D', 'A', 'E'];
  return (
    <div
      className={'tabstaff-wrap' + (edges.left ? ' fade-l' : '') + (edges.right ? ' fade-r' : '')}
      ref={wrap}
      onScroll={measure}
      tabIndex={edges.left || edges.right ? 0 : undefined}
    >
      <svg className="tabstaff" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel} width={W * SCALE} height={H * SCALE}>
        {names.map((n, i) => (
          <g key={n}>
            <text x={8} y={TOP + i * GAP + 4} className="tab-str">
              {n}
            </text>
            <line x1={LEFT} x2={W - 4} y1={TOP + i * GAP} y2={TOP + i * GAP} className="tab-line" />
          </g>
        ))}
        <line x1={LEFT} x2={LEFT} y1={TOP} y2={TOP + GAP * 5} className="tab-bar" />
        {bars?.map((b) => (
          <line key={b} x1={LEFT + b * COL} x2={LEFT + b * COL} y1={TOP} y2={TOP + GAP * 5} className="tab-bar" />
        ))}
        {columns.map((col, i) => {
          const x = LEFT + COL / 2 + i * COL;
          return (
            <g key={i} data-active={active === i}>
              {active === i && (
                <rect x={x - COL / 2 + 4} y={TOP - 10} width={COL - 8} height={GAP * 5 + 20} className="tab-active" rx={4} />
              )}
              {col.map(
                (n, j) =>
                  n.fret !== null && (
                    <g key={`${n.string}-${j}`}>
                      <rect
                        x={x - Math.max(9, String(n.label ?? n.fret).length * 4.2 + 3)}
                        y={y(n.string) - 8}
                        width={Math.max(18, String(n.label ?? n.fret).length * 8.4 + 6)}
                        height={16}
                        className="tab-bg"
                      />
                      <text x={x} y={y(n.string) + 4.5} textAnchor="middle" className="tab-fret">
                        {n.label ?? n.fret}
                      </text>
                      {n.sym && (
                        <text x={x + COL / 2} y={y(n.string) + 4.5} textAnchor="middle" className="tab-sym">
                          {n.sym}
                        </text>
                      )}
                    </g>
                  ),
              )}
              {above?.[i] && (
                <text x={x} y={TOP - 12} textAnchor="middle" className="tab-above">
                  {above[i]}
                </text>
              )}
              {footer && (
                <text x={x} y={TOP + GAP * 5 + 28} textAnchor="middle" className="tab-foot">
                  {footer[i]}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
