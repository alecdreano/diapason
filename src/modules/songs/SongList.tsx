import { useMemo, useState } from 'react';
import { href } from '@/app/router';
import { usePreferences } from '@/app/preferences';
import { loadJson } from '@/app/storage';
import { SONGS, type Song, songKeyRoot } from '@/data/songs';
import { LEVEL_NAME, LevelBadge } from '@/modules/shared/levels';
import { Segmented } from '@/ui/Controls';
import { NO_FILTERS, type SongFilters, filterSongs } from './songsLogic';

export const KNOWN_KEY = 'songs.known';

export const modeName = (mode: 'major' | 'minor'): string => (mode === 'major' ? 'majeur' : 'mineur');

export function keyName(song: Song, fmt: (n: ReturnType<typeof songKeyRoot>) => string): string {
  return `${fmt(songKeyRoot(song))} ${modeName(song.key.mode)}`;
}

export function SongList() {
  const { fmt } = usePreferences();
  const [filters, setFilters] = useState<SongFilters>(NO_FILTERS);
  const known = useMemo(() => new Set(loadJson<string[]>(KNOWN_KEY, [])), []);
  const shown = filterSongs(SONGS, filters);
  const set = (patch: Partial<SongFilters>) => setFilters((f) => ({ ...f, ...patch }));
  const knownCount = SONGS.filter((s) => known.has(s.id)).length;

  return (
    <>
      <div className="page-title">
        <h1>Les morceaux</h1>
        <div className="sg-filters">
          <input
            className="sg-search"
            type="search"
            placeholder="Titre ou artiste"
            aria-label="Chercher un morceau"
            value={filters.query}
            onChange={(e) => set({ query: e.target.value })}
          />
          <Segmented<0 | 1 | 2 | 3>
            label="Niveau"
            value={filters.level}
            onChange={(level) => set({ level })}
            options={[
              { value: 0, label: 'Tous' },
              { value: 1, label: LEVEL_NAME[1] },
              { value: 2, label: LEVEL_NAME[2] },
              { value: 3, label: LEVEL_NAME[3] },
            ]}
          />
          <Segmented<'all' | 'major' | 'minor'>
            label="Mode"
            value={filters.mode}
            onChange={(mode) => set({ mode })}
            options={[
              { value: 'all', label: 'Majeur et mineur' },
              { value: 'major', label: 'Majeur' },
              { value: 'minor', label: 'Mineur' },
            ]}
          />
          <button type="button" className="chip" aria-pressed={filters.openOnly} onClick={() => set({ openOnly: !filters.openOnly })}>
            Accords ouverts seulement
          </button>
        </div>
      </div>

      <p className="sg-count muted" aria-live="polite">
        {shown.length} morceau{shown.length > 1 ? 'x' : ''} · {knownCount} joué{knownCount > 1 ? 's' : ''}
      </p>

      {shown.length === 0 ? (
        <p className="muted">Aucun morceau ne correspond.</p>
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
                  <span>{keyName(s, fmt)}</span>
                  {s.capo ? <span>capo {s.capo}</span> : null}
                  {known.has(s.id) ? <span className="sg-card-known">✓ Je le joue</span> : null}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <p className="sg-disclaimer muted">
        Grilles simplifiées pour jouer, à confirmer à l’oreille : ce ne sont pas des partitions officielles.
      </p>
    </>
  );
}
