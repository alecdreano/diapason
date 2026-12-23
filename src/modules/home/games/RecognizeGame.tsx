import { useEmbed } from './kit/embed';
import { type KeyboardEvent, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './recognize.css';
import { GameActions } from './GameActions';
import { IntervalWheel } from './IntervalWheel';
import { RecognizeSettingsScreen } from './RecognizeSettingsScreen';
import { type StatMap, recordStat } from '@/app/adaptive';
import { usePreferences } from '@/app/preferences';
import { loadJson, saveJson } from '@/app/storage';
import { playChord, playNote, stopAll, onStopAll } from '@/audio/engine';
import { lessonById } from '@/data/intervalLessons';
import { type I18n, useI18n } from '@/i18n';
import { chordTypeName, intervalNameL, scaleName } from '@/i18n/names';
import { type FretMark, Fretboard } from '@/ui/Fretboard';
import { CHORD_TYPES, type ChordTypeId, type Note, type ScaleId, chordSymbol, formatNote, pitchClass } from '@/theory';
import {
  type Direction,
  type Family,
  type Plan,
  type Question,
  type RecognizeSettings,
  type Score,
  type Stats,
  RECOGNIZE_BEST_KEY,
  focusSettings,
  lockFocus,
  settingsKeyFor,
  applyResult,
  buildChoices,
  canonicalOrder,
  checkDegrees,
  degreePalette,
  drawQuestion,
  emptyScore,
  familyOf,
  isPlayable,
  planFor,
  poolOf,
  progressionById,
  sanitizeSettings,
  sanitizeStats,
  successPercent,
} from './recognizeLogic';

const STATS_KEY = 'game.recognize.stats';
const BEST_KEY = RECOGNIZE_BEST_KEY;

type Phase = 'idle' | 'asking' | 'answered';

const chordModeKey = (mode: string) => (mode === 'up' ? 'tag-arp-up' : mode === 'down' ? 'tag-arp-down' : 'tag-block');

const modeWord = (i: I18n, mode: string) => i.t(mode === 'major' ? 'home-recognize.major' : 'home-recognize.minor');

/** Nom complet d'une réponse possible. */
export function answerName(i: I18n, family: Family, id: string): { main: string; sub?: string } {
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

/** Abréviations des gammes sur la roue (identiques en français et en anglais). */
const SCALE_SHORT: Record<ScaleId, string> = {
  major: 'Maj',
  naturalMinor: 'min',
  pentatonicMajor: 'Pent M',
  pentatonicMinor: 'Pent m',
  blues: 'Blues',
  dorian: 'Dor',
  phrygian: 'Phr',
  lydian: 'Lyd',
  mixolydian: 'Mix',
  locrian: 'Loc',
  harmonicMinor: 'Harm',
};

/** Texte court d'une case de la roue : 3m, Dor, maj7… */
function wheelShort(family: Family, id: string, nm: { main: string; sub?: string }): string {
  if (family === 'scales') return SCALE_SHORT[id as ScaleId] ?? nm.main;
  if (family === 'chords') return nm.sub ?? 'Maj';
  return nm.sub ?? id;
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
      <path d="M6 14 H90 M6 32 H90 M6 50 H90" className="s" />
      <circle cx="22" cy="50" r="7" />
      <circle cx="70" cy="14" r="7" />
    </>,
  ),
  scales: icon(
    <>
      <path d="M6 14 H90 M6 32 H90 M6 50 H90" className="s" />
      <path d="M28 8 V56 M51 8 V56 M74 8 V56" className="s" />
      <circle cx="16" cy="50" r="5" />
      <circle cx="40" cy="50" r="5" />
      <circle cx="40" cy="32" r="5" />
      <circle cx="62" cy="32" r="5" />
      <circle cx="62" cy="14" r="5" />
    </>,
  ),
  types: icon(
    <>
      <path d="M24 8 V56 M40 8 V56 M56 8 V56 M72 8 V56" className="s" />
      <path d="M24 8 H72 M24 24 H72 M24 40 H72 M24 56 H72" className="s" />
      <circle cx="48" cy="16" r="5.5" />
      <circle cx="32" cy="32" r="5.5" />
      <circle cx="64" cy="48" r="5.5" />
    </>,
  ),
  progressions: icon(
    <>
      <path d="M4 52 H92" className="s" />
      <text x="6" y="40" fontSize="30" stroke="none" style={{ font: '400 30px var(--font-display)' }}>
        I
      </text>
      <text x="31" y="40" fontSize="30" stroke="none" style={{ font: '400 30px var(--font-display)' }}>
        IV
      </text>
      <text x="70" y="40" fontSize="30" stroke="none" style={{ font: '400 30px var(--font-display)' }}>
        V
      </text>
      <path d="M8 8 H80 M74 2 L82 8 L74 14" className="s" />
    </>,
  ),
};

function FunnelCard({ title, blurb, icon, onClick }: { title: string; blurb: string; icon: ReactNode; onClick: () => void }) {
  return (
    <button type="button" className="g-rec-opt" onClick={onClick}>
      <span className="g-rec-opt-icon">{icon}</span>
      <span className="g-rec-opt-text">
        <b>{title}</b>
        <span className="g-rec-opt-blurb">{blurb}</span>
      </span>
    </button>
  );
}

const FAMILIES: readonly Family[] = ['intervals', 'scales', 'chords', 'progressions'];

/** `sub` : famille à ouvrir directement (raccourci de l'accueil, adresse #/jouer/recognize/<famille>) ; sans lui, l'écran de choix. */
export function RecognizeGame({ focus, sub }: { focus?: Family; sub?: string } = {}) {
  const embed = useEmbed();
  const i18n = useI18n();
  const { t } = i18n;
  const settingsKey = settingsKeyFor(focus);
  const { fmt, notation, level } = usePreferences();
  const start = !focus && FAMILIES.includes(sub as Family) ? (sub as Family) : undefined;
  const [settings, setSettings] = useState<RecognizeSettings>(() => {
    const base = focus
      ? focusSettings(loadJson<unknown>(settingsKey, null), focus, level)
      : sanitizeSettings(loadJson(settingsKey, {}), level);
    if (!start) return base;
    const pick =
      start === 'intervals' || start === 'scales'
        ? { section: 'notes' as const, noteFamily: start }
        : { section: 'chords' as const, chordFamily: start };
    return sanitizeSettings({ ...base, ...pick }, level);
  });
  const [stats, setStats] = useState<Stats>(() => sanitizeStats(loadJson(STATS_KEY, {})));
  const [bests, setBests] = useState<Record<string, number>>(() => {
    const raw = loadJson<unknown>(BEST_KEY, {});
    return raw && typeof raw === 'object' ? (raw as Record<string, number>) : {};
  });
  const [scores, setScores] = useState<Partial<Record<Family, Score>>>({});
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
  // Entrée directe : un seul écran de choix (Intervalles, Gammes, Accords, Degrés), puis le jeu.
  const [funnel, setFunnel] = useState<'pick' | 'play'>(focus || start ? 'play' : 'pick');
  const autoStart = useRef(!!start); // ouvert par un raccourci : la première question démarre tout de suite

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
  // Intervalles : un appui sur la roue envoie la réponse, sans validation.
  const instantNow = settings.instant || family !== 'progressions'; // les roues (intervalles, gammes, accords) envoient la réponse d'un appui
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

  // Après un choix dans l'entrée, la première question démarre tout de suite (le geste de l'utilisateur débloque le son).
  useEffect(() => {
    if (funnel === 'play' && autoStart.current) {
      autoStart.current = false;
      next();
    }
  }, [funnel, next]);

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
    embed?.report(right); // séance guidée : compte la manche
    setScores((m) => ({ ...m, [fam]: updated }));
    if (updated.best > (bests[fam] ?? 0)) {
      const b = { ...bests, [fam]: updated.best };
      setBests(b);
      saveJson(BEST_KEY, b);
    }
    setChosen(given);
    setLastRight(right);
    setSlotResult(perSlot);
    setPhase('answered');
    const solution = solutionText(question, notation, i18n);
    setAnnounce(t(right ? 'home-recognize.announce-ok' : 'home-recognize.announce-ko', { solution }));
  };

  const answer = (id: string) => {
    if (!question || phase !== 'asking') return;
    if (!instantNow) {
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
    if (phase === 'asking' && /^[1-9]$/.test(e.key) && !slotMode) {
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
  // Réglages « à la carte » : tout se règle ici, quel que soit le niveau ; « Selon mon niveau » revient aux options du niveau.
  const ids = poolOf(settings);
  const allIds = canonicalOrder(family);
  const setIds = (list: string[]) =>
    update(
      family === 'intervals'
        ? { intervals: list, custom: true }
        : family === 'scales'
          ? { scales: list as ScaleId[], custom: true }
          : family === 'chords'
            ? { chordTypes: list as ChordTypeId[], custom: true }
            : { progressions: list, custom: true },
    );
  const setFamily = (f: Family) =>
    update(f === 'intervals' || f === 'scales' ? { section: 'notes', noteFamily: f } : { section: 'chords', chordFamily: f });
  const palette = useMemo(() => (question?.kind === 'progression' ? degreePalette(question.keyMode) : []), [question]);
  const familyLabel = (f: Family) =>
    t(f === 'progressions' ? 'home-recognize.f4-degrees' : f === 'chords' ? 'home-recognize.f4-chords' : `home-recognize.family-${f}`);
  const rootLabel = t(
    family === 'progressions' ? 'home-recognize.root-key' : family === 'chords' ? 'home-recognize.root-chord' : 'home-recognize.root-start',
  );
  const dirLabel = (d: Direction) =>
    d === 'mixed'
      ? t(family === 'intervals' ? 'home-recognize.dir-all' : 'home-recognize.dir-mixed')
      : d === 'both'
        ? t(family === 'chords' ? 'home-recognize.chord-dir-both' : 'home-recognize.dir-both')
        : family === 'chords'
          ? t(`home-recognize.chord-dir-${d}`)
          : t(`home-recognize.dir-${d}`);

  if (funnel !== 'play') {
    const pickFamily = (f: Family) => {
      autoStart.current = true; // la carte touchée est le geste qui débloque le son : la première question démarre tout de suite
      setFamily(f);
      setFunnel('play');
    };
    return (
      <section className="g-rec g-rec-funnel" aria-label={t('home-recognize.aria')}>
        <h3 className="g-rec-fq">{t('home-recognize.f-what')}</h3>
        <div className="g-rec-opts">
          <FunnelCard
            title={t('home-recognize.f4-intervals')}
            blurb={t('home-recognize.f-intervals-blurb')}
            icon={ICONS.intervals}
            onClick={() => pickFamily('intervals')}
          />
          <FunnelCard
            title={t('home-recognize.f4-scales')}
            blurb={t('home-recognize.f-scales-blurb')}
            icon={ICONS.scales}
            onClick={() => pickFamily('scales')}
          />
          <FunnelCard
            title={t('home-recognize.f4-chords')}
            blurb={t('home-recognize.f-types-blurb')}
            icon={ICONS.types}
            onClick={() => pickFamily('chords')}
          />
          <FunnelCard
            title={t('home-recognize.f4-degrees')}
            blurb={t('home-recognize.f-prog-blurb')}
            icon={ICONS.progressions}
            onClick={() => pickFamily('progressions')}
          />
        </div>
      </section>
    );
  }

  /** Résultat affiché au centre de la roue après la réponse, et ligne de notes / d'accords dessous. */
  const result =
    question?.kind === 'interval'
      ? {
          main: intervalNameL(i18n.locale, lessonById(question.lessonId).interval),
          sub: '', // le nombre de demi-tons n'est pas affiché : le nom suffit
        }
      : question?.kind === 'scale'
        ? { main: scaleName(i18n.locale, question.scaleId), sub: `${t('home-recognize.rev-in')} ${fmt(question.root)}` }
        : question?.kind === 'chord'
          ? {
              main: chordSymbol(question.root, CHORD_TYPES[question.type], notation),
              sub: chordTypeName(i18n.locale, CHORD_TYPES[question.type]),
            }
          : question?.kind === 'progression'
            ? { main: progressionById(question.progId).name, sub: `${fmt(question.keyRoot)} ${modeWord(i18n, question.keyMode)}` }
            : { main: '', sub: '' };
  const detail =
    question?.kind === 'scale' || question?.kind === 'chord'
      ? question.names.map((n) => fmt(n)).join(' · ')
      : question?.kind === 'progression'
        ? question.chords.map((c) => chordSymbol(c.root, CHORD_TYPES[c.type], notation)).join(' › ')
        : '';

  if (panelOpen) {
    return (
      <RecognizeSettingsScreen
        family={family}
        settings={settings}
        update={update}
        ids={ids}
        allIds={allIds}
        setIds={setIds}
        slotMode={slotMode}
        dirLabel={dirLabel}
        nameOf={(id) => answerName(i18n, family, id).main}
        rootLabel={rootLabel}
        onReset={() => {
          setStats(sanitizeStats(null));
          saveJson(STATS_KEY, sanitizeStats(null));
        }}
        onDone={() => setPanelOpen(false)}
      />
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
              setFunnel('pick');
            }}
            aria-label={t('home-recognize.change-type')}
          >
            <span aria-hidden="true">←</span>
            <b>{familyLabel(family)}</b>
          </button>
        )}
        {
          <button
            type="button"
            className="btn ghost g-rec-settings-btn"
            onClick={() => {
              stopAll();
              setPanelOpen(true);
            }}
          >
            {t('home-recognize.settings')}
          </button>
        }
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
      ) : question && plan && question.kind !== 'progression' ? (
        <>
          {/* Plus de question écrite : la roue et son bouton d'écoute suffisent (la consigne reste lue par les lecteurs d'écran) */}
          <IntervalWheel
            label={t(`home-recognize.prompt-${qFamily}`)}
            items={choices.map((id) => {
              const nm = answerName(i18n, qFamily, id);
              return { id, short: wheelShort(qFamily, id, nm), name: nm.main };
            })}
            stateOf={(id) => (phase !== 'answered' ? undefined : id === question.key ? 'ok' : id === chosen ? 'ko' : 'dim')}
            onPick={answer}
            disabled={phase !== 'asking'}
            center={
              phase === 'answered' ? (
                <>
                  <span className="rw-mark" data-right={lastRight} aria-hidden="true">
                    {lastRight ? '✓' : '✕'}
                  </span>
                  <b className="rw-answer">{result.main}</b>
                  {result.sub && <span className="rw-answer-sub">{result.sub}</span>}
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="rw-play"
                    data-playing={listening}
                    onClick={onPlayClick}
                    disabled={!listening && !replayAllowed}
                    aria-label={t(
                      listening ? 'home-recognize.stop-sound' : replayAllowed ? 'home-recognize.replay-btn' : 'home-recognize.replay-off',
                    )}
                  >
                    <span aria-hidden="true">{listening ? '■' : '▶'}</span>
                  </button>
                  <p className={tag ? 'rw-caption rw-dir' : 'rw-caption'}>
                    {tag ??
                      t(
                        listening
                          ? 'home-recognize.listening'
                          : replayAllowed
                            ? 'home-recognize.replay-r'
                            : 'home-recognize.replay-off-long',
                      )}
                  </p>
                </>
              )
            }
          />
          {phase === 'answered' && detail && <p className="rw-notes">{detail}</p>}
          {phase === 'answered' && (
            <GameActions primary={{ label: t('home-recognize.next'), onClick: next, ref: nextRef }}>
              <button type="button" className="btn ghost" onClick={onPlayClick}>
                {listening ? t('home-recognize.rev-stop') : t('home-recognize.rev-replay')}
              </button>
            </GameActions>
          )}
          <p className="g-rec-status" role="status" aria-live="polite">
            {announce}
          </p>
        </>
      ) : question && plan && question.kind === 'progression' && slotMode ? (
        <>
          <div className="g-rec-slots" role="group" aria-label={t('home-recognize.prompt-progressions')}>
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
                    slots[i] ? t('home-recognize.slot-filled', { n: i + 1, v: slots[i]! }) : t('home-recognize.slot-empty', { n: i + 1 })
                  }
                  onClick={() => setActiveSlot(i)}
                >
                  <span className="g-rec-slotn">{i + 1}</span>
                  <span className="g-rec-slotv">{slots[i] ?? '?'}</span>
                  {phase === 'answered' && !slotResult[i] && <span className="g-rec-slotfix">{r}</span>}
                  {phase === 'answered' && question.chords[i] && (
                    <span className="g-rec-slotch">
                      {chordSymbol(question.chords[i]!.root, CHORD_TYPES[question.chords[i]!.type], notation)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <IntervalWheel
            label={t('home-recognize.romans')}
            items={palette.map((r) => ({ id: r, short: r, name: '' }))}
            stateOf={() => undefined}
            onPick={pickDegree}
            disabled={phase !== 'asking'}
            center={
              phase === 'answered' ? (
                <>
                  <span className="rw-mark" data-right={lastRight} aria-hidden="true">
                    {lastRight ? '✓' : '✕'}
                  </span>
                  <b className="rw-answer">{result.main}</b>
                  {result.sub && <span className="rw-answer-sub">{result.sub}</span>}
                  <button type="button" className="rw-replay" onClick={onPlayClick}>
                    {listening ? t('home-recognize.rev-stop') : t('home-recognize.rev-replay')}
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="rw-play"
                    data-playing={listening}
                    onClick={onPlayClick}
                    disabled={!listening && !replayAllowed}
                    aria-label={t(
                      listening ? 'home-recognize.stop-sound' : replayAllowed ? 'home-recognize.replay-btn' : 'home-recognize.replay-off',
                    )}
                  >
                    <span aria-hidden="true">{listening ? '■' : '▶'}</span>
                  </button>
                  <p className="rw-caption rw-dir">
                    {fmt(question.keyRoot)} {modeWord(i18n, question.keyMode)}
                  </p>
                </>
              )
            }
          />
          <GameActions
            primary={
              phase === 'answered'
                ? { label: t('home-recognize.next'), onClick: next, ref: nextRef }
                : { label: t('home-recognize.validate'), onClick: validate, disabled: slots.some((x) => x === null) }
            }
          />
          <p className="g-rec-status" role="status" aria-live="polite">
            {announce}
          </p>
        </>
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
                    aria-pressed={phase === 'asking' && !instantNow ? selected === id : undefined}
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

          {(phase === 'answered' || (phase === 'asking' && (!instantNow || slotMode))) && (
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
