import { type ReactNode, useState } from 'react';
import '../metro.css';
import { Section } from '../MetronomeSettings';
import { type Direction, type Family, type RecognizeSettings, directionsFor, presetsFor, toggleId } from './recognizeLogic';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { COMMON_ROOTS } from '@/theory';

interface Props {
  family: Family;
  settings: RecognizeSettings;
  update: (patch: Partial<RecognizeSettings>) => void;
  ids: string[];
  allIds: string[];
  setIds: (list: string[]) => void;
  slotMode: boolean;
  dirLabel: (d: Direction) => string;
  nameOf: (id: string) => string;
  rootLabel: string;
  onReset: () => void;
  onDone: () => void;
}

/** Rangée de puces à choix unique, dans le style des réglages du métronome. */
function Choices<T extends string>({
  label,
  value,
  options,
  onChange,
  cols = 2,
}: {
  label: string;
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
  cols?: 2 | 3;
}) {
  return (
    <div className={`ms-chips c${cols}`} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

const sameIds = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((i) => b.includes(i));

/**
 * Réglages de Reconnaître : un écran qui remplace le jeu (comme ceux du métronome et de l'accordeur),
 * des lignes repliées « nom + valeur actuelle », une seule ouverte à la fois.
 */
export function RecognizeSettingsScreen({
  family,
  settings,
  update,
  ids,
  allIds,
  setIds,
  slotMode,
  dirLabel,
  nameOf,
  rootLabel,
  onReset,
  onDone,
}: Props) {
  const { t } = useI18n();
  const { fmt } = usePreferences();
  const [openId, setOpenId] = useState<string | null>(null);
  const toggle = (id: string) => setOpenId((o) => (o === id ? null : id));
  const yes = (v: boolean, a: string, b: string) => (v ? a : b);
  const presets = presetsFor(family);
  const dirs = directionsFor(family);
  const section = (id: string, title: string, summary: ReactNode, body: ReactNode, hint?: string) => (
    <Section id={id} title={title} summary={summary} hint={hint} open={openId === id} onToggle={() => toggle(id)}>
      {body}
    </Section>
  );

  return (
    <section className="g-rec ms g-rec-settings" aria-label={t('home-recognize.settings')}>
      <header className="ms-head">
        <button type="button" className="ms-back" onClick={onDone} aria-label={t('home-recognize.settings-back')}>
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <h3>{t('home-recognize.settings')}</h3>
      </header>

      {section(
        'options',
        t('home-recognize.opt-title'),
        settings.custom
          ? t('home-recognize.opt-summary-custom', { n: ids.length, m: allIds.length })
          : t('home-recognize.opt-summary-level', { n: ids.length }),
        <>
          <div className="ms-chips c2" role="group" aria-label={t('home-recognize.presets')}>
            <button type="button" aria-pressed={!settings.custom} onClick={() => update({ custom: false })}>
              {t('home-recognize.preset-level')}
            </button>
            {presets.map((p) => (
              <button key={p.id} type="button" aria-pressed={settings.custom && sameIds(p.ids, ids)} onClick={() => setIds([...p.ids])}>
                {t(`home-recognize.preset-${p.id}`)}
              </button>
            ))}
          </div>
          <div className="ms-chips c3" role="group" aria-label={t('home-recognize.included-aria')}>
            {allIds.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={ids.includes(id)}
                aria-disabled={ids.includes(id) && ids.length <= 2}
                onClick={() => setIds(toggleId(ids, id, allIds))}
              >
                {nameOf(id)}
              </button>
            ))}
          </div>
        </>,
        t('home-recognize.opt-hint'),
      )}

      {dirs.length > 0 &&
        section(
          'direction',
          t('home-recognize.direction'),
          dirLabel(settings.direction),
          <Choices
            label={t('home-recognize.direction')}
            value={settings.direction}
            onChange={(direction) => update({ direction, custom: settings.custom || family === 'intervals' })}
            options={dirs.map((d) => ({ value: d, label: dirLabel(d) }))}
          />,
        )}

      {section(
        'root',
        rootLabel,
        settings.rootMode === 'fixed' ? fmt(COMMON_ROOTS[settings.fixedPc]!) : t('home-recognize.random'),
        <>
          <Choices
            label={rootLabel}
            value={settings.rootMode}
            onChange={(rootMode) => update({ rootMode })}
            options={[
              { value: 'random', label: t('home-recognize.random') },
              { value: 'fixed', label: t('home-recognize.fixed') },
            ]}
          />
          {settings.rootMode === 'fixed' && (
            <div className="ms-chips c3" role="group" aria-label={t('home-recognize.fixed-root', { label: rootLabel })}>
              {COMMON_ROOTS.map((r, pc) => (
                <button key={pc} type="button" aria-pressed={settings.fixedPc === pc} onClick={() => update({ fixedPc: pc })}>
                  {fmt(r)}
                </button>
              ))}
            </div>
          )}
        </>,
      )}

      {section(
        'replay',
        t('home-recognize.replay'),
        yes(settings.replay, t('home-recognize.replay-unlimited'), t('home-recognize.replay-once')),
        <Choices
          label={t('home-recognize.replay-allowed')}
          value={settings.replay ? 'yes' : 'no'}
          onChange={(v) => update({ replay: v === 'yes' })}
          options={[
            { value: 'yes', label: t('home-recognize.replay-unlimited') },
            { value: 'no', label: t('home-recognize.replay-once') },
          ]}
        />,
      )}

      {!slotMode &&
        family === 'progressions' &&
        section(
          'correction',
          t('home-recognize.correction'),
          yes(settings.instant, t('home-recognize.instant'), t('home-recognize.with-confirm')),
          <Choices
            label={t('home-recognize.feedback')}
            value={settings.instant ? 'yes' : 'no'}
            onChange={(v) => update({ instant: v === 'yes' })}
            options={[
              { value: 'yes', label: t('home-recognize.instant') },
              { value: 'no', label: t('home-recognize.with-confirm') },
            ]}
          />,
        )}

      {family === 'progressions' && (
        <>
          {section(
            'cue',
            t('home-recognize.cue'),
            yes(settings.keyCue, t('home-recognize.cue-first'), t('home-recognize.cue-none')),
            <Choices
              label={t('home-recognize.cue')}
              value={settings.keyCue ? 'yes' : 'no'}
              onChange={(v) => update({ keyCue: v === 'yes' })}
              options={[
                { value: 'yes', label: t('home-recognize.cue-first') },
                { value: 'no', label: t('home-recognize.cue-none') },
              ]}
            />,
          )}
        </>
      )}

      <button type="button" className="btn ghost g-rec-reset" onClick={onReset}>
        {t('home-recognize.reset-stats')}
      </button>
      <button type="button" className="btn ms-done" onClick={onDone}>
        {t('home.tuning-done')}
      </button>
    </section>
  );
}
