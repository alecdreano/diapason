import { useCallback, useEffect, useMemo, useState } from 'react';
import { PlayButton } from '@/ui/PlayButton';
import { playChord } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { Segmented } from '@/ui/Controls';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { CHORD_TYPES, chordFullName, chordSymbol, voicingMidi } from '@/theory';
import { type PracticeGrid, type PracticeStyle, drawGrid } from './practice';
import { useGridPlayer } from './useGridPlayer';
import { positionLabel } from './view';
import './chords.css';

export function ChordPractice() {
  const { fmt, notation } = usePreferences();
  const [style, setStyle] = useState<PracticeStyle>('all');
  const [barres, setBarres] = useState(false);
  const [loop, setLoop] = useState(false);
  const [grid, setGrid] = useState<PracticeGrid | null>(null);
  const [revealed, setRevealed] = useState<ReadonlySet<number>>(new Set());

  const draw = useCallback(() => {
    setGrid((prev) => drawGrid({ style, barres }, Math.random, prev ?? undefined));
    setRevealed(new Set());
  }, [style, barres]);

  // Nouvelle grille au premier affichage et à chaque changement de réglage.
  useEffect(draw, [draw]);

  const chords = useMemo(() => grid?.chords ?? [], [grid]);
  const midis = useMemo(() => chords.map((c) => voicingMidi(c.position.voicing)), [chords]);
  const player = useGridPlayer(midis, loop);

  // Changer de grille coupe la lecture en cours.
  const { playing, toggle } = player;
  useEffect(() => {
    if (grid && playing) toggle();
  }, [grid]);

  const reveal = (i: number) => {
    const c = chords[i];
    if (!c) return;
    setRevealed((cur) => {
      const next = new Set(cur);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
    if (!revealed.has(i)) playChord(voicingMidi(c.position.voicing));
  };
  const allRevealed = chords.length > 0 && revealed.size === chords.length;

  return (
    <div className="tool">
      <div className="tool-head">
        <div className="field">
          <span className="eyebrow">Style</span>
          <Segmented
            label="Style de grille"
            value={style}
            onChange={setStyle}
            options={[
              { value: 'all', label: 'Tous' },
              { value: 'major', label: 'Majeur' },
              { value: 'minor', label: 'Mineur' },
              { value: 'blues', label: 'Blues' },
            ]}
          />
        </div>
        <div className="field">
          <span className="eyebrow">Barrés</span>
          <Segmented
            label="Inclure les barrés"
            value={barres ? 'with' : 'without'}
            onChange={(v) => setBarres(v === 'with')}
            options={[
              { value: 'without', label: 'Sans barrés' },
              { value: 'with', label: 'Avec barrés' },
            ]}
          />
        </div>
      </div>
      <div className="tool-body">
        {!grid ? (
          <p className="muted">Aucune grille avec ces réglages : essaie « Avec barrés » ou un autre style.</p>
        ) : (
          <>
            <div className="pgrid-head">
              <div className="field">
                <span className="eyebrow">Tonalité</span>
                <p className="pgrid-key">
                  <b>
                    {fmt(grid.keyRoot)} {grid.progression.mode === 'major' ? 'majeur' : 'mineur'}
                  </b>
                  <span>{grid.progression.name}</span>
                </p>
              </div>
              <div className="row">
                <button type="button" className="btn" onClick={player.toggle} aria-pressed={player.playing}>
                  {player.playing ? '■ Couper' : '▶ Écouter la grille'}
                </button>
                <button type="button" className="chip" aria-pressed={loop} onClick={() => setLoop((v) => !v)}>
                  Boucle
                </button>
              </div>
            </div>
            <ol className="pgrid">
              {chords.map((c, i) => {
                const type = CHORD_TYPES[c.type];
                const open = revealed.has(i);
                return (
                  <li key={i} className={'pcard' + (open ? ' open' : '')} data-on={player.active === i}>
                    <button type="button" className="pcard-main" aria-expanded={open} onClick={() => reveal(i)}>
                      <span className="pcard-num">{c.roman}</span>
                      <span className="pcard-name">{chordSymbol(c.root, type, notation)}</span>
                      <span className="pcard-hint">{open ? 'Masquer le doigté' : 'Voir le doigté'}</span>
                    </button>
                    {open && (
                      <div className="pcard-solution">
                        <ChordDiagram
                          frets={c.position.voicing.frets}
                          fingers={c.position.voicing.fingers}
                          barre={c.position.voicing.barre}
                          roots={c.position.voicing.frets.map(() => false)}
                          ariaLabel={`Diagramme de ${chordFullName(c.root, type, notation)}`}
                        />
                        <p className="cap-line">{positionLabel(c.position, fmt, true)}</p>
                        <PlayButton className="chip" start={() => playChord(voicingMidi(c.position.voicing))}>
                          Réécouter
                        </PlayButton>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
            <div className="legend">
              <span className="muted">Joue la grille, puis vérifie les doigtés.</span>
              <div className="row">
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => setRevealed(allRevealed ? new Set() : new Set(chords.map((_, i) => i)))}
                >
                  {allRevealed ? 'Tout masquer' : 'Tout révéler'}
                </button>
                <button type="button" className="btn" onClick={draw}>
                  Nouvelle grille
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
