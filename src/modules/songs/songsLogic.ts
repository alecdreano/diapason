import { type Song, type SongBar, type SongLevel, barreFreeCapos, distinctChords } from '@/data/songs';
import type { KeyMode } from '@/theory';

export interface SongFilters {
  query: string;
  /** 0 = tous les niveaux. */
  level: 0 | SongLevel;
  mode: 'all' | KeyMode;
  /** Seulement les morceaux jouables avec des accords ouverts (au capo conseillé). */
  openOnly: boolean;
}

export const NO_FILTERS: SongFilters = { query: '', level: 0, mode: 'all', openOnly: false };

/** Minuscules sans accents ni ponctuation : « Knockin’ on Heaven’s » se retrouve en tapant « knockin heaven ». */
export const normalize = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Vrai si le morceau se joue entièrement en accords ouverts, avec son capo conseillé (ou sans capo). */
export const playsOpen = (song: Song): boolean => barreFreeCapos(distinctChords(song)).includes(song.capo ?? 0);

export function filterSongs(songs: readonly Song[], f: SongFilters): Song[] {
  const words = normalize(f.query).split(' ').filter(Boolean);
  return songs.filter((s) => {
    if (f.level !== 0 && s.level !== f.level) return false;
    if (f.mode !== 'all' && s.key.mode !== f.mode) return false;
    if (f.openOnly && !playsOpen(s)) return false;
    const hay = normalize(`${s.title} ${s.artist}`);
    return words.every((w) => hay.includes(w));
  });
}

/** Un accord à jouer : à quel temps (depuis le début de la lecture), dans quelle mesure (numérotée depuis 0). */
export interface ChordEvent {
  beat: number;
  bar: number;
  /** Rang de l'accord dans la mesure. */
  index: number;
}

/** Calendrier de lecture : un accord par mesure ou deux accords qui se partagent les temps. */
export function chordEvents(bars: readonly SongBar[], beats: number): ChordEvent[] {
  return bars.flatMap((bar, b) => bar.map((_, i) => ({ beat: b * beats + (i * beats) / bar.length, bar: b, index: i })));
}
