import { useState } from 'react';
import { loadJson, saveJson } from '@/app/storage';
import {
  GUITAR_TYPES,
  type GuitarSetup,
  HEADSTOCKS,
  SHIFTS,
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
        <h3 className="rs-title">{title}</h3>
        <Screen id={id} setup={setup} change={change} pickType={(guitar) => save(sanitizeSetup({ ...setup, guitar }), 1)} />
      </div>
      {id !== 'type' && step < steps.length - 1 && (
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
}: {
  id: StepId;
  setup: GuitarSetup;
  change: (p: Partial<GuitarSetup>) => void;
  pickType: (g: GuitarSetup['guitar']) => void;
}) {
  const { t, l } = useI18n();
  const { guitar } = setup;
  const points = (keys: string[]) => (
    <ul className="rs-points">
      {keys.map((k) => (
        <li key={k}>{t(`restring.${k}`)}</li>
      ))}
    </ul>
  );
  const warn = (key: string) => <p className="rs-warn">{t(`restring.${key}`)}</p>;

  switch (id) {
    case 'type':
      return (
        <>
          <div className="rs-types">
            {GUITAR_TYPES.map((g) => (
              <button key={g} type="button" className="rs-type" onClick={() => pickType(g)}>
                <img src={PHOTOS[TYPE_PHOTOS[g]].file} alt="" />
                <b>{t(`restring.type-${g}`)}</b>
                <span>{t(`restring.type-${g}-hint`)}</span>
              </button>
            ))}
          </div>
          <p className="rs-note">{t('restring.type-other')}</p>
          <Credits ids={GUITAR_TYPES.map((g) => TYPE_PHOTOS[g])} />
        </>
      );
    case 'setup':
      return (
        <div className="rs-fields">
          {guitar === 'electric' && (
            <Field label={t('restring.strings-count')}>
              <Segmented
                label={t('restring.strings-count')}
                value={setup.strings}
                onChange={(strings) => change({ strings })}
                options={[
                  { value: 6 as const, label: '6' },
                  { value: 7 as const, label: '7' },
                ]}
              />
            </Field>
          )}
          <Field label={t('restring.head')}>
            <PhotoChoice
              label={t('restring.head')}
              value={setup.head}
              onChange={(head) => change({ head })}
              options={HEADSTOCKS.map((h) => ({
                value: h,
                label: t(`restring.head-${h}`),
                photo: h === 'three' ? 'headThree' : 'headSix',
                mirrored: h === 'reverse',
              }))}
            />
            <p className="rs-note">{t(`restring.head-${setup.head}-hint`)}</p>
          </Field>
          <Credits ids={['headThree', 'headSix']} />
        </div>
      );
    case 'hardware':
      return (
        <div className="rs-fields">
          <Field label={t('restring.tuners')}>
            <Segmented
              label={t('restring.tuners')}
              value={setup.locking ? 'locking' : 'classic'}
              onChange={(v) => change({ locking: v === 'locking' })}
              options={[
                { value: 'classic', label: t('restring.tuners-classic') },
                { value: 'locking', label: t('restring.tuners-locking') },
              ]}
            />
            <p className="rs-note">{t('restring.tuners-hint')}</p>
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
            <p className="rs-note">{t('restring.bridge-hint')}</p>
          </Field>
          <Credits ids={['bridgeSimple', 'floyd']} />
        </div>
      );
    case 'strings':
      return <Strings setup={setup} change={change} />;
    case 'floyd':
      return (
        <>
          <p className="rs-lede">{t('restring.floyd-text')}</p>
          <img className="rs-photo" src={PHOTOS.floyd.file} alt={l<string>(PHOTOS.floyd.alt)} />
          {points(['floyd-1', 'floyd-2'])}
          <Credits ids={['floyd']} />
        </>
      );
    case 'remove':
      return (
        <>
          <RemoveDiagram label={t('restring.remove-title')} loosen={t('restring.loosen')} cut={t('restring.cut')} />
          {points(['remove-1', 'remove-2', `remove-${guitar}`])}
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
          {points([`bridge-${guitar}-1`, `bridge-${guitar}-2`, `bridge-${guitar}-3`])}
        </>
      );
    case 'length':
      return (
        <>
          <LengthDiagram
            label={t('restring.length-title')}
            post={t('restring.post')}
            extra={t(`restring.extra-${guitar === 'classical' ? 'nylon' : 'steel'}`)}
            cut={t('restring.cut-here')}
          />
          {points(guitar === 'classical' ? ['length-nylon-1', 'length-nylon-2'] : ['length-1', 'length-2', 'length-3'])}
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
              hole: t('restring.hole'),
              first: t('restring.wrap-first'),
              next: t('restring.wrap-next'),
              wheel: t('restring.wheel'),
              roller: t('restring.roller'),
              nut: t('restring.to-nut'),
            }}
          />
          {points([`post-${kind}-1`, `post-${kind}-2`, `post-${kind}-3`])}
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
              label: t('restring.direction-title'),
              nut: t('restring.to-nut'),
              bass: t('restring.side-bass'),
              treble: t('restring.side-treble'),
              over: t('restring.over-roller'),
              neck: t('restring.to-neck'),
            }}
          />
          {points(
            guitar === 'classical'
              ? ['direction-nylon-1', 'direction-check']
              : [
                  ...(setup.head === 'reverse' ? [] : ['direction-bass']),
                  ...(setup.head === 'six' ? [] : ['direction-treble']),
                  'direction-check',
                ],
          )}
          {guitar !== 'classical' && <p className="rs-note">{t('restring.direction-lefty')}</p>}
          {guitar === 'classical' && <Credits ids={['headClassical']} />}
        </>
      );
    case 'stretch':
      return (
        <>
          <StretchDiagram label={t('restring.stretch-title')} pull={t('restring.stretch-pull')} fret={t('restring.stretch-fret')} />
          {points(['stretch-1', 'stretch-2', `stretch-${guitar === 'classical' ? 'nylon' : 'steel'}`, 'stretch-4'])}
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
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: readonly { value: T; label: string; photo: PhotoId; mirrored?: boolean }[];
}) {
  return (
    <div className="rs-choices" role="group" aria-label={label} data-count={options.length}>
      {options.map((o) => (
        <button key={o.value} type="button" className="rs-choice" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          <img src={PHOTOS[o.photo].file} alt="" className={o.mirrored ? 'mirrored' : undefined} />
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  );
}

/** Crédits des photos de l'écran (obligatoires : licences CC BY / CC BY-SA), regroupés par auteur et licence. */
function Credits({ ids }: { ids: readonly PhotoId[] }) {
  const { t, l } = useI18n();
  return (
    <p className="rs-credits">
      {t('restring.photo-credits')}{' '}
      {ids.map((id, i) => {
        const p = PHOTOS[id];
        return (
          <span key={id}>
            {i > 0 && ' · '}
            <a href={p.source} target="_blank" rel="noreferrer">
              {l<string>(p.author)}
            </a>{' '}
            (
            <a href={p.licenseUrl} target="_blank" rel="noreferrer">
              {l<string>(p.license)}
            </a>
            )
          </span>
        );
      })}
    </p>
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
          options={tuningsFor(setup.strings).map((p) => ({ value: p.id, label: t(`home.tuning-${p.id}`) }))}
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
        {advice.softer && <p className="rs-note">{t('restring.softer', { gauge: advice.softer })}</p>}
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
      {advice.load !== 'regular' && <p className="rs-warn">{t(`restring.load-${advice.load}`)}</p>}
      <p className="rs-warn">{t(`restring.safety-${setup.guitar}`)}</p>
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
        {['tune-1', 'tune-2', 'tune-3'].map((k) => (
          <li key={k}>{t(`restring.${k}`)}</li>
        ))}
      </ul>
      <button type="button" className="btn rs-open" onClick={openTuner}>
        {t('restring.tune-open')}
      </button>
    </>
  );
}
