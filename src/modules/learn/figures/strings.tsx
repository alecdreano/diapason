import type { ReactNode } from 'react';
import { useI18n } from '@/i18n';
import { GAUGE_SETS, gaugeLabel, milsToMm } from '@/data/courseStrings';
import './strings.css';

/*
 * Tous les schémas de ce fichier se dessinent dans une largeur de 360 unités : ils tiennent
 * sur un téléphone sans défilement latéral (étiquettes au-dessus, étapes à la ligne, grille 2 × 2).
 */

/** Pastille numérotée d'étape. */
function Step({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={11} fill="var(--accent-deep)" />
      <text x={x} y={y + 5} textAnchor="middle" fontSize={13.5} className="sfig-num" fontFamily="var(--font-ui)">
        {n}
      </text>
    </g>
  );
}

const Arrow = () => (
  <marker id="sarrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill="var(--accent-deep)" />
  </marker>
);

/** Coupe un texte en lignes d'au plus `max` caractères (retour à la ligne SVG). */
function wrap(text: string, max: number): string[] {
  const lines: string[] = [];
  let cur = '';
  for (const w of text.split(' ')) {
    if (cur && (cur + ' ' + w).length > max) {
      lines.push(cur);
      cur = w;
    } else cur = cur ? `${cur} ${w}` : w;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Texte sur plusieurs lignes (une `tspan` par ligne). */
function Lines({
  x,
  y,
  lines,
  lh = 18,
  size = 13.5,
  anchor,
  weight,
}: {
  x: number;
  y: number;
  lines: string[];
  lh?: number;
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
  weight?: number;
}) {
  return (
    <text x={x} y={y} fontSize={size} textAnchor={anchor} fontWeight={weight} fontFamily="var(--font-ui)">
      {lines.map((l, i) => (
        <tspan key={i} x={x} dy={i === 0 ? 0 : lh}>
          {l}
        </tspan>
      ))}
    </text>
  );
}

/** Liste d'étapes numérotées dont le texte passe à la ligne ; renvoie les éléments et le bas de la liste. */
function steps(texts: string[], y0: number, max = 42): { node: ReactNode; end: number } {
  let y = y0;
  const nodes = texts.map((txt, i) => {
    const lines = wrap(txt, max);
    const el = (
      <g key={i}>
        <Step x={16} y={y} n={i + 1} />
        <Lines x={34} y={y + 4} lines={lines} />
      </g>
    );
    y += Math.max(1, lines.length) * 18 + 12;
    return el;
  });
  return { node: nodes, end: y - 4 };
}

/** Coupe d'une corde : âme + filetage (rond, plat) ; corde nylon. */
export function StringSectionsFigure() {
  const { t } = useI18n();
  // Étiquette au-dessus du dessin (et non à gauche).
  const row = (y: number, label: string, note: string, kind: 'plain' | 'round' | 'flat' | 'nylon') => {
    const cy = y + 34;
    return (
      <g key={label}>
        <text x={8} y={y} fontSize={14} fontFamily="var(--font-ui)" fontWeight={600}>
          {label}
        </text>
        <text x={8} y={y + 16} fontSize={13.5} className="sfig-muted" fontFamily="var(--font-ui)">
          {note}
        </text>
        {kind === 'plain' && <rect x={8} y={cy - 4} width={344} height={7} rx={3} fill="none" stroke="var(--ink)" strokeWidth={1.2} />}
        {kind === 'nylon' && (
          <rect x={8} y={cy - 5} width={344} height={10} rx={5} fill="var(--accent-soft)" stroke="var(--ink)" strokeWidth={1.2} />
        )}
        {(kind === 'round' || kind === 'flat') && (
          <g>
            <rect
              x={8}
              y={cy - 7}
              width={344}
              height={14}
              rx={kind === 'round' ? 6 : 2}
              fill="none"
              stroke="var(--ink)"
              strokeWidth={1.2}
            />
            <rect x={8} y={cy - 2} width={344} height={4} fill="var(--ink-3)" />
            {Array.from({ length: 28 }, (_, i) => (
              <line
                key={i}
                x1={14 + i * 12.2}
                y1={cy - 7}
                x2={14 + i * 12.2}
                y2={cy + 7}
                stroke={kind === 'round' ? 'var(--ink)' : 'var(--line)'}
                strokeWidth={kind === 'round' ? 1.2 : 0.8}
              />
            ))}
          </g>
        )}
      </g>
    );
  };
  return (
    <svg className="sfig" viewBox="0 0 360 272" role="img" aria-label={t('learn-strings.fig.sections.aria')}>
      {row(20, t('learn-strings.fig.plain'), t('learn-strings.fig.plain-note'), 'plain')}
      {row(88, t('learn-strings.fig.round'), t('learn-strings.fig.round-note'), 'round')}
      {row(156, t('learn-strings.fig.flat'), t('learn-strings.fig.flat-note'), 'flat')}
      {row(224, t('learn-strings.fig.nylon'), t('learn-strings.fig.nylon-note'), 'nylon')}
    </svg>
  );
}

/** Épaisseurs relatives (proportionnelles aux diamètres) de trois jeux. */
export function GaugeFigure() {
  const { t } = useI18n();
  const ids = ['el-9', 'el-10', 'el-11'];
  const sets = ids.map((id) => GAUGE_SETS.find((s) => s.id === id)!);
  const scale = 0.55; // unités par millième de pouce
  return (
    <svg className="sfig" viewBox="0 0 360 310" role="img" aria-label={t('learn-strings.fig.gauge.aria')}>
      {sets.map((s, k) => (
        <g key={s.id} transform={`translate(0 ${k * 104})`}>
          <text x={8} y={18} fontSize={14} fontWeight={600} fontFamily="var(--font-ui)">
            {gaugeLabel(s)}
          </text>
          <text x={120} y={18} fontSize={13.5} className="sfig-muted" fontFamily="var(--font-ui)">
            {t('learn-strings.fig.first', { mm: milsToMm(s.mils[0]).toFixed(2) })}
          </text>
          <text x={240} y={18} fontSize={13.5} className="sfig-muted" fontFamily="var(--font-ui)">
            {t('learn-strings.fig.sixth', { mm: milsToMm(s.mils[5]).toFixed(2) })}
          </text>
          {s.mils.map((m, i) => {
            const cx = 36 + i * 58;
            const w = m * scale;
            return (
              <g key={i}>
                <rect x={cx - w / 2} y={32} width={w} height={44} fill="var(--ink)" />
                <text x={cx} y={92} textAnchor="middle" fontSize={13.5} className="sfig-muted" fontFamily="var(--font-ui)">
                  {i + 1}
                </text>
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}

/** Chevalet à chevilles, vue de côté, 4 étapes. */
export function PinBridgeFigure() {
  const { t } = useI18n();
  const title = wrap(t('learn-strings.fig.groove'), 44);
  const dy = (title.length - 1) * 18; // décale le dessin si le titre prend plusieurs lignes
  const st = steps(
    [t('learn-strings.fig.pin-1'), t('learn-strings.fig.pin-2'), t('learn-strings.fig.pin-3'), t('learn-strings.fig.pin-4')],
    230 + dy,
  );
  return (
    <svg className="sfig" viewBox={`0 0 360 ${st.end + 14}`} role="img" aria-label={t('learn-strings.fig.pin.aria')}>
      <defs>
        <Arrow />
      </defs>
      <Lines x={8} y={18} lines={title} weight={600} />
      <g transform={`translate(0 ${dy})`}>
        {/* table et chevalet */}
        <rect x={10} y={160} width={340} height={12} fill="var(--paper-2)" stroke="var(--ink)" />
        <text x={14} y={192} fontSize={13.5} className="sfig-muted" fontFamily="var(--font-ui)">
          {t('learn-strings.fig.soundboard')}
        </text>
        <path d="M100 160 L100 124 Q100 118 108 118 L260 118 Q268 118 268 124 L268 160 Z" fill="var(--paper-2)" stroke="var(--ink)" />
        <text x={190} y={146} fontSize={13.5} fontWeight={600} fontFamily="var(--font-ui)">
          {t('learn-strings.fig.bridge')}
        </text>
        {/* sillet / sommier (os) */}
        <rect x={236} y={112} width={10} height={6} fill="var(--ink)" />
        <text x={206} y={106} fontSize={13.5} className="sfig-muted" fontFamily="var(--font-ui)">
          {t('learn-strings.fig.nut')}
        </text>
        {/* trou incliné */}
        <path d="M140 118 L140 146 L156 176" fill="none" stroke="var(--ink)" strokeDasharray="3 3" />
        {/* cheville */}
        <g>
          <rect x={131} y={98} width={18} height={44} rx={5} fill="var(--accent-soft)" stroke="var(--ink)" />
          <circle cx={140} cy={96} r={10} fill="var(--accent-soft)" stroke="var(--ink)" />
          <line x1={149} y1={102} x2={149} y2={142} stroke="var(--accent-deep)" strokeWidth={3} />
        </g>
        {/* corde vers le sillet / chevalet */}
        <path d="M149 118 L240 112 L350 102" fill="none" stroke="var(--ink)" strokeWidth={1.4} />
        <text x={350} y={92} fontSize={13.5} textAnchor="end" className="sfig-muted" fontFamily="var(--font-ui)">
          {t('learn-strings.fig.to-neck')}
        </text>
        {/* bille */}
        <circle cx={140} cy={148} r={5} fill="var(--ink)" />
        <path d="M149 118 L149 143" stroke="var(--ink)" strokeWidth={1.4} />
        {/* légende rainure */}
        <line x1={190} y1={68} x2={153} y2={108} stroke="var(--accent-deep)" strokeWidth={1.4} markerEnd="url(#sarrow)" />
        <text x={176} y={62} fontSize={13.5} fontFamily="var(--font-ui)" fill="var(--accent-deep)">
          {t('learn-strings.fig.groove-note')}
        </text>
      </g>
      {st.node}
    </svg>
  );
}

/** Enroulement autour de la mécanique : vue de côté du fût, tours qui descendent. */
export function PostWindingFigure() {
  const { t } = useI18n();
  const turns = [0, 1, 2];
  const st = steps([t('learn-strings.fig.post-1'), t('learn-strings.fig.post-2'), t('learn-strings.fig.post-3')], 282);
  return (
    <svg className="sfig" viewBox={`0 0 360 ${st.end + 14}`} role="img" aria-label={t('learn-strings.fig.post.aria')}>
      <defs>
        <Arrow />
      </defs>
      <text x={352} y={18} fontSize={13.5} textAnchor="end" className="sfig-muted" fontFamily="var(--font-ui)">
        {t('learn-strings.fig.side-view')}
      </text>
      {/* fût */}
      <rect x={170} y={40} width={34} height={190} rx={4} fill="var(--paper-2)" stroke="var(--ink)" />
      <circle cx={187} cy={80} r={5} fill="var(--ink)" />
      <text x={214} y={84} fontSize={13.5} className="sfig-muted" fontFamily="var(--font-ui)">
        {t('learn-strings.fig.post-hole')}
      </text>
      {/* tours */}
      {turns.map((k) => (
        <path
          key={k}
          d={`M168 ${130 + k * 18} Q187 ${142 + k * 18} 206 ${130 + k * 18 + 8}`}
          fill="none"
          stroke="var(--ink)"
          strokeWidth={2}
        />
      ))}
      {/* corde libre qui arrive */}
      <path d="M187 80 L187 106 Q187 124 168 130" fill="none" stroke="var(--accent-deep)" strokeWidth={2} />
      {/* corde tendue vers le chevalet */}
      <path d="M206 192 Q250 196 280 196 L352 196" fill="none" stroke="var(--ink)" strokeWidth={1.6} />
      <text x={352} y={250} fontSize={13.5} textAnchor="end" className="sfig-muted" fontFamily="var(--font-ui)">
        {t('learn-strings.fig.to-nut-bridge')}
      </text>
      <text x={8} y={116} fontSize={13.5} fontWeight={600} fontFamily="var(--font-ui)">
        {t('learn-strings.fig.turns')}
      </text>
      <line x1={50} y1={122} x2={160} y2={140} stroke="var(--accent-deep)" strokeWidth={1.4} markerEnd="url(#sarrow)" />
      <Lines x={8} y={160} lines={wrap(`${t('learn-strings.fig.turns-note-1')} ${t('learn-strings.fig.turns-note-2')}`, 21)} lh={18} />
      {/* sens du tour : flèche vers le bas */}
      <line x1={232} y1={112} x2={232} y2={178} stroke="var(--accent-deep)" strokeWidth={1.4} markerEnd="url(#sarrow)" />
      <text x={242} y={146} fontSize={13.5} fontFamily="var(--font-ui)" fill="var(--accent-deep)">
        {t('learn-strings.fig.wind-1')}
      </text>
      <text x={242} y={164} fontSize={13.5} fontFamily="var(--font-ui)" fill="var(--accent-deep)">
        {t('learn-strings.fig.wind-2')}
      </text>
      {st.node}
    </svg>
  );
}

/** Nœud classique au chevalet, 4 étapes schématiques (grille 2 × 2). */
export function ClassicalKnotFigure() {
  const { t } = useI18n();
  const panel = (x: number, y: number, n: number, title: string, children: ReactNode) => (
    <g transform={`translate(${x} ${y})`} key={n}>
      <rect x={0} y={0} width={170} height={204} rx={6} fill="none" stroke="var(--line)" />
      <Step x={16} y={18} n={n} />
      <g transform="translate(21 0)">{children}</g>
      <Lines x={85} y={180} lines={wrap(title, 21)} anchor="middle" lh={17} />
    </g>
  );
  const block = (
    <g>
      <rect x={30} y={50} width={68} height={22} fill="var(--paper-2)" stroke="var(--ink)" />
      <text x={64} y={44} textAnchor="middle" fontSize={13.5} className="sfig-muted" fontFamily="var(--font-ui)">
        {t('learn-strings.fig.bridge')}
      </text>
    </g>
  );
  return (
    <svg className="sfig" viewBox="0 0 360 418" role="img" aria-label={t('learn-strings.fig.knot.aria')}>
      {panel(
        0,
        0,
        1,
        t('learn-strings.fig.knot-1'),
        <g>
          {block}
          <path d="M64 130 L64 62 L90 62" fill="none" stroke="var(--ink)" strokeWidth={2} />
          <text x={64} y={146} textAnchor="middle" fontSize={13.5} className="sfig-muted" fontFamily="var(--font-ui)">
            {t('learn-strings.fig.knot-1-note')}
          </text>
        </g>,
      )}
      {panel(
        190,
        0,
        2,
        t('learn-strings.fig.knot-2'),
        <g>
          {block}
          <path d="M50 130 L50 62 L90 62 L90 100" fill="none" stroke="var(--ink)" strokeWidth={2} />
          <path d="M70 130 L70 62" fill="none" stroke="var(--accent-deep)" strokeWidth={2} />
        </g>,
      )}
      {panel(
        0,
        214,
        3,
        t('learn-strings.fig.knot-3'),
        <g>
          {block}
          <path d="M50 130 L50 62 L90 62 L90 100 L60 100 L60 80" fill="none" stroke="var(--ink)" strokeWidth={2} />
          <path d="M70 130 L70 62" fill="none" stroke="var(--accent-deep)" strokeWidth={2} />
        </g>,
      )}
      {panel(
        190,
        214,
        4,
        t('learn-strings.fig.knot-4'),
        <g>
          {block}
          <path d="M60 130 L60 62 L84 62 L84 90 L68 90" fill="none" stroke="var(--ink)" strokeWidth={3} />
          <text x={64} y={150} textAnchor="middle" fontSize={13.5} className="sfig-muted" fontFamily="var(--font-ui)">
            {t('learn-strings.fig.knot-4-note')}
          </text>
        </g>,
      )}
    </svg>
  );
}
