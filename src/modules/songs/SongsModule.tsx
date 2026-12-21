import { href } from '@/app/router';
import { songById } from '@/data/songs';
import { SongList } from './SongList';
import { SongPage } from './SongPage';
import './songs.css';

/** Les morceaux : liste (`#/morceaux`) et page d'un morceau (`#/morceaux/<id>`). */
export function SongsModule({ songId }: { songId?: string }) {
  if (songId === undefined) return <SongList />;
  const song = songById(songId);
  if (!song) {
    return (
      <div className="page-title">
        <h1>Morceau introuvable</h1>
        <a className="sg-back" href={href('/morceaux')}>
          ← Tous les morceaux
        </a>
      </div>
    );
  }
  return <SongPage key={song.id} song={song} />;
}
