import { useCallback, useEffect, useMemo, useState } from 'react';
import { PlayButton } from '@/ui/PlayButton';
import { playChord } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { chordFullNameL, progressionNameL } from '@/i18n/names';
import { MultiChips, Segmented } from '@/ui/Controls';
import { loadJson, saveJson } from '@/app/storage';
import { availableTypes, typeLabel } from './selection';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { voicingDegrees } from './view';
import { CHORD_TYPES, type ChordTypeId, chordSymbol, voicingMidi } from '@/theory';
import { type PracticeGrid, type PracticeStyle, drawGrid } from './practice';
import { useGridPlayer } from './useGridPlayer';
import { positionLabel } from './view';
import './chords.css';

export function ChordPractice() {
  const { fmt, notation, level } = usePreferences();
  const { t, locale } = useI18n();
  const [style, setStyle] = useState<PracticeStyle>('all');
  const [barres, setBarres] = useState(false);
  const [loop, setLoop] = useState(false);
  // Couleurs d'accord ajoutées (aucune par défaut) ; on ne garde que celles du niveau de l'utilisateur.
  const options = useMemo<readonly ChordTypeId[]>(() => availableTypes(level).filter((ty) => ty !== 'major' && ty !== 'minor'), [level]);
  const [saved, setSaved] = useState<ChordTypeId[]>(() => loadJson<ChordTypeId[]>('chords.practice.types', []));
  const types = useMemo(() => saved.filter((ty) => options.includes(ty)), [saved, options]);
  const toggleType = (ty: ChordTypeId) =>
    setSaved((cur) => {
      const next = cur.includes(ty) ? cur.filter((x) => x !== ty) : [...cur, ty];
      saveJson('chords.practice.types', next);
      return next;
    });
  const [grid, setGrid] = useState<PracticeGrid | null>(null);
  const [revealed, setRevealed] = useState<ReadonlySet<number>>(new Set());

  const draw = useCallback(() => {
    setGrid((prev) => drawGrid({ style, barres, types }, Math.random, prev ?? undefined));
    setRevealed(new Set());
  }, [style, barres, types]);

  // Nouvelle grille au premier affichage et à chaque changement de réglage.
  useEffect(draw, [draw]);

  const chords = useMemo(() => grid?.chords ?? [], [grid]);
  const midis = useMemo(() => chords.map((c) => voicingMidi(c.position.voicing)), [chords]);
  const player = useGridPlayer(midis, loop);

  // Changer de grille coupe la lecture en cours.
  const { playing, toggle } = player;
  useEffect(() => {
    if (grid && playing) toggle();
  }, [grid]);

  const reveal = (i: number) => {
    const c = chords[i];
    if (!c) return;
    setRevealed((cur) => {
      const next = new Set(cur);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
    if (!revealed.has(i)) playChord(voicingMidi(c.position.voicing));
  };
  const allRevealed = chords.length > 0 && revealed.size === chords.length;

  return (
    <div className="tool">
      <div className="tool-head">
        <div className="field">
          <Segmented
            pill
            label={t('chords.practice.styleAria')}
            value={style}
            onChange={setStyle}
            options={[
              { value: 'all', label: t('chords.practice.all') },
              { value: 'major', label: t('chords.major').replace(/^./, (c) => c.toUpperCase()) },
              { value: 'minor', label: t('chords.minor').replace(/^./, (c) => c.toUpperCase()) },
              { value: 'blues', label: t('chords.practice.blues') },
            ]}
          />
        </div>
        {options.length > 0 && (
          <MultiChips
            pill
            label={t('chords.practice.typesAria')}
            value={types}
            onToggle={toggleType}
            options={options.map((ty) => ({ value: ty, label: typeLabel(ty, locale) }))}
            summary={types.length === 0 ? t('chords.practice.typesBasic') : types.map((ty) => typeLabel(ty, locale)).join(' · ')}
          />
        )}
        <div className="field">
          <Segmented
            pill
            label={t('chords.practice.barresAria')}
            value={barres ? 'with' : 'without'}
            onChange={(v) => setBarres(v === 'with')}
            options={[
              { value: 'without', label: t('chords.practice.without') },
              { value: 'with', label: t('chords.practice.with') },
            ]}
          />
        </div>
      </div>
      <div className="tool-body">
        {!grid ? (
          <p className="muted">{t('chords.practice.none')}</p>
        ) : (
          <>
            <div className="pgrid-head">
              <div className="field">
                <span className="eyebrow">{t('chords.practice.key')}</span>
                <p className="pgrid-key">
                  <b>
                    {fmt(grid.keyRoot)} {grid.progression.mode === 'major' ? t('chords.major') : t('chords.minor')}
                  </b>
                  <span>{progressionNameL(locale, grid.progression)}</span>
                </p>
              </div>
              <div className="row">
                <button type="button" className="btn" onClick={player.toggle} aria-pressed={player.playing}>
                  {player.playing ? t('ui.stopBtn') : t('chords.practice.listen')}
                </button>
                <button type="button" className="chip" aria-pressed={loop} onClick={() => setLoop((v) => !v)}>
                  {t('chords.practice.loop')}
                </button>
              </div>
            </div>
            <ol className="pgrid">
              {chords.map((c, i) => {
                const type = CHORD_TYPES[c.type];
                const open = revealed.has(i);
                return (
                  <li key={i} className={'pcard' + (open ? ' open' : '')} data-on={player.active === i}>
                    <button type="button" className="pcard-main" aria-expanded={open} onClick={() => reveal(i)}>
                      <span className="pcard-num">{c.roman}</span>
                      <span className="pcard-name">{chordSymbol(c.root, type, notation)}</span>
                      <span className="pcard-hint">{open ? t('chords.practice.hide') : t('chords.practice.show')}</span>
                    </button>
                    {open && (
                      <div className="pcard-solution">
                        <ChordDiagram
                          frets={c.position.voicing.frets}
                          fingers={c.position.voicing.fingers}
                          barre={c.position.voicing.barre}
                          degrees={voicingDegrees(c.position.voicing, c.root, type)}
                          ariaLabel={t('chords.diagram', { name: chordFullNameL(locale, c.root, type, notation) })}
                        />
                        <p className="cap-line">{positionLabel(c.position, fmt, true, locale)}</p>
                        <PlayButton className="chip" start={() => playChord(voicingMidi(c.position.voicing))}>
                          {t('chords.practice.replay')}
                        </PlayButton>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
            <div className="legend">
              <span className="muted">{t('chords.practice.help')}</span>
              <div className="row">
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => setRevealed(allRevealed ? new Set() : new Set(chords.map((_, i) => i)))}
                >
                  {allRevealed ? t('chords.practice.hideAll') : t('chords.practice.revealAll')}
                </button>
                <button type="button" className="btn" onClick={draw}>
                  {t('chords.practice.new')}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
