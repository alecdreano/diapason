import { useState } from 'react';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import {
  STRING_COUNTS,
  type StringCount,
  buildTuning,
  clampTunerMidi,
  findTunerPreset,
  midiOctave,
  presetsFor,
  resizeCustom,
  shiftRange,
  tabStringNumber,
} from '@/theory';
import { CUSTOM_ID, type ResolvedTuning, type Saved } from '@/modules/tools/TunerTool';

interface Props {
  saved: Saved;
  tuning: ResolvedTuning;
  onChange: (next: Saved) => void;
  onDone: () => void;
}

/** Libellé d'une transposition : « −2 demi-tons », « +1 demi-ton », ou « Hauteur d'origine ». */
export function useShiftLabel() {
  const { t, tp } = useI18n();
  return (shift: number) => (shift === 0 ? t('home.shift-zero') : `${shift < 0 ? '−' : '+'}${tp('home.shift-semis', Math.abs(shift))}`);
}

/**
 * Choix de l'accordage, affiché à la place de l'accordeur (pas de menu flottant : rien ne peut sortir du cadre).
 * 6 ou 7 cordes → liste de noms → transposition, ou mode personnalisé avec une note par corde.
 */
export function TuningPicker({ saved, tuning, onChange, onDone }: Props) {
  const { t } = useI18n();
  const { fmt } = usePreferences();
  const shiftLabel = useShiftLabel();
  const [tab, setTab] = useState<StringCount>(tuning.count);

  const preset = tuning.isCustom ? undefined : findTunerPreset(saved.tuning);
  const range = preset ? shiftRange(preset.midi) : { min: 0, max: 0 };

  const pickCount = (count: StringCount) => {
    setTab(count);
    if (saved.tuning === CUSTOM_ID) onChange({ ...saved, custom: resizeCustom(saved.custom, count) });
    else if (tuning.count !== count) onChange({ ...saved, tuning: presetsFor(count)[0]!.id, shift: 0 }); // on change de famille : premier accordage de la liste
  };
  const pickPreset = (id: string) => onChange({ ...saved, tuning: id, shift: 0 });
  const pickCustom = () => onChange({ ...saved, tuning: CUSTOM_ID, custom: resizeCustom(saved.custom, tab) });
  const setShift = (shift: number) => onChange({ ...saved, shift: Math.min(range.max, Math.max(range.min, shift)) });
  const nudge = (index: number, by: number) =>
    onChange({ ...saved, custom: saved.custom.map((m, i) => (i === index ? clampTunerMidi(m + by) : m)) });

  const customTuning = buildTuning(saved.custom, saved.flat);
  const count = saved.custom.length;

  return (
    <div className="tn-picker" data-custom={saved.tuning === CUSTOM_ID || undefined}>
      <header className="tn-picker-head">
        <button type="button" className="tn-back" onClick={onDone} aria-label={t('home.tuning-back')}>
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
        <h3>{t('home.tuning-title')}</h3>
      </header>

      <div className="hm-seg" role="group" aria-label={t('home.strings-count')}>
        {STRING_COUNTS.map((c) => (
          <button key={c} type="button" aria-pressed={tab === c} onClick={() => pickCount(c)}>
            {t(`home.strings-${c}`)}
          </button>
        ))}
      </div>

      <ul className="tn-list" role="listbox" aria-label={t('home.tuning-label')}>
        {presetsFor(tab).map((p) => (
          <li key={p.id}>
            <button type="button" role="option" aria-selected={saved.tuning === p.id} onClick={() => pickPreset(p.id)}>
              {t(`home.tuning-${p.id}`)}
            </button>
          </li>
        ))}
        <li>
          <button type="button" role="option" aria-selected={saved.tuning === CUSTOM_ID && count === tab} onClick={pickCustom}>
            {t('home.tuning-custom')}
          </button>
        </li>
      </ul>

      {preset && (
        <section className="tn-block" aria-label={t('home.transpose')}>
          <div className="tn-block-head">
            <h4>{t('home.transpose')}</h4>
            {saved.shift !== 0 && (
              <button type="button" className="tn-link" onClick={() => setShift(0)}>
                {t('home.transpose-reset')}
              </button>
            )}
          </div>
          <div className="tn-stepper">
            <button
              type="button"
              onClick={() => setShift(saved.shift - 1)}
              disabled={saved.shift <= range.min}
              aria-label={t('home.transpose-down')}
            >
              −
            </button>
            <output aria-live="polite" className={saved.shift === 0 ? 'dim' : ''}>
              {shiftLabel(tuning.shift)}
            </output>
            <button
              type="button"
              onClick={() => setShift(saved.shift + 1)}
              disabled={saved.shift >= range.max}
              aria-label={t('home.transpose-up')}
            >
              +
            </button>
          </div>
          <p className="tn-hint">{t('home.transpose-hint')}</p>
        </section>
      )}

      {saved.tuning === CUSTOM_ID && (
        <section className="tn-block" aria-label={t(count === 7 ? 'home.custom-title-7' : 'home.custom-title')}>
          <div className="tn-block-head">
            <h4>{t(count === 7 ? 'home.custom-title-7' : 'home.custom-title')}</h4>
            <div className="tn-acc" role="group" aria-label={t('home.custom-accidentals')}>
              <button type="button" aria-pressed={saved.flat} onClick={() => onChange({ ...saved, flat: true })}>
                ♭
              </button>
              <button type="button" aria-pressed={!saved.flat} onClick={() => onChange({ ...saved, flat: false })}>
                ♯
              </button>
            </div>
          </div>
          <ul className="tn-custom">
            {customTuning.notes.map((n, i) => {
              const num = tabStringNumber(i, count);
              return (
                <li key={i}>
                  <span className="tn-custom-num">{t('home.custom-string', { n: num })}</span>
                  <button type="button" onClick={() => nudge(i, -1)} aria-label={t('home.custom-lower', { n: num })}>
                    −
                  </button>
                  <b>
                    {fmt(n)}
                    <sub>{midiOctave(saved.custom[i]!)}</sub>
                  </b>
                  <button type="button" onClick={() => nudge(i, 1)} aria-label={t('home.custom-raise', { n: num })}>
                    +
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <button type="button" className="btn tn-done" onClick={onDone}>
        {t('home.tuning-done')}
      </button>
    </div>
  );
}
