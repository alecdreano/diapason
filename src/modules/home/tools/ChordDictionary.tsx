import { useMemo, useState } from 'react';
import './dictionary.css';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { chordFullNameL } from '@/i18n/names';
import { playChord } from '@/audio/engine';
import { positionsFor } from '@/data/chordPositions';
import { availableTypes, typeLabel } from '@/modules/chords/selection';
import { positionLabel } from '@/modules/chords/view';
import { RootPicker } from '@/modules/shared/RootPicker';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { ChipGroup } from '@/ui/Controls';
import { DegreeLegend } from '@/ui/DegreeLegend';
import { voicingDegrees } from '@/modules/chords/view';
import { CHORD_TYPES, type ChordTypeId, type Note, chordNotes, chordSymbol, degreeLabel, simpleDegree, voicingMidi } from '@/theory';

/** Dictionnaire d'accords : à gauche les choix, à droite le résultat. On part de rien. */
export function ChordDictionary() {
  const { fmt, notation, level } = usePreferences();
  const { t, locale } = useI18n();
  const [root, setRoot] = useState<Note | null>(null);
  const [type, setType] = useState<ChordTypeId | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const types = availableTypes(level);
  const def = type ? CHORD_TYPES[type] : null;
  const positions = useMemo(() => (root && type ? positionsFor(root, type) : []), [root, type]);

  return (
    <div className="dict2">
      <aside className="dict2-side">
        <div className="dict2-block">
          <span className="eyebrow">{t('home-tools.root')}</span>
          <RootPicker value={root} onChange={setRoot} />
        </div>
        <div className="dict2-block">
          <span className="eyebrow">{t('home-tools.chord-type')}</span>
          <ChipGroup
            label={t('home-tools.chord-type')}
            value={type as ChordTypeId}
            onChange={setType}
            options={types.map((ct) => ({ value: ct, label: typeLabel(ct, locale) }))}
          />
        </div>
      </aside>

      <section className="dict2-main" aria-live="polite">
        {!root || !type || !def ? (
          <div className="dict2-empty">
            <span aria-hidden="true">♪</span>
            <p>{t('home-tools.chord-empty')}</p>
          </div>
        ) : (
          <>
            <header className="dict2-hero">
              <h3 className="dict-name">{chordSymbol(root, def, notation)}</h3>
              <div className="dict-sub">
                <span>{chordFullNameL(locale, root, def, notation)}</span>
                <ul className="dict-notes" aria-label={t('home-tools.chord-notes')}>
                  {chordNotes(root, def).map((n, i) => (
                    <li key={i} data-root={i === 0}>
                      <b>{fmt(n)}</b>
                      <small>{degreeLabel(def.intervals[i]!)}</small>
                    </li>
                  ))}
                </ul>
              </div>
            </header>
            {positions.length === 0 ? (
              <p className="muted">{t('home-tools.no-voicing')}</p>
            ) : (
              <div className="dict-grid">
                {positions.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="dict-card"
                    data-on={playing === p.id}
                    onClick={() => {
                      setPlaying(p.id);
                      playChord(voicingMidi(p.voicing));
                      window.setTimeout(() => setPlaying((c) => (c === p.id ? null : c)), 1200);
                    }}
                    aria-label={t('home-tools.listen', {
                      name: chordSymbol(root, def, notation),
                      position: positionLabel(p, fmt, false, locale),
                    })}
                  >
                    <ChordDiagram
                      frets={p.voicing.frets}
                      fingers={p.voicing.fingers}
                      barre={p.voicing.barre}
                      degrees={voicingDegrees(p.voicing, root, def)}
                      ariaLabel={t('home-tools.diagram', { name: chordFullNameL(locale, root, def, notation) })}
                    />
                    <span>{positionLabel(p, fmt, true, locale)}</span>
                  </button>
                ))}
              </div>
            )}
            <DegreeLegend degrees={def.intervals.map((iv) => simpleDegree(iv))} />
          </>
        )}
      </section>
    </div>
  );
}
