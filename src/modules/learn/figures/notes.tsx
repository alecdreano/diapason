import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import {
  CHROMATIC_FLATS,
  CHROMATIC_SHARPS,
  CIRCLE_OF_FIFTHS,
  MAJOR_FORMULA,
  NATURALS,
  ONE_STRING,
  naturalsOnString,
  scaleSteps,
  stepLabel,
} from '@/data/courseNotes';
import { SCALES, pitchClass, scaleTones, note, type StringNumber } from '@/theory';
import './notes.css';

/** Noms de notes en texte simple pour les `aria-label` (selon la notation choisie). */
function useNames(): Record<string, string> {
  const { fmt } = usePreferences();
  const out: Record<string, string> = {};
  for (const [k, n] of Object.entries({
    c: note(0),
    d: note(1),
    e: note(2),
    f: note(3),
    g: note(4),
    a: note(5),
    b: note(6),
    fs: note(3, 1),
    gb: note(4, -1),
  }))
    out[k] = fmt(n);
  return out;
}

/** Un octave de clavier de piano : la meilleure image pour « demi-ton » (deux touches voisines, noires comprises). */
export function PianoFigure({ blackLabels = false, steps = false }: { blackLabels?: boolean; steps?: boolean }) {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  const nn = useNames();
  const x0 = 5;
  const w = 40;
  const whites = [...NATURALS, NATURALS[0]!]; // Do … Si, Do (octave)
  const blacks = [0, 1, 3, 4, 5]; // une touche noire après Do, Ré, Fa, Sol, La
  const blackPc = [1, 3, 6, 8, 10];
  return (
    <svg
      className="nfig"
      viewBox="0 0 330 175"
      role="img"
      aria-label={t(steps ? 'learn-notes.fig.piano.aria-steps' : 'learn-notes.fig.piano.aria', nn)}
    >
      {whites.map((n, i) => (
        <g key={i}>
          <rect x={x0 + i * w} y={5} width={w} height={125} fill="var(--surface)" stroke="var(--ink)" strokeWidth={1} />
          <text x={x0 + i * w + w / 2} y={122} textAnchor="middle" fontSize={13} className="nfig-name">
            {fmt(n)}
          </text>
        </g>
      ))}
      {blacks.map((after, k) => (
        <g key={k}>
          <rect x={x0 + (after + 1) * w - 12} y={5} width={24} height={78} fill="var(--ink)" />
          {blackLabels && (
            <>
              <text x={x0 + (after + 1) * w} y={44} textAnchor="middle" fontSize={9} className="nfig-on-dark">
                {fmt(CHROMATIC_SHARPS[blackPc[k]!]!)}
              </text>
              <text x={x0 + (after + 1) * w} y={58} textAnchor="middle" fontSize={9} className="nfig-on-dark">
                {fmt(CHROMATIC_FLATS[blackPc[k]!]!)}
              </text>
            </>
          )}
        </g>
      ))}
      {steps &&
        NATURALS.map((n, i) => {
          const half = pitchClass(whites[i + 1]!) - pitchClass(n) === 1 || pitchClass(n) === 11;
          const xa = x0 + i * w + w / 2;
          const xb = xa + w;
          return (
            <g key={i}>
              <path
                d={`M${xa} 142 V148 H${xb} V142`}
                fill="none"
                stroke={half ? 'var(--accent-deep)' : 'var(--ink-3)'}
                strokeWidth={half ? 1.6 : 1}
              />
              <text x={(xa + xb) / 2} y={164} textAnchor="middle" fontSize={13} className={half ? 'nfig-accent' : 'nfig-muted'}>
                {half ? '½' : 'T'}
              </text>
            </g>
          );
        })}
    </svg>
  );
}

/** Les notes naturelles des frettes 0 à 12 sur les cordes de La et de Mi grave (360 unités de large). */
export function LowStringsFigure() {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  const nn = useNames();
  const cell = 27;
  const nut = 30;
  const xAt = (f: number) => (f === 0 ? 14 : nut + (f - 0.5) * cell);
  const rows: { s: StringNumber; y: number; label: string }[] = [
    { s: 5, y: 48, label: t('learn-notes.fig.low.string', { n: 5 }) },
    { s: 6, y: 110, label: t('learn-notes.fig.low.string', { n: 6 }) },
  ];
  const markers = [3, 5, 7, 9, 12];
  return (
    <svg className="nfig" viewBox="0 0 360 160" role="img" aria-label={t('learn-notes.fig.low.aria', nn)}>
      {rows.map((r) => (
        <g key={r.s}>
          {Array.from({ length: 13 }, (_, f) => (
            <line
              key={f}
              x1={nut + f * cell}
              x2={nut + f * cell}
              y1={r.y - 19}
              y2={r.y + 19}
              stroke={f === 0 ? 'var(--ink)' : 'var(--line)'}
              strokeWidth={f === 0 ? 3 : 1}
            />
          ))}
          <line x1={nut} x2={nut + 12 * cell} y1={r.y} y2={r.y} stroke="var(--ink-3)" strokeWidth={r.s === 6 ? 1.8 : 1.4} />
          <text x={4} y={r.y - 26} fontSize={13.5} className="nfig-muted">
            {r.label}
          </text>
          {Array.from({ length: 13 }, (_, f) => {
            const natural = naturalsOnString(r.s).find((p) => p.fret === f);
            if (!natural) return <circle key={f} cx={xAt(f)} cy={r.y} r={3} fill="var(--line)" />;
            const open = f === 0;
            return (
              <g key={f}>
                <circle cx={xAt(f)} cy={r.y} r={12} fill={open ? 'var(--surface)' : 'var(--ink)'} stroke="var(--ink)" strokeWidth={1} />
                <text x={xAt(f)} y={r.y + 4} textAnchor="middle" fontSize={13.5} className={open ? 'nfig-name' : 'nfig-on-dark'}>
                  {fmt(natural.note)}
                </text>
              </g>
            );
          })}
        </g>
      ))}
      {Array.from({ length: 13 }, (_, f) => (
        <text key={f} x={xAt(f)} y={150} textAnchor="middle" fontSize={13.5} className={markers.includes(f) ? 'nfig-accent' : 'nfig-muted'}>
          {f}
        </text>
      ))}
    </svg>
  );
}

/** Do majeur sur une seule corde : les écarts de 2 frettes (ton) et 1 frette (demi-ton). */
export function OneStringFigure() {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  const nn = useNames();
  const unit = 25.5;
  const x = (fret: number) => 24 + (fret - 3) * unit;
  const tones = scaleTones(note(0), SCALES.major).map((t) => t.note);
  const frets = ONE_STRING.frets;
  const steps = scaleSteps('major');
  const y = 78;
  return (
    <svg
      className="nfig"
      viewBox="0 0 360 144"
      role="img"
      aria-label={t('learn-notes.fig.one.aria', { ...nn, formula: MAJOR_FORMULA.join(', ') })}
    >
      {Array.from({ length: 14 }, (_, k) => (
        <line key={k} x1={x(3 + k) - unit / 2} x2={x(3 + k) - unit / 2} y1={58} y2={98} stroke="var(--line)" />
      ))}
      <line x1={x(3) - unit / 2} x2={x(15) + unit / 2} y1={y} y2={y} stroke="var(--ink-3)" strokeWidth={1.5} />
      {frets.map((f, i) => (
        <g key={f}>
          <circle cx={x(f)} cy={y} r={11.5} fill="var(--ink)" />
          <text x={x(f)} y={y + 4} textAnchor="middle" fontSize={13.5} className="nfig-on-dark">
            {fmt(tones[i % 7]!)}
          </text>
          <text x={x(f)} y={116} textAnchor="middle" fontSize={13.5} className="nfig-muted">
            {f}
          </text>
        </g>
      ))}
      {steps.slice(0, 7).map((s, i) => {
        const xa = x(frets[i]!);
        const xb = x(frets[i + 1]!);
        const half = s === 1;
        return (
          <g key={i}>
            <path
              d={`M${xa} 54 V46 H${xb} V54`}
              fill="none"
              stroke={half ? 'var(--accent-deep)' : 'var(--ink-3)'}
              strokeWidth={half ? 1.6 : 1}
            />
            <text x={(xa + xb) / 2} y={36} textAnchor="middle" fontSize={14} className={half ? 'nfig-accent' : 'nfig-muted'}>
              {stepLabel(s)}
            </text>
          </g>
        );
      })}
      <text x={4} y={138} fontSize={13.5} className="nfig-muted">
        {t('learn-notes.fig.one.fret')}
      </text>
    </svg>
  );
}

/** Le cycle des quintes : tonalités majeures à l'extérieur, leur relative mineure à l'intérieur (facultative). */
export function CircleOfFifthsFigure({ minors = false }: { minors?: boolean }) {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  const nn = useNames();
  const cx = 170;
  const cy = 172;
  const pos = (i: number, r: number) => {
    const a = (i * Math.PI) / 6 - Math.PI / 2;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  };
  const sig = (k: { sharps: number; flats: number }) => (k.sharps ? `${k.sharps}♯` : k.flats ? `${k.flats}♭` : '0');
  return (
    <svg className="nfig" viewBox="0 0 340 344" style={{ maxWidth: 420 }} role="img" aria-label={t('learn-notes.fig.circle.aria', nn)}>
      <circle cx={cx} cy={cy} r={118} fill="none" stroke="var(--line)" />
      {minors && <circle cx={cx} cy={cy} r={70} fill="none" stroke="var(--line)" />}
      {CIRCLE_OF_FIFTHS.map((k, i) => {
        const p = pos(i, 118);
        const q = pos(i, 152);
        const m = pos(i, 70);
        const bottom = i === 6;
        const major = bottom ? `${fmt(k.major)}/${fmt(note(4, -1))}` : fmt(k.major);
        return (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={22} fill={i === 0 ? 'var(--accent-soft)' : 'var(--surface)'} stroke="var(--ink)" strokeWidth={1} />
            <text x={p.x} y={p.y + (bottom ? 0 : 5)} textAnchor="middle" fontSize={bottom ? 10 : 14} className="nfig-name">
              {major}
            </text>
            {bottom && (
              <text x={p.x} y={p.y + 12} textAnchor="middle" fontSize={9} className="nfig-muted">
                6♯ = 6♭
              </text>
            )}
            <text x={q.x} y={q.y + 4} textAnchor="middle" fontSize={11} className={k.sharps ? 'nfig-accent' : 'nfig-muted'}>
              {bottom ? '' : sig(k)}
            </text>
            {minors && (
              <g>
                <circle cx={m.x} cy={m.y} r={17} fill="var(--paper-2)" stroke="var(--line)" />
                <text x={m.x} y={m.y + 4} textAnchor="middle" fontSize={bottom ? 8 : 10} className="nfig-name">
                  {fmt(k.minor)}m
                </text>
              </g>
            )}
          </g>
        );
      })}
      {minors ? null : (
        <>
          <text x={cx} y={cy - 6} textAnchor="middle" fontSize={11} className="nfig-muted">
            {t('learn-notes.fig.circle.right')}
          </text>
          <text x={cx} y={cy + 12} textAnchor="middle" fontSize={11} className="nfig-muted">
            {t('learn-notes.fig.circle.left')}
          </text>
        </>
      )}
    </svg>
  );
}
