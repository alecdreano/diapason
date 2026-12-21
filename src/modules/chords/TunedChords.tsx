import { useMemo, useState } from 'react';
import { playChord, playNote } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { ChipGroup } from '@/ui/Controls';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { Fretboard, type FretMark } from '@/ui/Fretboard';
import {
  CHORD_TYPES,
  CHORD_TYPE_ORDER,
  COMMON_ROOTS,
  type ChordTypeId,
  STRING_NUMBERS,
  chordFullName,
  chordNotes,
  chordSymbol,
  degreeLabel,
  findVoicings,
  midiAt,
  mod,
  pitchClass,
  voicingMidi,
  simpleDegree,
} from '@/theory';
import { typeLabel } from './selection';

/** Accords hors accordage standard : les doigtés sont calculés (pas curés à la main) à partir des notes de l'accord. */
export function TunedChords() {
  const { fmt, notation, tuning } = usePreferences();
  const [pc, setPc] = useState(7);
  const [typeId, setTypeId] = useState<ChordTypeId>('major');
  const root = COMMON_ROOTS[pc]!;
  const type = CHORD_TYPES[typeId];
  const results = useMemo(() => findVoicings(root, type, tuning), [root, type, tuning]);
  const tones = chordNotes(root, type).map((n, i) => ({ note: n, interval: type.intervals[i]! }));

  const marks = useMemo<FretMark[]>(() => {
    const byPc = new Map(tones.map((t) => [pitchClass(t.note), t] as const));
    const out: FretMark[] = [];
    for (const s of STRING_NUMBERS)
      for (let f = 0; f <= 12; f++) {
        const t = byPc.get(mod(midiAt(s, f, tuning), 12));
        if (t)
          out.push({
            string: s,
            fret: f,
            variant: t.interval.degree === 1 ? 'root' : 'note',
            degree: simpleDegree(t.interval),
            label: fmt(t.note),
          });
      }
    return out;
  }, [tones, tuning, fmt]);

  return (
    <div className="tool">
      <div className="tool-head">
        <div className="field">
          <span className="eyebrow">Fondamentale</span>
          <ChipGroup
            square
            label="Fondamentale"
            value={pc}
            onChange={setPc}
            options={COMMON_ROOTS.map((r, i) => ({ value: i, label: fmt(r) }))}
          />
        </div>
        <div className="field">
          <span className="eyebrow">Type d’accord</span>
          <ChipGroup
            label="Type d’accord"
            value={typeId}
            onChange={setTypeId}
            options={CHORD_TYPE_ORDER.map((t) => ({ value: t, label: typeLabel(t) }))}
          />
        </div>
      </div>
      <div className="tool-body">
        <h2 className="sub-title" style={{ marginTop: 0 }}>
          {chordSymbol(root, type, notation)}{' '}
          <span className="muted" style={{ fontSize: 16 }}>
            · {chordFullName(root, type, notation)} · {tuning.name}
          </span>
        </h2>
        <p className="legend-text">
          En {tuning.name}, il n’existe pas de doigtés de référence : ceux-ci sont calculés à partir des notes de l’accord (les plus simples
          d’abord). La fondamentale est en vermillon quand elle est à la basse.
        </p>
        {results.length === 0 ? (
          <p className="muted">
            Aucun doigté simple trouvé pour cet accord dans cet accordage. Utilise le manche ci-dessous pour construire le tien.
          </p>
        ) : (
          <div className="ccards">
            {results.map((r) => {
              const frets = r.voicing.frets;
              const roots = frets.map(
                (f, i) => f !== null && pitchClass(root) === mod(midiAt(([6, 5, 4, 3, 2, 1] as const)[i]!, f, tuning), 12),
              );
              const midis = voicingMidi(r.voicing, tuning);
              return (
                <div key={frets.join(',')} className="ccard">
                  <button
                    type="button"
                    className="ccard-btn"
                    onClick={() => playChord(midis)}
                    aria-label={`Jouer ${frets.map((f) => f ?? 'x').join(' ')}`}
                  >
                    <span className="ccard-cap">{frets.map((f) => f ?? 'x').join(' ')}</span>
                    <ChordDiagram frets={frets} roots={roots} ariaLabel={`Doigté ${frets.map((f) => f ?? 'x').join(' ')}`} />
                    {!r.rootInBass && <span className="fn">renversement</span>}
                  </button>
                </div>
              );
            })}
          </div>
        )}
        <h3 className="sub-title">Les notes de l’accord sur le manche</h3>
        <div className="tone-list" style={{ marginBottom: 'var(--s-4)' }}>
          {tones.map((t) => (
            <div key={t.interval.degree} className={`tone d${simpleDegree(t.interval)}`}>
              <b>{fmt(t.note)}</b>
              <span>{degreeLabel(t.interval)}</span>
            </div>
          ))}
        </div>
        <Fretboard
          marks={marks}
          onPositionClick={(p) => playNote(midiAt(p.string, p.fret, tuning))}
          ariaLabel={`Notes de ${chordSymbol(root, type, notation)} en ${tuning.name}`}
        />
      </div>
    </div>
  );
}
