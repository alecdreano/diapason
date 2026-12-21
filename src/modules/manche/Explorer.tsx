import { useMemo, useState } from 'react';
import { RootPicker } from '@/modules/shared/RootPicker';
import { ParamPill } from '@/ui/ParamPill';
import { playNote } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { Segmented } from '@/ui/Controls';
import { useI18n } from '@/i18n';
import { Fretboard, type FretMark } from '@/ui/Fretboard';
import { type FretPosition, type Note, enharmonicNames, pitchClass, midiAt, mod, positionsOfPitchClass } from '@/theory';
import { NATURAL_PITCH_CLASSES } from './quizLogic';

type Guides = 'naturals' | 'none';

export function Explorer({ maxFret, minFret = 0, onPan }: { maxFret: number; minFret?: number; onPan?: (start: number) => void }) {
  const { fmt, tuning } = usePreferences();
  const { t } = useI18n();
  // Par défaut aucune note n'est choisie : tout le manche est affiché. Repères : aucun par défaut.
  const [root, setRoot] = useState<Note | null>(null);
  const pc = root ? pitchClass(root) : null;
  const setPc = (p: number) => setRoot(enharmonicNames(p)[0]!);
  const [guides, setGuides] = useState<Guides>('none');

  const names = (p: number) => enharmonicNames(p).map(fmt).join(' / ');
  const positions = useMemo(
    () => (pc === null ? [] : positionsOfPitchClass(pc, maxFret, tuning).filter((p) => p.fret >= minFret)),
    [pc, maxFret, minFret, tuning],
  );

  const marks = useMemo<FretMark[]>(() => {
    const out: FretMark[] = [];
    if (pc === null) {
      // Toutes les notes : les naturelles en plein, les altérées en filigrane.
      for (let p = 0; p < 12; p++) {
        const natural = NATURAL_PITCH_CLASSES.includes(p);
        for (const pos of positionsOfPitchClass(p, maxFret, tuning).filter((q) => q.fret >= minFret))
          out.push({ ...pos, variant: natural ? 'note' : 'ghost', label: fmt(enharmonicNames(p)[0]!) });
      }
      return out;
    }
    if (guides === 'naturals') {
      for (const np of NATURAL_PITCH_CLASSES) {
        if (np === pc) continue;
        for (const p of positionsOfPitchClass(np, maxFret, tuning).filter((q) => q.fret >= minFret))
          out.push({ ...p, variant: 'ghost', label: fmt(enharmonicNames(np)[0]!) });
      }
    }
    const label = fmt(enharmonicNames(pc)[0]!);
    for (const p of positions) out.push({ ...p, variant: 'root', label });
    return out;
  }, [guides, pc, positions, maxFret, minFret, fmt, tuning]);

  const onPositionClick = (p: FretPosition) => {
    const midi = midiAt(p.string, p.fret, tuning);
    setPc(mod(midi, 12));
    playNote(midi);
  };

  return (
    <>
      <div className="tool">
        <div className="tool-head param-bar">
          <ParamPill label={t('fretboard.explorer.note')} value={root ? fmt(root) : t('fretboard.explorer.all')}>
            {(close) => (
              <div className="mn-notepick">
                <button
                  type="button"
                  className="chip"
                  aria-pressed={root === null}
                  onClick={() => {
                    setRoot(null);
                    close();
                  }}
                >
                  {t('fretboard.explorer.all')}
                </button>
                <RootPicker
                  value={root}
                  onChange={(n) => {
                    setRoot(n);
                    playNote(48 + pitchClass(n)); // octave de Do3
                  }}
                />
              </div>
            )}
          </ParamPill>
          {pc !== null && (
            <Segmented
              pill
              label={t('fretboard.explorer.guides')}
              value={guides}
              onChange={setGuides}
              options={[
                { value: 'naturals', label: t('fretboard.explorer.naturals') },
                { value: 'none', label: t('fretboard.explorer.none') },
              ]}
            />
          )}
        </div>
        <div className="tool-body">
          <Fretboard
            marks={marks}
            minFret={minFret}
            maxFret={maxFret}
            onPan={onPan}
            onPositionClick={onPositionClick}
            ariaLabel={pc === null ? t('fretboard.explorer.ariaAll') : t('fretboard.explorer.aria', { note: names(pc) })}
          />
          <p className="mn-hint">{t('fretboard.explorer.hint')}</p>
        </div>
      </div>
      <div className="facts">
        <div>
          <p className="eyebrow">{t('fretboard.explorer.howTitle')}</p>
          <ul className="mn-tips">
            <li>{t('fretboard.explorer.tip1')}</li>
            <li>{t('fretboard.explorer.tip2')}</li>
            <li>{t('fretboard.explorer.tip3')}</li>
          </ul>
        </div>
        <div>
          <p className="eyebrow">{t('fretboard.explorer.markTitle')}</p>
          <ul className="mn-tips">
            <li>{t('fretboard.explorer.mark1')}</li>
            <li>{t('fretboard.explorer.mark2')}</li>
            <li>{t('fretboard.explorer.mark3')}</li>
          </ul>
        </div>
      </div>
    </>
  );
}
