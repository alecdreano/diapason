import { href } from '@/app/router';
import { useI18n } from '@/i18n';
import { songById } from '@/data/songs';
import { SongList } from './SongList';
import { SongPage } from './SongPage';
import './songs.css';

/** Les morceaux : liste (`#/morceaux`) et page d'un morceau (`#/morceaux/<id>`). */
export function SongsModule({ songId }: { songId?: string }) {
  const { t } = useI18n();
  if (songId === undefined) return <SongList />;
  const song = songById(songId);
  if (!song) {
    return (
      <div className="page-title">
        <h1>{t('songs.notFound')}</h1>
        <a className="sg-back" href={href('/morceaux')}>
          {t('songs.backAll')}
        </a>
      </div>
    );
  }
  return <SongPage key={song.id} song={song} />;
}
