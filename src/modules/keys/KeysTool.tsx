import { useMemo, useState } from 'react';
import { RootPicker } from '@/modules/shared/RootPicker';
import { PlayButton } from '@/ui/PlayButton';
import { playChord } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { simplestPosition } from '@/data/chordPositions';
import { ChordCard } from '@/modules/shared/ChordCard';
import { Segmented } from '@/ui/Controls';
import '@/modules/chords/chords.css';
import {
  type Note,
  note,
  FUNCTION_NAME,
  PROGRESSIONS,
  type KeyMode,
  capoOptions,
  chordSymbol,
  CHORD_TYPES,
  diatonicChords,
  diatonicSymbol,
  formatNote,
  progressionChords,
  shapeRoot,
  voicingMidi,
} from '@/theory';

export function KeysTool() {
  const { fmt, notation, expert } = usePreferences();
  const [root, setRoot] = useState<Note>(note(0));
  const [mode, setMode] = useState<KeyMode>('major');
  const [seventhsChoice, setSevenths] = useState(false);
  const sevenths = expert && seventhsChoice;
  const [capo, setCapo] = useState(0);
  const chords = useMemo(() => diatonicChords(root, mode, sevenths), [root, mode, sevenths]);
  const options = useMemo(() => capoOptions(root, mode), [root, mode]);
  const progs = PROGRESSIONS.filter((p) => p.mode === mode);
  const keyName = `${fmt(root)} ${mode === 'major' ? 'majeur' : 'mineur'}`;
  const shapeKey = shapeRoot(root, capo);

  const playProgression = (list: ReturnType<typeof progressionChords>) => {
    list.forEach((c, i) => {
      const pos = simplestPosition(c.root, c.type);
      if (pos) playChord(voicingMidi(pos.voicing), { delay: i * 1.1 });
    });
  };

  return (
    <>
      <div className="tool">
        <div className="tool-head">
          <div className="field">
            <span className="eyebrow">Tonalité</span>
            <RootPicker value={root} onChange={setRoot} />
          </div>
          <div className="field">
            <span className="eyebrow">Mode</span>
            <Segmented
              label="Mode"
              value={mode}
              onChange={setMode}
              options={[
                { value: 'major', label: 'Majeur' },
                { value: 'minor', label: 'Mineur' },
              ]}
            />
          </div>
          {expert && (
            <div className="field">
              <span className="eyebrow">Accords</span>
              <Segmented
                label="Accords"
                value={sevenths ? 's' : 't'}
                onChange={(v) => setSevenths(v === 's')}
                options={[
                  { value: 't', label: 'Simples' },
                  { value: 's', label: 'Avec septièmes' },
                ]}
              />
            </div>
          )}
        </div>
        <div className="tool-body">
          <p className="eyebrow">Les accords de {keyName}</p>
          <div className="ccards">
            {chords.map((c) => (
              <ChordCard key={c.degree} root={c.root} type={c.type} symbol={diatonicSymbol(c, notation)} caption={c.roman}>
                <span className={'fn fn-' + c.fn}>{FUNCTION_NAME[c.fn]}</span>
              </ChordCard>
            ))}
          </div>
          <p className="legend-text">Repos, mouvement, tension : le V veut retomber sur le I. Clique un accord pour l’entendre.</p>
        </div>
      </div>

      <section className="keys-section">
        <h2 className="sub-title">Grilles classiques en {keyName}</h2>
        <div className="progs">
          {progs.map((p) => {
            const list = progressionChords(root, p, notation);
            return (
              <div key={p.id} className="prog">
                <div className="prog-head">
                  <b className="prog-name">{p.name}</b>
                  <PlayButton className="btn ghost" start={() => playProgression(list)}>
                    ▶ Écouter
                  </PlayButton>
                </div>
                <div className="prog-chords">
                  {list.map((c, i) => (
                    <span key={i} className="prog-chord">
                      <i>{c.roman}</i>
                      {c.symbol}
                    </span>
                  ))}
                </div>
                <p className="legend-text">{p.note}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="keys-section">
        <h2 className="sub-title">Avec un capodastre</h2>
        <p className="lede">Un capo à la frette n monte tout de n demi-tons : tu joues des formes faciles, ça sonne en {keyName}.</p>
        <div className="capo-grid" role="group" aria-label="Position du capo">
          {options.map((o) => (
            <button
              key={o.capo}
              type="button"
              className="capo-opt"
              aria-pressed={o.capo === capo}
              data-easy={o.easy}
              onClick={() => setCapo(o.capo)}
            >
              <span className="capo-n">{o.capo === 0 ? 'Sans capo' : `Capo ${o.capo}`}</span>
              <span className="capo-k">
                formes de {formatNote(o.shapeKey, notation)}
                {mode === 'minor' ? 'm' : ''}
              </span>
              {o.easy && <span className="tag">formes ouvertes</span>}
            </button>
          ))}
        </div>
        <div className="tool">
          <div className="tool-body capo-now">
            <p className="eyebrow">{capo === 0 ? 'Sans capo' : `Capo frette ${capo}`} : tu joues…</p>
            <div className="prog-chords">
              {chords.map((c) => {
                const sh = shapeRoot(c.root, capo);
                const sym = chordSymbol(sh, CHORD_TYPES[c.type], notation);
                return (
                  <span key={c.degree} className="prog-chord">
                    <i>{diatonicSymbol(c, notation)}</i>
                    {sym}
                  </span>
                );
              })}
            </div>
            <p className="legend-text">
              En petit : l’accord qui sonne. En grand : la forme à jouer (en {formatNote(shapeKey, notation)}
              {mode === 'minor' ? ' mineur' : ' majeur'}).
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
