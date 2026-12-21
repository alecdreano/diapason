import './scaleSongs.css';
import { href } from '@/app/router';
import { usePreferences } from '@/app/preferences';
import { SCALE_SONGS } from '@/data/scaleSongs';
import { songById } from '@/data/songs';
import { useI18n } from '@/i18n';
import { scaleName } from '@/i18n/names';
import { type ScaleId, parseNote } from '@/theory';

/** « Écoute-la dans de vrais morceaux » : exemples connus de la gamme choisie. */
export function ScaleSongs({ scaleId }: { scaleId: ScaleId }) {
  const { fmt } = usePreferences();
  const { t, l, locale } = useI18n();
  const entry = SCALE_SONGS[scaleId];
  return (
    <section className="ss" aria-labelledby="ss-title">
      <p className="eyebrow" id="ss-title">
        {t('scales.songs.title', { scale: locale === 'fr' ? scaleName(locale, scaleId).toLowerCase() : scaleName(locale, scaleId) })}
      </p>
      {entry.caveat && <p className="ss-caveat">{l(entry.caveat)}</p>}
      <ul className="ss-list">
        {entry.examples.map((ex) => {
          const song = ex.songId ? songById(ex.songId) : undefined;
          return (
            <li key={l(ex.title)} className="ss-item">
              <div className="ss-head">
                <span className="ss-title">{l(ex.title)}</span>
                <span className="ss-meta">
                  {l(ex.artist)}
                  {ex.year ? `, ${ex.year}` : ''}
                </span>
              </div>
              <p className="ss-key">
                <span className="ss-pill">{ex.key.tonic ? `${fmt(parseNote(ex.key.tonic))} ${l(ex.key.label)}` : l(ex.key.label)}</span>
                {ex.degrees && <span className="ss-degrees">{ex.degrees.join(' – ')}</span>}
              </p>
              <p className="ss-what">{l(ex.what)}</p>
              {song && (
                <a className="btn ghost ss-link" href={href(`/morceaux/${song.id}`)}>
                  {t('scales.songs.chart')}
                </a>
              )}
            </li>
          );
        })}
      </ul>
      <p className="ss-foot">{t('scales.songs.foot')}</p>
    </section>
  );
}
