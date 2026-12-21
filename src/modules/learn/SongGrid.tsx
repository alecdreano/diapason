import { useEffect, useRef, useState } from 'react';
import { audioNow, onStopAll, playChord, scheduleClick } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { COURSE_CHORDS, type CourseChordId } from '@/data/courseChords';
import { BEATS_PER_BAR, type GridBar, gridDurationMs, resolveBars, scheduleGrid } from '@/data/courseSong';
import { useI18n } from '@/i18n';
import { PlayButton } from '@/ui/PlayButton';
import { CHORD_TYPES, voicingMidi } from '@/theory';

/** Grille d'accords lisible et jouable : une case par mesure, la mesure en cours est surlignée. */
export function GridPlayer({ name, bars, bpm }: { name: string; bars: readonly GridBar[]; bpm: number }) {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  const [active, setActive] = useState<number | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const off = onStopAll(() => {
      timers.current.forEach(window.clearTimeout);
      timers.current = [];
      setActive(null);
    });
    return () => {
      off();
      timers.current.forEach(window.clearTimeout);
    };
  }, []);
  const resolved = resolveBars(bars);
  const label = (id: CourseChordId) => `${fmt(COURSE_CHORDS[id].root)}${CHORD_TYPES[COURSE_CHORDS[id].type].suffix}`;
  const play = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    const t0 = audioNow() + 0.05;
    const beatMs = 60000 / bpm;
    const events = scheduleGrid(bars, bpm);
    for (const e of events) {
      const midis = voicingMidi(COURSE_CHORDS[e.id].voicing);
      for (let b = 0; b < e.beats; b++) {
        const ms = e.timeMs + b * beatMs;
        playChord(midis, { delay: 0.05 + ms / 1000, gain: b === 0 ? 0.9 : 0.6 });
      }
    }
    const total = resolved.length * BEATS_PER_BAR;
    for (let b = 0; b < total; b++) scheduleClick(t0 + (b * beatMs) / 1000, b % BEATS_PER_BAR === 0 ? 'accent' : 'beat', 0.4, true);
    resolved.forEach((_, i) => timers.current.push(window.setTimeout(() => setActive(i), 50 + i * BEATS_PER_BAR * beatMs)));
    timers.current.push(window.setTimeout(() => setActive(null), 50 + gridDurationMs(bars, bpm) + 200));
  };
  return (
    <figure className="sgrid">
      <p className="sgrid-name">{name}</p>
      <div
        className="sgrid-bars"
        role="img"
        aria-label={t('learn-song.grid.aria', {
          name,
          bars: resolved.map((b) => b.chords.map((c) => label(c.id)).join(t('learn-song.grid.then'))).join(t('learn-song.grid.sep')),
        })}
      >
        {resolved.map((b, i) => (
          <div key={i} className={'sgrid-bar' + (b.repeated ? ' pct' : '') + (active === i ? ' on' : '')}>
            {b.repeated
              ? '%'
              : b.chords.map((c, k) => (
                  <span key={k}>
                    {k > 0 && <span className="split">/ </span>}
                    {label(c.id)}
                  </span>
                ))}
          </div>
        ))}
      </div>
      <div className="play-row" style={{ marginTop: 'var(--s-2)' }}>
        <PlayButton start={play}>{t('learn-song.grid.listen')}</PlayButton>
        <span className="legend-text" style={{ alignSelf: 'center' }}>
          {t('learn-song.grid.legend', { bpm })}
        </span>
      </div>
    </figure>
  );
}
