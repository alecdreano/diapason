import { type KeyboardEvent, type PointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import './ui-mobile.css';
import { useI18n } from '@/i18n';
import { type FretPosition, type StringNumber, MAX_FRET, NECK_FRETS, STRING_NUMBERS, VIEW_FRETS } from '@/theory';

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
  /** Première frette affichée (0 = depuis le sillet, avec les cordes à vide). Au-delà, la fenêtre glisse vers l'aigu. */
  minFret?: number;
  /** Si fourni, chaque position du manche est cliquable. */
  onPositionClick?: (pos: FretPosition) => void;
  /** Si fourni, on peut faire glisser le manche (clic maintenu + déplacement) : reçoit la nouvelle première frette. */
  onPan?: (minFret: number) => void;
  ariaLabel: string;
  /** Longueur du manche vertical (défaut 700) : une fenêtre courte se dessine moins haute. */
  vLen?: number;
  /** `auto` (défaut) : vertical sur téléphone (≤ 640 px), horizontal sinon. */
  orientation?: 'auto' | 'horizontal' | 'vertical';
}

/** Vrai quand l'écran est étroit : le manche se dessine alors à la verticale (cordes de haut en bas), sans défilement latéral. */
export function useNarrow(): boolean {
  const query = '(max-width: 640px)';
  const [narrow, setNarrow] = useState(
    () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(query).matches,
  );
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(query);
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return narrow;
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

/** Géométrie verticale : cordes 6 → 1 de gauche à droite (comme un diagramme d'accord), frettes vers le bas. */
const VW = 360,
  V_LEFT = 62,
  V_GAP = 50,
  V_NUT = 62,
  V_LEN = 700,
  V_OPEN = 30,
  VR = 17;

export function Fretboard({ marks, maxFret = MAX_FRET, minFret = 0, onPan, onPositionClick, ariaLabel, orientation = 'auto', vLen = V_LEN }: Props) {
  const { t } = useI18n();
  const narrow = useNarrow();
  const vertical = orientation === 'vertical' || (orientation === 'auto' && narrow);
  const [rings, setRings] = useState<{ id: number; x: number; y: number }[]>([]);
  const ringId = useRef(0);
  // Navigation au clavier : un seul arrêt de tabulation (« roving tabindex »), flèches pour se déplacer, Entrée ou Espace pour jouer.
  const [focus, setFocus] = useState<FretPosition>({ string: 1, fret: minFret });
  // La fenêtre va de la frette `minFret` à `maxFret` ; sa ligne de gauche est la frette `minFret - 1` (le sillet quand minFret = 0).
  const atNut = minFret === 0;
  const left = atNut ? 0 : minFret - 1;
  const F = (n: number) => 1 - Math.pow(2, -n / 12);
  const norm = F(maxFret) - F(left);
  const fretX = (n: number) => NUT + (LEN * (F(n) - F(left))) / norm;
  const midX = (n: number) => (n === 0 && atNut ? OPEN_X : (fretX(n - 1) + fretX(n)) / 2);
  const rowY = (s: StringNumber) => TOP + (s - 1) * GAP;
  // Vertical : les frettes gardent des proportions réelles, adoucies (moitié réel, moitié régulier) pour que chaque case reste facile à toucher.
  // Hors du sillet il n'y a pas de cordes à vide à dessiner : on ne garde qu'une petite marge au-dessus de la première frette.
  const vNut = atNut ? V_NUT : 12;
  const vFretY = (n: number) => vNut + vLen * (0.5 * ((F(n) - F(left)) / norm) + 0.5 * ((n - left) / (maxFret - left)));
  const vMidY = (n: number) => (n === 0 && atNut ? V_OPEN : (vFretY(n - 1) + vFretY(n)) / 2);
  const colX = (s: StringNumber) => V_LEFT + (6 - s) * V_GAP;
  const cx = (s: StringNumber, f: number) => (vertical ? colX(s) : midX(f));
  const cy = (s: StringNumber, f: number) => (vertical ? vMidY(f) : rowY(s));
  const r = vertical ? VR : R;
  const boardW = V_GAP * 5 + 44;
  // Marge sous la dernière frette = marge au-dessus de la première quand la fenêtre est décalée (12 u.) : les flèches du manche sont ainsi à égale distance des deux bords.
  const vHeight = vFretY(maxFret) + 12;
  const frets = Array.from({ length: maxFret - minFret + 1 }, (_, i) => minFret + i);
  const markAt = new Map(marks.map((m) => [`${m.string}:${m.fret}`, m] as const));
  const isSingleInlay = (f: number) => SINGLE_INLAYS.includes(f % 12);
  const isDoubleInlay = (f: number) => f > 0 && f % 12 === 0;
  const numbered = frets.filter((f) => f > 0 && (isSingleInlay(f) || isDoubleInlay(f) || f === maxFret || f === minFret));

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

  // Glisser pour déplacer la fenêtre : on ne capture le pointeur qu'après quelques pixels, pour que les clics restent des clics.
  const drag = useRef<{ x: number; y: number; start: number; active: boolean } | null>(null);
  const justDragged = useRef(false);
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!onPan || (e.pointerType === 'mouse' && e.button !== 0)) return;
    drag.current = { x: e.clientX, y: e.clientY, start: minFret, active: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const box = scroller.current;
    if (!d || !onPan || !box) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    const delta = vertical ? dy : dx;
    if (!d.active) {
      if (Math.abs(delta) < 6) return;
      d.active = true;
      box.setPointerCapture(e.pointerId);
    }
    const span = vertical ? box.clientHeight : box.clientWidth;
    const perFret = span / (maxFret - minFret + 1);
    const next = Math.max(0, Math.min(NECK_FRETS - VIEW_FRETS, Math.round(d.start - delta / perFret)));
    if (next !== minFret) onPan(next);
  };
  const endDrag = () => {
    if (drag.current?.active) {
      justDragged.current = true;
      window.setTimeout(() => (justDragged.current = false), 0);
    }
    drag.current = null;
  };

  const click = (pos: FretPosition) => {
    if (!onPositionClick) return;
    const id = ringId.current++;
    setRings((all) => [...all, { id, x: cx(pos.string, pos.fret), y: cy(pos.string, pos.fret) }]);
    onPositionClick(pos);
  };

  const onKeyDown = (e: KeyboardEvent<SVGGElement>, pos: FretPosition) => {
    let next: FretPosition | null = null;
    const nextFret = { string: pos.string, fret: Math.min(maxFret, pos.fret + 1) };
    const prevFret = { string: pos.string, fret: Math.max(minFret, pos.fret - 1) };
    const higher = { string: Math.max(1, pos.string - 1) as StringNumber, fret: pos.fret };
    const lower = { string: Math.min(6, pos.string + 1) as StringNumber, fret: pos.fret };
    if (e.key === 'ArrowRight') next = vertical ? higher : nextFret;
    else if (e.key === 'ArrowLeft') next = vertical ? lower : prevFret;
    else if (e.key === 'ArrowUp') next = vertical ? prevFret : higher;
    else if (e.key === 'ArrowDown') next = vertical ? nextFret : lower;
    else if (e.key === 'Home') next = { string: pos.string, fret: minFret };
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
    <div
      className={'fretboard' + (vertical ? ' vertical' : '') + (onPan ? ' pannable' : '')}
      ref={scroller}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={(e) => {
        if (justDragged.current) {
          e.stopPropagation();
          e.preventDefault();
        }
      }}
      onScroll={measure}
      data-start={edges.start}
      data-end={edges.end}
    >
      <svg viewBox={vertical ? `0 0 ${VW} ${vHeight}` : `0 0 ${W} ${H}`} role={onPositionClick ? 'group' : 'img'} aria-label={ariaLabel}>
        {vertical ? (
          <>
            <rect className="fb-board" x={V_LEFT - 22} y={vNut} width={boardW} height={vFretY(maxFret) - vNut} rx={3} />
            {frets.filter(isSingleInlay).map((f) => (
              <circle key={f} className="fb-inlay" cx={V_LEFT + V_GAP * 2.5} cy={vMidY(f)} r={6} />
            ))}
            {frets
              .filter(isDoubleInlay)
              .flatMap((f) =>
                [1.5, 3.5].map((k) => <circle key={`${f}:${k}`} className="fb-inlay" cx={V_LEFT + V_GAP * k} cy={vMidY(f)} r={6} />),
              )}
            {frets
              .filter((f) => f > 0 && (f !== minFret || !atNut))
              .map((f) => (
                <line key={f} className="fb-fret" y1={vFretY(f)} y2={vFretY(f)} x1={V_LEFT - 22} x2={V_LEFT - 22 + boardW} />
              ))}
            {atNut ? (
              <rect className="fb-nut" x={V_LEFT - 22} y={vNut - 5} width={boardW} height={5} />
            ) : (
              <line className="fb-fret" y1={vNut} y2={vNut} x1={V_LEFT - 22} x2={V_LEFT - 22 + boardW} />
            )}
            {STRING_NUMBERS.map((s) => (
              <line
                key={s}
                className="fb-string"
                y1={vNut}
                y2={vFretY(maxFret)}
                x1={colX(s)}
                x2={colX(s)}
                strokeWidth={0.9 + (s - 1) * 0.45}
              />
            ))}
            {numbered.map((f) => (
              <text key={f} className="fb-fretnum vertical" x={V_LEFT - 30} y={vMidY(f)} dy=".35em">
                {f}
              </text>
            ))}
          </>
        ) : (
          <>
            <rect className="fb-board" x={NUT} y={TOP - 14} width={LEN} height={GAP * 5 + 28} rx={3} />
            {frets.filter(isSingleInlay).map((f) => (
              <circle key={f} className="fb-inlay" cx={midX(f)} cy={TOP + GAP * 2.5} r={5} />
            ))}
            {frets
              .filter(isDoubleInlay)
              .flatMap((f) =>
                [1.5, 3.5].map((k) => <circle key={`${f}:${k}`} className="fb-inlay" cx={midX(f)} cy={TOP + GAP * k} r={5} />),
              )}
            {frets
              .filter((f) => f > 0)
              .map((f) => (
                <line key={f} className="fb-fret" x1={fretX(f)} x2={fretX(f)} y1={TOP - 14} y2={TOP + GAP * 5 + 14} />
              ))}
            {atNut ? (
              <rect className="fb-nut" x={NUT - 5} y={TOP - 14} width={5} height={GAP * 5 + 28} />
            ) : (
              <line className="fb-fret" x1={NUT} x2={NUT} y1={TOP - 14} y2={TOP + GAP * 5 + 14} />
            )}
            {STRING_NUMBERS.map((s) => (
              <line key={s} className="fb-string" x1={NUT} x2={NUT + LEN} y1={rowY(s)} y2={rowY(s)} strokeWidth={0.9 + (s - 1) * 0.45} />
            ))}
            {numbered.map((f) => (
              <text key={f} className="fb-fretnum" x={midX(f)} y={H - 8}>
                {f}
              </text>
            ))}
          </>
        )}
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
                      tabIndex: focus.string === s && Math.min(Math.max(focus.fret, minFret), maxFret) === f ? 0 : -1,
                      'aria-label': describe(s, f, m),
                      onKeyDown: (e: KeyboardEvent<SVGGElement>) => onKeyDown(e, { string: s, fret: f }),
                      onFocus: () => setFocus({ string: s, fret: f }),
                    }
                  : {})}
              >
                {/* Zone de tape : la case entière (frette × corde), sans chevauchement avec les voisines. */}
                {vertical ? (
                  <rect
                    className="fb-hit"
                    x={colX(s) - V_GAP / 2}
                    y={f === 0 && atNut ? 0 : vFretY(f - 1)}
                    width={V_GAP}
                    height={f === 0 && atNut ? vNut - 5 : vFretY(f) - vFretY(f - 1)}
                  />
                ) : (
                  <rect
                    className="fb-hit"
                    x={f === 0 && atNut ? 0 : fretX(f - 1)}
                    y={rowY(s) - GAP / 2}
                    width={f === 0 && atNut ? NUT - 5 : fretX(f) - fretX(f - 1)}
                    height={GAP}
                  />
                )}
                {m && (
                  <>
                    <circle className={`fb-dot ${m.variant}${degreeClass(m)}`} cx={cx(s, f)} cy={cy(s, f)} r={r} />
                    {m.label && (
                      <text className={`fb-label ${m.variant}${vertical ? ' vertical' : ''}`} x={cx(s, f)} y={cy(s, f)} dy=".35em">
                        {m.label}
                      </text>
                    )}
                  </>
                )}
              </g>
            );
          }),
        )}
        {rings.map((ring) => (
          <circle
            key={ring.id}
            className="fb-ring"
            cx={ring.x}
            cy={ring.y}
            r={r}
            onAnimationEnd={() => setRings((all) => all.filter((x) => x.id !== ring.id))}
          />
        ))}
      </svg>
    </div>
  );
}
