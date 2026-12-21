import { type KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react';
import './ui-mobile.css';
import { useI18n } from '@/i18n';
import { type FretPosition, type StringNumber, MAX_FRET, STRING_NUMBERS } from '@/theory';

/**
 * Manche de guitare en SVG. Composant purement visuel : il ne connaît aucune théorie musicale.
 * On lui donne des repères (corde, frette, texte, style) et il les dessine.
 * Corde 1 (Mi aigu) en haut, comme sur une tablature ; frettes aux proportions réelles.
 */
export type MarkVariant = 'note' | 'root' | 'selected' | 'ghost' | 'hidden' | 'ok' | 'ko' | 'dim';

export interface FretMark {
  string: StringNumber;
  fret: number;
  label?: string;
  variant: MarkVariant;
  /** Degré simple (1 à 7) : colore la note selon le code couleur des degrés (`--deg-N`). Sans effet sur `ghost`, `hidden`, `ok`, `ko`, `dim`. */
  degree?: number;
}

interface Props {
  marks: readonly FretMark[];
  /** Dernière frette affichée (la zone est agrandie pour remplir la largeur). */
  maxFret?: number;
  /** Si fourni, chaque position du manche est cliquable. */
  onPositionClick?: (pos: FretPosition) => void;
  ariaLabel: string;
}

const W = 1040,
  H = 236,
  NUT = 72,
  LEN = 950,
  TOP = 40,
  GAP = 30,
  OPEN_X = 34,
  R = 13;
const SINGLE_INLAYS = [3, 5, 7, 9];

const DEGREE_VARIANTS: readonly MarkVariant[] = ['note', 'root', 'selected'];
const degreeClass = (m: FretMark): string =>
  m.degree !== undefined && m.degree >= 1 && m.degree <= 7 && DEGREE_VARIANTS.includes(m.variant) ? ` d${m.degree}` : '';

export function Fretboard({ marks, maxFret = MAX_FRET, onPositionClick, ariaLabel }: Props) {
  const { t } = useI18n();
  const [rings, setRings] = useState<{ id: number; x: number; y: number }[]>([]);
  const ringId = useRef(0);
  // Navigation au clavier : un seul arrêt de tabulation (« roving tabindex »), flèches pour se déplacer, Entrée ou Espace pour jouer.
  const [focus, setFocus] = useState<FretPosition>({ string: 1, fret: 0 });
  const norm = 1 - Math.pow(2, -maxFret / 12);
  const fretX = (n: number) => NUT + (LEN * (1 - Math.pow(2, -n / 12))) / norm;
  const midX = (n: number) => (n === 0 ? OPEN_X : (fretX(n - 1) + fretX(n)) / 2);
  const rowY = (s: StringNumber) => TOP + (s - 1) * GAP;
  const frets = Array.from({ length: maxFret + 1 }, (_, i) => i);
  const markAt = new Map(marks.map((m) => [`${m.string}:${m.fret}`, m] as const));
  const numbered = frets.filter((f) => f > 0 && (SINGLE_INLAYS.includes(f) || f === 12 || f === maxFret));

  // Défilement horizontal (téléphone) : on signale par un bord estompé s'il reste du manche à voir de chaque côté.
  const scroller = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const start = el.scrollLeft <= 2;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
    setEdges((e) => (e.start === start && e.end === end ? e : { start, end }));
  }, []);
  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure, maxFret]);

  const click = (pos: FretPosition) => {
    if (!onPositionClick) return;
    const id = ringId.current++;
    setRings((r) => [...r, { id, x: midX(pos.fret), y: rowY(pos.string) }]);
    onPositionClick(pos);
  };

  const onKeyDown = (e: KeyboardEvent<SVGGElement>, pos: FretPosition) => {
    let next: FretPosition | null = null;
    if (e.key === 'ArrowRight') next = { string: pos.string, fret: Math.min(maxFret, pos.fret + 1) };
    else if (e.key === 'ArrowLeft') next = { string: pos.string, fret: Math.max(0, pos.fret - 1) };
    else if (e.key === 'ArrowUp') next = { string: Math.max(1, pos.string - 1) as StringNumber, fret: pos.fret };
    else if (e.key === 'ArrowDown') next = { string: Math.min(6, pos.string + 1) as StringNumber, fret: pos.fret };
    else if (e.key === 'Home') next = { string: pos.string, fret: 0 };
    else if (e.key === 'End') next = { string: pos.string, fret: maxFret };
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      click(pos);
      return;
    }
    if (!next) return;
    e.preventDefault();
    setFocus(next);
    e.currentTarget.ownerSVGElement?.querySelector<SVGGElement>(`[data-pos="${next.string}:${next.fret}"]`)?.focus();
  };

  const describe = (s: StringNumber, f: number, m: FretMark | undefined) =>
    `${f === 0 ? t('ui.fretboard.open', { s }) : t('ui.fretboard.fret', { s, f })}${m?.label && m.variant !== 'hidden' ? `, ${m.label}` : ''}`;

  return (
    <div className="fretboard" ref={scroller} onScroll={measure} data-start={edges.start} data-end={edges.end}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel}>
        <rect className="fb-board" x={NUT} y={TOP - 14} width={LEN} height={GAP * 5 + 28} rx={3} />
        {SINGLE_INLAYS.filter((f) => f <= maxFret).map((f) => (
          <circle key={f} className="fb-inlay" cx={midX(f)} cy={TOP + GAP * 2.5} r={5} />
        ))}
        {maxFret >= 12 && [1.5, 3.5].map((k) => <circle key={k} className="fb-inlay" cx={midX(12)} cy={TOP + GAP * k} r={5} />)}
        {frets
          .filter((f) => f > 0)
          .map((f) => (
            <line key={f} className="fb-fret" x1={fretX(f)} x2={fretX(f)} y1={TOP - 14} y2={TOP + GAP * 5 + 14} />
          ))}
        <rect className="fb-nut" x={NUT - 5} y={TOP - 14} width={5} height={GAP * 5 + 28} />
        {STRING_NUMBERS.map((s) => (
          <line key={s} className="fb-string" x1={NUT} x2={NUT + LEN} y1={rowY(s)} y2={rowY(s)} strokeWidth={0.9 + (s - 1) * 0.45} />
        ))}
        {numbered.map((f) => (
          <text key={f} className="fb-fretnum" x={midX(f)} y={H - 8}>
            {f}
          </text>
        ))}
        {STRING_NUMBERS.flatMap((s) =>
          frets.map((f) => {
            const m = markAt.get(`${s}:${f}`);
            if (!m && !onPositionClick) return null;
            return (
              <g
                key={`${s}:${f}`}
                className={'fb-pos' + (onPositionClick ? ' clickable' : '')}
                data-pos={`${s}:${f}`}
                onClick={onPositionClick ? () => click({ string: s, fret: f }) : undefined}
                {...(onPositionClick
                  ? {
                      role: 'button',
                      tabIndex: focus.string === s && Math.min(focus.fret, maxFret) === f ? 0 : -1,
                      'aria-label': describe(s, f, m),
                      onKeyDown: (e: KeyboardEvent<SVGGElement>) => onKeyDown(e, { string: s, fret: f }),
                      onFocus: () => setFocus({ string: s, fret: f }),
                    }
                  : {})}
              >
                {/* Zone de tape : la case entière (frette × corde), sans chevauchement avec les voisines. */}
                <rect
                  className="fb-hit"
                  x={f === 0 ? 0 : fretX(f - 1)}
                  y={rowY(s) - GAP / 2}
                  width={f === 0 ? NUT - 5 : fretX(f) - fretX(f - 1)}
                  height={GAP}
                />
                {m && (
                  <>
                    <circle className={`fb-dot ${m.variant}${degreeClass(m)}`} cx={midX(f)} cy={rowY(s)} r={R} />
                    {m.label && (
                      <text className={`fb-label ${m.variant}`} x={midX(f)} y={rowY(s)} dy=".35em">
                        {m.label}
                      </text>
                    )}
                  </>
                )}
              </g>
            );
          }),
        )}
        {rings.map((r) => (
          <circle
            key={r.id}
            className="fb-ring"
            cx={r.x}
            cy={r.y}
            r={R}
            onAnimationEnd={() => setRings((all) => all.filter((x) => x.id !== r.id))}
          />
        ))}
      </svg>
    </div>
  );
}
