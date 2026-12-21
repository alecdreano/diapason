import { useMemo, useState } from 'react';
import { RootPicker } from '@/modules/shared/RootPicker';
import { playNote } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { Segmented } from '@/ui/Controls';
import { useI18n } from '@/i18n';
import { Fretboard, type FretMark } from '@/ui/Fretboard';
import {
  type FretPosition,
  type Note,
  STRING_NUMBERS,
  enharmonicNames,
  pitchClass,
  midiAt,
  mod,
  openStringMidi,
  positionsOfPitchClass,
} from '@/theory';
import { NATURAL_PITCH_CLASSES } from './quizLogic';

type Guides = 'naturals' | 'none';

export function Explorer({ maxFret }: { maxFret: number }) {
  const { fmt, tuning } = usePreferences();
  const { t, tp } = useI18n();
  // Par défaut aucune note n'est choisie : tout le manche est affiché. Repères : aucun par défaut.
  const [root, setRoot] = useState<Note | null>(null);
  const pc = root ? pitchClass(root) : null;
  const setPc = (p: number) => setRoot(enharmonicNames(p)[0]!);
  const [guides, setGuides] = useState<Guides>('none');

  const names = (p: number) => enharmonicNames(p).map(fmt).join(' / ');
  const positions = useMemo(() => (pc === null ? [] : positionsOfPitchClass(pc, maxFret, tuning)), [pc, maxFret, tuning]);

  const marks = useMemo<FretMark[]>(() => {
    const out: FretMark[] = [];
    if (pc === null) {
      // Toutes les notes : les naturelles en plein, les altérées en filigrane.
      for (let p = 0; p < 12; p++) {
        const natural = NATURAL_PITCH_CLASSES.includes(p);
        for (const pos of positionsOfPitchClass(p, maxFret, tuning))
          out.push({ ...pos, variant: natural ? 'note' : 'ghost', label: fmt(enharmonicNames(p)[0]!) });
      }
      return out;
    }
    if (guides === 'naturals') {
      for (const np of NATURAL_PITCH_CLASSES) {
        if (np === pc) continue;
        for (const p of positionsOfPitchClass(np, maxFret, tuning))
          out.push({ ...p, variant: 'ghost', label: fmt(enharmonicNames(np)[0]!) });
      }
    }
    const label = fmt(enharmonicNames(pc)[0]!);
    for (const p of positions) out.push({ ...p, variant: 'root', label });
    return out;
  }, [guides, pc, positions, maxFret, fmt, tuning]);

  const onPositionClick = (p: FretPosition) => {
    const midi = midiAt(p.string, p.fret, tuning);
    setPc(mod(midi, 12));
    playNote(midi);
  };

  const byString = STRING_NUMBERS.map((s) => ({
    string: s,
    open: fmt(enharmonicNames(mod(openStringMidi(s, tuning), 12))[0]!),
    frets: positions.filter((p) => p.string === s).map((p) => p.fret),
  }));

  return (
    <div className="tool">
      <div className="tool-head">
        <div className="field">
          <span className="eyebrow">{t('fretboard.explorer.note')}</span>
          <RootPicker
            value={root}
            onChange={(n) => {
              setRoot(n);
              playNote(48 + pitchClass(n)); // octave de Do3
            }}
          />
          <button type="button" className="chip" aria-pressed={root === null} onClick={() => setRoot(null)}>
            {t('fretboard.explorer.all')}
          </button>
        </div>
        {pc !== null && (
          <div className="field">
            <span className="eyebrow">{t('fretboard.explorer.guides')}</span>
            <Segmented
              label={t('fretboard.explorer.guidesAria')}
              value={guides}
              onChange={setGuides}
              options={[
                { value: 'naturals', label: t('fretboard.explorer.naturals') },
                { value: 'none', label: t('fretboard.explorer.none') },
              ]}
            />
          </div>
        )}
      </div>
      <div className="tool-body">
        <Fretboard
          marks={marks}
          maxFret={maxFret}
          onPositionClick={onPositionClick}
          ariaLabel={pc === null ? t('fretboard.explorer.ariaAll') : t('fretboard.explorer.aria', { note: names(pc) })}
        />
        <div className="legend">
          <div className="mn-name">
            {pc === null ? t('fretboard.explorer.all') : names(pc)}
            <small>
              {pc === null
                ? t('fretboard.explorer.allCount', { max: maxFret })
                : tp('fretboard.explorer.count', positions.length, { max: maxFret })}
            </small>
          </div>
          <span className="mn-hint">{t(pc === null ? 'fretboard.explorer.hintAll' : 'fretboard.explorer.hint')}</span>
        </div>
        {pc !== null && (
          <div className="mn-positions">
            {byString.map((r) => (
              <div key={r.string}>
                <b>{t('fretboard.explorer.string', { n: r.string, open: r.open })}</b>
                {r.frets.length ? r.frets.map((f) => (f === 0 ? t('fretboard.open') : f)).join(' · ') : '—'}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
