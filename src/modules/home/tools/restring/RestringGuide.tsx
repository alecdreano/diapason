import { useEffect, useRef, useState } from 'react';
import { loadJson, saveJson } from '@/app/storage';
import {
  GUITAR_TYPES,
  type GuitarSetup,
  HEADSTOCKS,
  SHIFTS,
  STYLES,
  type StepId,
  advise,
  sanitizeSetup,
  stepsFor,
  tuningsFor,
} from '@/data/restringing';
import { PHOTOS, type PhotoId } from '@/data/photos';
import { useI18n } from '@/i18n';
import { MiniTuner } from '@/modules/home/MiniTuner';
import { TUNER_KEY, loadTunerSaved } from '@/modules/tools/TunerTool';
import { Segmented } from '@/ui/Controls';
import { Dropdown } from '@/ui/Dropdown';
import { FunnelBack } from '../Funnel';
import { BridgeDiagram, DirectionDiagram, LengthDiagram, PostDiagram, RemoveDiagram, StretchDiagram } from './diagrams';
import './restring.css';

const KEY = 'cordes';
interface Saved {
  setup?: unknown;
  step?: string;
}

/** Changer ses cordes : trois questions, un jeu conseillé, puis une étape par écran jusqu'à l'accordeur. */
export function RestringGuide() {
  const { t } = useI18n();
  const [state, setState] = useState(() => {
    const saved = loadJson<Saved>(KEY, {});
    const setup = sanitizeSetup(saved.setup);
    const steps = stepsFor(setup);
    const at = steps.indexOf(saved.step as StepId);
    return { setup, step: at < 0 ? 0 : at };
  });
  const { setup } = state;
  const steps = stepsFor(setup);
  const step = Math.min(state.step, steps.length - 1);
  const id = steps[step]!;

  const save = (nextSetup: GuitarSetup, nextStep: number) => {
    setState({ setup: nextSetup, step: nextStep });
    saveJson(KEY, { setup: nextSetup, step: stepsFor(nextSetup)[nextStep] });
  };
  const change = (patch: Partial<GuitarSetup>) => save(sanitizeSetup({ ...setup, ...patch }), step);
  const go = (n: number) => save(setup, n);

  // Le bouton touché disparaît avec l'écran : le focus passe au nouveau titre (lecteurs d'écran, clavier).
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef(id);
  useEffect(() => {
    if (shown.current === id) return;
    shown.current = id;
    heading.current?.focus();
  }, [id]);

  const title = id === 'post' && setup.locking ? t('restring.locking-title') : t(`restring.${id}-title`);

  return (
    <div className="rs">
      <header className="rs-top">
        {step > 0 ? <FunnelBack onClick={() => go(step - 1)} label={t('restring.back')} /> : <span />}
        <div
          className="rs-progress"
          role="progressbar"
          aria-label={t('restring.progress')}
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-valuenow={step + 1}
        >
          {steps.map((s, i) => (
            <span key={s} className={i <= step ? 'on' : ''} />
          ))}
        </div>
        {step > 0 ? (
          <button type="button" className="rs-restart" onClick={() => go(0)}>
            {t('restring.restart')}
          </button>
        ) : (
          <span />
        )}
      </header>
      <div className="rs-body" key={id}>
        <h3 className="rs-title" ref={heading} tabIndex={-1}>
          {title}
        </h3>
        <Screen
          id={id}
          setup={setup}
          change={change}
          pickType={(guitar) => save(sanitizeSetup({ ...setup, guitar }), 1)}
          pickStyle={(style) => save({ ...setup, style }, step + 1)}
        />
      </div>
      {id !== 'type' && id !== 'style' && step < steps.length - 1 && (
        <button type="button" className="btn rs-next" onClick={() => go(step + 1)}>
          {t(id === 'strings' && !setup.floyd ? 'restring.start' : 'restring.next')}
        </button>
      )}
    </div>
  );
}

function Screen({
  id,
  setup,
  change,
  pickType,
  pickStyle,
}: {
  id: StepId;
  setup: GuitarSetup;
  change: (p: Partial<GuitarSetup>) => void;
  pickType: (g: GuitarSetup['guitar']) => void;
  pickStyle: (s: GuitarSetup['style']) => void;
}) {
  const { t, l } = useI18n();
  const { guitar } = setup;
  const points = (keys: string[], numbered = false) => {
    const List = numbered ? 'ol' : 'ul';
    return (
      <List className="rs-points">
        {keys.map((k) => (
          <li key={k}>{t(`restring.${k}`)}</li>
        ))}
      </List>
    );
  };
  const warn = (key: string) => <p className="rs-warn">{t(`restring.${key}`)}</p>;

  switch (id) {
    case 'type':
      return (
        <div className="rs-types">
          {GUITAR_TYPES.map((g) => (
            <button key={g} type="button" className="rs-type" onClick={() => pickType(g)}>
              <img src={PHOTOS[TYPE_PHOTOS[g]].file} alt="" />
              <b>{t(`restring.type-${g}`)}</b>
            </button>
          ))}
        </div>
      );
    case 'setup':
      return (
        <Field label={t('restring.head')}>
          <PhotoChoice
            label={t('restring.head')}
            whole
            value={setup.head}
            onChange={(head) => change({ head })}
            options={HEADSTOCKS.map((h) => ({
              value: h,
              label: t(`restring.head-${h}`),
              photo: h === 'three' ? 'headThree' : 'headSix',
              mirrored: h === 'reverse',
            }))}
          />
        </Field>
      );
    case 'hardware':
      return (
        <div className="rs-fields">
          <Field label={t('restring.tuners')}>
            <PhotoChoice
              label={t('restring.tuners')}
              value={setup.locking ? 'locking' : 'classic'}
              onChange={(v) => change({ locking: v === 'locking' })}
              options={[
                { value: 'classic', label: t('restring.tuners-classic'), photo: 'tunersClassic' },
                { value: 'locking', label: t('restring.tuners-locking'), photo: 'tunersLocking' },
              ]}
            />
          </Field>
          <Field label={t('restring.bridge')}>
            <PhotoChoice
              label={t('restring.bridge')}
              value={setup.floyd ? 'floyd' : 'other'}
              onChange={(v) => change({ floyd: v === 'floyd' })}
              options={[
                { value: 'other', label: t('restring.bridge-other'), photo: 'bridgeSimple' },
                { value: 'floyd', label: 'Floyd Rose', photo: 'floyd' },
              ]}
            />
          </Field>
        </div>
      );
    case 'style':
      return (
        <div className="rs-styles">
          {STYLES.map((s) => (
            <button key={s} type="button" className="rs-style" aria-pressed={s === setup.style} onClick={() => pickStyle(s)}>
              <b>{t(`restring.style-${s}`)}</b>
              <span>{t(`restring.style-${s}-hint`)}</span>
            </button>
          ))}
        </div>
      );
    case 'strings':
      return <Strings setup={setup} change={change} />;
    case 'floyd':
      return (
        <>
          <p className="rs-lede">{t('restring.floyd-text')}</p>
          <img className="rs-photo" src={PHOTOS.floyd.file} alt={l<string>(PHOTOS.floyd.alt)} />
        </>
      );
    case 'remove':
      return (
        <>
          <RemoveDiagram label={t('restring.remove-title')} loosen={t('restring.loosen')} cut={t('restring.cut')} />
          {points(['remove-1'])}
          {warn('remove-warn')}
        </>
      );
    case 'bridge':
      return (
        <>
          <BridgeDiagram
            guitar={guitar}
            labels={{
              label: t(`restring.bridge-${guitar}-alt`),
              pin: t('restring.pin'),
              ball: t('restring.ball'),
              pull: t('restring.pull'),
              neck: t('restring.to-neck'),
              tail: t('restring.tail'),
            }}
          />
          {guitar === 'classical'
            ? points(['bridge-classical-1', 'bridge-classical-2', 'bridge-classical-3'], true)
            : points([`bridge-${guitar}-1`, `bridge-${guitar}-2`])}
        </>
      );
    case 'length':
      return (
        <>
          <LengthDiagram
            label={t('restring.length-title')}
            post={t('restring.post')}
            extra={t(`restring.extra-${guitar === 'classical' ? 'nylon' : 'steel'}`)}
            cut={guitar === 'classical' ? undefined : t('restring.cut-here')}
          />
          {points(guitar === 'classical' ? ['length-nylon-1', 'length-nylon-2'] : ['length-1', 'length-2'])}
        </>
      );
    case 'post': {
      const kind = guitar === 'classical' ? 'nylon' : setup.locking ? 'locking' : 'steel';
      return (
        <>
          <PostDiagram
            guitar={guitar}
            locking={setup.locking}
            labels={{
              label: t(`restring.post-${kind}-alt`),
              first: t('restring.wrap-first'),
              next: t('restring.wrap-next'),
              wheel: t('restring.wheel'),
              roller: t('restring.roller'),
              nut: t('restring.to-nut'),
            }}
          />
          {kind === 'locking'
            ? points(['post-locking-1', 'post-locking-2'])
            : points([`post-${kind}-1`, `post-${kind}-2`, `post-${kind}-3`], kind === 'nylon')}
        </>
      );
    }
    case 'direction':
      return (
        <>
          {guitar === 'classical' && (
            <img className="rs-photo small" src={PHOTOS.headClassical.file} alt={l<string>(PHOTOS.headClassical.alt)} />
          )}
          <DirectionDiagram
            head={setup.head}
            classical={guitar === 'classical'}
            labels={{
              label: t(`restring.direction-alt-${guitar === 'classical' ? 'classical' : setup.head}`),
              nut: t('restring.to-nut'),
              bass: t('restring.side-bass'),
              treble: t('restring.side-treble'),
              over: t('restring.over-roller'),
              neck: t('restring.to-neck'),
            }}
          />
          {points(['direction-check'])}
        </>
      );
    case 'stretch':
      return (
        <>
          <StretchDiagram label={t('restring.stretch-title')} pull={t('restring.stretch-pull')} fret={t('restring.stretch-fret')} />
          {points(['stretch-1', `stretch-${guitar === 'classical' ? 'nylon' : 'steel'}`])}
        </>
      );
    case 'tune':
      return <Tune setup={setup} />;
  }
}

const TYPE_PHOTOS: Record<GuitarSetup['guitar'], PhotoId> = { classical: 'typeClassical', folk: 'typeFolk', electric: 'typeElectric' };

/** Choix en images : chaque option est une vignette cliquable. */
function PhotoChoice<T extends string>({
  label,
  value,
  onChange,
  options,
  whole = false,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: readonly { value: T; label: string; photo: PhotoId; mirrored?: boolean }[];
  /** La photo entière, sans recadrage : une tête de manche doit se voir de bout en bout. */
  whole?: boolean;
}) {
  return (
    <div className={whole ? 'rs-choices whole' : 'rs-choices'} role="group" aria-label={label} data-count={options.length}>
      {options.map((o) => (
        <button key={o.value} type="button" className="rs-choice" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          <img src={PHOTOS[o.photo].file} alt="" className={o.mirrored ? 'mirrored' : undefined} />
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rs-field">
      <span className="rs-label">{label}</span>
      {children}
    </div>
  );
}

function Strings({ setup, change }: { setup: GuitarSetup; change: (p: Partial<GuitarSetup>) => void }) {
  const { t } = useI18n();
  const advice = advise(setup);
  const nylon = setup.guitar === 'classical';
  const gauge = nylon ? t(`restring.tension-${advice.gauge}`) : advice.gauge;
  return (
    <>
      <div className="rs-tuning">
        <Dropdown
          label={t('restring.tuning')}
          value={setup.tuning}
          onChange={(tuning) => change({ tuning })}
          options={tuningsFor(setup.guitar).map((p) => ({ value: p.id, label: t(`home.tuning-${p.id}`) }))}
        />
        <Segmented
          label={t('restring.pitch')}
          value={setup.shift}
          onChange={(shift) => change({ shift })}
          options={SHIFTS.map((n) => ({ value: n, label: t(`restring.shift-${-n}`) }))}
        />
      </div>
      <div className="rs-advice" aria-live="polite">
        <span className="rs-label">{t(nylon ? 'restring.advice-nylon' : `restring.advice-${setup.guitar}`)}</span>
        <b className="rs-gauge">{gauge}</b>
        <ul className="rs-sets">
          {advice.sets.map((s) => (
            <li key={s.brand}>
              <b>{s.brand}</b>
              <span>
                {s.name}
                {s.gauge ? ` · ${s.gauge}` : ''}
              </span>
            </li>
          ))}
        </ul>
      </div>
      {advice.load === 'lighter' && <p className="rs-warn">{t('restring.load-lighter')}</p>}
      {nylon && <p className="rs-warn">{t('restring.safety-classical')}</p>}
    </>
  );
}

function Tune({ setup }: { setup: GuitarSetup }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  // L'accordeur s'ouvre sur l'accordage choisi ici.
  const openTuner = () => {
    saveJson(TUNER_KEY, { ...loadTunerSaved(), tuning: setup.tuning, shift: setup.shift });
    setOpen(true);
  };
  if (open) return <MiniTuner />;
  return (
    <>
      <ul className="rs-points">
        {['tune-1', 'tune-2'].map((k) => (
          <li key={k}>{t(`restring.${k}`)}</li>
        ))}
      </ul>
      <button type="button" className="btn rs-open" onClick={openTuner}>
        {t('restring.tune-open')}
      </button>
    </>
  );
}
