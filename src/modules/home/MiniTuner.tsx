import { useEffect, useMemo, useRef, useState } from 'react';
import { onStopAll, playNote, startTone, stopTone } from '@/audio/engine';
import { IN_TUNE_CENTS } from '@/audio/pitch';
import { saveJson } from '@/app/storage';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { analyzeAgainstStrings, midiOctave, midiToFrequency, tabStringNumber } from '@/theory';
import {
  MIC_MESSAGES,
  TUNER_KEY,
  VibratingString,
  type ResolvedTuning,
  type Saved,
  loadTunerSaved,
  resolveTuning,
} from '@/modules/tools/TunerTool';
import { useMicrophonePitch } from '@/modules/tools/useMicrophonePitch';
import { TunerGauge, GAUGE_CENTS } from './TunerGauge';
import { TuningPicker, useShiftLabel } from './TuningPicker';
import './tuner.css';

/** Durée pendant laquelle la note doit rester dans la zone « juste » avant de le célébrer. */
const LOCK_MS = 800;
/** Une sortie de zone plus courte que ça (bruit de mesure) ne casse pas l'accroche. */
const LOCK_GRACE_MS = 180;

/** `true` seulement après que `active` est resté vrai `holdMs` d'affilée ; repasse à `false` si `active` reste faux au-delà de `graceMs`. */
function useHold(active: boolean, holdMs: number, graceMs: number): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setOn(active), active ? holdMs : graceMs);
    return () => window.clearTimeout(id);
  }, [active, holdMs, graceMs]);
  return on;
}

/** Délais d'affichage : le texte doit rester calme (une corde qui vibre fait osciller la mesure plusieurs fois par seconde). */
const SAY_MS = 500; // un nouveau verdict n'apparaît qu'après être resté stable ce temps
const NOTE_MS = 250; // idem pour la note détectée
const CENTS_MS = 350; // l'écart en cents se rafraîchit au plus ~3 fois par seconde

/** Renvoie `value` une fois qu'elle est restée inchangée `delay` ms ; `immediate(v)` court-circuite l'attente. */
function useSettled<T>(value: T, delay: number, immediate?: (v: T) => boolean): T {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (value === shown) return;
    if (immediate?.(value)) {
      setShown(value);
      return;
    }
    const id = window.setTimeout(() => setShown(value), delay);
    return () => window.clearTimeout(id);
  }, [value, shown, delay, immediate]);
  return shown;
}

/** Valeur rafraîchie au plus une fois tous les `ms` (la dernière valeur finit toujours par s'afficher). */
function useThrottled<T>(value: T, ms: number): T {
  const [shown, setShown] = useState(value);
  const last = useRef(0);
  useEffect(() => {
    const wait = Math.max(0, ms - (performance.now() - last.current));
    const id = window.setTimeout(() => {
      last.current = performance.now();
      setShown(value);
    }, wait);
    return () => window.clearTimeout(id);
  }, [value, ms]);
  return shown;
}

type Say = 'off' | 'idle' | 'hold' | 'ok' | 'low' | 'high';
/** « Juste ! » (déjà temporisé par la tenue) et l'extinction du micro s'affichent sans attendre. */
const sayNow = (v: Say) => v === 'ok' || v === 'off';
const SAY_KEY: Record<Say, string> = {
  off: 'home.mic-off',
  idle: 'home.verdict-idle',
  hold: 'home.verdict-hold',
  ok: 'home.verdict-ok',
  low: 'home.verdict-low',
  high: 'home.verdict-high',
};

export function MiniTuner() {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  const [saved, setSaved] = useState(loadTunerSaved);
  const [continuous, setContinuous] = useState(false);
  const [toneString, setToneString] = useState<number | null>(null);
  const [plucked, setPlucked] = useState<number | null>(null);
  const [picking, setPicking] = useState(false);
  const pluckTimer = useRef<number | undefined>(undefined);
  const mic = useMicrophonePitch();
  const shiftLabel = useShiftLabel();
  const tuning = useMemo(() => resolveTuning(saved), [saved]);

  const update = (next: Saved) => {
    setSaved(next);
    saveJson(TUNER_KEY, next);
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
  // Changer d'accordage ou de type de son coupe le son de référence.
  useEffect(() => {
    stopTone();
    setToneString(null);
  }, [tuning.midi, continuous]);
  // Le micro entendrait le haut-parleur : jouer une note de référence l'arrête.
  const pressString = (s: number) => {
    if (mic.status === 'listening') mic.stop();
    if (!continuous) {
      playNote(tuning.midi[s]!);
      setPlucked(s);
      window.clearTimeout(pluckTimer.current);
      pluckTimer.current = window.setTimeout(() => setPlucked(null), 2200);
    } else if (toneString === s) {
      stopTone();
      setToneString(null);
    } else {
      startTone(midiToFrequency(tuning.midi[s]!));
      setToneString(s);
    }
  };

  const startMic = () => {
    stopTone();
    setToneString(null);
    setPlucked(null);
    void mic.start();
  };

  const listening = mic.status === 'listening';
  const analysis = useMemo(() => (mic.reading ? analyzeAgainstStrings(mic.reading.frequency, tuning.midi) : null), [mic.reading, tuning]);
  const far = analysis !== null && Math.abs(analysis.cents) > 150;
  const detected = listening && analysis !== null && !far;
  const cents = analysis ? Math.max(-GAUGE_CENTS, Math.min(GAUGE_CENTS, analysis.cents)) : 0;
  const inZone = detected && Math.abs(analysis!.cents) <= IN_TUNE_CENTS;
  // « Juste » ne se célèbre qu'une fois la note tenue un instant dans la zone : l'aiguille qui ne fait que passer ne déclenche rien.
  const inTune = useHold(inZone, LOCK_MS, LOCK_GRACE_MS) && inZone;
  const say: Say = !listening ? 'off' : !detected ? 'idle' : inTune ? 'ok' : inZone ? 'hold' : analysis!.cents < 0 ? 'low' : 'high';
  const shownSay = useSettled(say, SAY_MS, sayNow);
  const shownIndex = useSettled(detected ? analysis!.index : null, NOTE_MS);
  const shownCents = useThrottled(detected ? Math.round(analysis!.cents) : null, CENTS_MS);

  if (picking) {
    return (
      <section className="hm-card hm-tuner" aria-label={t('home.tuner')}>
        <TuningPicker saved={saved} tuning={tuning} onChange={update} onDone={() => setPicking(false)} />
      </section>
    );
  }

  return (
    <section className={'hm-card hm-tuner' + (inTune ? ' in-tune' : '')} aria-label={t('home.tuner')}>
      <header className="hm-head">
        <h2>{t('home.tuner')}</h2>
      </header>

      <div className="tn-bar">
        <button
          type="button"
          className="tn-current"
          onClick={() => setPicking(true)}
          aria-label={`${t('home.tuning-change')} : ${tuningName(tuning, t)}`}
        >
          <span className="tn-current-text">
            <b>{tuningName(tuning, t)}</b>
            {tuning.shift !== 0 && <span>{shiftLabel(tuning.shift)}</span>}
          </span>
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
        <button
          type="button"
          className="tn-hold"
          aria-pressed={continuous}
          aria-label={continuous ? t('home.continuous-on') : t('home.continuous-off')}
          title={continuous ? t('home.continuous-on') : t('home.continuous-off')}
          onClick={() => setContinuous((c) => !c)}
        >
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {continuous ? (
              // Son continu : une onde qui ne s'éteint pas
              <path d="M2 12c2.5-7 5-7 7.5 0s5 7 7.5 0 3-5 5-3.5" />
            ) : (
              // Son bref : l'enveloppe d'une corde pincée, qui décroît
              <path d="M4 12v0M7.5 7v10M11 9v6M14.5 10.5v3M18 11.4v1.2" />
            )}
          </svg>
        </button>
      </div>

      <div className="tn-ref">
        <div className="hm-strings" data-count={tuning.count} role="group" aria-label={t('home.open-strings')}>
          {tuning.notes.map((n, i) => {
            const sounding = toneString === i || plucked === i;
            const heard = shownIndex === i;
            return (
              <button
                key={i}
                type="button"
                className={'hm-string' + (sounding ? ' playing' : heard ? ' heard' : '')}
                aria-pressed={toneString === i}
                aria-label={`${t('home.string-tab', { n: tabStringNumber(i, tuning.count) })} : ${fmt(n)}`}
                onClick={() => pressString(i)}
              >
                <b>{fmt(n)}</b>
                <span>{tabStringNumber(i, tuning.count)}</span>
                <VibratingString index={i} count={tuning.count} active={sounding} />
              </button>
            );
          })}
        </div>
      </div>

      <div className={'tn-listen' + (listening ? '' : ' off')}>
        <div className="tn-gauge">
          <div className="hm-dial">
            <TunerGauge cents={cents} detected={detected} inTune={inTune} holding={inZone && !inTune} listening={listening} />
          </div>
          <div className={'tn-note' + (inTune ? ' ok' : '')} aria-live="polite">
            {shownIndex !== null ? (
              <b>
                {fmt(tuning.notes[shownIndex]!)}
                <sub>{midiOctave(tuning.midi[shownIndex]!)}</sub>
              </b>
            ) : (
              <b className="dim">–</b>
            )}
          </div>
          <p
            className={
              'hm-verdict' +
              (shownSay === 'ok' ? ' good' : shownSay === 'hold' ? ' hold' : shownSay === 'low' || shownSay === 'high' ? ' bad' : '') +
              (shownSay === 'off' ? ' muted' : '')
            }
            role="status"
          >
            {shownSay === 'off' ? (
              <>
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <rect x="9" y="3" width="6" height="11" rx="3" />
                  <path d="M5 11a7 7 0 0 0 14 0M12 18v3M4 4l16 16" />
                </svg>
                {t(SAY_KEY.off)}
              </>
            ) : (
              t(SAY_KEY[shownSay])
            )}
          </p>
          {/* Seulement l'écart (pas de fréquence), et rafraîchi calmement */}
          <p className="hm-sub">
            {detected && shownCents !== null
              ? `${shownCents < 0 ? '−' : shownCents > 0 ? '+' : ''}${Math.abs(shownCents)} ${t('home.cents')}`
              : ' '}
          </p>
        </div>
        {/* La place du bouton est toujours réservée. Pas de bouton pour éteindre : le micro se coupe en quittant l'accordeur ou en touchant une corde. */}
        <div className="tn-slot">
          {!listening && (
            <button type="button" className="btn tn-mic" onClick={startMic} disabled={mic.status === 'starting'}>
              {mic.status === 'starting' ? t('home.starting') : t('home.enable-mic')}
            </button>
          )}
          {MIC_MESSAGES[mic.status] && (
            <p className="tuner-error" role="alert">
              {t(MIC_MESSAGES[mic.status]!)}
              {mic.status === 'error' && mic.detail ? ` (${mic.detail})` : ''}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

/** Nom affiché de l'accordage (la transposition est affichée à part). */
function tuningName(tuning: ResolvedTuning, t: (key: string) => string): string {
  return t(`home.tuning-${tuning.id}`);
}
