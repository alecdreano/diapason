import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './melody.css';
import { usePreferences } from '@/app/preferences';
import { loadJson, saveJson } from '@/app/storage';
import { useI18n } from '@/i18n';
import { onStopAll, playChord, playNote, stopAll } from '@/audio/engine';
import { GameActions } from '@/modules/home/games/GameActions';
import { Choices, GameSettings } from '@/modules/home/games/kit/GameSettings';
import { GameTop } from '@/modules/home/games/kit/GameTop';
import { ScoreBar } from '@/modules/home/games/kit/ScoreBar';
import { useScore } from '@/modules/home/games/kit/useScore';
import { type FretMark, Fretboard } from '@/ui/Fretboard';
import { type FretPosition, midiAt, spellMidi } from '@/theory';
import {
  MELODY_LEAPS,
  MELODY_LENGTHS,
  MELODY_ZONES,
  type MelodyLevel,
  type MelodyMode,
  type MelodyQuestion,
  type MelodySettings,
  degreeNotes,
  drawFretMelody,
  isRightPosition,
  melodyPlan,
  sanitizeMelodySettings,
  settingsFromLevel,
  startPosition,
} from './melodyLogic';

const SETTINGS_KEY = 'game.melody.settings';
/** Durée pendant laquelle une mauvaise case reste rouge. */
const WRONG_MS = 650;

type Phase = 'asking' | 'done';

/**
 * « Rejoue la mélodie » : on écoute une mélodie dans une tonalité, la première note est donnée sur le manche,
 * et il faut retrouver les suivantes une à une en touchant le manche. Chaque case touchée sonne.
 */
export function MelodyGame() {
  const { fmt, level: userLevel, tuning } = usePreferences();
  const { t } = useI18n();
  const [settings, setSettings] = useState<MelodySettings>(() =>
    sanitizeMelodySettings(loadJson(SETTINGS_KEY, null), userLevel as MelodyLevel),
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { score, best, record, reset } = useScore('melody');
  const [question, setQuestion] = useState<MelodyQuestion | null>(null);
  const [phase, setPhase] = useState<Phase>('asking');
  /** Notes déjà trouvées (la première, donnée, compte pour 1). */
  const [found, setFound] = useState<FretPosition[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [wrong, setWrong] = useState<FretPosition | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [listening, setListening] = useState(false);
  const [announce, setAnnounce] = useState('');

  const timers = useRef<number[]>([]);
  const wrongTimer = useRef<number | undefined>(undefined);
  const questionRef = useRef<MelodyQuestion | null>(null);
  questionRef.current = question;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const nextRef = useRef<HTMLButtonElement>(null);

  const clearTimers = useCallback(() => {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
    setListening(false);
  }, []);

  useEffect(() => {
    const off = onStopAll(clearTimers);
    return () => {
      off();
      for (const id of timers.current) window.clearTimeout(id);
      window.clearTimeout(wrongTimer.current);
    };
  }, [clearTimers]);

  const play = useCallback(
    (q: MelodyQuestion) => {
      stopAll();
      clearTimers();
      const plan = melodyPlan(q);
      plan.events.forEach((e) => {
        const delay = e.atMs / 1000;
        if (e.note === null) playChord(e.midis, { delay, gain: 0.75, strumMs: 35 });
        else playNote(e.midis[0]!, { delay });
      });
      timers.current.push(window.setTimeout(() => setListening(false), plan.durationMs));
      setListening(true);
    },
    [clearTimers],
  );

  const next = useCallback(() => {
    clearTimers();
    stopAll();
    window.clearTimeout(wrongTimer.current);
    const q = drawFretMelody(settingsRef.current, questionRef.current?.key ?? null);
    setQuestion(q);
    setPhase('asking');
    setFound([startPosition(q, settingsRef.current.zone)]);
    setMistakes(0);
    setWrong(null);
    setRevealed(false);
    setAnnounce('');
    timers.current.push(window.setTimeout(() => play(q), 250));
  }, [clearTimers, play]);

  // Entrée directe : la première mélodie démarre dès l'ouverture (le geste qui a ouvert la fenêtre débloque le son).
  useEffect(() => {
    next();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase === 'done') nextRef.current?.focus({ preventScroll: true });
  }, [phase]);

  const update = (patch: Partial<MelodySettings>) =>
    setSettings((cur) => {
      const merged = { ...cur, ...patch };
      saveJson(SETTINGS_KEY, merged);
      return merged;
    });

  const finish = (ok: boolean) => {
    record(ok);
    setPhase('done');
    setAnnounce(ok ? t('ear.melody.fm.success') : t('ear.melody.fm.failed', { n: mistakes }));
  };

  const onPosition = (pos: FretPosition) => {
    if (!question || phase !== 'asking') return;
    const expected = question.midis[found.length]!;
    playNote(midiAt(pos.string, pos.fret, tuning));
    if (isRightPosition(pos, expected)) {
      const list = [...found, pos];
      setFound(list);
      setWrong(null);
      if (list.length === question.midis.length) {
        window.clearTimeout(wrongTimer.current);
        record(mistakes === 0);
        setPhase('done');
        setAnnounce(mistakes === 0 ? t('ear.melody.fm.success') : t('ear.melody.fm.failed', { n: mistakes }));
      }
    } else {
      setMistakes((n) => n + 1);
      setWrong(pos);
      window.clearTimeout(wrongTimer.current);
      wrongTimer.current = window.setTimeout(() => setWrong(null), WRONG_MS);
    }
  };

  const giveUp = () => {
    if (!question || phase !== 'asking') return;
    window.clearTimeout(wrongTimer.current);
    setWrong(null);
    setRevealed(true);
    finish(false);
  };

  const onPlayClick = () => {
    if (!question) return;
    if (listening) stopAll();
    else play(question);
  };

  const names = useMemo(() => (question ? degreeNotes(question.tonic, question.mode) : []), [question]);
  /** Nom de la i-ème note de la mélodie, orthographié dans sa tonalité. */
  const noteLabel = (i: number) => (question ? fmt(names[question.degrees[i]! - 1]!) : '');
  const total = question?.midis.length ?? 0;
  const zoneMax = Math.max(5, settings.zone);

  const marks: FretMark[] = [];
  if (question) {
    // Une même case peut servir plusieurs fois (note répétée) : une seule marque, avec « ×2 », « ×3 »…
    const at = new Map<string, { pos: FretPosition; first: number; count: number }>();
    found.forEach((p, i) => {
      const key = `${p.string}:${p.fret}`;
      const cur = at.get(key);
      if (cur) cur.count += 1;
      else at.set(key, { pos: p, first: i, count: 1 });
    });
    at.forEach(({ pos, first, count }) =>
      marks.push({ ...pos, variant: first === 0 ? 'root' : 'ok', label: count > 1 ? `${noteLabel(first)}×${count}` : noteLabel(first) }),
    );
    if (revealed) {
      // Notes manquantes : une position par note, la plus proche du sillet.
      question.midis.forEach((m, i) => {
        if (i < found.length) return;
        const pos = startPositionOf(m, settings.zone);
        if (pos && !marks.some((x) => x.string === pos.string && x.fret === pos.fret))
          marks.push({ ...pos, variant: 'selected', label: noteLabel(i) });
      });
    }
    if (wrong) marks.push({ ...wrong, variant: 'ko', label: fmt(spellMidi(midiAt(wrong.string, wrong.fret, tuning))) });
  }

  if (settingsOpen) {
    const leapLabel = (l: number) => t(`ear.melody.leap.${l}`);
    return (
      <GameSettings
        title={t('ear.melody.settings')}
        onDone={() => {
          setSettingsOpen(false);
          next();
        }}
        onReset={reset}
        rows={[
          {
            id: 'difficulty',
            title: t('ear.melody.difficulty'),
            summary: settings.custom ? t('ear.melody.custom') : t('ear.melody.byLevel'),
            body: (
              <Choices
                label={t('ear.melody.difficulty')}
                value={settings.custom ? 'custom' : 'level'}
                onChange={(v) => update(v === 'level' ? settingsFromLevel(userLevel as MelodyLevel) : { custom: true })}
                options={[
                  { value: 'level', label: t('ear.melody.byLevel') },
                  { value: 'custom', label: t('ear.melody.custom') },
                ]}
              />
            ),
          },
          {
            id: 'length',
            title: t('ear.melody.length'),
            summary: t('ear.melody.notes', { n: settings.length }),
            hint: t('ear.melody.fm.lengthHint'),
            body: (
              <Choices
                cols={3}
                label={t('ear.melody.length')}
                value={settings.length}
                onChange={(length) => update({ length, custom: true })}
                options={MELODY_LENGTHS.map((n) => ({ value: n, label: String(n) }))}
              />
            ),
          },
          {
            id: 'leap',
            title: t('ear.melody.leap'),
            summary: leapLabel(settings.maxLeap),
            body: (
              <Choices
                label={t('ear.melody.leap')}
                value={settings.maxLeap}
                onChange={(maxLeap) => update({ maxLeap, custom: true })}
                options={MELODY_LEAPS.map((l) => ({ value: l, label: leapLabel(l) }))}
              />
            ),
          },
          {
            id: 'mode',
            title: t('ear.melody.mode'),
            summary: t(`ear.melody.mode.${settings.mode}`),
            body: (
              <Choices
                cols={3}
                label={t('ear.melody.mode')}
                value={settings.mode}
                onChange={(mode: MelodyMode) => update({ mode, custom: true })}
                options={(['major', 'minor', 'both'] as const).map((m) => ({ value: m, label: t(`ear.melody.mode.${m}`) }))}
              />
            ),
          },
          {
            id: 'repeats',
            title: t('ear.melody.fm.repeats'),
            summary: settings.repeats ? t('ear.melody.fm.repeatsOn') : t('ear.melody.fm.repeatsOff'),
            hint: t('ear.melody.fm.repeatsHint'),
            body: (
              <Choices
                label={t('ear.melody.fm.repeats')}
                value={settings.repeats ? 'yes' : 'no'}
                onChange={(v) => update({ repeats: v === 'yes', custom: true })}
                options={[
                  { value: 'no', label: t('ear.melody.fm.repeatsOff') },
                  { value: 'yes', label: t('ear.melody.fm.repeatsOn') },
                ]}
              />
            ),
          },
          {
            id: 'zone',
            title: t('ear.melody.fm.zone'),
            summary: t('ear.melody.fm.zoneTo', { n: settings.zone }),
            body: (
              <Choices
                cols={3}
                label={t('ear.melody.fm.zone')}
                value={settings.zone}
                onChange={(zone) => update({ zone, custom: true })}
                options={MELODY_ZONES.map((z) => ({ value: z, label: t('ear.melody.fm.zoneTo', { n: z }) }))}
              />
            ),
          },
        ]}
      />
    );
  }

  return (
    <section className="ear-mel" aria-label={t('ear.melody.aria')}>
      <GameTop
        onSettings={() => {
          stopAll();
          clearTimers();
          setSettingsOpen(true);
        }}
      />
      <ScoreBar score={score} best={best} />

      {question && (
        <>
          <div className="ear-mel-head">
            <p className="ear-mel-prompt">{t('ear.melody.fm.prompt')}</p>
            <span className="ear-mel-key">
              {t(question.mode === 'major' ? 'ear.melody.keyMajor' : 'ear.melody.keyMinor', { tonic: fmt(question.tonic) })} ·{' '}
              {t('ear.melody.fm.start', { note: fmt(names[question.degrees[0]! - 1]!) })}
            </span>
            <div className="ear-mel-progress" role="img" aria-label={t('ear.melody.fm.progress', { n: found.length, total })}>
              {question.midis.map((_, i) => (
                <i key={i} data-on={i < found.length} data-wrong={i === found.length && wrong !== null} />
              ))}
            </div>
          </div>

          <GameActions primary={phase === 'done' ? { label: t('game-kit.continue'), onClick: next, ref: nextRef } : undefined}>
            <button type="button" className="btn ghost" onClick={onPlayClick}>
              {listening ? t('ear.melody.stopSound') : t('ear.melody.listenAgain')}
            </button>
            {phase === 'asking' && (
              <button type="button" className="btn ghost" onClick={giveUp}>
                {t('ear.melody.fm.giveUp')}
              </button>
            )}
          </GameActions>

          <Fretboard
            marks={marks}
            minFret={0}
            maxFret={zoneMax}
            onPositionClick={phase === 'asking' ? onPosition : undefined}
            ariaLabel={t('ear.melody.fm.board')}
          />

          <p className="ear-mel-status" role="status" aria-live="polite">
            {announce}
          </p>
        </>
      )}
    </section>
  );
}

/** Première position (la plus proche du sillet) d'une hauteur dans la zone, pour montrer une note manquante. */
function startPositionOf(midi: number, zone: number): FretPosition | null {
  let best: FretPosition | null = null;
  for (const s of [1, 2, 3, 4, 5, 6] as const) {
    const open = midiAt(s, 0);
    const fret = midi - open;
    if (fret >= 0 && fret <= zone && (!best || fret < best.fret)) best = { string: s, fret };
  }
  return best;
}
