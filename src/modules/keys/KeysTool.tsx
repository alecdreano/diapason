import { useMemo, useState } from 'react';
import { RootPicker } from '@/modules/shared/RootPicker';
import { PlayButton } from '@/ui/PlayButton';
import { playChord } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { functionNameL, progressionNameL, progressionNoteL } from '@/i18n/names';
import { simplestPosition } from '@/data/chordPositions';
import { ChordCard } from '@/modules/shared/ChordCard';
import { Segmented } from '@/ui/Controls';
import '@/modules/chords/chords.css';
import {
  type Note,
  note,
  PROGRESSIONS,
  type KeyMode,
  capoOptions,
  chordSymbol,
  CHORD_TYPES,
  diatonicChords,
  diatonicSymbol,
  formatNote,
  progressionChords,
  shapeRoot,
  voicingMidi,
} from '@/theory';

export function KeysTool() {
  const { fmt, notation, level } = usePreferences();
  const { t, locale } = useI18n();
  const advanced = level >= 3; // septièmes : niveau avancé
  const [root, setRoot] = useState<Note>(note(0));
  const [mode, setMode] = useState<KeyMode>('major');
  const [seventhsChoice, setSevenths] = useState(false);
  const sevenths = advanced && seventhsChoice;
  const [capo, setCapo] = useState(0);
  const chords = useMemo(() => diatonicChords(root, mode, sevenths), [root, mode, sevenths]);
  const options = useMemo(() => capoOptions(root, mode), [root, mode]);
  const progs = PROGRESSIONS.filter((p) => p.mode === mode);
  const keyName = `${fmt(root)} ${mode === 'major' ? t('chords.major') : t('chords.minor')}`;
  const shapeKey = shapeRoot(root, capo);

  const playProgression = (list: ReturnType<typeof progressionChords>) => {
    list.forEach((c, i) => {
      const pos = simplestPosition(c.root, c.type);
      if (pos) playChord(voicingMidi(pos.voicing), { delay: i * 1.1 });
    });
  };

  return (
    <>
      <div className="tool">
        <div className="tool-head">
          <div className="field">
            <span className="eyebrow">{t('chords.keys.key')}</span>
            <RootPicker value={root} onChange={setRoot} />
          </div>
          <div className="field">
            <span className="eyebrow">{t('chords.keys.mode')}</span>
            <Segmented
              label={t('chords.keys.mode')}
              value={mode}
              onChange={setMode}
              options={[
                { value: 'major', label: t('chords.major').replace(/^./, (c) => c.toUpperCase()) },
                { value: 'minor', label: t('chords.minor').replace(/^./, (c) => c.toUpperCase()) },
              ]}
            />
          </div>
          {advanced && (
            <div className="field">
              <span className="eyebrow">{t('chords.keys.chords')}</span>
              <Segmented
                label={t('chords.keys.chords')}
                value={sevenths ? 's' : 't'}
                onChange={(v) => setSevenths(v === 's')}
                options={[
                  { value: 't', label: t('chords.keys.simple') },
                  { value: 's', label: t('chords.keys.sevenths') },
                ]}
              />
            </div>
          )}
        </div>
        <div className="tool-body">
          <p className="eyebrow">{t('chords.keys.chordsOf', { key: keyName })}</p>
          <div className="ccards">
            {chords.map((c) => (
              <ChordCard key={c.degree} root={c.root} type={c.type} symbol={diatonicSymbol(c, notation)} caption={c.roman}>
                <span className={'fn fn-' + c.fn}>{functionNameL(locale, c.fn)}</span>
              </ChordCard>
            ))}
          </div>
          <p className="legend-text">{t('chords.keys.hint')}</p>
        </div>
      </div>

      <section className="keys-section">
        <h2 className="sub-title">{t('chords.keys.progs', { key: keyName })}</h2>
        <div className="progs">
          {progs.map((p) => {
            const list = progressionChords(root, p, notation);
            return (
              <div key={p.id} className="prog">
                <div className="prog-head">
                  <b className="prog-name">{progressionNameL(locale, p)}</b>
                  <PlayButton className="btn ghost" start={() => playProgression(list)}>
                    {t('chords.keys.listen')}
                  </PlayButton>
                </div>
                <div className="prog-chords">
                  {list.map((c, i) => (
                    <span key={i} className="prog-chord">
                      <i>{c.roman}</i>
                      {c.symbol}
                    </span>
                  ))}
                </div>
                <p className="legend-text">{progressionNoteL(locale, p)}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="keys-section">
        <h2 className="sub-title">{t('chords.keys.capoTitle')}</h2>
        <p className="lede">{t('chords.keys.capoLede', { key: keyName })}</p>
        <div className="capo-grid" role="group" aria-label={t('chords.keys.capoAria')}>
          {options.map((o) => (
            <button
              key={o.capo}
              type="button"
              className="capo-opt"
              aria-pressed={o.capo === capo}
              data-easy={o.easy}
              onClick={() => setCapo(o.capo)}
            >
              <span className="capo-n">{o.capo === 0 ? t('chords.keys.noCapo') : t('chords.keys.capoN', { n: o.capo })}</span>
              <span className="capo-k">
                {t('chords.keys.shapesIn', { key: formatNote(o.shapeKey, notation) + (mode === 'minor' ? 'm' : '') })}
              </span>
              {o.easy && <span className="tag">{t('chords.keys.easy')}</span>}
            </button>
          ))}
        </div>
        <div className="tool">
          <div className="tool-body capo-now">
            <p className="eyebrow">
              {t('chords.keys.youPlay', { capo: capo === 0 ? t('chords.keys.noCapo') : t('chords.keys.capoFret', { n: capo }) })}
            </p>
            <div className="prog-chords">
              {chords.map((c) => {
                const sh = shapeRoot(c.root, capo);
                const sym = chordSymbol(sh, CHORD_TYPES[c.type], notation);
                return (
                  <span key={c.degree} className="prog-chord">
                    <i>{diatonicSymbol(c, notation)}</i>
                    {sym}
                  </span>
                );
              })}
            </div>
            <p className="legend-text">
              {t('chords.keys.capoNote', {
                key: `${formatNote(shapeKey, notation)} ${mode === 'minor' ? t('chords.minor') : t('chords.major')}`,
              })}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
