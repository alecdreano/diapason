import { useMemo, useState } from 'react';
import { PlayButton } from '@/ui/PlayButton';
import { playChord, playNote, playSequence } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { positionsFor } from '@/data/chordPositions';
import { ChipGroup, Segmented } from '@/ui/Controls';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { Fretboard } from '@/ui/Fretboard';
import {
  CHORD_TYPES,
  pitchClass,
  type ChordTypeId,
  type StringNumber,
  chordFullName,
  chordNotes,
  chordSymbol,
  compareChordTypes,
  degreeLabel,
  enharmonicNames,
  midiAt,
} from '@/theory';
import { RootPicker } from '@/modules/shared/RootPicker';
import { type Selection, availableTypes, typeLabel } from './selection';
import './chords.css';
import { type LabelMode, degreeName, describeChanges, describePosition, positionLabel } from './view';

interface Props {
  selection: Selection;
  onSelect: (patch: Partial<Selection>) => void;
}

export function ChordExplorer({ selection, onSelect }: Props) {
  const { fmt, notation, expert } = usePreferences();
  const [mode, setMode] = useState<LabelMode>('notes');

  const root = selection.root;
  const type = CHORD_TYPES[selection.type];
  const positions = useMemo(() => positionsFor(root, selection.type), [root, selection.type]);
  // On garde si possible la même forme (ouverte / Mi / La) quand on change de fondamentale ou de type.
  const wanted = selection.positionId;
  const wantedShape = wanted?.startsWith('E-') ? 'E' : wanted?.startsWith('A-') ? 'A' : null;
  const position =
    positions.find((p) => p.id === wanted) ?? (wantedShape ? positions.find((p) => p.shape === wantedShape) : undefined) ?? positions[0];

  const changes = useMemo(
    () => (selection.from && selection.from !== selection.type ? compareChordTypes(CHORD_TYPES[selection.from], type) : []),
    [selection.from, selection.type, type],
  );
  const emphasis = useMemo(() => new Set(changes.filter((c) => c.kind !== 'removed').map((c) => c.degree)), [changes]);
  const view = position ? describePosition(root, type, position, mode, fmt, emphasis) : null;
  const tones = chordNotes(root, type).map((note, i) => ({ note, interval: type.intervals[i]! }));
  const alternate = enharmonicNames(pitchClass(root)).filter((n) => fmt(n) !== fmt(root));

  const playString = (s: StringNumber) => {
    const fret = position?.voicing.frets[6 - s];
    if (fret !== null && fret !== undefined) playNote(midiAt(s, fret));
  };
  const midis = view ? view.analysis.filter((s) => s !== null).map((s) => s!.midi) : [];

  return (
    <div className="tool">
      <div className="tool-head">
        <div className="field">
          <span className="eyebrow">Fondamentale</span>
          <RootPicker value={selection.root} onChange={(r) => onSelect({ root: r })} />
        </div>
        <div className="field">
          <span className="eyebrow">Type d’accord</span>
          <ChipGroup
            label="Type d'accord"
            value={selection.type}
            onChange={(t: ChordTypeId) => onSelect({ type: t })}
            options={availableTypes(expert).map((t) => ({ value: t, label: typeLabel(t) }))}
          />
        </div>
      </div>

      <div className="tool-body chord-layout">
        <div className="chord-stage">
          {positions.length > 1 && (
            <Segmented
              label="Position de l'accord"
              value={position!.id}
              onChange={(id) => onSelect({ positionId: id })}
              options={positions.map((p) => ({ value: p.id, label: positionLabel(p, fmt, true) }))}
            />
          )}
          {position && view ? (
            <>
              <div className="chord-diagram-wrap">
                <ChordDiagram
                  frets={position.voicing.frets}
                  fingers={position.voicing.fingers}
                  barre={position.voicing.barre}
                  roots={view.roots}
                  labels={view.labels}
                  onStringClick={playString}
                  ariaLabel={`Diagramme de ${chordFullName(root, type, notation)}, ${positionLabel(position, fmt)}`}
                />
              </div>
              <p className="cap-line">{positionLabel(position, fmt)}</p>
              <div className="row">
                <PlayButton start={() => playChord(midis)}>Écouter l’accord</PlayButton>
                <PlayButton className="btn ghost" start={() => playSequence(midis, 330)}>
                  Note par note
                </PlayButton>
              </div>
              <p className="muted small">Clique une corde pour l’entendre seule.</p>
            </>
          ) : (
            <p className="muted">Pas encore de doigté pour {chordFullName(root, type, notation)}. Ses notes sont indiquées à droite.</p>
          )}
        </div>

        <div className="chord-info">
          <p className="eyebrow">Accord</p>
          <h2 className="chord-title">{chordSymbol(root, type, notation)}</h2>
          <p className="chord-sub">
            {chordFullName(root, type, notation)}
            {alternate.length > 0 && (
              <span className="muted"> · aussi noté {alternate.map((n) => chordSymbol(n, type, notation)).join(', ')}</span>
            )}
          </p>

          <p className="eyebrow chord-section">Les notes</p>
          <div className="tone-list">
            {tones.map((t) => (
              <div key={t.interval.degree} className={'tone' + (t.interval.degree === 1 ? ' root' : '')}>
                <b>{fmt(t.note)}</b>
                <span>
                  {degreeLabel(t.interval)} · {degreeName(t.interval.degree)}
                </span>
              </div>
            ))}
          </div>

          <div className="row chord-section tight">
            <span className="eyebrow" style={{ margin: 0 }}>
              Sous les cordes
            </span>
            <Segmented
              label="Étiquettes sous les cordes"
              value={mode}
              onChange={setMode}
              options={[
                { value: 'notes', label: 'Notes' },
                { value: 'degrees', label: 'Degrés' },
              ]}
            />
          </div>

          <p className="eyebrow chord-section">Ce qui change</p>
          {selection.from && selection.from !== selection.type ? (
            <div className="changes">
              <p className="muted small">Par rapport à {chordFullName(root, CHORD_TYPES[selection.from], notation)} :</p>
              <ul>
                {describeChanges(root, changes, fmt).map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="muted small">Choisis un autre type d’accord : les notes qui changent seront soulignées.</p>
          )}
        </div>
      </div>

      {view && position && (
        <div className="tool-body fretboard-block">
          <p className="eyebrow">Sur le manche</p>
          <Fretboard marks={view.marks} maxFret={view.maxFret} ariaLabel={`Manche : notes de ${chordFullName(root, type, notation)}`} />
        </div>
      )}
    </div>
  );
}
