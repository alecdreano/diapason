import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { playNote } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { type Interval, type Note, degreeLabel, pitchClass } from '@/theory';

/**
 * Les notes de la gamme ou de l'accord, au-dessus du manche : chacune se touche pour l'entendre.
 * Les notes montent à partir de la fondamentale (autour du Do grave), dans l'ordre : Do, Ré, Mi♭… pour Do dorien.
 */
export function NoteChips({ root, notes, label }: { root: Note; notes: readonly { note: Note; interval: Interval }[]; label: string }) {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  const [heard, setHeard] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const base = 48 + pitchClass(root); // un peu au-dessus de la corde de Mi grave : la fondamentale est entre Do3 et Si3

  return (
    <ul className="dict-notes" aria-label={label} style={{ '--n': notes.length } as CSSProperties}>
      {notes.map((n, i) => (
        <li key={i} data-root={i === 0} data-on={heard === i}>
          <button
            type="button"
            aria-label={t('home-tools.play-note', { note: fmt(n.note) })}
            onClick={() => {
              playNote(base + n.interval.semitones);
              setHeard(i);
              window.clearTimeout(timer.current);
              timer.current = window.setTimeout(() => setHeard(null), 600);
            }}
          >
            <b>{fmt(n.note)}</b>
            <small>{degreeLabel(n.interval)}</small>
          </button>
        </li>
      ))}
    </ul>
  );
}
