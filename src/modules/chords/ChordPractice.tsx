import { useCallback, useEffect, useMemo, useState } from 'react';
import { PlayButton } from '@/ui/PlayButton';
import { playChord } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { chordFullNameL, progressionNameL } from '@/i18n/names';
import { GameActions } from '@/modules/home/games/GameActions';
import { Choices, GameSettings, MultiChoices } from '@/modules/home/games/kit/GameSettings';
import { GameTop } from '@/modules/home/games/kit/GameTop';
import { loadJson, saveJson } from '@/app/storage';
import { availableTypes, typeLabel } from './selection';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { voicingDegrees } from './view';
import { CHORD_TYPES, type ChordTypeId, chordSymbol, voicingMidi } from '@/theory';
import { type PracticeGrid, type PracticeStyle, drawGrid } from './practice';
import { useGridPlayer } from './useGridPlayer';
import { positionLabel } from './view';
import './chords.css';

/** `single` (séance guidée) : une seule grille, sans réglages ni « Nouvelle grille ». */
export function ChordPractice({ single = false }: { single?: boolean; sub?: string; onClose?: () => void } = {}) {
  const { fmt, notation, level } = usePreferences();
  const { t, locale } = useI18n();
  const [style, setStyleState] = useState<PracticeStyle>(() => {
    const v = loadJson<unknown>('chords.practice.style', 'all');
    return v === 'major' || v === 'minor' || v === 'blues' ? v : 'all';
  });
  const [barres, setBarresState] = useState(() => loadJson<unknown>('chords.practice.barres', false) === true);
  const [loop, setLoop] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const setStyle = (v: PracticeStyle) => {
    setStyleState(v);
    saveJson('chords.practice.style', v);
  };
  const setBarres = (v: boolean) => {
    setBarresState(v);
    saveJson('chords.practice.barres', v);
  };
  // Couleurs d'accord ajoutées (aucune par défaut) ; on ne garde que celles du niveau de l'utilisateur.
  const options = useMemo<readonly ChordTypeId[]>(() => availableTypes(level).filter((ty) => ty !== 'major' && ty !== 'minor'), [level]);
  const [saved, setSaved] = useState<ChordTypeId[]>(() => loadJson<ChordTypeId[]>('chords.practice.types', []));
  // Séance : les couleurs d'accord suivent le niveau (débutant : majeur et mineur ; intermédiaire : 7, maj7, m7, sus… ; avancé : tout, barrés compris).
  const types = useMemo(
    () => (single ? (level >= 2 ? options.filter((ty) => ty !== 'power') : []) : saved.filter((ty) => options.includes(ty))),
    [single, level, saved, options],
  );
  const toggleType = (ty: ChordTypeId) =>
    setSaved((cur) => {
      const next = cur.includes(ty) ? cur.filter((x) => x !== ty) : [...cur, ty];
      saveJson('chords.practice.types', next);
      return next;
    });
  const [grid, setGrid] = useState<PracticeGrid | null>(null);
  const [revealed, setRevealed] = useState<ReadonlySet<number>>(new Set());

  const draw = useCallback(() => {
    setGrid((prev) =>
      drawGrid({ style: single ? 'all' : style, barres: single ? level >= 3 : barres, types }, Math.random, prev ?? undefined),
    );
    setRevealed(new Set());
  }, [single, level, style, barres, types]);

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

  if (settingsOpen) {
    const styleLabels: Record<PracticeStyle, string> = {
      all: t('chords.practice.all'),
      major: t('chords.major').replace(/^./, (c) => c.toUpperCase()),
      minor: t('chords.minor').replace(/^./, (c) => c.toUpperCase()),
      blues: t('chords.practice.blues'),
    };
    const typesSummary = types.length === 0 ? t('chords.practice.typesBasic') : types.map((ty) => typeLabel(ty, locale)).join(' · ');
    return (
      <GameSettings
        title={t('game-kit.settings')}
        onDone={() => setSettingsOpen(false)}
        rows={[
          {
            id: 'style',
            title: t('chords.practice.style'),
            summary: styleLabels[style],
            body: (
              <Choices
                label={t('chords.practice.styleAria')}
                value={style}
                onChange={setStyle}
                options={(Object.keys(styleLabels) as PracticeStyle[]).map((v) => ({ value: v, label: styleLabels[v] }))}
              />
            ),
          },
          ...(options.length > 0
            ? [
                {
                  id: 'types',
                  title: t('chords.practice.typesAria'),
                  summary: typesSummary,
                  body: (
                    <MultiChoices
                      label={t('chords.practice.typesAria')}
                      value={types}
                      onToggle={toggleType}
                      options={options.map((ty) => ({ value: ty, label: typeLabel(ty, locale) }))}
                    />
                  ),
                },
              ]
            : []),
          {
            id: 'barres',
            title: t('chords.practice.barres'),
            summary: barres ? t('chords.practice.with') : t('chords.practice.without'),
            body: (
              <Choices
                label={t('chords.practice.barresAria')}
                value={barres ? 'with' : 'without'}
                onChange={(v) => setBarres(v === 'with')}
                options={[
                  { value: 'without', label: t('chords.practice.without') },
                  { value: 'with', label: t('chords.practice.with') },
                ]}
              />
            ),
          },
        ]}
      />
    );
  }

  return (
    <div className="cp">
      <GameTop onSettings={single ? undefined : () => setSettingsOpen(true)} />
      <div className="cp-body">
        {!grid ? (
          <p className="muted">{t('chords.practice.none')}</p>
        ) : (
          <>
            {!single && (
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
            )}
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
            {!single && <p className="muted cp-help">{t('chords.practice.help')}</p>}
            <GameActions primary={single ? undefined : { label: t('chords.practice.new'), onClick: draw }}>
              {single && (
                <button type="button" className="btn" onClick={player.toggle} aria-pressed={player.playing}>
                  {player.playing ? t('ui.stopBtn') : t('chords.practice.listen')}
                </button>
              )}
              <button
                type="button"
                className="btn ghost"
                onClick={() => setRevealed(allRevealed ? new Set() : new Set(chords.map((_, i) => i)))}
              >
                {allRevealed ? t('chords.practice.hideAll') : t('chords.practice.revealAll')}
              </button>
            </GameActions>
          </>
        )}
      </div>
    </div>
  );
}
