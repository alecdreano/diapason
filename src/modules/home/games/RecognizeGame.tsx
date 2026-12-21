import { type KeyboardEvent, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './recognize.css';
import { GameActions } from './GameActions';
import { type StatMap, recordStat } from '@/app/adaptive';
import { usePreferences } from '@/app/preferences';
import { loadJson, saveJson } from '@/app/storage';
import { playChord, playNote, stopAll, onStopAll } from '@/audio/engine';
import { lessonById } from '@/data/intervalLessons';
import { type I18n, useI18n } from '@/i18n';
import { chordTypeName, intervalNameL, scaleName } from '@/i18n/names';
import { Segmented } from '@/ui/Controls';
import { type FretMark, Fretboard } from '@/ui/Fretboard';
import { CHORD_TYPES, COMMON_ROOTS, type ChordTypeId, type Note, type ScaleId, chordSymbol, formatNote, pitchClass } from '@/theory';
import {
  type Direction,
  type Family,
  type Plan,
  type Question,
  type RecognizeSettings,
  type Score,
  type Stats,
  MAX_CHOICES,
  MIN_CHOICES,
  RECOGNIZE_BEST_KEY,
  focusSettings,
  lockFocus,
  settingsKeyFor,
  allowedIds,
  applyResult,
  buildChoices,
  canonicalOrder,
  checkDegrees,
  degreePalette,
  directionsFor,
  drawQuestion,
  emptyScore,
  familyOf,
  isPlayable,
  planFor,
  poolOf,
  presetsFor,
  progressionById,
  sanitizeSettings,
  sanitizeStats,
  successPercent,
  toggleId,
} from './recognizeLogic';

const STATS_KEY = 'game.recognize.stats';
const BEST_KEY = RECOGNIZE_BEST_KEY;

type Phase = 'idle' | 'asking' | 'answered';

const chordModeKey = (mode: string) => (mode === 'up' ? 'tag-arp-up' : mode === 'down' ? 'tag-arp-down' : 'tag-block');

const modeWord = (i: I18n, mode: string) => i.t(mode === 'major' ? 'home-recognize.major' : 'home-recognize.minor');

/** Nom complet d'une réponse possible. */
function answerName(i: I18n, family: Family, id: string): { main: string; sub?: string } {
  const { locale } = i;
  switch (family) {
    case 'intervals': {
      const l = lessonById(id);
      return { main: intervalNameL(locale, l.interval), sub: locale === 'en' ? l.id : l.short };
    }
    case 'scales':
      return { main: scaleName(locale, id as ScaleId) };
    case 'chords': {
      const ct = CHORD_TYPES[id as ChordTypeId];
      return { main: chordTypeName(locale, ct), sub: ct.suffix || undefined };
    }
    case 'progressions':
      return { main: progressionById(id).name, sub: modeWord(i, progressionById(id).mode) };
  }
}

const noteLabel = (n: Note, notation: 'fr' | 'en') => formatNote(n, notation);

/** Texte lu par les lecteurs d'écran pour la solution. */
function solutionText(q: Question, notation: 'fr' | 'en', i: I18n): string {
  const { t, tp, locale } = i;
  switch (q.kind) {
    case 'interval': {
      const l = lessonById(q.lessonId);
      return t('home-recognize.sol-interval', {
        name: intervalNameL(locale, l.interval),
        semitones: tp('home-recognize.semitones', l.interval.semitones),
        from: noteLabel(q.names[0]!, notation),
        to: noteLabel(q.names[1]!, notation),
      });
    }
    case 'scale':
      return t('home-recognize.sol-scale', {
        name: scaleName(locale, q.scaleId),
        root: noteLabel(q.root, notation),
        notes: q.names.map((n) => noteLabel(n, notation)).join(', '),
      });
    case 'chord':
      return t('home-recognize.sol-chord', {
        symbol: chordSymbol(q.root, CHORD_TYPES[q.type], notation),
        type: chordTypeName(locale, CHORD_TYPES[q.type]),
      });
    case 'progression':
      return t('home-recognize.sol-progression', {
        name: progressionById(q.progId).name,
        root: noteLabel(q.keyRoot, notation),
        mode: modeWord(i, q.keyMode),
        chords: q.chords.map((c) => chordSymbol(c.root, CHORD_TYPES[c.type], notation)).join(', '),
      });
  }
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="g-rec-field">
      <span className="g-rec-flabel">{label}</span>
      {children}
    </div>
  );
}

const YES_NO = (yes: string, no: string) => [
  { value: 'yes', label: yes },
  { value: 'no', label: no },
];

const icon = (children: ReactNode) => (
  <svg viewBox="0 0 96 64" aria-hidden="true">
    {children}
  </svg>
);
const ICONS = {
  notes: icon(
    <>
      <path d="M8 18 H88 M8 28 H88 M8 38 H88 M8 48 H88" className="s" />
      <circle cx="30" cy="43" r="6" />
      <circle cx="64" cy="23" r="6" />
      <path d="M36 43 V14 M70 23 V-4" />
    </>,
  ),
  chords: icon(
    <>
      <circle cx="48" cy="46" r="8" />
      <circle cx="48" cy="28" r="8" />
      <circle cx="48" cy="10" r="8" />
      <path d="M12 46 H30 M66 28 H84 M12 10 H30" className="s" />
    </>,
  ),
  intervals: icon(
    <>
      <circle cx="18" cy="46" r="7" />
      <circle cx="78" cy="18" r="7" />
      <path d="M18 38 Q18 8 70 14" className="s" />
    </>,
  ),
  scales: icon(
    <>
      <path d="M6 54 H24 V44 H42 V34 H54 V24 H72 V14 H90" className="s" />
      <circle cx="15" cy="54" r="4" />
      <circle cx="33" cy="44" r="4" />
      <circle cx="48" cy="34" r="4" />
      <circle cx="63" cy="24" r="4" />
      <circle cx="81" cy="14" r="4" />
    </>,
  ),
  types: icon(
    <>
      <rect x="14" y="8" width="16" height="48" rx="8" />
      <rect x="40" y="8" width="16" height="48" rx="8" className="s" />
      <rect x="66" y="8" width="16" height="48" rx="8" />
    </>,
  ),
  progressions: icon(
    <>
      <rect x="4" y="22" width="18" height="20" rx="4" />
      <rect x="28" y="22" width="18" height="20" rx="4" className="s" />
      <rect x="52" y="22" width="18" height="20" rx="4" />
      <path d="M76 32 H92 M86 26 L92 32 L86 38" className="s" />
    </>,
  ),
};

function FunnelCard({ title, blurb, icon, onClick }: { title: string; blurb: string; icon: ReactNode; onClick: () => void }) {
  return (
    <button type="button" className="g-rec-choice" onClick={onClick}>
      <span className="g-rec-choice-icon">{icon}</span>
      <b>{title}</b>
      <span>{blurb}</span>
    </button>
  );
}

export function RecognizeGame({ focus }: { focus?: Family } = {}) {
  const i18n = useI18n();
  const { t } = i18n;
  const settingsKey = settingsKeyFor(focus);
  const { fmt, notation, level } = usePreferences();
  const [settings, setSettings] = useState<RecognizeSettings>(() =>
    focus ? focusSettings(loadJson<unknown>(settingsKey, null), focus, level) : sanitizeSettings(loadJson(settingsKey, {}), level),
  );
  const [stats, setStats] = useState<Stats>(() => sanitizeStats(loadJson(STATS_KEY, {})));
  const [bests, setBests] = useState<Record<string, number>>(() => {
    const raw = loadJson<unknown>(BEST_KEY, {});
    return raw && typeof raw === 'object' ? (raw as Record<string, number>) : {};
  });
  const [scores, setScores] = useState<Partial<Record<Family, Score>>>({});
  const [history, setHistory] = useState<{ id: number; ok: boolean }[]>([]);
  const [panelOpen, setPanelOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [question, setQuestion] = useState<Question | null>(null);
  const [choices, setChoices] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [lastRight, setLastRight] = useState(false);
  const [slots, setSlots] = useState<(string | null)[]>([]);
  const [activeSlot, setActiveSlot] = useState(0);
  const [slotResult, setSlotResult] = useState<boolean[]>([]);
  const [replayed, setReplayed] = useState(false);
  const [listening, setListening] = useState(false);
  const [step, setStep] = useState(-1);
  const [announce, setAnnounce] = useState('');
  const [funnel, setFunnel] = useState<'section' | 'family' | 'play'>(focus ? 'play' : 'section');

  const family = familyOf(settings);
  const playable = isPlayable(settings);
  // La question affichée peut retarder d'un rendu sur les réglages (changement de famille) : on se fie à son type.
  const qFamily: Family =
    question?.kind === 'scale'
      ? 'scales'
      : question?.kind === 'chord'
        ? 'chords'
        : question?.kind === 'progression'
          ? 'progressions'
          : question
            ? 'intervals'
            : family;
  const slotMode = family === 'progressions' && settings.progInput === 'slots';
  const score = scores[family] ?? emptyScore(bests[family] ?? 0);
  const plan: Plan | null = useMemo(() => (question ? planFor(question, { keyCue: settings.keyCue }) : null), [question, settings.keyCue]);

  const timers = useRef<number[]>([]);
  const statsRef = useRef(stats);
  statsRef.current = stats;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const questionRef = useRef<Question | null>(null);
  questionRef.current = question;
  const phaseRef = useRef<Phase>(phase);
  phaseRef.current = phase;
  const rootRef = useRef<HTMLElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useRef(false);

  const clearTimers = useCallback(() => {
    for (const t of timers.current) window.clearTimeout(t);
    timers.current = [];
    setListening(false);
    setStep(-1);
  }, []);

  useEffect(() => {
    reducedMotion.current = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const off = onStopAll(clearTimers);
    return () => {
      off();
      for (const t of timers.current) window.clearTimeout(t);
    };
  }, [clearTimers]);

  useEffect(() => saveJson(settingsKey, settings), [settingsKey, settings]);
  useEffect(() => setSettings((s) => lockFocus(sanitizeSettings(s, level), focus)), [level, focus]);

  /** Joue le plan (audio) et allume l'écran au même rythme. */
  const play = useCallback(
    (q: Question) => {
      stopAll();
      clearTimers();
      const p = planFor(q, { keyCue: settingsRef.current.keyCue });
      p.events.forEach((e, i) => {
        const delay = e.atMs / 1000;
        if (e.strumMs > 0 && e.midis.length > 1) playChord(e.midis, { strumMs: e.strumMs, delay, gain: 0.8 });
        else e.midis.forEach((m) => playNote(m, { delay, gain: e.midis.length > 1 ? 0.85 : 1 }));
        timers.current.push(window.setTimeout(() => setStep(i), e.atMs));
      });
      timers.current.push(
        window.setTimeout(() => {
          setListening(false);
          setStep(-1);
        }, p.durationMs),
      );
      setListening(true);
    },
    [clearTimers],
  );

  const next = useCallback(() => {
    const s = settingsRef.current;
    clearTimers();
    stopAll();
    if (!isPlayable(s)) {
      setQuestion(null);
      return;
    }
    const prev = questionRef.current?.key ?? null;
    let q: Question;
    try {
      q = drawQuestion(s, { ...statsRef.current }, prev);
    } catch {
      setQuestion(null);
      return;
    }
    setQuestion(q);
    setChoices(buildChoices(q, s));
    setPhase('asking');
    setSelected(null);
    setChosen(null);
    setSlots(q.kind === 'progression' ? q.romans.map(() => null) : []);
    setActiveSlot(0);
    setSlotResult([]);
    setReplayed(false);
    setAnnounce('');
    timers.current.push(window.setTimeout(() => play(q), 250));
  }, [clearTimers, play]);

  // Un changement de réglage qui touche le tirage renouvelle la question (sans toucher au score).
  const drawKey = JSON.stringify([
    settings.section,
    familyOf(settings),
    settings.direction,
    poolOf(settings),
    settings.rootMode,
    settings.rootMode === 'fixed' ? settings.fixedPc : 0,
    settings.choices,
    settings.progInput,
  ]);
  const firstKey = useRef(true);
  useEffect(() => {
    if (firstKey.current) {
      firstKey.current = false;
      return;
    }
    if (phaseRef.current !== 'idle') next();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawKey]);

  useEffect(() => {
    if (phase === 'answered') nextRef.current?.focus({ preventScroll: true });
  }, [phase]);

  const finish = (right: boolean, given: string | null, perSlot: boolean[]) => {
    if (!question || phase !== 'asking') return;
    clearTimers();
    stopAll();
    const fam = family;
    const nextMap: StatMap = recordStat(stats[fam], question.key, right);
    const nextStats = { ...stats, [fam]: nextMap };
    setStats(nextStats);
    saveJson(STATS_KEY, nextStats);
    const updated = applyResult(score, right);
    setScores((m) => ({ ...m, [fam]: updated }));
    if (updated.best > (bests[fam] ?? 0)) {
      const b = { ...bests, [fam]: updated.best };
      setBests(b);
      saveJson(BEST_KEY, b);
    }
    setHistory((h) => [...h.slice(-11), { id: (h[h.length - 1]?.id ?? 0) + 1, ok: right }]);
    setChosen(given);
    setLastRight(right);
    setSlotResult(perSlot);
    setPhase('answered');
    const solution = solutionText(question, notation, i18n);
    setAnnounce(t(right ? 'home-recognize.announce-ok' : 'home-recognize.announce-ko', { solution }));
  };

  const answer = (id: string) => {
    if (!question || phase !== 'asking') return;
    if (!settings.instant) {
      setSelected(id);
      return;
    }
    finish(id === question.key, id, []);
  };
  const validate = () => {
    if (!question || phase !== 'asking') return;
    if (question.kind === 'progression' && slotMode) {
      const res = checkDegrees(slots, question.romans);
      finish(res.every(Boolean), null, res);
    } else if (selected) finish(selected === question.key, selected, []);
  };

  const pickDegree = (roman: string) => {
    if (phase !== 'asking') return;
    const filled = slots.map((s, i) => (i === activeSlot ? roman : s));
    setSlots(filled);
    const nextEmpty = filled.findIndex((s, i) => i > activeSlot && s === null);
    setActiveSlot(nextEmpty >= 0 ? nextEmpty : Math.min(activeSlot + 1, slots.length - 1));
  };

  const update = (patch: Partial<RecognizeSettings>) => setSettings((s) => lockFocus(sanitizeSettings({ ...s, ...patch }, level), focus));

  const replayAllowed = phase === 'answered' || settings.replay || !replayed;
  const onPlayClick = () => {
    if (!question) return;
    if (listening) {
      stopAll();
      return;
    }
    if (!replayAllowed) return;
    if (phase === 'asking') setReplayed(true);
    play(question);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const el = e.target as HTMLElement;
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') return;
    if (phase === 'asking' && /^[1-6]$/.test(e.key) && !slotMode) {
      const id = choices[Number(e.key) - 1];
      if (id) {
        e.preventDefault();
        answer(id);
      }
    } else if ((e.key === 'r' || e.key === 'R') && question) {
      e.preventDefault();
      onPlayClick();
    } else if (e.key === 'Enter' && phase === 'asking' && el.tagName !== 'BUTTON' && (selected || slotMode)) {
      e.preventDefault();
      validate();
    }
  };

  // ----- Affichage -----
  const labelFor = (n: Note) => fmt(n);
  const boardMarks = (q: Question, mode: 'live' | 'reveal'): FretMark[] => {
    if (!plan) return [];
    const evIndex = listening ? step : -1;
    const midiEvent = new Map<number, number>();
    plan.events.forEach((e, i) => e.midis.forEach((m) => !midiEvent.has(m) && midiEvent.set(m, i)));
    const names = q.kind === 'progression' ? [] : q.names;
    const root = q.kind === 'progression' ? null : q.kind === 'interval' ? q.names[0]! : q.root;
    const marks: FretMark[] = [];
    for (const b of q.board) {
      const ev = midiEvent.get(b.midi) ?? -1;
      const isRoot =
        root !== null &&
        (q.kind === 'interval' ? b.midi === q.midis[0] && pitchClass(root) === b.midi % 12 : b.midi % 12 === pitchClass(root));
      const name = names.find((n) => pitchClass(n) === b.midi % 12);
      if (mode === 'live') {
        if (ev < 0 || ev > evIndex) continue;
        marks.push({ string: b.pos.string, fret: b.pos.fret, variant: ev === evIndex ? 'selected' : 'note' });
      } else {
        let variant: FretMark['variant'] = isRoot ? 'root' : 'note';
        if (listening) variant = ev === evIndex ? 'selected' : ev < evIndex ? variant : 'ghost';
        marks.push({ string: b.pos.string, fret: b.pos.fret, variant, label: name ? labelFor(name) : undefined });
      }
    }
    return marks;
  };

  /** Points de lecture : un par note (ou par accord), reliés à l'événement du plan qui les joue. */
  const units = useMemo(() => {
    if (!question || !plan) return [] as { event: number; cue: boolean }[];
    const out: { event: number; cue: boolean }[] = [];
    plan.events.forEach((e, i) => {
      if (question.kind === 'progression' || e.midis.length === 1) out.push({ event: i, cue: !!e.cue });
      else e.midis.forEach(() => out.push({ event: i, cue: false }));
    });
    return out;
  }, [question, plan]);

  const maxFret = useMemo(() => {
    const frets = question?.board.map((b) => b.pos.fret) ?? [];
    return Math.min(12, Math.max(5, (frets.length ? Math.max(...frets) : 0) + 1));
  }, [question]);

  const flipped = phase === 'answered';
  const hasBoard = question !== null && question.kind !== 'progression';
  const tag =
    question?.kind === 'progression'
      ? null
      : question?.kind === 'chord'
        ? t(`home-recognize.${chordModeKey(question.mode)}`)
        : question
          ? t(`home-recognize.tag-${question.mode}`)
          : null;
  const pct = successPercent(score);
  const presets = presetsFor(family, level);
  const ids = poolOf(settings);
  const allIds = allowedIds(family, level);
  const order = canonicalOrder(family);
  const setFamily = (f: Family) =>
    update(settings.section === 'notes' ? { noteFamily: f as 'intervals' | 'scales' } : { chordFamily: f as 'chords' | 'progressions' });
  const setIds = (list: string[]) => {
    if (family === 'intervals') update({ intervals: list });
    else if (family === 'scales') update({ scales: list as ScaleId[] });
    else if (family === 'chords') update({ chordTypes: list as ChordTypeId[] });
    else update({ progressions: list });
  };
  const palette = useMemo(() => (question?.kind === 'progression' ? degreePalette(question.keyMode) : []), [question]);
  const familyLabel = (f: Family) => t(`home-recognize.family-${f}`);
  const rootLabel = t(
    family === 'progressions' ? 'home-recognize.root-key' : family === 'chords' ? 'home-recognize.root-chord' : 'home-recognize.root-start',
  );
  const dirLabel = (d: Direction) =>
    d === 'mixed' ? t('home-recognize.dir-mixed') : family === 'chords' ? t(`home-recognize.chord-dir-${d}`) : t(`home-recognize.dir-${d}`);

  if (funnel !== 'play') {
    const pickSection = (section: 'notes' | 'chords') => {
      update({ section });
      setFunnel('family');
    };
    const pickFamily = (f: Family) => {
      setFamily(f);
      setFunnel('play');
    };
    return (
      <section className="g-rec g-rec-funnel" aria-label={t('home-recognize.aria')}>
        {funnel === 'section' ? (
          <>
            <h3 className="g-rec-fq">{t('home-recognize.f-what')}</h3>
            <div className="g-rec-choices">
              <FunnelCard
                title={t('home-recognize.f-notes')}
                blurb={t('home-recognize.f-notes-blurb')}
                icon={ICONS.notes}
                onClick={() => pickSection('notes')}
              />
              <FunnelCard
                title={t('home-recognize.f-chords')}
                blurb={t('home-recognize.f-chords-blurb')}
                icon={ICONS.chords}
                onClick={() => pickSection('chords')}
              />
            </div>
          </>
        ) : (
          <>
            <button type="button" className="g-rec-back-link" onClick={() => setFunnel('section')}>
              ← {settings.section === 'notes' ? t('home-recognize.f-notes') : t('home-recognize.f-chords')}
            </button>
            <h3 className="g-rec-fq">{t('home-recognize.f-which')}</h3>
            <div className="g-rec-choices">
              {settings.section === 'notes' ? (
                <>
                  <FunnelCard
                    title={t('home-recognize.family-intervals')}
                    blurb={t('home-recognize.f-intervals-blurb')}
                    icon={ICONS.intervals}
                    onClick={() => pickFamily('intervals')}
                  />
                  <FunnelCard
                    title={t('home-recognize.family-scales')}
                    blurb={t('home-recognize.f-scales-blurb')}
                    icon={ICONS.scales}
                    onClick={() => pickFamily('scales')}
                  />
                </>
              ) : (
                <>
                  <FunnelCard
                    title={t('home-recognize.family-chords')}
                    blurb={t('home-recognize.f-types-blurb')}
                    icon={ICONS.types}
                    onClick={() => pickFamily('chords')}
                  />
                  <FunnelCard
                    title={t('home-recognize.family-progressions')}
                    blurb={t('home-recognize.f-prog-blurb')}
                    icon={ICONS.progressions}
                    onClick={() => pickFamily('progressions')}
                  />
                </>
              )}
            </div>
          </>
        )}
      </section>
    );
  }

  return (
    <section className="g-rec" ref={rootRef} aria-label={t('home-recognize.aria')} onKeyDown={onKeyDown}>
      <div className="g-rec-top">
        {!focus && (
          <button
            type="button"
            className="g-rec-crumb"
            onClick={() => {
              stopAll();
              clearTimers();
              setPhase('idle');
              setQuestion(null);
              setFunnel('family');
            }}
            aria-label={t('home-recognize.change-type')}
          >
            <span aria-hidden="true">←</span>
            <b>{t(settings.section === 'notes' ? 'home-recognize.crumb-notes' : 'home-recognize.crumb-chords')}</b>
            <span aria-hidden="true">·</span>
            {familyLabel(family)}
          </button>
        )}
        {presets.length > 0 && (
          <div className="chips g-rec-levels" role="group" aria-label={t('home-recognize.level')}>
            {presets.map((p) => (
              <button
                key={p.id}
                type="button"
                className="chip"
                aria-pressed={p.ids.length === ids.length && p.ids.every((i) => ids.includes(i))}
                onClick={() => setIds([...p.ids])}
              >
                {t(`home-recognize.preset-${p.id}`)}
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          className="btn ghost g-rec-settings-btn"
          aria-expanded={panelOpen}
          aria-controls="g-rec-panel"
          onClick={() => setPanelOpen((o) => !o)}
        >
          {t('home-recognize.settings')} <span aria-hidden="true">{panelOpen ? '−' : '+'}</span>
        </button>
      </div>

      <div className="g-rec-panelwrap" data-open={panelOpen}>
        <div className="g-rec-panelclip">
          <div className="g-rec-panel" id="g-rec-panel" inert={!panelOpen}>
            {!focus && presets.length > 0 && (
              <Field label={t('home-recognize.preset')}>
                <div className="chips" role="group" aria-label={t('home-recognize.presets')}>
                  {presets.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="chip"
                      aria-pressed={p.ids.length === ids.length && p.ids.every((i) => ids.includes(i))}
                      onClick={() => setIds([...p.ids])}
                    >
                      {t(`home-recognize.preset-${p.id}`)}
                    </button>
                  ))}
                </div>
              </Field>
            )}
            <Field label={t('home-recognize.included', { family: familyLabel(family), n: ids.length, m: allIds.length })}>
              <div className="chips" role="group" aria-label={t('home-recognize.included-aria', { family: familyLabel(family) })}>
                {allIds.map((id) => (
                  <button
                    key={id}
                    type="button"
                    className="chip"
                    aria-pressed={ids.includes(id)}
                    aria-disabled={ids.includes(id) && ids.length <= 2}
                    onClick={() => setIds(toggleId(ids, id, order))}
                  >
                    {answerName(i18n, family, id).main}
                  </button>
                ))}
              </div>
            </Field>
            <div className="g-rec-grid">
              {directionsFor(family).length > 0 && (
                <Field label={t('home-recognize.direction')}>
                  <Segmented
                    pill
                    label={t('home-recognize.direction')}
                    value={settings.direction}
                    onChange={(direction) => update({ direction })}
                    options={directionsFor(family).map((d) => ({ value: d, label: dirLabel(d) }))}
                  />
                </Field>
              )}
              <Field label={rootLabel}>
                <div className="g-rec-rootrow">
                  <Segmented
                    pill
                    label={rootLabel}
                    value={settings.rootMode}
                    onChange={(rootMode) => update({ rootMode })}
                    options={[
                      { value: 'random', label: t('home-recognize.random') },
                      { value: 'fixed', label: t('home-recognize.fixed') },
                    ]}
                  />
                  {settings.rootMode === 'fixed' && (
                    <select
                      className="g-rec-select"
                      aria-label={t('home-recognize.fixed-root', { label: rootLabel })}
                      value={settings.fixedPc}
                      onChange={(e) => update({ fixedPc: Number(e.target.value) })}
                    >
                      {COMMON_ROOTS.map((r, pc) => (
                        <option key={pc} value={pc}>
                          {fmt(r)}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </Field>
              {!slotMode && (
                <Field label={t('home-recognize.n-answers')}>
                  <Segmented
                    pill
                    label={t('home-recognize.n-answers')}
                    value={settings.choices}
                    onChange={(choices) => update({ choices })}
                    options={Array.from({ length: MAX_CHOICES - MIN_CHOICES + 1 }, (_, i) => ({
                      value: MIN_CHOICES + i,
                      label: String(MIN_CHOICES + i),
                    }))}
                  />
                </Field>
              )}
              <Field label={t('home-recognize.replay')}>
                <Segmented
                  pill
                  label={t('home-recognize.replay-allowed')}
                  value={settings.replay ? 'yes' : 'no'}
                  onChange={(v) => update({ replay: v === 'yes' })}
                  options={YES_NO(t('home-recognize.replay-unlimited'), t('home-recognize.replay-once'))}
                />
              </Field>
              {!slotMode && (
                <Field label={t('home-recognize.correction')}>
                  <Segmented
                    pill
                    label={t('home-recognize.feedback')}
                    value={settings.instant ? 'yes' : 'no'}
                    onChange={(v) => update({ instant: v === 'yes' })}
                    options={YES_NO(t('home-recognize.instant'), t('home-recognize.with-confirm'))}
                  />
                </Field>
              )}
              {family === 'progressions' && (
                <>
                  <Field label={t('home-recognize.cue')}>
                    <Segmented
                      pill
                      label={t('home-recognize.cue')}
                      value={settings.keyCue ? 'yes' : 'no'}
                      onChange={(v) => update({ keyCue: v === 'yes' })}
                      options={YES_NO(t('home-recognize.cue-first'), t('home-recognize.cue-none'))}
                    />
                  </Field>
                  <Field label={t('home-recognize.answer')}>
                    <Segmented
                      pill
                      label={t('home-recognize.answer-mode')}
                      value={settings.progInput}
                      onChange={(progInput) => update({ progInput })}
                      options={[
                        { value: 'choose', label: t('home-recognize.choose') },
                        { value: 'slots', label: t('home-recognize.slots') },
                      ]}
                    />
                  </Field>
                </>
              )}
              {family !== 'progressions' && (
                <Field label={t('home-recognize.live-board')}>
                  <Segmented
                    pill
                    label={t('home-recognize.visual-aid')}
                    value={settings.liveBoard ? 'yes' : 'no'}
                    onChange={(v) => update({ liveBoard: v === 'yes' })}
                    options={YES_NO(t('home-recognize.visible'), t('home-recognize.hidden'))}
                  />
                </Field>
              )}
            </div>
            <div className="g-rec-panelfoot">
              <button
                type="button"
                className="btn ghost"
                onClick={() => {
                  setStats(sanitizeStats(null));
                  saveJson(STATS_KEY, sanitizeStats(null));
                }}
              >
                {t('home-recognize.reset-stats')}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="g-rec-scorebar">
        <div className="g-rec-stat">
          <span className="g-rec-statlabel">{t('home-recognize.streak')}</span>
          <b className="g-rec-big" key={score.streak} data-streak={score.streak > 0}>
            {score.streak}
          </b>
        </div>
        <div className="g-rec-stat">
          <span className="g-rec-statlabel">{t('home-recognize.best')}</span>
          <b className="g-rec-mid">{Math.max(score.best, bests[family] ?? 0)}</b>
        </div>
        <div className="g-rec-stat">
          <span className="g-rec-statlabel">{t('home-recognize.success')}</span>
          <b className="g-rec-mid">{pct === null ? '–' : t('home-recognize.pct', { n: pct })}</b>
        </div>
        <div className="g-rec-hist" aria-hidden="true">
          {history.map((h) => (
            <i key={h.id} data-ok={h.ok} />
          ))}
        </div>
      </div>

      {!playable ? (
        <p className="g-rec-empty" role="status">
          {t(`home-recognize.empty-${family}`)}
        </p>
      ) : phase === 'idle' ? (
        <div className="g-rec-start">
          <p className="g-rec-prompt">{t(`home-recognize.prompt-${family}`)}</p>
          <button
            type="button"
            className="btn g-rec-startbtn"
            onClick={() => {
              next();
              setPanelOpen(false);
            }}
          >
            ▶ {t('home-recognize.start')}
          </button>
        </div>
      ) : question && plan ? (
        <>
          <div className="g-rec-flip" data-flipped={flipped} data-right={flipped ? lastRight : undefined}>
            <div className="g-rec-flipinner">
              <div className="g-rec-face g-rec-front" aria-hidden={flipped}>
                <div className="g-rec-facehead">
                  <p className="g-rec-prompt">{t(`home-recognize.prompt-${qFamily}`)}</p>
                  {tag && <span className="g-rec-tag">{tag}</span>}
                  {question.kind === 'progression' && (
                    <span className="g-rec-key">
                      {t('home-recognize.key-label')} <b>{fmt(question.keyRoot)}</b> {modeWord(i18n, question.keyMode)}
                    </span>
                  )}
                </div>
                <div className="g-rec-listen">
                  <button
                    type="button"
                    className="g-rec-play"
                    data-playing={listening}
                    onClick={onPlayClick}
                    disabled={!listening && !replayAllowed}
                    aria-label={t(
                      listening ? 'home-recognize.stop-sound' : replayAllowed ? 'home-recognize.replay-btn' : 'home-recognize.replay-off',
                    )}
                  >
                    <span className="g-rec-ring" aria-hidden="true" />
                    <span className="g-rec-ring r2" aria-hidden="true" />
                    <span className="g-rec-playicon" aria-hidden="true">
                      {listening ? '■' : '▶'}
                    </span>
                  </button>
                  <div className="g-rec-dots" aria-hidden="true">
                    {units.map((u, i) => (
                      <i
                        key={i}
                        data-cue={u.cue}
                        data-state={listening && step === u.event ? 'on' : step >= u.event && listening ? 'done' : 'idle'}
                        style={{ ['--i' as string]: i }}
                      />
                    ))}
                  </div>
                  <p className="g-rec-caption">
                    {t(
                      listening ? 'home-recognize.listening' : replayAllowed ? 'home-recognize.replay-r' : 'home-recognize.replay-off-long',
                    )}
                  </p>
                </div>
                {settings.liveBoard && hasBoard && (
                  <div className="g-rec-board">
                    <Fretboard marks={boardMarks(question, 'live')} maxFret={maxFret} ariaLabel={t('home-recognize.board-aria')} />
                  </div>
                )}
              </div>

              <div className="g-rec-face g-rec-back" aria-hidden={!flipped}>
                {flipped && (
                  <Reveal
                    q={question}
                    fmt={fmt}
                    notation={notation}
                    right={lastRight}
                    streak={score.streak}
                    litSlot={listening ? (plan.events[step]?.slot ?? null) : null}
                    listening={listening}
                    onPlay={onPlayClick}
                  />
                )}
              </div>
            </div>
          </div>

          {slotMode && question.kind === 'progression' ? (
            <div className="g-rec-slotzone">
              <div className="g-rec-slots" role="group" aria-label={t('home-recognize.degrees')}>
                {question.romans.map((r, i) => {
                  const state = phase === 'answered' ? (slotResult[i] ? 'ok' : 'ko') : i === activeSlot ? 'active' : undefined;
                  const lit = listening && plan.events[step]?.slot === i;
                  return (
                    <button
                      key={i}
                      type="button"
                      className="g-rec-slot"
                      data-state={state}
                      data-lit={lit}
                      disabled={phase !== 'asking'}
                      aria-label={
                        slots[i]
                          ? t('home-recognize.slot-filled', { n: i + 1, v: slots[i]! })
                          : t('home-recognize.slot-empty', { n: i + 1 })
                      }
                      onClick={() => setActiveSlot(i)}
                    >
                      <span className="g-rec-slotn">{i + 1}</span>
                      <span className="g-rec-slotv">{slots[i] ?? '?'}</span>
                      {phase === 'answered' && !slotResult[i] && <span className="g-rec-slotfix">{r}</span>}
                    </button>
                  );
                })}
              </div>
              {phase === 'asking' && (
                <div className="g-rec-palette" role="group" aria-label={t('home-recognize.romans')}>
                  {palette.map((r) => (
                    <button key={r} type="button" className="g-rec-roman" onClick={() => pickDegree(r)}>
                      {r}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="g-rec-answers" role="group" aria-label={t('home-recognize.answers')} data-count={choices.length}>
              {choices.map((id, i) => {
                const name = answerName(i18n, qFamily, id);
                const state = phase !== 'answered' ? undefined : id === question.key ? 'ok' : id === chosen ? 'ko' : 'dim';
                return (
                  <button
                    key={id}
                    type="button"
                    className="g-rec-pill"
                    data-state={state}
                    aria-pressed={phase === 'asking' && !settings.instant ? selected === id : undefined}
                    disabled={phase === 'answered'}
                    style={{ ['--i' as string]: i }}
                    onClick={() => answer(id)}
                  >
                    <span className="g-rec-pillkey" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className="g-rec-pillmain">{name.main}</span>
                    {name.sub && <span className="g-rec-pillsub">{name.sub}</span>}
                    {state === 'ko' && (
                      <span className="g-rec-pillmark" aria-hidden="true">
                        ✕
                      </span>
                    )}
                    {state === 'ok' && (
                      <span className="g-rec-pillmark" aria-hidden="true">
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {(phase === 'answered' || (phase === 'asking' && (!settings.instant || slotMode))) && (
            <GameActions
              primary={
                phase === 'answered'
                  ? { label: t('home-recognize.next'), onClick: next, ref: nextRef }
                  : {
                      label: t('home-recognize.validate'),
                      onClick: validate,
                      disabled: slotMode ? slots.every((x) => x === null) : selected === null,
                    }
              }
            />
          )}
          <p className="g-rec-status" role="status" aria-live="polite">
            {announce}
          </p>
        </>
      ) : null}
    </section>
  );
}

const CONFETTI = Array.from({ length: 26 }, (_, i) => ({
  x: ((i * 37) % 100) - 50,
  r: ((i * 53) % 360) - 180,
  d: 0.9 + ((i * 17) % 10) / 10,
  w: (i * 7) % 9,
  c: i % 4,
}));

function Verdict({ right, streak }: { right: boolean; streak: number }) {
  const { t } = useI18n();
  return (
    <div className="g-rec-verdict" data-right={right}>
      {right && (
        <div className="g-rec-confetti" aria-hidden="true">
          {CONFETTI.map((p, i) => (
            <i
              key={i}
              data-c={p.c}
              style={{
                ['--x' as string]: `${p.x * 5}px`,
                ['--r' as string]: `${p.r * 3}deg`,
                ['--d' as string]: `${p.d}s`,
                ['--w' as string]: `${p.w * 40}ms`,
              }}
            />
          ))}
        </div>
      )}
      <span className="g-rec-verdict-mark" aria-hidden="true">
        {right ? '✓' : '✕'}
      </span>
      <b>
        {t(
          right
            ? streak >= 5
              ? 'home-recognize.v-bravo'
              : streak >= 3
                ? 'home-recognize.v-fire'
                : 'home-recognize.v-right'
            : 'home-recognize.v-wrong',
        )}
      </b>
      {right && streak >= 2 && <span className="g-rec-verdict-streak">{t('home-recognize.in-a-row', { n: streak })}</span>}
    </div>
  );
}

function Reveal({
  right,
  streak,
  q,
  fmt,
  notation,
  litSlot,
  listening,
  onPlay,
}: {
  right: boolean;
  streak: number;
  q: Question;
  fmt: (n: Note) => string;
  notation: 'fr' | 'en';
  litSlot: number | null;
  listening: boolean;
  onPlay: () => void;
}) {
  const i18n = useI18n();
  const { t, tp, locale } = i18n;
  const replay = (
    <button type="button" className="btn ghost g-rec-replay" onClick={onPlay}>
      {listening ? t('home-recognize.rev-stop') : t('home-recognize.rev-replay')}
    </button>
  );
  if (q.kind === 'progression') {
    const prog = progressionById(q.progId);
    return (
      <div className="g-rec-reveal">
        <Verdict right={right} streak={streak} />
        <div className="g-rec-revhead">
          <h3 className="g-rec-title">{prog.name}</h3>
          <span className="g-rec-sub">
            {t('home-recognize.rev-in')} {fmt(q.keyRoot)} {modeWord(i18n, q.keyMode)}
          </span>
          {replay}
        </div>
        <ol className="g-rec-cards">
          {q.chords.map((c, i) => (
            <li key={i} className="g-rec-card" data-fn={c.fn} data-lit={litSlot === i} style={{ ['--i' as string]: i }}>
              <b className="g-rec-roman-big">{c.roman}</b>
              <span className="g-rec-chordname">{chordSymbol(c.root, CHORD_TYPES[c.type], notation)}</span>
              <span className="g-rec-fn">{t(`home-recognize.fn-${c.fn}`)}</span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  const title =
    q.kind === 'interval'
      ? intervalNameL(locale, lessonById(q.lessonId).interval)
      : q.kind === 'scale'
        ? t('home-recognize.rev-scale', { name: scaleName(locale, q.scaleId), root: fmt(q.root) })
        : `${chordSymbol(q.root, CHORD_TYPES[q.type], notation)} · ${chordTypeName(locale, CHORD_TYPES[q.type])}`;
  const lesson = q.kind === 'interval' ? lessonById(q.lessonId) : null;
  const notes: { name: Note; degree?: string }[] =
    q.kind === 'interval'
      ? q.names.map((n) => ({ name: n }))
      : q.kind === 'scale'
        ? q.names.map((n, i) => ({ name: n, degree: q.degrees[i] }))
        : q.names.map((n, i) => ({ name: n, degree: q.degrees[i] }));
  return (
    <div className="g-rec-reveal">
      <Verdict right={right} streak={streak} />
      <div className="g-rec-revhead">
        <h3 className="g-rec-title">{title}</h3>
        {lesson && <span className="g-rec-sub">{tp('home-recognize.semitones', lesson.interval.semitones)}</span>}
        {q.kind === 'scale' && (
          <span className="g-rec-sub">{t(q.mode === 'up' ? 'home-recognize.scale-up' : 'home-recognize.scale-down')}</span>
        )}
        {replay}
      </div>
      <ol className="g-rec-notes">
        {notes.map((n, i) => (
          <li key={i} className="g-rec-note" style={{ ['--i' as string]: i }} data-root={i === 0 && q.kind !== 'chord' ? true : undefined}>
            <b>{fmt(n.name)}</b>
            {n.degree && <small>{n.degree}</small>}
          </li>
        ))}
      </ol>
    </div>
  );
}
