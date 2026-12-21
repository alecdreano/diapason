import { useMemo, useState } from 'react';
import { PlayButton } from '@/ui/PlayButton';
import { playChord, playNote, playSequence } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { chordFullNameL } from '@/i18n/names';
import { positionsFor } from '@/data/chordPositions';
import { ChipGroup, Segmented } from '@/ui/Controls';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { Fretboard } from '@/ui/Fretboard';
import {
  CHORD_TYPES,
  pitchClass,
  type ChordTypeId,
  type StringNumber,
  chordNotes,
  chordSymbol,
  compareChordTypes,
  degreeLabel,
  simpleDegree,
  enharmonicNames,
  midiAt,
} from '@/theory';
import { RootPicker } from '@/modules/shared/RootPicker';
import { type Selection, availableTypes, typeLabel } from './selection';
import './chords.css';
import { type LabelMode, degreeName, describeChanges, describePosition, positionLabel } from './view';
import { DegreeLegend } from '@/ui/DegreeLegend';

interface Props {
  selection: Selection;
  onSelect: (patch: Partial<Selection>) => void;
}

export function ChordExplorer({ selection, onSelect }: Props) {
  const { fmt, notation, level } = usePreferences();
  const { t, locale } = useI18n();
  const chordFullName = (r: typeof selection.root, ty: typeof type) => chordFullNameL(locale, r, ty, notation);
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
          <span className="eyebrow">{t('chords.field.root')}</span>
          <RootPicker value={selection.root} onChange={(r) => onSelect({ root: r })} />
        </div>
        <div className="field">
          <span className="eyebrow">{t('chords.field.type')}</span>
          <ChipGroup
            label={t('chords.field.typeAria')}
            value={selection.type}
            onChange={(ty: ChordTypeId) => onSelect({ type: ty })}
            options={availableTypes(level).map((ty) => ({ value: ty, label: typeLabel(ty, locale) }))}
          />
        </div>
      </div>

      <div className="tool-body chord-layout">
        <div className="chord-stage">
          {positions.length > 1 && (
            <Segmented
              label={t('chords.explorer.positionAria')}
              value={position!.id}
              onChange={(id) => onSelect({ positionId: id })}
              options={positions.map((p) => ({ value: p.id, label: positionLabel(p, fmt, true, locale) }))}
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
                  degrees={view.degrees}
                  labels={view.labels}
                  onStringClick={playString}
                  ariaLabel={t('chords.diagramPos', { name: chordFullName(root, type), pos: positionLabel(position, fmt, false, locale) })}
                />
              </div>
              <p className="cap-line">{positionLabel(position, fmt, false, locale)}</p>
              <div className="row">
                <PlayButton start={() => playChord(midis)}>{t('chords.explorer.listen')}</PlayButton>
                <PlayButton className="btn ghost" start={() => playSequence(midis, 330)}>
                  {t('chords.explorer.noteByNote')}
                </PlayButton>
              </div>
              <p className="muted small">{t('chords.explorer.hint')}</p>
            </>
          ) : (
            <p className="muted">{t('chords.explorer.noVoicing', { name: chordFullName(root, type) })}</p>
          )}
        </div>

        <div className="chord-info">
          <p className="eyebrow">{t('chords.explorer.chord')}</p>
          <h2 className="chord-title">{chordSymbol(root, type, notation)}</h2>
          <p className="chord-sub">
            {chordFullName(root, type)}
            {alternate.length > 0 && (
              <span className="muted">
                {t('chords.explorer.alsoNamed', { names: alternate.map((n) => chordSymbol(n, type, notation)).join(', ') })}
              </span>
            )}
          </p>

          <p className="eyebrow chord-section">{t('chords.explorer.notes')}</p>
          <div className="tone-list">
            {tones.map((tone) => (
              <div key={tone.interval.degree} className={`tone d${simpleDegree(tone.interval)}`}>
                <b>{fmt(tone.note)}</b>
                <span>
                  {degreeLabel(tone.interval)} · {degreeName(tone.interval.degree, locale)}
                </span>
              </div>
            ))}
          </div>

          <div className="row chord-section tight">
            <span className="eyebrow" style={{ margin: 0 }}>
              {t('chords.explorer.underStrings')}
            </span>
            <Segmented
              label={t('chords.explorer.labelsAria')}
              value={mode}
              onChange={setMode}
              options={[
                { value: 'notes', label: t('chords.explorer.labelNotes') },
                { value: 'degrees', label: t('chords.explorer.labelDegrees') },
              ]}
            />
          </div>

          <p className="eyebrow chord-section">{t('chords.explorer.changes')}</p>
          {selection.from && selection.from !== selection.type ? (
            <div className="changes">
              <p className="muted small">{t('chords.explorer.compared', { name: chordFullName(root, CHORD_TYPES[selection.from]) })}</p>
              <ul>
                {describeChanges(root, changes, fmt, locale).map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="muted small">{t('chords.explorer.pickOther')}</p>
          )}
        </div>
      </div>

      {view && position && (
        <div className="tool-body fretboard-block">
          <p className="eyebrow">{t('chords.explorer.onNeck')}</p>
          <Fretboard
            marks={view.marks}
            maxFret={view.maxFret}
            ariaLabel={t('chords.explorer.neckAria', { name: chordFullName(root, type) })}
          />
          <DegreeLegend degrees={view.degrees.filter((d): d is number => d !== null)} />
        </div>
      )}
    </div>
  );
}
