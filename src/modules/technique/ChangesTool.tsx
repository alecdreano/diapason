import { useEffect, useMemo, useRef, useState } from 'react';
import { PlayButton } from '@/ui/PlayButton';
import { playChord, stopAll } from '@/audio/engine';
import { clampBpm } from '@/audio/beatClock';
import { Metronome } from '@/audio/metronome';
import { loadJson, saveJson } from '@/app/storage';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { simplestPosition } from '@/data/chordPositions';
import { ChordCard } from '@/modules/shared/ChordCard';
import { ChipGroup, Segmented } from '@/ui/Controls';
import { CHORD_TYPES, type ChordTypeId, type Note, chordSymbol, parseNote, voicingMidi } from '@/theory';

interface ChordRef {
  id: string;
  root: Note;
  type: ChordTypeId;
}
const mk = (r: string, t: ChordTypeId): ChordRef => ({ id: r + ':' + t, root: parseNote(r), type: t });
const CHOICES: ChordRef[] = [
  mk('A', 'minor'),
  mk('E', 'minor'),
  mk('D', 'minor'),
  mk('C', 'major'),
  mk('G', 'major'),
  mk('D', 'major'),
  mk('A', 'major'),
  mk('E', 'major'),
  mk('F', 'major'),
  mk('B', 'minor'),
];

const CHALLENGE_SECONDS = 60;

export function ChangesTool() {
  const { notation } = usePreferences();
  const { t } = useI18n();
  const [aId, setA] = useState('G:major');
  const [bId, setB] = useState('C:major');
  const [bpm, setBpm] = useState(60);
  const [beats, setBeats] = useState(4);
  const [mode, setMode] = useState<'guided' | 'challenge'>('guided');
  const [best, setBest] = useState<Record<string, number>>(() => loadJson('technique.changes.best', {}));
  const a = CHOICES.find((c) => c.id === aId)!;
  const b = CHOICES.find((c) => c.id === bId)!;
  const pairKey = [aId, bId].sort().join('|');
  const label = (c: ChordRef) => chordSymbol(c.root, CHORD_TYPES[c.type], notation);
  const chordOpts = useMemo(() => CHOICES.map((c) => ({ value: c.id, label: label(c) })), [notation]); // eslint-disable-line react-hooks/exhaustive-deps

  // --- Mode guidé : le métronome fait alterner les deux accords tous les N temps ---
  const metro = useRef<Metronome | null>(null);
  const [running, setRunning] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const cfg = { bpm, beatsPerBar: beats, subdivision: 1, accent: true, volume: 0.6 };
  const [beatInBar, setBeatInBar] = useState(0);
  useEffect(() => {
    metro.current = new Metronome((t) => {
      setBeatInBar(t.beat);
      if (t.beat === 0) setCount((c) => (c === null ? 0 : c + 1));
    });
    metro.current.onHalt = () => {
      setRunning(false);
      setCount(null);
    };
    return () => metro.current?.stop();
  }, []);
  useEffect(() => {
    if (running) metro.current?.update(cfg);
  });
  const stopGuided = () => {
    metro.current?.stop();
    stopAll();
    setRunning(false);
    setCount(null);
  };
  const toggleGuided = () => {
    if (running) return stopGuided();
    setCount(null);
    metro.current?.start(cfg);
    setRunning(true);
  };

  // --- Défi d'une minute ---
  const [left, setLeft] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState<{ score: number; record: boolean } | null>(null);
  const tick = useRef<number | undefined>(undefined);
  const scoreRef = useRef(0);
  scoreRef.current = score;
  const finish = () => {
    window.clearInterval(tick.current);
    const final = scoreRef.current;
    const record = final > (best[pairKey] ?? 0);
    if (record) {
      const nb = { ...best, [pairKey]: final };
      setBest(nb);
      saveJson('technique.changes.best', nb);
    }
    setFinished({ score: final, record });
    setLeft(null);
  };
  const startChallenge = () => {
    setScore(0);
    setFinished(null);
    setLeft(CHALLENGE_SECONDS);
    const end = Date.now() + CHALLENGE_SECONDS * 1000;
    window.clearInterval(tick.current);
    tick.current = window.setInterval(() => {
      const remaining = Math.ceil((end - Date.now()) / 1000);
      if (remaining <= 0) finish();
      else setLeft(remaining);
    }, 200);
  };
  useEffect(() => () => window.clearInterval(tick.current), []);
  useEffect(() => {
    stopGuided();
    window.clearInterval(tick.current);
    setLeft(null);
    setFinished(null);
  }, [mode, aId, bId]);

  const hit = () => {
    if (left !== null) setScore((v) => v + 1);
  };
  const playOf = (c: ChordRef) => {
    const p = simplestPosition(c.root, c.type);
    if (p) playChord(voicingMidi(p.voicing));
  };

  const current = count !== null && count % 2 === 1 ? b : a;
  const next = current === a ? b : a;
  const remainingBeats = beats - beatInBar;

  return (
    <div className="tool">
      <div className="tool-head">
        <div className="field">
          <span className="eyebrow">{t('technique.ch.chordA')}</span>
          <ChipGroup square label={t('technique.ch.chordA')} value={aId} onChange={setA} options={chordOpts} />
        </div>
        <div className="field">
          <span className="eyebrow">{t('technique.ch.chordB')}</span>
          <ChipGroup square label={t('technique.ch.chordB')} value={bId} onChange={setB} options={chordOpts} />
        </div>
      </div>
      <div className="tool-head">
        <Segmented
          label={t('technique.ch.mode')}
          value={mode}
          onChange={setMode}
          options={[
            { value: 'guided', label: t('technique.ch.guided') },
            { value: 'challenge', label: t('technique.ch.challenge') },
          ]}
        />
        {aId === bId && <span className="tag">{t('technique.ch.pickTwo')}</span>}
      </div>
      {mode === 'guided' ? (
        <>
          <div className="tool-body changes-stage">
            <div className="changes-now">
              <p className="eyebrow">{running ? t('technique.ch.play') : t('technique.ch.chordA')}</p>
              <ChordCard root={(running ? current : a).root} type={(running ? current : a).type} symbol={label(running ? current : a)} />
            </div>
            <div className="changes-count" aria-live="off">
              {running ? remainingBeats : '—'}
              <span>{t('technique.ch.beats')}</span>
            </div>
            <div className="changes-next">
              <p className="eyebrow">{t('technique.ch.next')}</p>
              <ChordCard root={(running ? next : b).root} type={(running ? next : b).type} symbol={label(running ? next : b)} />
            </div>
          </div>
          <p className="legend-text" style={{ padding: '0 var(--s-5)' }}>
            {t('technique.ch.guidedHint')}
          </p>
          <div className="legend">
            <div className="bpm-line">
              <button type="button" className="btn ghost" onClick={() => setBpm((v) => clampBpm(v - 5))} aria-label={t('technique.slower')}>
                −
              </button>
              <label className="bpm-field">
                <b>{bpm}</b> BPM
                <input
                  type="range"
                  min={40}
                  max={140}
                  value={bpm}
                  onChange={(e) => setBpm(clampBpm(Number(e.target.value)))}
                  aria-label={t('technique.tempo')}
                />
              </label>
              <button type="button" className="btn ghost" onClick={() => setBpm((v) => clampBpm(v + 5))} aria-label={t('technique.faster')}>
                +
              </button>
              <Segmented
                label={t('technique.ch.beatsPerChord')}
                value={beats}
                onChange={setBeats}
                options={[
                  { value: 2, label: t('technique.ch.twoBeats') },
                  { value: 4, label: t('technique.ch.fourBeats') },
                ]}
              />
            </div>
            <button type="button" className="btn" onClick={toggleGuided} disabled={aId === bId}>
              {running ? t('technique.stop') : t('technique.launch')}
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="tool-body changes-stage">
            <div className="changes-now">
              <ChordCard root={a.root} type={a.type} symbol={label(a)} />
            </div>
            <div className="changes-count">
              {left ?? CHALLENGE_SECONDS}
              <span>{t('technique.ch.seconds')}</span>
            </div>
            <div className="changes-next">
              <ChordCard root={b.root} type={b.type} symbol={label(b)} />
            </div>
          </div>
          <p className="legend-text" style={{ padding: '0 var(--s-5)' }}>
            {t('technique.ch.challengeHint')}
          </p>
          <div className="legend">
            <div className="scoreline">
              <div className="score">
                <b>{left !== null ? score : finished ? finished.score : 0}</b>
                <span>{t('technique.ch.changes')}</span>
              </div>
              <div className="score">
                <b>{best[pairKey] ?? '—'}</b>
                <span>{t('technique.ch.best')}</span>
              </div>
            </div>
            {finished && <span className="tag acc">{finished.record ? t('technique.ch.newBest') : t('technique.ch.done')}</span>}
            {left === null ? (
              <button type="button" className="btn" onClick={startChallenge} disabled={aId === bId}>
                {t('technique.ch.startChallenge')}
              </button>
            ) : (
              <button
                type="button"
                className="btn"
                onClick={hit}
                onKeyDown={(e) => {
                  if (e.code === 'Space') {
                    e.preventDefault();
                    hit();
                  }
                }}
                autoFocus
              >
                {t('technique.ch.switched')}
              </button>
            )}
          </div>
          <div className="legend" style={{ borderTop: 0, marginTop: 0, paddingTop: 0 }}>
            <PlayButton className="btn ghost" start={() => playOf(a)}>
              {t('technique.ch.listenTo', { chord: label(a) })}
            </PlayButton>
            <PlayButton className="btn ghost" start={() => playOf(b)}>
              {t('technique.ch.listenTo', { chord: label(b) })}
            </PlayButton>
          </div>
        </>
      )}
    </div>
  );
}
