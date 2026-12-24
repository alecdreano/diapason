import { useEffect, useRef } from 'react';
import type { RhythmPattern } from '@/data/grooves';

const W = 340;
const LEFT = 8;
/** Six cordes, puis les repères : accent au-dessus, liaison du temps et comptage en dessous. */
const TOP = 16;
const GAP = 7;
const BOTTOM = TOP + GAP * 5;
const ROW = BOTTOM + 30;

/**
 * Tablature rythmique : chaque coup est une flèche (dans le sens de la main) en travers des six cordes, ✕ s'il est étouffé,
 * `>` s'il est accentué. Deux temps par ligne au plus, mesure après mesure : tout le motif se lit sans défiler de côté.
 */
export function StrumTab({
  pattern,
  labels,
  active,
  ariaLabel,
}: {
  pattern: RhythmPattern;
  /** Comptage d'une mesure (« 1 e & a… »). */
  labels: readonly string[];
  active: number | null;
  ariaLabel: string;
}) {
  const { perBeat, beats, slots } = pattern;
  const perBar = beats * perBeat;
  // En croches, une mesure entière tient sur la ligne ; au-delà, deux temps.
  const perRow = perBar <= 8 ? perBar : perBeat * 2;
  const rows = slots.length / perRow;
  const col = (W - LEFT * 2) / perRow;
  const xOf = (i: number) => LEFT + col * ((i % perRow) + 0.5);
  // Petit écran : la ligne jouée reste visible, au-dessus des boutons.
  const svg = useRef<SVGSVGElement>(null);
  const row = active === null ? null : Math.floor(active / perRow);
  useEffect(() => {
    if (row !== null) svg.current?.querySelector(`[data-slot="${row * perRow}"]`)?.scrollIntoView?.({ block: 'nearest' });
  }, [row, perRow]);
  return (
    <svg ref={svg} className="pr-tab" viewBox={`0 0 ${W} ${rows * ROW}`} role="img" aria-label={ariaLabel}>
      {Array.from({ length: rows }, (_, r) => {
        const first = r * perRow;
        return (
          <g key={r} transform={`translate(0 ${r * ROW})`}>
            {Array.from({ length: 6 }, (_, s) => (
              <line key={s} className="pr-string" x1={LEFT} x2={W - LEFT} y1={TOP + s * GAP} y2={TOP + s * GAP} />
            ))}
            {first % perBar === 0 && <line className="pr-barline" x1={LEFT} x2={LEFT} y1={TOP} y2={BOTTOM} />}
            {(first + perRow) % perBar === 0 && <line className="pr-barline" x1={W - LEFT} x2={W - LEFT} y1={TOP} y2={BOTTOM} />}
            {Array.from({ length: perRow / perBeat }, (_, b) => (
              <line
                key={b}
                className="pr-beam"
                x1={LEFT + col * (b * perBeat + 0.25)}
                x2={LEFT + col * ((b + 1) * perBeat - 0.25)}
                y1={BOTTOM + 8}
                y2={BOTTOM + 8}
              />
            ))}
          </g>
        );
      })}
      {slots.map((mark, i) => {
        const x = xOf(i);
        const y = Math.floor(i / perRow) * ROW;
        // La flèche part du côté d'où vient la main : vers le bas, pointe en bas.
        // Case vide : la main continue d'osciller, on garde son sens en pâle (sauf en triolets).
        const down = mark ? mark === 'D' : i % 2 === 0;
        const ghost = !mark && perBeat !== 3;
        const tip = down ? BOTTOM + 2 : TOP - 2;
        const tail = down ? TOP - 2 : BOTTOM + 2;
        const barb = down ? -7 : 7;
        const beat = i % perBeat === 0;
        return (
          <g key={i} transform={`translate(0 ${y})`} data-slot={i} data-on={active === i}>
            {active === i && <rect className="pr-cursor" x={x - col / 2} y={1} width={col} height={ROW - 3} rx={6} />}
            {(ghost || (mark && !pattern.mutes.has(i))) && (
              <path
                className={ghost ? 'pr-stroke pr-ghost' : 'pr-stroke'}
                d={`M${x} ${tail} V${tip} M${x - 5} ${tip + barb} L${x} ${tip} L${x + 5} ${tip + barb}`}
              />
            )}
            {mark && pattern.mutes.has(i) && (
              <>
                {[1, 2, 3, 4].map((s) => (
                  <path key={s} className="pr-mute" d={`M${x - 3.5} ${TOP + s * GAP - 3.5} l7 7 m0 -7 l-7 7`} />
                ))}
                <path className="pr-mute" d={`M${x - 4} ${down ? BOTTOM - 1 : TOP + 1} l4 ${down ? 4 : -4} l4 ${down ? -4 : 4}`} />
              </>
            )}
            {pattern.accents.has(i) && (
              <text className="pr-accent" x={x} y={11} textAnchor="middle">
                &gt;
              </text>
            )}
            <text className="pr-label" data-beat={beat} x={x} y={BOTTOM + 23} textAnchor="middle">
              {labels[i % perBar]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
