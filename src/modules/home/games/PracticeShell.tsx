import { type ReactNode, useEffect } from 'react';
import { BPM_RANGE, type DrawnChord } from './practiceLogic';
import type { Backing, PlayMode } from './usePracticePlayer';
import { GameTop } from './kit/GameTop';
import { usePreferences } from '@/app/preferences';
import type { Level } from '@/data/levels';
import { useI18n } from '@/i18n';
import { chordFullNameL } from '@/i18n/names';
import { voicingDegrees } from '@/modules/chords/view';
import { LevelBadge } from '@/modules/shared/levels';
import { CHORD_TYPES, type StringNumber, chordSymbol, midiAt, mod, pitchClass } from '@/theory';
import { ChordDiagram } from '@/ui/ChordDiagram';
import './practice.css';

const ICON: Record<Backing, ReactNode> = {
  click: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 3h8l3 18H5z M12 16l5-10 M7 16h10" />
    </svg>
  ),
  drums: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <ellipse cx="12" cy="11" rx="8" ry="3.5" />
      <path d="M4 11v6c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5v-6 M4 2l7 8 M20 2l-7 8" />
    </svg>
  ),
};

/** Accord de style : on colore seulement la fondamentale. */
const rootStrings = (c: DrawnChord) =>
  c.voicing.frets.map((f, i) => f !== null && mod(midiAt((6 - i) as StringNumber, f), 12) === pitchClass(c.root));

/**
 * Écran commun à « Rythme » et « Arpèges » : motif tiré, accords, tempo, accompagnement (clic ou batterie),
 * « Écouter », « Jouer » et « Autre tirage ». Le motif lui-même est fourni par le jeu (`children`).
 */
export function PracticeShell({
  name,
  summary,
  tip,
  level,
  chords,
  chordIndex,
  countIn,
  compact = false,
  bpm,
  onBpm,
  backing,
  onBacking,
  mode,
  onToggle,
  onDraw,
  onSettings,
  children,
}: {
  name: string;
  summary: string;
  tip: string;
  level: Level;
  chords: readonly DrawnChord[];
  chordIndex: number;
  /** Temps du décompte à afficher (1, 2…), ou null. */
  countIn: number | null;
  /** Motif long : pas de diagramme, la suite d'accords tient sur une ligne pour tout voir d'un coup. */
  compact?: boolean;
  bpm: number;
  onBpm: (bpm: number) => void;
  backing: Backing;
  onBacking: (b: Backing) => void;
  mode: PlayMode | null;
  onToggle: (m: PlayMode) => void;
  /** Absent en séance guidée : un seul motif par étape. */
  onDraw: (() => void) | undefined;
  onSettings: () => void;
  children: ReactNode;
}) {
  const { t, locale } = useI18n();
  const { notation, fmt } = usePreferences();
  const current = chords[chordIndex]!;
  const symbol = (c: DrawnChord) =>
    c.type ? chordSymbol(c.root, CHORD_TYPES[c.type], notation) : fmt(c.root) + c.suffix!.replace('#', '♯').replace('b', '♭');
  const set = (v: number) => onBpm(Math.min(BPM_RANGE[1], Math.max(BPM_RANGE[0], v)));
  const other: Backing = backing === 'click' ? 'drums' : 'click';

  // Barre d'espace : jouer / arrêter (hors champ ou bouton, qui gardent leur propre comportement).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat || e.target instanceof HTMLButtonElement || e.target instanceof HTMLInputElement) return;
      e.preventDefault();
      onToggle(mode ?? 'play');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="g-practice">
      <GameTop onSettings={onSettings} />

      <header className="pr-head">
        <LevelBadge level={level} />
        <h3>{name}</h3>
        <p>{summary}</p>
      </header>

      <div className={compact ? 'pr-chords compact' : 'pr-chords'}>
        {!compact && (
          <div className="pr-diagram">
            <b>{symbol(current)}</b>
            <ChordDiagram
              frets={current.voicing.frets}
              fingers={current.voicing.fingers}
              barre={current.voicing.barre}
              {...(current.type
                ? { degrees: voicingDegrees(current.voicing, current.root, CHORD_TYPES[current.type]) }
                : { roots: rootStrings(current) })}
              ariaLabel={t('chords.diagram', {
                name: current.type ? chordFullNameL(locale, current.root, CHORD_TYPES[current.type], notation) : symbol(current),
              })}
            />
          </div>
        )}
        {(compact || chords.length > 1) && (
          <ol className="pr-grid" aria-label={t('game-practice.grid')}>
            {chords.map((c, i) => (
              <li key={i} className="prog-chord" data-on={i === chordIndex} aria-current={i === chordIndex || undefined}>
                {symbol(c)}
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="pr-pattern">
        {children}
        {countIn !== null && (
          <span className="pr-countin" role="status">
            {countIn}
          </span>
        )}
      </div>
      <p className="pr-tip">{tip}</p>

      <div className="pr-controls">
        <div className="pr-tempo">
          <button type="button" className="pr-round" onClick={() => set(bpm - 5)} aria-label={t('game-practice.slower')}>
            −
          </button>
          <label>
            <span>
              <b>{bpm}</b> {t('game-practice.bpm')}
            </span>
            <input
              type="range"
              min={BPM_RANGE[0]}
              max={BPM_RANGE[1]}
              value={bpm}
              onChange={(e) => set(Number(e.target.value))}
              aria-label={t('game-practice.tempo')}
            />
          </label>
          <button type="button" className="pr-round" onClick={() => set(bpm + 5)} aria-label={t('game-practice.faster')}>
            +
          </button>
          <button
            type="button"
            className="pr-round pr-backing"
            data-backing={backing}
            onClick={() => onBacking(other)}
            aria-label={t(`game-practice.to-${other}`)}
            title={t(`game-practice.to-${other}`)}
          >
            {ICON[backing]}
          </button>
        </div>

        <div className="pr-actions">
          <button type="button" className="btn ghost" aria-pressed={mode === 'listen'} onClick={() => onToggle('listen')}>
            {mode === 'listen' ? t('game-practice.stop') : t('game-practice.listen')}
          </button>
          <button type="button" className="btn g-actions-primary" aria-pressed={mode === 'play'} onClick={() => onToggle('play')}>
            {mode === 'play' ? t('game-practice.stop') : t('game-practice.play')}
          </button>
          {onDraw && (
            <button
              type="button"
              className="pr-round pr-draw"
              onClick={onDraw}
              aria-label={t('game-practice.draw')}
              title={t('game-practice.draw')}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 7h4l10 10h4 M3 17h4L17 7h4 M18 4l3 3-3 3 M18 14l3 3-3 3" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
