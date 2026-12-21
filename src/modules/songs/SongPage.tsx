import { useEffect, useMemo, useRef, useState } from 'react';
import { href } from '@/app/router';
import { usePreferences } from '@/app/preferences';
import { loadJson, saveJson } from '@/app/storage';
import { clampBpm, tempoName } from '@/audio/beatClock';
import { Metronome } from '@/audio/metronome';
import { playChord, stopAll } from '@/audio/engine';
import { usePlayToggle } from '@/audio/usePlayToggle';
import { simplestPosition } from '@/data/chordPositions';
import { STRUM_PATTERNS } from '@/data/strumPatterns';
import {
  type Song,
  type SongChord,
  barreFreeCapos,
  chordRoman,
  parseGrid,
  reachableKeys,
  shapeOf,
  songKeyRoot,
  transposeChord,
  withChords,
} from '@/data/songs';
import { courseById } from '@/modules/learn/catalog';
import { describePosition } from '@/modules/chords/view';
import { LevelBadge } from '@/modules/shared/levels';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { ChipGroup, Segmented } from '@/ui/Controls';
import { CHORD_TYPES, chordSymbol, pitchClass, voicingMidi } from '@/theory';
import { KNOWN_KEY, keyName, modeName } from './SongList';
import { chordEvents } from './songsLogic';

const CAPOS = [0, 1, 2, 3, 4, 5, 6, 7] as const;

export function SongPage({ song }: { song: Song }) {
  const { fmt, notation } = usePreferences();
  const origin = songKeyRoot(song);
  const keys = useMemo(() => reachableKeys(song), [song]);
  const [keyPc, setKeyPc] = useState(pitchClass(origin));
  const [capo, setCapo] = useState(song.capo ?? 0);
  const [roman, setRoman] = useState(false);
  const [bpm, setBpm] = useState(song.bpm);
  const [draft, setDraft] = useState<string | null>(null);
  const [click, setClick] = useState(true);
  const [loop, setLoop] = useState(true);
  const [running, setRunning] = useState(false);
  const [activeBar, setActiveBar] = useState<number | null>(null);
  const [known, setKnown] = useState<boolean>(() => loadJson<string[]>(KNOWN_KEY, []).includes(song.id));
  const { play } = usePlayToggle();

  const key = keys.find((k) => pitchClass(k) === keyPc) ?? origin;
  const original = pitchClass(key) === pitchClass(origin);
  const keyLabel = `${fmt(key)} ${modeName(song.key.mode)}`;

  // Grilles : accords sonores (transposés) et chiffrage d'origine, mesure par mesure.
  const sections = useMemo(
    () =>
      song.sections.map((sec) => {
        const raw = parseGrid(sec.grid);
        return {
          sec,
          bars: raw.map((bar) => bar.map((c) => ({ chord: transposeChord(c, origin, key), roman: chordRoman(origin, song.key.mode, c) }))),
        };
      }),
    [song, origin, key],
  );
  const flat = useMemo(() => sections.flatMap((s) => s.bars), [sections]);
  const distinct = useMemo(() => {
    const seen = new Map<string, { chord: SongChord; roman: string }>();
    for (const bar of flat) for (const x of bar) if (!seen.has(x.chord.symbol)) seen.set(x.chord.symbol, x);
    return [...seen.values()];
  }, [flat]);
  const openCapos = useMemo(() => barreFreeCapos(distinct.map((d) => d.chord)), [distinct]);

  const shapeName = (c: SongChord) => {
    const s = shapeOf(c, capo);
    return chordSymbol(s.root, CHORD_TYPES[s.type], notation);
  };
  const midisOf = (c: SongChord): number[] => {
    const s = shapeOf(c, capo);
    const pos = simplestPosition(s.root, s.type);
    return pos ? voicingMidi(pos.voicing).map((m) => m + capo) : [];
  };

  // ---------- Lecture sur l'horloge audio ----------
  const events = useMemo(
    () =>
      chordEvents(
        flat.map((b) => b.map((x) => x.chord)),
        song.beats,
      ),
    [flat, song.beats],
  );
  const live = useRef({ events, flat, total: flat.length * song.beats, loop, midisOf });
  live.current = { events, flat, total: flat.length * song.beats, loop, midisOf };
  const metro = useRef<Metronome | null>(null);
  const counter = useRef(0);
  const shown = useRef(0);
  const cfg = { bpm, beatsPerBar: song.beats, subdivision: 1, accent: true, volume: click ? 0.5 : 0 };

  const finish = () => {
    metro.current?.stop();
    setRunning(false);
    setActiveBar(null);
  };
  useEffect(() => {
    metro.current = new Metronome(
      () => {
        const { total, loop: again } = live.current;
        const pos = shown.current++;
        if (pos >= total && !again) return setActiveBar(null);
        setActiveBar(Math.floor((pos % total) / song.beats));
      },
      (t, now) => {
        const { total, loop: again, events: ev, flat: bars, midisOf: midis } = live.current;
        const pos = counter.current++;
        if (pos >= total && !again) {
          if (pos === total) window.setTimeout(finish, Math.max(0, (t.time - now) * 1000) + 100);
          return;
        }
        const e = ev.find((x) => x.beat === pos % total);
        if (e) playChord(midis(bars[e.bar]![e.index]!.chord), { delay: Math.max(0, t.time - now) });
      },
    );
    metro.current.onHalt = () => {
      setRunning(false);
      setActiveBar(null);
    };
    return () => metro.current?.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (running) metro.current?.update(cfg);
  });

  const toggle = () => {
    if (running) {
      metro.current?.stop();
      stopAll();
      setRunning(false);
      setActiveBar(null);
      return;
    }
    stopAll();
    counter.current = 0;
    shown.current = 0;
    metro.current?.start(cfg);
    setRunning(true);
  };

  const commitDraft = () => {
    if (draft !== null && draft !== '') setBpm(clampBpm(Number(draft)));
    setDraft(null);
  };

  const toggleKnown = (v: boolean) => {
    setKnown(v);
    const list = new Set(loadJson<string[]>(KNOWN_KEY, []));
    if (v) list.add(song.id);
    else list.delete(song.id);
    saveJson(KNOWN_KEY, [...list]);
  };

  const changeKey = (pc: number) => {
    setKeyPc(pc);
    setCapo(pc === pitchClass(origin) ? (song.capo ?? 0) : 0);
  };

  const pattern = STRUM_PATTERNS.find((p) => p.id === song.strum.pattern);
  const course = courseById(song.course);
  let barNumber = 0;

  return (
    <>
      <div className="page-title">
        <a className="sg-back" href={href('/morceaux')}>
          ← Les morceaux
        </a>
        <h1>{song.title}</h1>
        <p className="sg-sub">
          {song.artist} · {song.year}
        </p>
      </div>

      <div className="tool">
        <div className="tool-head">
          <p className="sg-meta">
            <LevelBadge level={song.level} />
            <span>{keyLabel}</span>
            <span>{song.beats}/4</span>
            <span>♩ ≈ {song.bpm}</span>
          </p>
          <label className="sg-known">
            <input type="checkbox" checked={known} onChange={(e) => toggleKnown(e.target.checked)} />
            Je le joue
          </label>
        </div>

        <div className="tool-body sg-body">
          <div className="sg-controls">
            <div className="field">
              <span className="eyebrow">Tonalité</span>
              <ChipGroup
                square
                label="Tonalité"
                value={pitchClass(key)}
                onChange={changeKey}
                options={keys.map((k) => ({ value: pitchClass(k), label: fmt(k) }))}
              />
            </div>
            <div className="field">
              <span className="eyebrow">Capo</span>
              <div className="sg-capo">
                <ChipGroup
                  square
                  label="Capodastre"
                  value={capo}
                  onChange={setCapo}
                  options={CAPOS.map((c) => ({ value: c, label: c === 0 ? '—' : String(c) }))}
                />
                <button
                  type="button"
                  className="btn ghost"
                  disabled={openCapos.length === 0}
                  title={openCapos.length === 0 ? 'Aucun capo ne donne que des accords ouverts' : `Capo ${openCapos.join(', ')}`}
                  onClick={() => setCapo(openCapos.includes(capo) ? capo : openCapos[0]!)}
                >
                  Sans barrés
                </button>
              </div>
            </div>
            <div className="field">
              <span className="eyebrow">Afficher</span>
              <Segmented<'names' | 'roman'>
                label="Affichage"
                value={roman ? 'roman' : 'names'}
                onChange={(v) => setRoman(v === 'roman')}
                options={[
                  { value: 'names', label: 'Accords' },
                  { value: 'roman', label: 'Accords et degrés' },
                ]}
              />
            </div>
          </div>
          {capo > 0 && (
            <p className="sg-capo-note muted">
              Capo {capo} : tu joues {distinct.map((d) => shapeName(d.chord)).join(' · ')}, ça sonne en {keyLabel}.
            </p>
          )}

          {sections.map(({ sec, bars }) => (
            <section key={sec.id} className="sg-section" aria-label={sec.name}>
              <h3 className="sg-section-title">{sec.name}</h3>
              <ol className="sg-bars">
                {bars.map((bar, i) => {
                  const n = barNumber++;
                  return (
                    <li key={i} className={'sg-bar' + (activeBar === n ? ' on' : '')} aria-current={activeBar === n ? 'true' : undefined}>
                      {bar.map((x, j) => (
                        <span key={j} className="sg-chord">
                          <b>{shapeName(x.chord)}</b>
                          {roman && <i>{x.roman}</i>}
                        </span>
                      ))}
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>

        <div className="legend sg-foot">
          <button type="button" className="btn" aria-pressed={running} onClick={toggle}>
            {running ? '■ Couper' : '▶ Écouter la grille'}
          </button>
          <div className="sg-tempo">
            <button type="button" className="btn ghost" onClick={() => setBpm(clampBpm(bpm - 5))} aria-label="Moins 5 BPM">
              −5
            </button>
            <div className="sg-bpm">
              <input
                className="sg-bpm-input"
                inputMode="numeric"
                aria-label="Tempo en battements par minute"
                value={draft ?? String(bpm)}
                onFocus={(e) => {
                  setDraft(String(bpm));
                  e.currentTarget.select();
                }}
                onChange={(e) => setDraft(e.target.value.replace(/\D/g, '').slice(0, 3))}
                onBlur={commitDraft}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.currentTarget.blur();
                  if (e.key === 'Escape') {
                    setDraft(null);
                    e.currentTarget.blur();
                  }
                }}
              />
              <span>BPM</span>
            </div>
            <button type="button" className="btn ghost" onClick={() => setBpm(clampBpm(bpm + 5))} aria-label="Plus 5 BPM">
              +5
            </button>
            <span className="sg-tempo-name">{tempoName(bpm)}</span>
          </div>
          <div className="sg-toggles">
            <button type="button" className="chip" aria-pressed={click} onClick={() => setClick(!click)}>
              Clic
            </button>
            <button type="button" className="chip" aria-pressed={loop} onClick={() => setLoop(!loop)}>
              Boucle
            </button>
          </div>
        </div>
      </div>

      <h2 className="sg-h2">Les accords</h2>
      <ul className="sg-chords">
        {distinct.map(({ chord, roman: r }) => {
          const shape = shapeOf(chord, capo);
          const pos = simplestPosition(shape.root, shape.type);
          const view = pos ? describePosition(shape.root, CHORD_TYPES[shape.type], pos, 'notes', fmt) : null;
          const name = shapeName(chord);
          return (
            <li key={chord.symbol} className="sg-chord-card">
              <button
                type="button"
                className="sg-chord-btn"
                disabled={!pos}
                aria-label={`Écouter ${name}`}
                onClick={() => pos && play(() => playChord(midisOf(chord)))}
              >
                <span className="sg-chord-name">{name}</span>
                {roman && <span className="sg-chord-roman">{r}</span>}
                {pos && view ? (
                  <ChordDiagram
                    frets={pos.voicing.frets}
                    fingers={pos.voicing.fingers}
                    barre={pos.voicing.barre}
                    roots={view.roots}
                    ariaLabel={`Diagramme de ${name}`}
                  />
                ) : (
                  <span className="muted">pas de diagramme</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <dl className="sg-facts">
        {pattern && (
          <div>
            <dt>Rythmique conseillée</dt>
            <dd>
              {pattern.name}. {song.strum.text ?? pattern.summary} <a href={href('/rythme')}>S’entraîner au rythme →</a>
            </dd>
          </div>
        )}
        {song.simplified && (
          <div>
            <dt>Simplifié</dt>
            <dd>{withChords(song.simplified, notation)}</dd>
          </div>
        )}
        <div>
          <dt>À savoir</dt>
          <dd>{withChords(song.note, notation)}</dd>
        </div>
        {course && (
          <div>
            <dt>Cours</dt>
            <dd>
              <a href={href(`/bases/${course.id}`)}>{course.title} →</a>
            </dd>
          </div>
        )}
      </dl>
      <p className="sg-disclaimer muted">
        Grille simplifiée pour jouer, à confirmer à l’oreille : ce n’est pas une partition officielle.
        {!original ? ' Transposée : l’original est en ' + keyName(song, fmt) + '.' : ''}
      </p>
    </>
  );
}
