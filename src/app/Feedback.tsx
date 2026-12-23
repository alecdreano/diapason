import { useI18n } from '@/i18n';
import './feedback.css';

const STRINGS = [0, 1, 2, 3, 4, 5];
/** Bulles de mousse : [x, y, rayon] ; celles du haut et des bords débordent du verre. */
const FOAM: [number, number, number][] = [
  [33, 38, 11],
  [60, 31, 13],
  [90, 29, 14],
  [118, 32, 12],
  [138, 40, 9],
  [22, 44, 7],
];

/** Page « Un retour ? » : invite à faire des retours en direct, puis à trinquer. Purement éditoriale, sans collecte. */
export function Feedback() {
  const { t } = useI18n();
  return (
    <section className="fb-page" aria-labelledby="fbk-title">
      <svg className="fbk-strings" viewBox="0 0 600 120" preserveAspectRatio="none" role="img" aria-label={t('feedback.strings')}>
        {STRINGS.map((i) => (
          <line
            key={i}
            className="fbk-string"
            style={{ ['--i' as string]: i }}
            x1="0"
            x2="600"
            y1={12 + i * 19}
            y2={12 + i * 19}
            strokeWidth={1 + i * 0.5}
          />
        ))}
      </svg>

      <h1 id="fbk-title" className="fbk-title">
        {t('feedback.title')}
      </h1>

      <article className="fbk-note">
        <p>{t('feedback.one.text')}</p>
        <div className="fbk-cheers">
          <p>{t('feedback.two.text')}</p>
          <svg className="fbk-glass" viewBox="0 0 200 250" role="img" aria-label={t('feedback.glass')}>
            <defs>
              <clipPath id="fbk-clip">
                <path d="M24 28h112l-14 188a12 12 0 0 1-12 11H50a12 12 0 0 1-12-11z" />
              </clipPath>
            </defs>
            <rect className="fbk-halo" x="6" y="6" width="188" height="238" rx="94" />
            <g transform="translate(20 10)">
              <g clipPath="url(#fbk-clip)">
                <rect className="fbk-stout" x="0" y="64" width="160" height="176" />
                <g className="fbk-bubbles">
                  <circle cx="60" cy="190" r="2" />
                  <circle cx="82" cy="160" r="2.4" />
                  <circle cx="100" cy="200" r="1.8" />
                  <circle cx="74" cy="120" r="1.6" />
                </g>
              </g>
              <path className="fbk-rim" d="M24 28h112l-14 188a12 12 0 0 1-12 11H50a12 12 0 0 1-12-11z" />
              {/* Mousse : contour d'encre dessous, crème dessus (l'union des bulles garde un seul contour) ; elle déborde du verre. */}
              <g className="fbk-foam">
                <g className="fbk-foam-edge">
                  {FOAM.map(([x, y, r]) => (
                    <circle key={`e${x}`} cx={x} cy={y} r={r + 2.5} />
                  ))}
                  <rect x="22" y="32" width="116" height="16" />
                </g>
                <g className="fbk-foam-fill">
                  {FOAM.map(([x, y, r]) => (
                    <circle key={`f${x}`} cx={x} cy={y} r={r} />
                  ))}
                  <rect x="24" y="32" width="112" height="28" />
                </g>
              </g>
            </g>
          </svg>
        </div>
      </article>

      <p className="fbk-sign">{t('feedback.sign')}</p>
    </section>
  );
}
