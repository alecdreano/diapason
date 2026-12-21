import { useMemo, useState } from 'react';
import './dictionary.css';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { scaleName } from '@/i18n/names';
import { playNote, playSequence } from '@/audio/engine';
import { RootPicker } from '@/modules/shared/RootPicker';
import { ChipGroup, Segmented } from '@/ui/Controls';
import { type FretMark, Fretboard } from '@/ui/Fretboard';
import { PlayButton } from '@/ui/PlayButton';
import {
  type FretPosition,
  type Note,
  SCALES,
  type ScaleId,
  degreeLabel,
  midiAt,
  mod,
  pitchClass,
  scaleRunMidi,
  scaleTones,
  simpleDegree,
} from '@/theory';
import { SCALE_LEVEL, forLevel } from '@/data/levels';
import { DegreeLegend } from '@/ui/DegreeLegend';

const SIMPLE: ScaleId[] = ['pentatonicMinor', 'pentatonicMajor', 'major', 'naturalMinor', 'blues'];
const EXPERT: ScaleId[] = ['dorian', 'phrygian', 'lydian', 'mixolydian', 'locrian', 'harmonicMinor'];

/** Dictionnaire de gammes : à gauche les choix, à droite le résultat. On part de rien. */
export function ScaleDictionary() {
  const { fmt, level } = usePreferences();
  const { t, locale } = useI18n();
  const [root, setRoot] = useState<Note | null>(null);
  const [id, setId] = useState<ScaleId | null>(null);
  const [labels, setLabels] = useState<'notes' | 'degrees'>('notes');
  const list = forLevel([...SIMPLE, ...EXPERT], (id) => SCALE_LEVEL[id], level);
  const scale = id ? SCALES[id] : null;
  const tones = useMemo(() => (root && scale ? scaleTones(root, scale) : []), [root, scale]);
  const marks = useMemo<FretMark[]>(() => {
    const byPc = new Map(tones.map((tn) => [pitchClass(tn.note), tn] as const));
    const out: FretMark[] = [];
    for (let s = 1; s <= 6; s++)
      for (let f = 0; f <= 12; f++) {
        const tone = byPc.get(mod(midiAt(s as 1, f), 12));
        if (!tone) continue;
        out.push({
          string: s as 1,
          fret: f,
          variant: tone.interval.semitones === 0 ? 'root' : 'note',
          degree: simpleDegree(tone.interval),
          label: labels === 'notes' ? fmt(tone.note) : degreeLabel(tone.interval),
        });
      }
    return out;
  }, [tones, labels, fmt]);

  return (
    <div className="dict2">
      <aside className="dict2-side">
        <div className="dict2-block">
          <span className="eyebrow">{t('home-tools.root')}</span>
          <RootPicker value={root} onChange={setRoot} />
        </div>
        <div className="dict2-block">
          <span className="eyebrow">{t('home-tools.scale')}</span>
          <ChipGroup
            label={t('home-tools.scale')}
            value={id as ScaleId}
            onChange={setId}
            options={list.map((s) => ({ value: s, label: scaleName(locale, s) }))}
          />
        </div>
      </aside>

      <section className="dict2-main" aria-live="polite">
        {!root || !scale ? (
          <div className="dict2-empty">
            <span aria-hidden="true">♪</span>
            <p>{t('home-tools.scale-empty')}</p>
          </div>
        ) : (
          <>
            <header className="dict2-hero">
              <h3 className="dict-name">
                {fmt(root)} <span>{scaleName(locale, id!).toLowerCase()}</span>
              </h3>
              <ul className="dict-notes" aria-label={t('home-tools.scale-notes')}>
                {tones.map((tn, i) => (
                  <li key={i} data-root={i === 0}>
                    <b>{fmt(tn.note)}</b>
                    <small>{degreeLabel(tn.interval)}</small>
                  </li>
                ))}
              </ul>
            </header>
            <div className="dict-board">
              <Fretboard
                marks={marks}
                maxFret={12}
                onPositionClick={(p: FretPosition) => playNote(midiAt(p.string, p.fret))}
                ariaLabel={t('home-tools.board', { name: scaleName(locale, id!), root: fmt(root) })}
              />
            </div>
            <DegreeLegend degrees={tones.map((tn) => simpleDegree(tn.interval))} />
            <div className="dict-actions">
              <PlayButton start={() => playSequence(scaleRunMidi(48 + pitchClass(root), scale), 330)}>
                {t('home-tools.listen-scale')}
              </PlayButton>
              <Segmented
                label={t('home-tools.labels')}
                value={labels}
                onChange={setLabels}
                options={[
                  { value: 'notes', label: t('home-tools.notes') },
                  { value: 'degrees', label: t('home-tools.degrees') },
                ]}
              />
            </div>
          </>
        )}
      </section>
    </div>
  );
}
