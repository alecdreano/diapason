import { useEffect, useMemo, useRef, useState } from 'react';
import { onStopAll, playNote, startTone, stopTone } from '@/audio/engine';
import { IN_TUNE_CENTS, analyzeAgainstTuning } from '@/audio/pitch';
import { saveJson } from '@/app/storage';
import { usePreferences } from '@/app/preferences';
import { STRING_NUMBERS, TUNER_PRESETS, type StringNumber, midiToFrequency, tuningSpelling } from '@/theory';
import { Dial, GAUGE_RANGE, MIC_MESSAGES, TUNER_KEY, VibratingString, loadTunerSaved, tuningFromSaved } from '@/modules/tools/TunerTool';
import { useMicrophonePitch } from '@/modules/tools/useMicrophonePitch';

type Mode = 'ref' | 'mic';

export function MiniTuner() {
  const { fmt } = usePreferences();
  const [saved, setSaved] = useState(loadTunerSaved);
  const [mode, setMode] = useState<Mode>('ref');
  const [continuous, setContinuous] = useState(false);
  const [toneString, setToneString] = useState<StringNumber | null>(null);
  const [plucked, setPlucked] = useState<StringNumber | null>(null);
  const [menu, setMenu] = useState(false);
  const pluckTimer = useRef<number | undefined>(undefined);
  const menuRef = useRef<HTMLDivElement>(null);
  const mic = useMicrophonePitch();
  const tuning = useMemo(() => tuningFromSaved(saved), [saved]);

  const choose = (id: string) => {
    const next = { ...saved, tuning: id };
    setSaved(next);
    saveJson(TUNER_KEY, next);
    setMenu(false);
  };

  useEffect(
    () =>
      onStopAll(() => {
        setToneString(null);
        setPlucked(null);
      }),
    [],
  );
  useEffect(
    () => () => {
      stopTone();
      window.clearTimeout(pluckTimer.current);
    },
    [],
  );
  // Changer d'accordage ou de mode coupe le son de référence.
  useEffect(() => {
    stopTone();
    setToneString(null);
  }, [saved.tuning, mode, continuous]);
  // Les deux modes ne coexistent jamais : quitter le micro l'arrête.
  useEffect(() => {
    if (mode === 'ref' && mic.status === 'listening') mic.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);
  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [menu]);

  const pressString = (s: StringNumber) => {
    if (!continuous) {
      playNote(tuning.midi[s]);
      setPlucked(s);
      window.clearTimeout(pluckTimer.current);
      pluckTimer.current = window.setTimeout(() => setPlucked(null), 2200);
    } else if (toneString === s) {
      stopTone();
      setToneString(null);
    } else {
      startTone(midiToFrequency(tuning.midi[s]));
      setToneString(s);
    }
  };

  const goMic = () => {
    setMode('mic');
    void mic.start();
  };

  const listening = mic.status === 'listening';
  const analysis = useMemo(() => (mic.reading ? analyzeAgainstTuning(mic.reading.frequency, tuning) : null), [mic.reading, tuning]);
  const far = analysis !== null && Math.abs(analysis.cents) > 150;
  const detected = listening && analysis !== null && !far;
  const cents = analysis ? Math.max(-GAUGE_RANGE, Math.min(GAUGE_RANGE, analysis.cents)) : 0;
  const inTune = detected && Math.abs(analysis!.cents) <= IN_TUNE_CENTS;
  const verdict = !detected
    ? 'Joue une corde à vide'
    : inTune
      ? 'Juste !'
      : analysis!.cents < 0
        ? 'Trop bas · tends la corde'
        : 'Trop haut · détends la corde';
  const name = TUNER_PRESETS.find((t) => t.id === saved.tuning)?.name ?? 'Personnalisé';

  return (
    <section className={'hm-card hm-tuner' + (inTune ? ' in-tune' : '')} aria-label="Accordeur">
      <header className="hm-head">
        <h2>Accordeur</h2>
        <div className="hm-menu" ref={menuRef}>
          <button type="button" className="hm-menu-btn" aria-expanded={menu} aria-haspopup="listbox" onClick={() => setMenu((m) => !m)}>
            {name.replace(/ \(.*\)/, '')} <span aria-hidden="true">▾</span>
          </button>
          {menu && (
            <ul className="hm-menu-list" role="listbox" aria-label="Accordage de la guitare">
              {TUNER_PRESETS.map((t) => (
                <li key={t.id}>
                  <button type="button" role="option" aria-selected={t.id === saved.tuning} onClick={() => choose(t.id)}>
                    <b>{t.name.replace(/ \(.*\)/, '')}</b>
                    <span>{tuningSpelling(t, fmt)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </header>

      <div className="hm-seg" role="group" aria-label="Mode de l’accordeur">
        <button type="button" aria-pressed={mode === 'ref'} onClick={() => setMode('ref')}>
          Note de référence
        </button>
        <button type="button" aria-pressed={mode === 'mic'} onClick={goMic}>
          Au micro
        </button>
      </div>

      {mode === 'ref' ? (
        <div className="hm-tuner-body">
          <div className="hm-strings" role="group" aria-label="Cordes à vide">
            {[...STRING_NUMBERS].reverse().map((s) => {
              const sounding = toneString === s || plucked === s;
              return (
                <button
                  key={s}
                  type="button"
                  className={'hm-string' + (sounding ? ' playing' : '')}
                  aria-pressed={toneString === s}
                  onClick={() => pressString(s)}
                >
                  <b>{fmt(tuning.notes[s])}</b>
                  <span>{s}</span>
                  <VibratingString s={s} active={sounding} />
                </button>
              );
            })}
          </div>
          <label className="hm-switch">
            <input type="checkbox" checked={continuous} onChange={(e) => setContinuous(e.target.checked)} />
            <span aria-hidden="true" />
            Son continu
          </label>
        </div>
      ) : (
        <div className="hm-tuner-body">
          <div className="hm-dial">
            <Dial cents={cents} active={detected} inTune={inTune} />
            <div className="hm-dial-note" aria-live="polite">
              {detected ? <b key={analysis!.string}>{fmt(tuning.notes[analysis!.string])}</b> : <b className="dim">–</b>}
            </div>
          </div>
          {listening ? (
            <>
              <p className="hm-verdict" role="status">
                {verdict}
              </p>
              <p className="hm-sub">
                {detected && mic.reading
                  ? `${mic.reading.frequency.toFixed(1)} Hz · ${analysis!.cents > 0 ? '+' : ''}${Math.round(analysis!.cents)} cents`
                  : ' '}
              </p>
            </>
          ) : (
            <>
              <button type="button" className="btn" onClick={() => void mic.start()} disabled={mic.status === 'starting'}>
                {mic.status === 'starting' ? 'Démarrage…' : 'Activer le micro'}
              </button>
              {MIC_MESSAGES[mic.status] && (
                <p className="tuner-error" role="alert">
                  {MIC_MESSAGES[mic.status]}
                </p>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
