import { useMemo, useState } from 'react';
import './dictionary.css';
import { usePreferences } from '@/app/preferences';
import { playChord } from '@/audio/engine';
import { positionsFor } from '@/data/chordPositions';
import { availableTypes, typeLabel } from '@/modules/chords/selection';
import { positionLabel } from '@/modules/chords/view';
import { RootPicker } from '@/modules/shared/RootPicker';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { ChipGroup } from '@/ui/Controls';
import { CHORD_TYPES, type ChordTypeId, type Note, chordFullName, chordNotes, chordSymbol, degreeLabel, voicingMidi } from '@/theory';

/** Dictionnaire d'accords : à gauche les choix, à droite le résultat. On part de rien. */
export function ChordDictionary() {
  const { fmt, notation, expert } = usePreferences();
  const [root, setRoot] = useState<Note | null>(null);
  const [type, setType] = useState<ChordTypeId | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const types = availableTypes(expert);
  const def = type ? CHORD_TYPES[type] : null;
  const positions = useMemo(() => (root && type ? positionsFor(root, type) : []), [root, type]);

  return (
    <div className="dict2">
      <aside className="dict2-side">
        <div className="dict2-block">
          <span className="eyebrow">Fondamentale</span>
          <RootPicker value={root} onChange={setRoot} />
        </div>
        <div className="dict2-block">
          <span className="eyebrow">Type d’accord</span>
          <ChipGroup
            label="Type d’accord"
            value={type as ChordTypeId}
            onChange={setType}
            options={types.map((t) => ({ value: t, label: typeLabel(t) }))}
          />
        </div>
      </aside>

      <section className="dict2-main" aria-live="polite">
        {!root || !type || !def ? (
          <div className="dict2-empty">
            <span aria-hidden="true">♪</span>
            <p>Choisis une fondamentale et un type d’accord.</p>
          </div>
        ) : (
          <>
            <header className="dict2-hero">
              <h3 className="dict-name">{chordSymbol(root, def, notation)}</h3>
              <div className="dict-sub">
                <span>{chordFullName(root, def, notation)}</span>
                <ul className="dict-notes" aria-label="Notes de l’accord">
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
              <p className="muted">Pas encore de doigté pour cet accord.</p>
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
                    aria-label={`Écouter ${chordSymbol(root, def, notation)}, ${positionLabel(p, fmt)}`}
                  >
                    <ChordDiagram
                      frets={p.voicing.frets}
                      fingers={p.voicing.fingers}
                      barre={p.voicing.barre}
                      roots={p.voicing.frets.map(() => false)}
                      ariaLabel={`Diagramme de ${chordFullName(root, def, notation)}`}
                    />
                    <span>{positionLabel(p, fmt, true)}</span>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
