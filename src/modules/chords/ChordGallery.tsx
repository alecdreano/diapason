import { useMemo, useState } from 'react';
import { usePreferences } from '@/app/preferences';
import { type ChordPosition, positionsFor } from '@/data/chordPositions';
import { ChipGroup, Segmented } from '@/ui/Controls';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { CHORD_TYPES, COMMON_ROOTS, type ChordTypeId, chordSymbol, note, pitchClass } from '@/theory';
import { availableTypes, typeLabel } from './selection';
import { positionLabel } from './view';
import './chords.css';

type Filter = 'open' | 'E' | 'A' | 'all';

function pick(positions: ChordPosition[], filter: Filter): ChordPosition | undefined {
  if (filter === 'all') return positions[0];
  if (filter === 'open') return positions.find((p) => p.kind === 'open');
  return positions.find((p) => p.shape === filter);
}

export function ChordGallery({ onOpen }: { onOpen: (pc: number, type: ChordTypeId, positionId: string) => void }) {
  const { fmt, notation, expert } = usePreferences();
  const [typeChoice, setType] = useState<ChordTypeId>('major');
  // Mode expert désactivé : un type avancé choisi auparavant retombe sur « majeur ».
  const type = availableTypes(expert).includes(typeChoice) ? typeChoice : 'major';
  const [filter, setFilter] = useState<Filter>('all');

  const cards = useMemo(
    () =>
      COMMON_ROOTS.map((root) => ({ root, position: pick(positionsFor(root, type), filter) })).filter(
        (c): c is { root: typeof c.root; position: ChordPosition } => c.position !== undefined,
      ),
    [type, filter],
  );

  return (
    <div className="tool">
      <div className="tool-head">
        <div className="field">
          <span className="eyebrow">Type d’accord</span>
          <ChipGroup
            label="Type d'accord"
            value={type}
            onChange={setType}
            options={availableTypes(expert).map((t) => ({ value: t, label: typeLabel(t) }))}
          />
        </div>
        <div className="field">
          <span className="eyebrow">Position</span>
          <Segmented
            label="Type de position"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'Toutes' },
              { value: 'open', label: 'Ouvertes' },
              { value: 'E', label: `Barré forme ${fmt(note(2))}` },
              { value: 'A', label: `Barré forme ${fmt(note(5))}` },
            ]}
          />
        </div>
      </div>
      <div className="tool-body">
        {cards.length === 0 ? (
          <div className="gallery-empty">
            <p className="muted">Pas d’accord {CHORD_TYPES[type].name} dans cette position.</p>
            <button type="button" className="btn ghost" onClick={() => setFilter('all')}>
              Voir toutes les positions
            </button>
          </div>
        ) : (
          <div className="gallery">
            {cards.map(({ root, position }) => (
              <button
                key={pitchClass(root)}
                type="button"
                className="gcard"
                onClick={() => onOpen(pitchClass(root), type, position.id)}
                aria-label={`Ouvrir ${chordSymbol(root, CHORD_TYPES[type], notation)} dans l'explorateur`}
              >
                <span className="gcard-name">{chordSymbol(root, CHORD_TYPES[type], notation)}</span>
                <ChordDiagram
                  frets={position.voicing.frets}
                  fingers={position.voicing.fingers}
                  barre={position.voicing.barre}
                  ariaLabel={`Diagramme de ${chordSymbol(root, CHORD_TYPES[type], notation)}`}
                />
                <span className="gcard-pos">{positionLabel(position, fmt, true)}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
