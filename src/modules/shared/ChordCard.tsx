import type { ReactNode } from 'react';
import { playChord } from '@/audio/engine';
import { usePlayToggle } from '@/audio/usePlayToggle';
import { usePreferences } from '@/app/preferences';
import { simplestPosition } from '@/data/chordPositions';
import { describePosition } from '@/modules/chords/view';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { CHORD_TYPES, type ChordTypeId, type Note, chordSymbol, voicingMidi } from '@/theory';

/** Carte « un accord » : diagramme (doigté le plus simple), nom, légende. Cliquer sur la carte fait sonner l'accord. */
export function ChordCard({
  root,
  type,
  symbol,
  caption,
  children,
}: {
  root: Note;
  type: ChordTypeId | null;
  symbol?: string;
  caption?: ReactNode;
  children?: ReactNode;
}) {
  const { fmt, notation } = usePreferences();
  const { play } = usePlayToggle();
  const position = type ? simplestPosition(root, type) : undefined;
  const name = symbol ?? (type ? chordSymbol(root, CHORD_TYPES[type], notation) : fmt(root));
  const view = position && type ? describePosition(root, CHORD_TYPES[type], position, 'notes', fmt) : null;
  return (
    <div className="ccard">
      <button
        type="button"
        className="ccard-btn"
        disabled={!position}
        onClick={() => position && play(() => playChord(voicingMidi(position.voicing)))}
        aria-label={`Jouer ${name}`}
      >
        <span className="ccard-name">{name}</span>
        {caption && <span className="ccard-cap">{caption}</span>}
        {position && view ? (
          <ChordDiagram
            frets={position.voicing.frets}
            fingers={position.voicing.fingers}
            barre={position.voicing.barre}
            roots={view.roots}
            ariaLabel={`Diagramme de ${name}`}
          />
        ) : (
          <span className="ccard-none">pas de diagramme</span>
        )}
      </button>
      {children}
    </div>
  );
}
