import { useMemo, useState } from 'react';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { chordTypeName } from '@/i18n/names';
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
  const { fmt, notation, level } = usePreferences();
  const { t, locale } = useI18n();
  const [typeChoice, setType] = useState<ChordTypeId>('major');
  // Niveau trop bas pour ce type (choisi auparavant) : retombe sur « majeur ».
  const type = availableTypes(level).includes(typeChoice) ? typeChoice : 'major';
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
          <span className="eyebrow">{t('chords.field.type')}</span>
          <ChipGroup
            label={t('chords.field.typeAria')}
            value={type}
            onChange={setType}
            options={availableTypes(level).map((ty) => ({ value: ty, label: typeLabel(ty, locale) }))}
          />
        </div>
        <div className="field">
          <span className="eyebrow">{t('chords.gallery.position')}</span>
          <Segmented
            label={t('chords.gallery.positionAria')}
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: t('chords.gallery.all') },
              { value: 'open', label: t('chords.gallery.open') },
              { value: 'E', label: t('chords.gallery.barre', { note: fmt(note(2)) }) },
              { value: 'A', label: t('chords.gallery.barre', { note: fmt(note(5)) }) },
            ]}
          />
        </div>
      </div>
      <div className="tool-body">
        {cards.length === 0 ? (
          <div className="gallery-empty">
            <p className="muted">{t('chords.gallery.empty', { type: chordTypeName(locale, CHORD_TYPES[type]) })}</p>
            <button type="button" className="btn ghost" onClick={() => setFilter('all')}>
              {t('chords.gallery.showAll')}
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
                aria-label={t('chords.gallery.openAria', { name: chordSymbol(root, CHORD_TYPES[type], notation) })}
              >
                <span className="gcard-name">{chordSymbol(root, CHORD_TYPES[type], notation)}</span>
                <ChordDiagram
                  frets={position.voicing.frets}
                  fingers={position.voicing.fingers}
                  barre={position.voicing.barre}
                  ariaLabel={t('chords.diagram', { name: chordSymbol(root, CHORD_TYPES[type], notation) })}
                />
                <span className="gcard-pos">{positionLabel(position, fmt, true, locale)}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
