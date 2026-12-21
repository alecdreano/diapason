import { useEffect, useMemo, useRef, useState } from 'react';
import { audioNow, onStopAll, playNote, scheduleClick } from '@/audio/engine';
import { PlayButton } from '@/ui/PlayButton';
import { ChipGroup, Segmented } from '@/ui/Controls';
import { loadJson, saveJson } from '@/app/storage';
import { href } from '@/app/router';
import { type Exercise, type TechniqueId, exercisesFor, techniqueInfo, techniquesWithExercises } from '@/data/exercises';
import { scheduleTab, tabDurationMs, toTabColumns } from '@/data/tablature';
import { LEVEL_NAME, LevelBadge, type Level } from '@/modules/shared/levels';
import { TabStaff } from './TabStaff';
import './technique.css';
import { ChangesTool } from './ChangesTool';
import { FingerpickingTool } from './FingerpickingTool';

const bestKey = (id: string) => `technique.best.${id}`;

function ExerciseCard({ ex, open, onToggle }: { ex: Exercise; open: boolean; onToggle: () => void }) {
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
          <b>{ex.title}</b>
          <span>{ex.goal}</span>
        </span>
        <span className="ex-best">
          {mastered ? '✓ Maîtrisé' : best ? `Meilleure ${best} / ${ex.bpm.target} BPM` : `Objectif ${ex.bpm.target} BPM`}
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
            ariaLabel={`Tablature : ${ex.title}`}
          />
          <div className="ex-controls">
            <PlayButton start={play}>▶ Écouter</PlayButton>
            <label className="ex-tempo">
              <span>
                Tempo <b>{bpm}</b> BPM
              </span>
              <input
                type="range"
                min={Math.max(30, ex.bpm.start - 20)}
                max={ex.bpm.target + 20}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                aria-label="Tempo de l’exercice"
              />
            </label>
            <button type="button" className="chip" onClick={() => setBpm((b) => Math.min(240, b + 5))}>
              +5
            </button>
            <Segmented
              label="Clic"
              value={click ? 'on' : 'off'}
              onChange={(v) => setClick(v === 'on')}
              options={[
                { value: 'on', label: 'Avec clic' },
                { value: 'off', label: 'Sans clic' },
              ]}
            />
            <Segmented label="Répétitions" value={reps} onChange={setReps} options={[1, 2, 4].map((n) => ({ value: n, label: `×${n}` }))} />
          </div>
          <div className="ex-text">
            <ol>
              {ex.how.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ol>
            {ex.tips && (
              <ul className="ex-tips">
                {ex.tips.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            )}
          </div>
          <div className="ex-foot">
            <p className="muted small">Départ conseillé : {ex.bpm.start} BPM. Monte de 5 BPM après trois passages propres d’affilée.</p>
            <button type="button" className="chip" onClick={saveBest}>
              Je le joue proprement à {bpm} BPM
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
  const techniques = techniquesWithExercises();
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
  const info = isChanges ? null : techniqueInfo(tech);
  const all = isChanges ? [] : exercisesFor(tech);
  const levels = ([1, 2, 3] as const).filter((l) => all.some((e) => e.level === l));
  // Un niveau mémorisé qui n'existe pas pour cette technique ne filtre rien.
  const active: Level | 0 = levels.includes(level as Level) ? level : 0;
  const list = active ? all.filter((e) => e.level === active) : all;
  return (
    <>
      <div className="tool">
        <div className="tool-head">
          <div className="field">
            <span className="eyebrow">Technique</span>
            <ChipGroup
              label="Technique à travailler"
              value={tech}
              onChange={(t) => {
                setTech(t);
                setOpenId(null);
              }}
              options={[
                ...techniques.map((t) => ({ value: t.id as Pick, label: t.title })),
                { value: CHANGES as Pick, label: 'Changements d’accords' },
              ]}
            />
          </div>
        </div>
        <p className="tech-intro">
          {info ? (
            <>
              <span>{info.blurb}</span> <a href={href(`/bases/techniques/${info.lesson}`)}>Voir la leçon →</a>
            </>
          ) : (
            'Passer d’un accord à l’autre sans casser le rythme : guidé au métronome, ou en défi d’une minute.'
          )}
        </p>
        {!isChanges && (
          <div className="tool-body ex-list">
            {levels.length > 1 && (
              <div className="tech-filter">
                <span className="eyebrow" style={{ margin: 0 }}>
                  Niveau
                </span>
                <Segmented
                  label="Filtrer par niveau"
                  value={active}
                  onChange={setLevel}
                  options={[
                    { value: 0 as Level | 0, label: 'Tous' },
                    ...levels.map((l) => ({ value: l as Level | 0, label: LEVEL_NAME[l] })),
                  ]}
                />
              </div>
            )}
            {list.length === 0 && <p className="tech-empty">Aucun exercice pour cette technique.</p>}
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
          <h2 className="sub-title">Arpèges sur tes accords</h2>
          <FingerpickingTool />
        </>
      )}
    </>
  );
}
