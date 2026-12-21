import { useEffect, useMemo, useRef, useState } from 'react';
import { audioNow, onStopAll, playNote, scheduleClick } from '@/audio/engine';
import { PlayButton } from '@/ui/PlayButton';
import { ChipGroup, Segmented } from '@/ui/Controls';
import { loadJson, saveJson } from '@/app/storage';
import { href } from '@/app/router';
import {
  type Exercise,
  type TechniqueId,
  EXERCISES,
  exerciseText,
  exercisesAt,
  techniqueInfo,
  techniqueText,
  techniquesFor,
} from '@/data/exercises';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { scheduleTab, tabDurationMs, toTabColumns } from '@/data/tablature';
import { LevelBadge, type Level } from '@/modules/shared/levels';
import { TabStaff } from './TabStaff';
import './technique.css';
import { ChangesTool } from './ChangesTool';
import { FingerpickingTool } from './FingerpickingTool';

const bestKey = (id: string) => `technique.best.${id}`;

function ExerciseCard({ ex, open, onToggle }: { ex: Exercise; open: boolean; onToggle: () => void }) {
  const { t, tr, locale } = useI18n();
  const text = exerciseText(locale, ex);
  const [bpm, setBpm] = useState(ex.bpm.start);
  const [click, setClick] = useState(true);
  const [reps, setReps] = useState(ex.reps ?? 2);
  const [best, setBest] = useState<number>(() => loadJson<number>(bestKey(ex.id), 0));
  const [active, setActive] = useState<number | null>(null);
  const timers = useRef<number[]>([]);
  const { columns, above } = useMemo(() => toTabColumns(ex.steps), [ex.steps]);
  const mastered = best >= ex.bpm.target;

  useEffect(() => {
    const clear = () => {
      timers.current.forEach(window.clearTimeout);
      timers.current = [];
      setActive(null);
    };
    const off = onStopAll(clear);
    return () => {
      off();
      timers.current.forEach(window.clearTimeout);
    };
  }, []);

  const play = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    const beatMs = 60000 / bpm;
    const loopMs = tabDurationMs(ex.steps, bpm);
    const notes = scheduleTab(ex.steps, bpm);
    const now = audioNow();
    for (let r = 0; r < reps; r++) {
      for (const n of notes) playNote(n.midi, { delay: (r * loopMs + n.timeMs) / 1000, gain: n.gain, cutMs: n.cutMs, curve: n.curve });
      let t = r * loopMs;
      ex.steps.forEach((s, i) => {
        timers.current.push(window.setTimeout(() => setActive(i), t));
        t += (s.beats ?? 1) * beatMs;
      });
    }
    if (click) {
      const total = Math.round((loopMs * reps) / beatMs);
      for (let b = 0; b < total; b++) scheduleClick(now + 0.06 + (b * beatMs) / 1000, b % 4 === 0 ? 'accent' : 'beat', 0.5, true);
    }
    timers.current.push(window.setTimeout(() => setActive(null), loopMs * reps + 250));
  };

  const saveBest = () => {
    const next = Math.max(best, bpm);
    setBest(next);
    saveJson(bestKey(ex.id), next);
  };

  return (
    <article className={'ex-card' + (open ? ' open' : '') + (mastered ? ' mastered' : '')}>
      <button type="button" className="ex-head" aria-expanded={open} onClick={onToggle}>
        <LevelBadge level={ex.level} />
        <span className="ex-title">
          <b>{text.title}</b>
          <span>{text.goal}</span>
        </span>
        <span className="ex-best">
          {mastered
            ? t('technique.ex.mastered')
            : best
              ? t('technique.ex.best', { best, target: ex.bpm.target })
              : t('technique.ex.goal', { target: ex.bpm.target })}
        </span>
      </button>
      {open && (
        <div className="ex-body">
          <TabStaff
            columns={columns}
            above={above.some(Boolean) ? above : undefined}
            footer={ex.fingers}
            bars={ex.bars}
            active={active}
            ariaLabel={t('technique.ex.tabLabel', { title: text.title })}
          />
          <div className="ex-controls">
            <PlayButton start={play}>{t('technique.ex.listen')}</PlayButton>
            <label className="ex-tempo">
              <span>{tr('technique.ex.tempo', { bpm })}</span>
              <input
                type="range"
                min={Math.max(30, ex.bpm.start - 20)}
                max={ex.bpm.target + 20}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                aria-label={t('technique.ex.tempoLabel')}
              />
            </label>
            <button type="button" className="chip" onClick={() => setBpm((b) => Math.min(240, b + 5))}>
              +5
            </button>
            <Segmented
              pill
              label={t('technique.ex.click')}
              value={click ? 'on' : 'off'}
              onChange={(v) => setClick(v === 'on')}
              options={[
                { value: 'on', label: t('technique.ex.clickOn') },
                { value: 'off', label: t('technique.ex.clickOff') },
              ]}
            />
            <Segmented
              pill
              label={t('technique.ex.reps')}
              value={reps}
              onChange={setReps}
              options={[1, 2, 4].map((n) => ({ value: n, label: `×${n}` }))}
            />
          </div>
          <div className="ex-text">
            <ol>
              {text.how.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ol>
            {text.tips.length > 0 && (
              <ul className="ex-tips">
                {text.tips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            )}
          </div>
          <div className="ex-foot">
            <p className="muted small">{t('technique.ex.startAt', { start: ex.bpm.start })}</p>
            <button type="button" className="chip" onClick={saveBest}>
              {t('technique.ex.playedCleanly', { bpm })}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}

const CHANGES = 'changes';
type Pick = TechniqueId | typeof CHANGES;

/** Tout le travail technique au même endroit : une technique (ou les changements d'accords), puis ses exercices. */
export function ExerciseLibrary({ initial }: { initial?: string }) {
  const { t, tp, locale } = useI18n();
  const { level: userLevel } = usePreferences();
  const techniques = techniquesFor(userLevel);
  const [tech, setTech] = useState<Pick>(() =>
    initial === CHANGES ? CHANGES : (techniques.find((t) => t.id === initial)?.id ?? techniques[0]?.id ?? CHANGES),
  );
  const [openId, setOpenId] = useState<string | null>(null);
  const [level, setLevelState] = useState<Level | 0>(() => loadJson<Level | 0>('technique.level', 0));
  const setLevel = (l: Level | 0) => {
    setLevelState(l);
    setOpenId(null);
    saveJson('technique.level', l);
  };
  const isChanges = tech === CHANGES;
  // Exercices (et techniques entières) réservés aux niveaux supérieurs : on le dit, sans les montrer.
  const hiddenCount = EXERCISES.filter((e) => e.level > userLevel || techniqueInfo(e.technique).level > userLevel).length;
  const info = isChanges ? null : techniqueInfo(tech);
  const all = isChanges ? [] : exercisesAt(tech, userLevel);
  const levels = ([1, 2, 3] as const).filter((l) => all.some((e) => e.level === l));
  // Un niveau mémorisé qui n'existe pas pour cette technique ne filtre rien.
  const active: Level | 0 = levels.includes(level as Level) ? level : 0;
  const list = active ? all.filter((e) => e.level === active) : all;
  return (
    <>
      <div className="tool">
        <div className="tool-head">
          <div className="field">
            <ChipGroup
              pill
              label={t('technique.pickTechnique')}
              value={tech}
              onChange={(next) => {
                setTech(next);
                setOpenId(null);
              }}
              options={[
                ...techniques.map((tech) => ({ value: tech.id as Pick, label: techniqueText(locale, tech).title })),
                { value: CHANGES as Pick, label: t('technique.changes') },
              ]}
            />
          </div>
        </div>
        <p className="tech-intro">
          {info ? (
            <>
              <span>{techniqueText(locale, info).blurb}</span>{' '}
              <a href={href(`/bases/techniques/${info.lesson}`)}>{t('technique.seeLesson')}</a>
            </>
          ) : (
            t('technique.changesIntro')
          )}
        </p>
        {!isChanges && (
          <div className="tool-body ex-list">
            {levels.length > 1 && (
              <div className="tech-filter">
                <span className="eyebrow" style={{ margin: 0 }}>
                  {t('technique.level')}
                </span>
                <Segmented
                  pill
                  label={t('technique.level.filter')}
                  value={active}
                  onChange={setLevel}
                  options={[
                    { value: 0 as Level | 0, label: t('technique.level.all') },
                    ...levels.map((l) => ({ value: l as Level | 0, label: t(`technique.level.${l}`) })),
                  ]}
                />
              </div>
            )}
            {list.length === 0 && <p className="tech-empty">{t('technique.empty')}</p>}
            {hiddenCount > 0 && (
              <p className="tech-hidden" role="note">
                {tp('technique.hiddenLevel', hiddenCount)}
              </p>
            )}
            {list.map((ex, i) => {
              const head =
                !active && ex.level !== list[i - 1]?.level ? (
                  <h3 className="ex-level-title">
                    <LevelBadge level={ex.level} named />
                  </h3>
                ) : null;
              return (
                <div key={ex.id}>
                  {head}
                  <ExerciseCard ex={ex} open={openId === ex.id} onToggle={() => setOpenId(openId === ex.id ? null : ex.id)} />
                </div>
              );
            })}
          </div>
        )}
      </div>
      {isChanges && <ChangesTool />}
      {tech === 'fingerstyle' && (
        <>
          <h2 className="sub-title">{t('technique.fingerpicking.title')}</h2>
          <FingerpickingTool />
        </>
      )}
    </>
  );
}
