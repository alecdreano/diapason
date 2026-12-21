import { type ReactNode, useEffect, useRef, useState } from 'react';
import { CLICK_TIMBRES, type ClickTimbre, audioNow, scheduleClick } from '@/audio/engine';
import {
  type AccentLevel,
  BEATS_MAX,
  BEATS_MIN,
  type BeatUnit,
  SIGNATURE_PRESETS,
  defaultAccents,
  nextAccent,
  sameSignature,
  signatureLabel,
} from '@/audio/signatures';
import { useI18n } from '@/i18n';
import { type MetroSettings, signatureOf } from './metroSettings';

export const SUBDIVISIONS = [
  { value: 1, id: 'quarters', glyph: '♩' },
  { value: 2, id: 'eighths', glyph: '♫' },
  { value: 3, id: 'triplets', glyph: '³' },
  { value: 4, id: 'sixteenths', glyph: '♬' },
] as const;

interface Props {
  cfg: MetroSettings;
  patch: (p: Partial<MetroSettings>) => void;
  onDone: () => void;
}

/** Compteur − / valeur / + (valeur bornée). */
function Stepper({
  label,
  value,
  min,
  max,
  step = 1,
  format,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  format?: (v: number) => string;
  onChange: (v: number) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="ms-row">
      <span className="ms-row-label">{label}</span>
      <div className="ms-stepper" role="group" aria-label={label}>
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - step))}
          disabled={value <= min}
          aria-label={`${label} : ${t('home.ms-less')}`}
        >
          −
        </button>
        <output aria-live="polite">{format ? format(value) : value}</output>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + step))}
          disabled={value >= max}
          aria-label={`${label} : ${t('home.ms-more')}`}
        >
          +
        </button>
      </div>
    </div>
  );
}

/**
 * Section repliable : fermée, elle affiche son titre et sa valeur actuelle ; on la touche pour la régler.
 * Une seule section est ouverte à la fois, pour que le bouton « Terminé » reste à portée.
 */
export function Section({
  id,
  title,
  summary,
  hint,
  open,
  onToggle,
  children,
}: {
  id: string;
  title: string;
  summary: ReactNode;
  hint?: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (open) ref.current?.scrollIntoView({ block: 'nearest' });
  }, [open]);
  return (
    <section ref={ref} className={'ms-block' + (open ? ' open' : '')}>
      <h4 className="ms-block-h">
        <button type="button" className="ms-toggle" aria-expanded={open} aria-controls={`ms-${id}`} onClick={onToggle}>
          <span className="ms-toggle-text">
            <span className="ms-toggle-title">{title}</span>
            <span className="ms-toggle-value">{summary}</span>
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
      </h4>
      {open && (
        <div id={`ms-${id}`} className="ms-body">
          {children}
          {hint && <p className="ms-hint">{hint}</p>}
        </div>
      )}
    </section>
  );
}

/**
 * Réglages détaillés du métronome : signature rythmique, accents temps par temps, subdivision, son, accélération.
 * Remplace l'écran de base dans la fenêtre (comme le choix d'accordage de l'accordeur) ; si le métronome tourne, il continue :
 * on entend les changements en direct.
 */
export function MetronomeSettings({ cfg, patch, onDone }: Props) {
  const { t, tp } = useI18n();
  const sig = signatureOf(cfg);
  // Le réglage libre (temps + note qui bat) ne s'ouvre que sur demande, ou si la signature n'est pas un préréglage.
  const isPreset = SIGNATURE_PRESETS.some((p) => sameSignature(p, sig));
  const [customOpen, setCustomOpen] = useState(!isPreset);
  const [openId, setOpenId] = useState<string | null>(null);
  const toggle = (id: string) => setOpenId((o) => (o === id ? null : id));
  const sub = SUBDIVISIONS.find((x) => x.value === cfg.subdivision)!;

  const setSignature = (beats: number, unit: BeatUnit) => {
    const next = { beats, unit };
    patch({ beatsPerBar: beats, unit, accents: defaultAccents(next) });
  };
  const cycleBeat = (i: number) => patch({ accents: cfg.accents.map((a, k) => (k === i ? nextAccent(a) : a)) as AccentLevel[] });
  const preview = (timbre: ClickTimbre) => {
    const now = audioNow();
    scheduleClick(now + 0.03, 'accent', cfg.volume, false, timbre);
    scheduleClick(now + 0.38, 'beat', cfg.volume, false, timbre);
  };

  return (
    <div className="ms">
      <header className="ms-head">
        <button type="button" className="ms-back" onClick={onDone} aria-label={t('home.ms-back')}>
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
        <h3>{t('home.ms-title')}</h3>
      </header>

      <Section
        id="signature"
        title={t('home.ms-signature')}
        summary={signatureLabel(sig)}
        hint={t('home.ms-signature-hint')}
        open={openId === 'signature'}
        onToggle={() => toggle('signature')}
      >
        <div className="ms-chips c3" role="group" aria-label={t('home.ms-signature')}>
          {SIGNATURE_PRESETS.map((p) => (
            <button
              key={signatureLabel(p)}
              type="button"
              aria-pressed={!customOpen && sameSignature(p, sig)}
              onClick={() => {
                setCustomOpen(false);
                setSignature(p.beats, p.unit);
              }}
            >
              {signatureLabel(p)}
            </button>
          ))}
          <button
            type="button"
            className="ms-other"
            aria-pressed={customOpen}
            aria-expanded={customOpen}
            onClick={() => setCustomOpen((o) => !o)}
          >
            {t('home.ms-other')}
          </button>
        </div>
        {customOpen && (
          <div className="ms-custom">
            <Stepper
              label={t('home.ms-beats')}
              value={cfg.beatsPerBar}
              min={BEATS_MIN}
              max={BEATS_MAX}
              onChange={(v) => setSignature(v, cfg.unit)}
            />
            <div className="ms-row">
              <span className="ms-row-label">{t('home.ms-unit')}</span>
              <div className="ms-seg" role="group" aria-label={t('home.ms-unit')}>
                {([4, 8] as const).map((u) => (
                  <button key={u} type="button" aria-pressed={cfg.unit === u} onClick={() => setSignature(cfg.beatsPerBar, u)}>
                    {u === 4 ? '♩' : '♪'}
                    <span>{u}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Section>

      <Section
        id="accents"
        title={t('home.ms-accents')}
        summary={
          <span className="ms-mini" aria-hidden="true">
            {cfg.accents.map((a, i) => (
              <i key={i} className={'l' + a} />
            ))}
          </span>
        }
        hint={t('home.ms-accents-hint')}
        open={openId === 'accents'}
        onToggle={() => toggle('accents')}
      >
        <div className="ms-beats" role="group" aria-label={t('home.ms-accents')}>
          {cfg.accents.map((a, i) => (
            <button
              key={i}
              type="button"
              className={'l' + a}
              onClick={() => cycleBeat(i)}
              aria-label={t('home.ms-beat-aria', { n: i + 1, level: t(`home.ms-level-${a}`) })}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <ul className="ms-legend" aria-hidden="true">
          {([3, 2, 1, 0] as const).map((l) => (
            <li key={l}>
              <i className={'l' + l} />
              {t(`home.ms-level-${l}`)}
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="subdivision"
        title={t('home.ms-subdivision')}
        summary={`${sub.glyph} ${t(`home.sub-${sub.id}`)}`}
        open={openId === 'subdivision'}
        onToggle={() => toggle('subdivision')}
      >
        <div className="ms-chips c2" role="group" aria-label={t('home.ms-subdivision')}>
          {SUBDIVISIONS.map((s) => (
            <button key={s.value} type="button" aria-pressed={cfg.subdivision === s.value} onClick={() => patch({ subdivision: s.value })}>
              <em aria-hidden="true">{s.glyph}</em>
              {t(`home.sub-${s.id}`)}
            </button>
          ))}
        </div>
      </Section>

      <Section
        id="trainer"
        title={t('home.ms-trainer')}
        summary={
          cfg.trainer.on
            ? t('home.ms-trainer-line', { step: cfg.trainer.step, bars: tp('home.ms-bars', cfg.trainer.bars), max: cfg.trainer.max })
            : t('home.ms-off')
        }
        hint={t('home.ms-trainer-hint')}
        open={openId === 'trainer'}
        onToggle={() => toggle('trainer')}
      >
        <div className="ms-row">
          <span className="ms-row-label" id="ms-trainer-label">
            {t('home.ms-trainer-on')}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={cfg.trainer.on}
            aria-labelledby="ms-trainer-label"
            className="ms-switch"
            onClick={() => patch({ trainer: { ...cfg.trainer, on: !cfg.trainer.on } })}
          >
            <span />
          </button>
        </div>
        {cfg.trainer.on && (
          <div className="ms-custom">
            <Stepper
              label={t('home.ms-step')}
              value={cfg.trainer.step}
              min={1}
              max={20}
              format={(v) => `+${v}`}
              onChange={(step) => patch({ trainer: { ...cfg.trainer, step } })}
            />
            <Stepper
              label={t('home.ms-every')}
              value={cfg.trainer.bars}
              min={1}
              max={16}
              format={(v) => tp('home.ms-bars', v)}
              onChange={(bars) => patch({ trainer: { ...cfg.trainer, bars } })}
            />
            <Stepper
              label={t('home.ms-max')}
              value={cfg.trainer.max}
              min={40}
              max={240}
              step={5}
              onChange={(max) => patch({ trainer: { ...cfg.trainer, max } })}
            />
          </div>
        )}
      </Section>

      <Section
        id="sound"
        title={t('home.ms-sound')}
        summary={t(`home.sound-${cfg.timbre}`)}
        open={openId === 'sound'}
        onToggle={() => toggle('sound')}
      >
        <div className="ms-chips c2" role="group" aria-label={t('home.ms-sound')}>
          {CLICK_TIMBRES.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={cfg.timbre === k}
              onClick={() => {
                patch({ timbre: k });
                preview(k);
              }}
            >
              {t(`home.sound-${k}`)}
            </button>
          ))}
        </div>
      </Section>

      <button type="button" className="btn ms-done" onClick={onDone}>
        {t('home.tuning-done')}
      </button>
    </div>
  );
}
