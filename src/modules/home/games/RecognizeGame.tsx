import { type KeyboardEvent, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './recognize.css';
import { GameActions } from './GameActions';
import { type StatMap, recordStat } from '@/app/adaptive';
import { usePreferences } from '@/app/preferences';
import { loadJson, saveJson } from '@/app/storage';
import { playChord, playNote, stopAll, onStopAll } from '@/audio/engine';
import { lessonById } from '@/data/intervalLessons';
import { Segmented } from '@/ui/Controls';
import { type FretMark, Fretboard } from '@/ui/Fretboard';
import {
  CHORD_TYPES,
  COMMON_ROOTS,
  SCALES,
  type ChordTypeId,
  type Note,
  type ScaleId,
  chordSymbol,
  formatNote,
  intervalNameFr,
  pitchClass,
} from '@/theory';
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

const FAMILY_LABEL: Record<Family, string> = {
  intervals: 'Intervalles',
  scales: 'Gammes',
  chords: 'Types d’accords',
  progressions: 'Progressions',
};
const PROMPT: Record<Family, string> = {
  intervals: 'Quel intervalle entends-tu ?',
  scales: 'Quelle gamme entends-tu ?',
  chords: 'Quel type d’accord entends-tu ?',
  progressions: 'Quelle progression entends-tu ?',
};
const FN_LABEL = { tonic: 'repos', subdominant: 'mouvement', dominant: 'tension' } as const;
const MODE_TAG: Record<string, string> = {
  up: 'montant',
  down: 'descendant',
  together: 'ensemble',
};

const chordModeTag = (mode: string) => (mode === 'up' ? 'arpégé ↑' : mode === 'down' ? 'arpégé ↓' : 'plaqué');

/** Nom complet d'une réponse possible. */
function answerName(family: Family, id: string): { main: string; sub?: string } {
  switch (family) {
    case 'intervals': {
      const l = lessonById(id);
      return { main: intervalNameFr(l.interval), sub: l.short };
    }
    case 'scales':
      return { main: SCALES[id as ScaleId].name };
    case 'chords': {
      const t = CHORD_TYPES[id as ChordTypeId];
      return { main: t.name, sub: t.suffix || undefined };
    }
    case 'progressions':
      return { main: progressionById(id).name, sub: progressionById(id).mode === 'major' ? 'majeur' : 'mineur' };
  }
}

const noteLabel = (n: Note, notation: 'fr' | 'en') => formatNote(n, notation);

/** Texte lu par les lecteurs d'écran pour la solution. */
function solutionText(q: Question, notation: 'fr' | 'en'): string {
  switch (q.kind) {
    case 'interval': {
      const l = lessonById(q.lessonId);
      return `${intervalNameFr(l.interval)}, ${l.interval.semitones} demi-tons, de ${noteLabel(q.names[0]!, notation)} à ${noteLabel(q.names[1]!, notation)}`;
    }
    case 'scale':
      return `${SCALES[q.scaleId].name} de ${noteLabel(q.root, notation)} : ${q.names.map((n) => noteLabel(n, notation)).join(', ')}`;
    case 'chord':
      return `${chordSymbol(q.root, CHORD_TYPES[q.type], notation)}, accord ${CHORD_TYPES[q.type].name}`;
    case 'progression':
      return `${progressionById(q.progId).name} en ${noteLabel(q.keyRoot, notation)} ${q.keyMode === 'major' ? 'majeur' : 'mineur'} : ${q.chords
        .map((c) => chordSymbol(c.root, CHORD_TYPES[c.type], notation))
        .join(', ')}`;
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

const YES_NO = (yes = 'Oui', no = 'Non') => [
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
  const settingsKey = settingsKeyFor(focus);
  const { fmt, notation, expert } = usePreferences();
  const [settings, setSettings] = useState<RecognizeSettings>(() =>
    focus ? focusSettings(loadJson<unknown>(settingsKey, null), focus, expert) : sanitizeSettings(loadJson(settingsKey, {}), expert),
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
  useEffect(() => setSettings((s) => lockFocus(sanitizeSettings(s, expert), focus)), [expert, focus]);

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
    const solution = solutionText(question, notation);
    setAnnounce(right ? `Bonne réponse : ${solution}.` : `Raté. C’était : ${solution}.`);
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

  const update = (patch: Partial<RecognizeSettings>) => setSettings((s) => lockFocus(sanitizeSettings({ ...s, ...patch }, expert), focus));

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
        ? chordModeTag(question.mode)
        : question
          ? (MODE_TAG[question.mode] ?? null)
          : null;
  const pct = successPercent(score);
  const presets = presetsFor(family, expert);
  const ids = poolOf(settings);
  const allIds = allowedIds(family, expert);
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
  const rootLabel = family === 'progressions' ? 'Tonalité' : family === 'chords' ? 'Fondamentale' : 'Note de départ';
  const dirLabel = (d: Direction) =>
    d === 'mixed'
      ? 'Mélangé'
      : family === 'chords'
        ? d === 'up'
          ? 'Arpégé ↑'
          : d === 'down'
            ? 'Arpégé ↓'
            : 'Plaqué'
        : d === 'up'
          ? 'Montant'
          : d === 'down'
            ? 'Descendant'
            : 'Harmonique';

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
      <section className="g-rec g-rec-funnel" aria-label="Reconnaître à l’oreille">
        {funnel === 'section' ? (
          <>
            <h3 className="g-rec-fq">Que veux-tu reconnaître ?</h3>
            <div className="g-rec-choices">
              <FunnelCard title="Des notes" blurb="Intervalles, gammes" icon={ICONS.notes} onClick={() => pickSection('notes')} />
              <FunnelCard
                title="Des accords"
                blurb="Types d’accords, progressions"
                icon={ICONS.chords}
                onClick={() => pickSection('chords')}
              />
            </div>
          </>
        ) : (
          <>
            <button type="button" className="g-rec-back-link" onClick={() => setFunnel('section')}>
              ← {settings.section === 'notes' ? 'Des notes' : 'Des accords'}
            </button>
            <h3 className="g-rec-fq">Lequel ?</h3>
            <div className="g-rec-choices">
              {settings.section === 'notes' ? (
                <>
                  <FunnelCard
                    title="Intervalles"
                    blurb="L’écart entre deux notes"
                    icon={ICONS.intervals}
                    onClick={() => pickFamily('intervals')}
                  />
                  <FunnelCard
                    title="Gammes"
                    blurb="Majeure, mineure, pentatonique…"
                    icon={ICONS.scales}
                    onClick={() => pickFamily('scales')}
                  />
                </>
              ) : (
                <>
                  <FunnelCard
                    title="Types d’accords"
                    blurb="Majeur, mineur, septième…"
                    icon={ICONS.types}
                    onClick={() => pickFamily('chords')}
                  />
                  <FunnelCard
                    title="Progressions"
                    blurb="Les degrés d’une grille"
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
    <section className="g-rec" ref={rootRef} aria-label="Reconnaître à l’oreille" onKeyDown={onKeyDown}>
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
            aria-label="Changer de type d’exercice"
          >
            <span aria-hidden="true">←</span>
            <b>{settings.section === 'notes' ? 'Notes' : 'Accords'}</b>
            <span aria-hidden="true">·</span>
            {FAMILY_LABEL[family]}
          </button>
        )}
        {presets.length > 0 && (
          <div className="chips g-rec-levels" role="group" aria-label="Niveau">
            {presets.map((p) => (
              <button
                key={p.id}
                type="button"
                className="chip"
                aria-pressed={p.ids.length === ids.length && p.ids.every((i) => ids.includes(i))}
                onClick={() => setIds([...p.ids])}
              >
                {p.label}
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
          Réglages <span aria-hidden="true">{panelOpen ? '−' : '+'}</span>
        </button>
      </div>

      <div className="g-rec-panelwrap" data-open={panelOpen}>
        <div className="g-rec-panelclip">
          <div className="g-rec-panel" id="g-rec-panel" inert={!panelOpen}>
            {!focus && presets.length > 0 && (
              <Field label="Préréglage">
                <div className="chips" role="group" aria-label="Préréglages">
                  {presets.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="chip"
                      aria-pressed={p.ids.length === ids.length && p.ids.every((i) => ids.includes(i))}
                      onClick={() => setIds([...p.ids])}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </Field>
            )}
            <Field label={`${FAMILY_LABEL[family]} inclus (${ids.length} sur ${allIds.length}, 2 minimum)`}>
              <div className="chips" role="group" aria-label={`${FAMILY_LABEL[family]} inclus`}>
                {allIds.map((id) => (
                  <button
                    key={id}
                    type="button"
                    className="chip"
                    aria-pressed={ids.includes(id)}
                    aria-disabled={ids.includes(id) && ids.length <= 2}
                    onClick={() => setIds(toggleId(ids, id, order))}
                  >
                    {answerName(family, id).main}
                  </button>
                ))}
              </div>
            </Field>
            <div className="g-rec-grid">
              {directionsFor(family).length > 0 && (
                <Field label="Sens">
                  <Segmented
                    label="Sens"
                    value={settings.direction}
                    onChange={(direction) => update({ direction })}
                    options={directionsFor(family).map((d) => ({ value: d, label: dirLabel(d) }))}
                  />
                </Field>
              )}
              <Field label={rootLabel}>
                <div className="g-rec-rootrow">
                  <Segmented
                    label={rootLabel}
                    value={settings.rootMode}
                    onChange={(rootMode) => update({ rootMode })}
                    options={[
                      { value: 'random', label: 'Aléatoire' },
                      { value: 'fixed', label: 'Fixe' },
                    ]}
                  />
                  {settings.rootMode === 'fixed' && (
                    <select
                      className="g-rec-select"
                      aria-label={`${rootLabel} fixe`}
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
                <Field label="Nombre de réponses">
                  <Segmented
                    label="Nombre de réponses"
                    value={settings.choices}
                    onChange={(choices) => update({ choices })}
                    options={Array.from({ length: MAX_CHOICES - MIN_CHOICES + 1 }, (_, i) => ({
                      value: MIN_CHOICES + i,
                      label: String(MIN_CHOICES + i),
                    }))}
                  />
                </Field>
              )}
              <Field label="Réécoute">
                <Segmented
                  label="Réécoute autorisée"
                  value={settings.replay ? 'yes' : 'no'}
                  onChange={(v) => update({ replay: v === 'yes' })}
                  options={YES_NO('Illimitée', 'Une seule')}
                />
              </Field>
              {!slotMode && (
                <Field label="Correction">
                  <Segmented
                    label="Retour"
                    value={settings.instant ? 'yes' : 'no'}
                    onChange={(v) => update({ instant: v === 'yes' })}
                    options={YES_NO('Immédiate', 'Avec validation')}
                  />
                </Field>
              )}
              {family === 'progressions' && (
                <>
                  <Field label="Accord de repère">
                    <Segmented
                      label="Accord de repère"
                      value={settings.keyCue ? 'yes' : 'no'}
                      onChange={(v) => update({ keyCue: v === 'yes' })}
                      options={YES_NO('Joué d’abord', 'Aucun')}
                    />
                  </Field>
                  <Field label="Réponse">
                    <Segmented
                      label="Mode de réponse"
                      value={settings.progInput}
                      onChange={(progInput) => update({ progInput })}
                      options={[
                        { value: 'choose', label: 'Propositions' },
                        { value: 'slots', label: 'Case par case' },
                      ]}
                    />
                  </Field>
                </>
              )}
              {family !== 'progressions' && (
                <Field label="Manche pendant l’écoute">
                  <Segmented
                    label="Aide visuelle"
                    value={settings.liveBoard ? 'yes' : 'no'}
                    onChange={(v) => update({ liveBoard: v === 'yes' })}
                    options={YES_NO('Visible', 'Caché')}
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
                Remettre les statistiques d’erreurs à zéro
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="g-rec-scorebar">
        <div className="g-rec-stat">
          <span className="g-rec-statlabel">Série</span>
          <b className="g-rec-big" key={score.streak} data-streak={score.streak > 0}>
            {score.streak}
          </b>
        </div>
        <div className="g-rec-stat">
          <span className="g-rec-statlabel">Meilleure</span>
          <b className="g-rec-mid">{Math.max(score.best, bests[family] ?? 0)}</b>
        </div>
        <div className="g-rec-stat">
          <span className="g-rec-statlabel">Réussite</span>
          <b className="g-rec-mid">{pct === null ? '–' : `${pct} %`}</b>
        </div>
        <div className="g-rec-hist" aria-hidden="true">
          {history.map((h) => (
            <i key={h.id} data-ok={h.ok} />
          ))}
        </div>
      </div>

      {!playable ? (
        <p className="g-rec-empty" role="status">
          Active au moins deux {FAMILY_LABEL[family].toLowerCase()} dans les réglages pour jouer.
        </p>
      ) : phase === 'idle' ? (
        <div className="g-rec-start">
          <p className="g-rec-prompt">{PROMPT[family]}</p>
          <button
            type="button"
            className="btn g-rec-startbtn"
            onClick={() => {
              next();
              setPanelOpen(false);
            }}
          >
            ▶ Commencer
          </button>
        </div>
      ) : question && plan ? (
        <>
          <div className="g-rec-flip" data-flipped={flipped} data-right={flipped ? lastRight : undefined}>
            <div className="g-rec-flipinner">
              <div className="g-rec-face g-rec-front" aria-hidden={flipped}>
                <div className="g-rec-facehead">
                  <p className="g-rec-prompt">{PROMPT[qFamily]}</p>
                  {tag && <span className="g-rec-tag">{tag}</span>}
                  {question.kind === 'progression' && (
                    <span className="g-rec-key">
                      Tonalité : <b>{fmt(question.keyRoot)}</b> {question.keyMode === 'major' ? 'majeur' : 'mineur'}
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
                    aria-label={listening ? 'Couper le son' : replayAllowed ? 'Réécouter' : 'Réécoute désactivée'}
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
                    {listening ? 'Écoute…' : replayAllowed ? 'Réécouter (R)' : 'Réécoute désactivée dans les réglages'}
                  </p>
                </div>
                {settings.liveBoard && hasBoard && (
                  <div className="g-rec-board">
                    <Fretboard
                      marks={boardMarks(question, 'live')}
                      maxFret={maxFret}
                      ariaLabel="Manche : les notes s’allument pendant l’écoute"
                    />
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
              <div className="g-rec-slots" role="group" aria-label="Degrés de la progression">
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
                      aria-label={`Accord ${i + 1}${slots[i] ? ` : ${slots[i]}` : ', vide'}`}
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
                <div className="g-rec-palette" role="group" aria-label="Chiffres romains">
                  {palette.map((r) => (
                    <button key={r} type="button" className="g-rec-roman" onClick={() => pickDegree(r)}>
                      {r}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="g-rec-answers" role="group" aria-label="Réponses" data-count={choices.length}>
              {choices.map((id, i) => {
                const name = answerName(qFamily, id);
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
                  ? { label: 'Continuer', onClick: next, ref: nextRef }
                  : {
                      label: 'Valider',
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
      <b>{right ? (streak >= 5 ? 'Bravo !' : streak >= 3 ? 'En feu !' : 'Juste !') : 'Raté'}</b>
      {right && streak >= 2 && <span className="g-rec-verdict-streak">{streak} d’affilée</span>}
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
  const replay = (
    <button type="button" className="btn ghost g-rec-replay" onClick={onPlay}>
      {listening ? '■ Couper' : '▶ Réécouter'}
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
            en {fmt(q.keyRoot)} {q.keyMode === 'major' ? 'majeur' : 'mineur'}
          </span>
          {replay}
        </div>
        <ol className="g-rec-cards">
          {q.chords.map((c, i) => (
            <li key={i} className="g-rec-card" data-fn={c.fn} data-lit={litSlot === i} style={{ ['--i' as string]: i }}>
              <b className="g-rec-roman-big">{c.roman}</b>
              <span className="g-rec-chordname">{chordSymbol(c.root, CHORD_TYPES[c.type], notation)}</span>
              <span className="g-rec-fn">{FN_LABEL[c.fn]}</span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  const title =
    q.kind === 'interval'
      ? intervalNameFr(lessonById(q.lessonId).interval)
      : q.kind === 'scale'
        ? `${SCALES[q.scaleId].name} de ${fmt(q.root)}`
        : `${chordSymbol(q.root, CHORD_TYPES[q.type], notation)} · ${CHORD_TYPES[q.type].name}`;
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
        {lesson && <span className="g-rec-sub">{lesson.interval.semitones} demi-tons</span>}
        {q.kind === 'scale' && <span className="g-rec-sub">{q.mode === 'up' ? 'montante' : 'descendante'}</span>}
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
