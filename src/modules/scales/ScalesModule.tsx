import './scales.css';
import { ScaleSongs } from './ScaleSongs';
import { RootPicker } from '@/modules/shared/RootPicker';
import { PlayButton } from '@/ui/PlayButton';
import { useMemo, useState } from 'react';
import { playNote, playSequence } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { SCALE_INFO } from '@/data/scaleInfo';
import { ChipGroup, Segmented } from '@/ui/Controls';
import { Fretboard, type FretMark } from '@/ui/Fretboard';
import {
  type Note,
  note,
  SCALES,
  type FretPosition,
  type ScaleId,
  degreeLabel,
  midiAt,
  mod,
  pitchClass,
  scalePositions,
  scaleRunMidi,
  scaleTones,
  simpleDegree,
} from '@/theory';
import { SCALE_LEVEL, forLevel } from '@/data/levels';
import { panWindow, MAX_PAN } from '@/ui/neckWindow';
import { DegreeLegend } from '@/ui/DegreeLegend';
import { useI18n } from '@/i18n';
import { scaleName } from '@/i18n/names';

const SCALE_ORDER: ScaleId[] = ['pentatonicMinor', 'pentatonicMajor', 'major', 'naturalMinor', 'blues'];
/** Modes et mineure harmonique : niveau avancé (voir `SCALE_LEVEL`). */
const EXPERT_SCALES: ScaleId[] = ['dorian', 'phrygian', 'lydian', 'mixolydian', 'locrian', 'harmonicMinor'];

export function ScalesModule() {
  const { fmt, level } = usePreferences();
  const { t, l, locale } = useI18n();
  const [root, setRoot] = useState<Note>(note(5)); // La
  const pc = pitchClass(root);
  const [scaleChoice, setScaleId] = useState<ScaleId>('pentatonicMinor');
  const scaleOrder = forLevel([...SCALE_ORDER, ...EXPERT_SCALES], (id) => SCALE_LEVEL[id], level);
  const scaleId = scaleOrder.includes(scaleChoice) ? scaleChoice : 'pentatonicMinor';
  const [labels, setLabels] = useState<'notes' | 'degrees'>('notes');
  const [boxIndex, setBoxIndex] = useState(-1); // -1 = toute la gamme, partout
  const [others, setOthers] = useState(true); // montrer le reste de la gamme en filigrane
  const [start, setStart] = useState(0); // début de la fenêtre de 12 frettes
  const { minFret, maxFret } = panWindow(start);
  const scale = SCALES[scaleId];
  const tones = useMemo(() => scaleTones(root, scale), [root, scale]);
  const boxes = useMemo(() => scalePositions(root, scale), [root, scale]);
  const box = boxIndex >= 0 ? boxes[Math.min(boxIndex, boxes.length - 1)] : undefined;

  const marks = useMemo<FretMark[]>(() => {
    const byPc = new Map(tones.map((t) => [pitchClass(t.note), t] as const));
    const inBox = box ? new Set(box.positions.map((p) => `${p.string}:${p.fret}`)) : null;
    const out: FretMark[] = [];
    for (let s = 1; s <= 6; s++)
      for (let f = minFret; f <= maxFret; f++) {
        const tone = byPc.get(mod(midiAt(s as 1, f), 12));
        if (!tone) continue;
        const outside = inBox !== null && !inBox.has(`${s}:${f}`);
        if (outside && !others) continue;
        out.push({
          string: s as 1,
          fret: f,
          variant: outside ? 'ghost' : tone.interval.semitones === 0 ? 'root' : 'note',
          degree: simpleDegree(tone.interval),
          label: labels === 'notes' ? fmt(tone.note) : degreeLabel(tone.interval),
        });
      }
    return out;
  }, [tones, box, labels, fmt, others, minFret, maxFret]);
  const choosePosition = (i: number) => {
    setBoxIndex(i);
    const b = i >= 0 ? boxes[i] : undefined;
    if (b) setStart(Math.max(0, Math.min(MAX_PAN, b.from - (b.from > 0 ? 1 : 0)))); // amène le schéma dans la fenêtre
  };
  const nameInSentence = (id: ScaleId) => (locale === 'fr' ? scaleName(locale, id).toLowerCase() : scaleName(locale, id));

  const rootMidi = 48 + pc; // Do3 + hauteur
  const playScale = (down: boolean) => {
    const run = scaleRunMidi(rootMidi, scale);
    playSequence(down ? [...run].reverse() : run, 330);
  };
  const onPositionClick = (p: FretPosition) => playNote(midiAt(p.string, p.fret));

  const steps = scale.intervals.map((iv, i) => (scale.intervals[i + 1]?.semitones ?? 12) - iv.semitones);
  const stepName = (n: number) => (n === 1 ? '½' : n === 2 ? '1' : n === 3 ? '1½' : String(n / 2));

  return (
    <>
      <div className="page-title">
        <h1>{t('scales.title')}</h1>
      </div>
      <div className="tool">
        <div className="tool-head">
          <div className="field">
            <span className="eyebrow">{t('scales.root')}</span>
            <RootPicker value={root} onChange={setRoot} />
          </div>
          <div className="field">
            <span className="eyebrow">{t('scales.scale')}</span>
            <ChipGroup
              label={t('scales.scale')}
              value={scaleId}
              onChange={(v) => {
                setScaleId(v);
                setBoxIndex(-1);
                setStart(0);
              }}
              options={scaleOrder.map((id) => ({ value: id, label: scaleName(locale, id) }))}
            />
          </div>
        </div>
        <div className="tool-head">
          <div className="field">
            <span className="eyebrow">{t('scales.position')}</span>
            <ChipGroup
              label={t('scales.positionAria')}
              value={boxIndex}
              onChange={choosePosition}
              options={[
                { value: -1, label: t('scales.allPositions') },
                ...boxes.map((b, i) => ({ value: i, label: String(b.number) })),
              ]}
            />
          </div>
          {box && (
            <div className="field">
              <span className="eyebrow">{t('scales.others')}</span>
              <Segmented
                label={t('scales.others')}
                value={others ? 'on' : 'off'}
                onChange={(v) => setOthers(v === 'on')}
                options={[
                  { value: 'on', label: t('scales.others.on') },
                  { value: 'off', label: t('scales.others.off') },
                ]}
              />
            </div>
          )}
          <div className="field">
            <span className="eyebrow">{t('scales.labels')}</span>
            <Segmented
              label={t('scales.labels')}
              value={labels}
              onChange={setLabels}
              options={[
                { value: 'notes', label: t('scales.labels.notes') },
                { value: 'degrees', label: t('scales.labels.degrees') },
              ]}
            />
          </div>
        </div>
        <Fretboard
          marks={marks}
          minFret={minFret}
          maxFret={maxFret}
          onPan={setStart}
          onPositionClick={onPositionClick}
          ariaLabel={t('scales.fretboardAria', { scale: scaleName(locale, scaleId), root: fmt(root) })}
        />
        <DegreeLegend degrees={tones.map((t) => simpleDegree(t.interval))} />
        <div className="legend">
          <div className="sc-name">
            {fmt(root)} — {nameInSentence(scaleId)}
          </div>
          <div className="sc-actions">
            <PlayButton start={() => playScale(false)}>{t('scales.ascend')}</PlayButton>
            <PlayButton className="btn ghost" start={() => playScale(true)}>
              {t('scales.descend')}
            </PlayButton>
          </div>
        </div>
      </div>
      <div className="sc-facts">
        <div>
          <p className="eyebrow">{t('scales.theNotes')}</p>
          <p className="sc-notes">
            {tones.map((t, i) => (
              <span key={i}>
                {i > 0 && ' · '}
                <span className={`dt d${simpleDegree(t.interval)}`}>{fmt(t.note)}</span>
              </span>
            ))}
          </p>
          <p className="sc-small">
            {t('scales.degreesLine')}{' '}
            {tones.map((t, i) => (
              <span key={i}>
                {i > 0 && ' · '}
                <span className={`dt d${simpleDegree(t.interval)}`}>{degreeLabel(t.interval)}</span>
              </span>
            ))}
          </p>
          <p className="sc-small">{t('scales.stepsLine', { steps: steps.map(stepName).join(' – ') })}</p>
        </div>
        <div>
          <p className="eyebrow">{t('scales.whatFor')}</p>
          <p>{l(SCALE_INFO[scaleId].use)}</p>
          <p className="sc-small">{l(SCALE_INFO[scaleId].tip)}</p>
        </div>
      </div>
      <ScaleSongs scaleId={scaleId} />
    </>
  );
}
