import { useEffect, useMemo, useRef, useState } from 'react';
import { href } from '@/app/router';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { loadJson, saveJson } from '@/app/storage';
import { clampBpm, tempoName } from '@/audio/beatClock';
import { Metronome } from '@/audio/metronome';
import { playChord, stopAll } from '@/audio/engine';
import { usePlayToggle } from '@/audio/usePlayToggle';
import { simplestPosition } from '@/data/chordPositions';
import { STRUM_PATTERNS, strumText } from '@/data/strumPatterns';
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
import { courseTitle } from '@/modules/learn/Course';
import { describePosition } from '@/modules/chords/view';
import { LevelBadge } from '@/modules/shared/levels';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { ChipGroup, Segmented } from '@/ui/Controls';
import { CHORD_TYPES, chordSymbol, pitchClass, voicingMidi } from '@/theory';
import { KNOWN_KEY, keyName, modeName } from './SongList';
import { chordEvents } from './songsLogic';

const CAPOS = [0, 1, 2, 3, 4, 5, 6, 7] as const;

export function SongPage({ song }: { song: Song }) {
  const { fmt, notation, level: userLevel } = usePreferences();
  const { t, l, locale } = useI18n();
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
  const keyLabel = `${fmt(key)} ${modeName(song.key.mode, locale)}`;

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
          {t('songs.back')}
        </a>
        <h1>{song.title}</h1>
        <p className="sg-sub">
          {song.artist} · {song.year}
        </p>
      </div>

      {song.level > userLevel && <p className="sg-level-note muted">{t('songs.advancedNote')}</p>}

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
            {t('songs.known.label')}
          </label>
        </div>

        <div className="tool-body sg-body">
          <div className="sg-controls">
            <div className="field">
              <span className="eyebrow">{t('songs.key')}</span>
              <ChipGroup
                square
                label={t('songs.key')}
                value={pitchClass(key)}
                onChange={changeKey}
                options={keys.map((k) => ({ value: pitchClass(k), label: fmt(k) }))}
              />
            </div>
            <div className="field">
              <span className="eyebrow">{t('songs.capo.eyebrow')}</span>
              <div className="sg-capo">
                <ChipGroup
                  square
                  label={t('songs.capo.label')}
                  value={capo}
                  onChange={setCapo}
                  options={CAPOS.map((c) => ({ value: c, label: c === 0 ? '—' : String(c) }))}
                />
                <button
                  type="button"
                  className="btn ghost"
                  disabled={openCapos.length === 0}
                  title={openCapos.length === 0 ? t('songs.noBarre.none') : t('songs.noBarre.capo', { list: openCapos.join(', ') })}
                  onClick={() => setCapo(openCapos.includes(capo) ? capo : openCapos[0]!)}
                >
                  {t('songs.noBarre')}
                </button>
              </div>
            </div>
            <div className="field">
              <span className="eyebrow">{t('songs.show')}</span>
              <Segmented<'names' | 'roman'>
                label={t('songs.show.label')}
                value={roman ? 'roman' : 'names'}
                onChange={(v) => setRoman(v === 'roman')}
                options={[
                  { value: 'names', label: t('songs.show.chords') },
                  { value: 'roman', label: t('songs.show.roman') },
                ]}
              />
            </div>
          </div>
          {capo > 0 && (
            <p className="sg-capo-note muted">
              {t('songs.capoNote', { capo, shapes: distinct.map((d) => shapeName(d.chord)).join(' · '), key: keyLabel })}
            </p>
          )}

          {sections.map(({ sec, bars }) => (
            <section key={sec.id} className="sg-section" aria-label={l(sec.name)}>
              <h3 className="sg-section-title">{l(sec.name)}</h3>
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
            {running ? t('songs.stop') : t('songs.play')}
          </button>
          <div className="sg-tempo">
            <button type="button" className="btn ghost" onClick={() => setBpm(clampBpm(bpm - 5))} aria-label={t('songs.bpm.minus')}>
              −5
            </button>
            <div className="sg-bpm">
              <input
                className="sg-bpm-input"
                inputMode="numeric"
                aria-label={t('songs.bpm.label')}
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
            <button type="button" className="btn ghost" onClick={() => setBpm(clampBpm(bpm + 5))} aria-label={t('songs.bpm.plus')}>
              +5
            </button>
            <span className="sg-tempo-name">{tempoName(bpm)}</span>
          </div>
          <div className="sg-toggles">
            <button type="button" className="chip" aria-pressed={click} onClick={() => setClick(!click)}>
              {t('songs.click')}
            </button>
            <button type="button" className="chip" aria-pressed={loop} onClick={() => setLoop(!loop)}>
              {t('songs.loop')}
            </button>
          </div>
        </div>
      </div>

      <h2 className="sg-h2">{t('songs.chords')}</h2>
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
                aria-label={t('songs.listen', { name })}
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
                    degrees={view.degrees}
                    ariaLabel={t('songs.diagram', { name })}
                  />
                ) : (
                  <span className="muted">{t('songs.noDiagram')}</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <dl className="sg-facts">
        {pattern && (
          <div>
            <dt>{t('songs.strum')}</dt>
            <dd>
              {strumText(pattern, locale).name}. {song.strum.text ? l(song.strum.text) : strumText(pattern, locale).summary}{' '}
              <a href={href('/rythme')}>{t('songs.strum.link')}</a>
            </dd>
          </div>
        )}
        {song.simplified && (
          <div>
            <dt>{t('songs.simplified')}</dt>
            <dd>{withChords(l(song.simplified), notation)}</dd>
          </div>
        )}
        <div>
          <dt>{t('songs.note')}</dt>
          <dd>{withChords(l(song.note), notation)}</dd>
        </div>
        {course && (
          <div>
            <dt>{t('songs.course')}</dt>
            <dd>
              <a href={href(`/bases/${course.id}`)}>{courseTitle(course, locale)} →</a>
            </dd>
          </div>
        )}
      </dl>
      <p className="sg-disclaimer muted">
        {t('songs.disclaimer.page')}
        {!original ? ' ' + t('songs.transposed', { key: keyName(song, fmt, locale) }) : ''}
      </p>
    </>
  );
}
