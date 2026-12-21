import { useMemo, useState } from 'react';
import { href } from '@/app/router';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { loadJson } from '@/app/storage';
import { SONGS, STYLE_NAME, type Song, type SongStyle, songKeyRoot } from '@/data/songs';
import type { Locale } from '@/i18n/locale';
import { LevelBadge } from '@/modules/shared/levels';
import { ChipGroup, Segmented } from '@/ui/Controls';
import { NO_FILTERS, type SongFilters, filterSongs, hiddenCount, sortSongs, visibleSongs } from './songsLogic';

export const KNOWN_KEY = 'songs.known';

/** « majeur » / « mineur » (ou major / minor) dans la langue donnée. */
export const modeName = (mode: 'major' | 'minor', locale: Locale = 'fr'): string =>
  locale === 'en' ? mode : mode === 'major' ? 'majeur' : 'mineur';

export function keyName(song: Song, fmt: (n: ReturnType<typeof songKeyRoot>) => string, locale: Locale = 'fr'): string {
  return `${fmt(songKeyRoot(song))} ${modeName(song.key.mode, locale)}`;
}

export function SongList() {
  const { fmt, level } = usePreferences();
  const { t, tp, l, locale } = useI18n();
  const [filters, setFilters] = useState<SongFilters>(NO_FILTERS);
  const known = useMemo(() => new Set(loadJson<string[]>(KNOWN_KEY, [])), []);
  const available = useMemo(() => visibleSongs(SONGS, level), [level]);
  const hidden = hiddenCount(SONGS, level);
  const shown = sortSongs(filterSongs(available, filters, locale));
  const levels = ([1, 2, 3] as const).filter((l) => l <= level);
  const styles = (Object.keys(STYLE_NAME) as SongStyle[]).filter((st) => available.some((s) => s.style === st));
  const set = (patch: Partial<SongFilters>) => setFilters((f) => ({ ...f, ...patch }));
  const knownCount = available.filter((s) => known.has(s.id)).length;

  return (
    <>
      <div className="page-title">
        <h1>{t('songs.title')}</h1>
        <div className="sg-filters">
          <input
            className="sg-search"
            type="search"
            placeholder={t('songs.search.placeholder')}
            aria-label={t('songs.search.label')}
            value={filters.query}
            onChange={(e) => set({ query: e.target.value })}
          />
          <Segmented<0 | 1 | 2 | 3>
            pill
            label={t('songs.filter.level')}
            value={filters.level}
            onChange={(level) => set({ level })}
            options={[{ value: 0, label: t('songs.filter.all') }, ...levels.map((l) => ({ value: l, label: t(`app.level.${l}`) }))]}
          />
          <Segmented<'all' | 'major' | 'minor'>
            pill
            label={t('songs.filter.mode')}
            value={filters.mode}
            onChange={(mode) => set({ mode })}
            options={[
              { value: 'all', label: t('songs.filter.modeAll') },
              { value: 'major', label: t('songs.filter.major') },
              { value: 'minor', label: t('songs.filter.minor') },
            ]}
          />
          <ChipGroup<'all' | SongStyle>
            pill
            label={t('songs.filter.style')}
            value={filters.style}
            onChange={(style) => set({ style })}
            options={[
              { value: 'all', label: t('songs.filter.allStyles') },
              ...styles.map((st) => ({ value: st, label: l(STYLE_NAME[st]) })),
            ]}
          />
          <button type="button" className="chip" aria-pressed={filters.openOnly} onClick={() => set({ openOnly: !filters.openOnly })}>
            {t('songs.filter.openOnly')}
          </button>
        </div>
      </div>

      <p className="sg-count muted" aria-live="polite">
        {tp('songs.count', shown.length)} · {tp('songs.played', knownCount)}
      </p>

      {shown.length === 0 ? (
        <p className="muted">{t('songs.empty')}</p>
      ) : (
        <ul className="sg-grid">
          {shown.map((s) => (
            <li key={s.id}>
              <a className={'sg-card' + (known.has(s.id) ? ' known' : '')} href={href(`/morceaux/${s.id}`)}>
                <span className="sg-card-title">{s.title}</span>
                <span className="sg-card-artist">
                  {s.artist} · {s.year}
                </span>
                <span className="sg-card-meta">
                  <LevelBadge level={s.level} />
                  <span>{l(STYLE_NAME[s.style])}</span>
                  <span>{keyName(s, fmt, locale)}</span>
                  {s.capo ? <span>{t('songs.capo', { n: s.capo })}</span> : null}
                  {known.has(s.id) ? <span className="sg-card-known">{t('songs.known')}</span> : null}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
      {hidden > 0 && <p className="sg-hidden muted">{tp('songs.hidden', hidden)}</p>}
      <p className="sg-disclaimer muted">{t('songs.disclaimer.list')}</p>
    </>
  );
}
