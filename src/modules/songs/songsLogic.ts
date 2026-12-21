import { pick, type Locale } from '@/i18n/locale';
import { STYLE_NAME, type Song, type SongBar, type SongLevel, type SongStyle, barreFreeCapos, distinctChords } from '@/data/songs';
import type { KeyMode } from '@/theory';

export interface SongFilters {
  query: string;
  /** 0 = tous les niveaux. */
  level: 0 | SongLevel;
  mode: 'all' | KeyMode;
  /** 'all' = tous les styles. */
  style: 'all' | SongStyle;
  /** Seulement les morceaux jouables avec des accords ouverts (au capo conseillé). */
  openOnly: boolean;
}

export const NO_FILTERS: SongFilters = { query: '', level: 0, mode: 'all', style: 'all', openOnly: false };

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

/** Recherche sur le titre, l'artiste et le nom du style, dans la langue courante. */
export function filterSongs(songs: readonly Song[], f: SongFilters, locale: Locale = 'fr'): Song[] {
  const words = normalize(f.query).split(' ').filter(Boolean);
  return songs.filter((s) => {
    if (f.level !== 0 && s.level !== f.level) return false;
    if (f.mode !== 'all' && s.key.mode !== f.mode) return false;
    if (f.style !== 'all' && s.style !== f.style) return false;
    if (f.openOnly && !playsOpen(s)) return false;
    const hay = normalize(`${s.title} ${s.artist} ${pick(locale, STYLE_NAME[s.style])}`);
    return words.every((w) => hay.includes(w));
  });
}

/** Morceaux proposés à un utilisateur de ce niveau (les plus difficiles sont masqués de la liste). */
export const visibleSongs = (songs: readonly Song[], level: number): Song[] => songs.filter((s) => s.level <= level);

/** Nombre de morceaux masqués par le niveau. */
export const hiddenCount = (songs: readonly Song[], level: number): number => songs.length - visibleSongs(songs, level).length;

/** Du plus facile au plus difficile, puis par titre (sans accents ni casse). */
export const sortSongs = (songs: readonly Song[]): Song[] =>
  [...songs].sort((a, b) => a.level - b.level || normalize(a.title).localeCompare(normalize(b.title)));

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
