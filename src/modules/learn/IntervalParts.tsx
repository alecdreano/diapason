import { useEffect, useRef, useState } from 'react';
import { onStopAll, playNote } from '@/audio/engine';
import { PlayButton } from '@/ui/PlayButton';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { intervalNameL } from '@/i18n/names';
import {
  INTERVAL_BY_SEMITONES,
  NAMING_EXAMPLES,
  SELECTOR_ROOT,
  SELECTOR_START,
  SHAPE_EXAMPLES,
  intervalPosition,
  intervalSteps,
  targetNote,
} from '@/data/courseIntervals';
import { INTERVAL_LESSONS, lessonView } from '@/data/intervalLessons';
import { TabStaff } from '@/modules/technique/TabStaff';
import { intervalName } from '@/theory';
import { SymbolTable, TabPlayer } from './blocks';

const MELODIC_GAP_MS = 600;
const HARMONIC_AT_MS = 1500;

/** Joue deux notes d'abord l'une après l'autre (mélodique), puis ensemble (harmonique). Renvoie l'instant de chaque colonne (ms). */
function playInterval(a: number, b: number): number[] {
  playNote(a);
  playNote(b, { delay: MELODIC_GAP_MS / 1000 });
  playNote(a, { delay: HARMONIC_AT_MS / 1000 });
  playNote(b, { delay: HARMONIC_AT_MS / 1000 });
  return [0, MELODIC_GAP_MS, HARMONIC_AT_MS];
}

/** Sélecteur : une note de départ fixe (Ré grave à vide) et un intervalle de 0 à 12 demi-tons. */
export function IntervalSelector() {
  const { fmt } = usePreferences();
  const { t, tp, locale } = useI18n();
  const [semi, setSemi] = useState(7);
  const [active, setActive] = useState<number | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const off = onStopAll(() => {
      timers.current.forEach(window.clearTimeout);
      setActive(null);
    });
    return () => {
      off();
      timers.current.forEach(window.clearTimeout);
    };
  }, []);
  const pos = intervalPosition(SELECTOR_START, semi)!;
  const a = { string: pos.start.string, fret: pos.start.fret };
  const b = { string: pos.target.string, fret: pos.target.fret };
  const columns = [[a], [b], [a, b]];
  const iv = INTERVAL_BY_SEMITONES[semi]!;
  const play = () => {
    timers.current.forEach(window.clearTimeout);
    const at = playInterval(pos.startMidi, pos.targetMidi);
    timers.current = at.map((t, i) => window.setTimeout(() => setActive(i), t));
    timers.current.push(window.setTimeout(() => setActive(null), HARMONIC_AT_MS + 900));
  };
  return (
    <figure className="ltab">
      <div className="chips" role="group" aria-label={t('learn-interval.semitones-count')}>
        {INTERVAL_BY_SEMITONES.map((_, s) => (
          <button key={s} type="button" className="chip sq" aria-pressed={s === semi} onClick={() => setSemi(s)}>
            {s}
          </button>
        ))}
      </div>
      <p style={{ marginTop: 'var(--s-2)' }}>
        <b>{tp('learn-interval.semitone-n', semi)}</b>
        {t('learn-interval.colon')}
        {fmt(SELECTOR_ROOT)} → {fmt(targetNote(SELECTOR_ROOT, semi))} = <b>{intervalNameL(locale, iv)}</b>{' '}
        <span className="legend-text">({t('learn-interval.fret-of', { name: intervalName(iv), fret: pos.target.fret })})</span>
      </p>
      <TabStaff
        columns={columns}
        bars={[2]}
        footer={[t('learn-interval.first'), t('learn-interval.second'), t('learn-interval.together')]}
        active={active}
        ariaLabel={t('learn-interval.selector-aria', { name: intervalNameL(locale, iv), fret: pos.target.fret })}
      />
      <div className="play-row" style={{ marginTop: 'var(--s-2)' }}>
        <PlayButton start={play}>{t('learn-interval.listen-both')}</PlayButton>
      </div>
    </figure>
  );
}

/** Rangée de boutons : chaque bouton joue l'intervalle depuis le Ré grave à vide. */
export function ListenRow({ semis }: { semis: readonly number[] }) {
  const { t, locale } = useI18n();
  return (
    <div className="chips" role="group" aria-label={t('learn-interval.listen-group')}>
      {semis.map((s) => {
        const pos = intervalPosition(SELECTOR_START, s)!;
        return (
          <PlayButton key={s} className="chip" start={() => void playInterval(pos.startMidi, pos.targetMidi)}>
            ▶ {intervalNameL(locale, pos.interval)}
          </PlayButton>
        );
      })}
    </div>
  );
}

export function ShapeExamples() {
  const { t, l } = useI18n();
  return (
    <div className="lfigs">
      {SHAPE_EXAMPLES.map((ex) => {
        const pos = intervalPosition(ex.start, ex.semitones, { string: ex.string })!;
        const steps = [...intervalSteps(pos, 'melodic'), ...intervalSteps(pos, 'harmonic')];
        return (
          <TabPlayer
            key={ex.id}
            steps={steps}
            bpm={70}
            bars={[2]}
            ariaLabel={t('learn-interval.tab-of', { label: l<string>(ex.label) })}
            caption={
              <>
                <b>{l<string>(ex.label)}</b> ({intervalName(pos.interval)}).
              </>
            }
          />
        );
      })}
    </div>
  );
}

/** Tableau « intervalle · distance · caractère » (fiches de l'Oreille, dans la langue courante). */
export function CharacterTable({ head }: { head: readonly string[] }) {
  const { locale } = useI18n();
  return (
    <SymbolTable
      head={head}
      rows={INTERVAL_LESSONS.filter((l) => l.interval.semitones > 0).map((l) => {
        const v = lessonView(locale, l);
        return [v.short, v.name, v.character] as const;
      })}
    />
  );
}

/** Tableau « intervalle · nom · morceaux-repères ». */
export function ReferenceTable({ head }: { head: readonly string[] }) {
  const { t, locale } = useI18n();
  return (
    <SymbolTable
      head={head}
      rows={INTERVAL_LESSONS.map((l) => {
        const v = lessonView(locale, l);
        return [
          v.short,
          v.name,
          v.examples.map((e) => `${e.title} (${t(e.direction === 'up' ? 'learn-interval.up' : 'learn-interval.down')})`).join(' ; '),
        ] as const;
      })}
    />
  );
}

export function NamingTable() {
  const { fmt } = usePreferences();
  const { t, tp, locale } = useI18n();
  return (
    <SymbolTable
      head={[t('learn-interval.naming.from-to'), t('learn-interval.naming.count'), t('learn-interval.naming.name')]}
      rows={NAMING_EXAMPLES.map((e) => {
        const iv = { degree: e.degree, semitones: e.semitones };
        return [`${fmt(e.from)} → ${fmt(e.to)}`, tp('learn-interval.naming.letters', e.degree), intervalNameL(locale, iv)] as const;
      })}
    />
  );
}
