import { type CSSProperties, useMemo, useState } from 'react';
import './dictionary.css';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { scaleName } from '@/i18n/names';
import { playNote } from '@/audio/engine';
import { RootGrid } from '@/modules/shared/RootGrid';
import { ParamPill } from '@/ui/ParamPill';
import { type FretMark, Fretboard, useNarrow } from '@/ui/Fretboard';
import { MAX_PAN, panWindow } from '@/ui/neckWindow';
import {
  type FretPosition,
  type Note,
  SCALES,
  type ScaleId,
  degreeLabel,
  midiAt,
  mod,
  pitchClass,
  scalePositions,
  scaleTones,
  simpleDegree,
} from '@/theory';
import { DegreeLegend } from '@/ui/DegreeLegend';
import { ChoiceStep, FunnelBack, RootStep } from './Funnel';
import { NoteChips } from './NoteChips';
import { ScaleCards } from './ScaleCards';

/** Pas des flèches : 4 frettes à la fois (la fenêtre en montre 12, donc trois appuis vont d'un bout à l'autre de la touche). */
const NECK_STEP = 4;

/**
 * Dictionnaire de gammes, construit comme celui des accords : entrée en deux écrans légers (la fondamentale, puis la gamme),
 * l'ouverture dès que la gamme est choisie, puis le résultat avec ses pastilles en haut (un appui pour changer) et une flèche de retour.
 */
export function ScaleDictionary() {
  const { fmt } = usePreferences();
  const { t, locale } = useI18n();
  const [root, setRoot] = useState<Note | null>(null);
  const [id, setId] = useState<ScaleId | null>(null);
  const [labels, setLabels] = useState<'notes' | 'degrees'>('notes');
  // Fenêtre sur le manche : on la fait glisser (tirer le manche) ou avancer par pas avec les flèches.
  const [start, setStart] = useState(0);
  // Position de la gamme (boîte) : -1 = toute la gamme partout (par défaut) ; sinon les notes hors de la boîte s'estompent.
  const [boxIndex, setBoxIndex] = useState(-1);
  const { minFret, maxFret } = panWindow(start);
  const narrow = useNarrow();
  const choosePosition = (i: number) => {
    setBoxIndex(i);
    const b = i >= 0 ? boxes[i] : undefined;
    if (b) setStart(Math.max(0, Math.min(MAX_PAN, b.from - (b.from > 0 ? 1 : 0)))); // amène la position dans la fenêtre visible
  };
  const moveNeck = (by: number) => setStart((c) => Math.max(0, Math.min(MAX_PAN, c + by)));
  const scale = id ? SCALES[id] : null;
  const tones = useMemo(() => (root && scale ? scaleTones(root, scale) : []), [root, scale]);
  const boxes = useMemo(() => (root && scale ? scalePositions(root, scale) : []), [root, scale]);
  const box = boxIndex >= 0 ? boxes[Math.min(boxIndex, boxes.length - 1)] : undefined;
  const marks = useMemo<FretMark[]>(() => {
    const byPc = new Map(tones.map((tn) => [pitchClass(tn.note), tn] as const));
    const inBox = box ? new Set(box.positions.map((p) => `${p.string}:${p.fret}`)) : null;
    const out: FretMark[] = [];
    for (let s = 1; s <= 6; s++)
      for (let f = minFret; f <= maxFret; f++) {
        const tone = byPc.get(mod(midiAt(s as 1, f), 12));
        if (!tone) continue;
        out.push({
          string: s as 1,
          fret: f,
          variant: inBox !== null && !inBox.has(`${s}:${f}`) ? 'ghost' : tone.interval.semitones === 0 ? 'root' : 'note',
          degree: simpleDegree(tone.interval),
          label: labels === 'notes' ? fmt(tone.note) : degreeLabel(tone.interval),
        });
      }
    return out;
  }, [tones, box, labels, fmt, minFret, maxFret]);

  if (!root) return <RootStep onPick={setRoot} />;

  if (!id || !scale) {
    return (
      <ChoiceStep title={t('home-tools.scale-title-type')} backLabel={t('home-tools.chord-change-root')} onBack={() => setRoot(null)}>
        <ScaleCards current={null} onPick={setId} />
      </ChoiceStep>
    );
  }

  return (
    <div className="dict2">
      <aside className="dict2-side">
        <FunnelBack onClick={() => setId(null)} label={t('home-tools.scale-change')} />
        <div className="dict2-block">
          <ParamPill hideLabel label={t('home-tools.root')} value={fmt(root)}>
            {(close) => (
              <div className="ck-pop">
                <RootGrid
                  label={t('home-tools.root')}
                  value={root}
                  onPick={(n) => {
                    setRoot(n);
                    setBoxIndex(-1);
                    close();
                  }}
                />
              </div>
            )}
          </ParamPill>
        </div>
        <div className="dict2-block">
          <ParamPill hideLabel label={t('home-tools.scale')} value={scaleName(locale, id)}>
            {(close) => (
              <div className="ck-pop">
                <ScaleCards
                  current={id}
                  onPick={(sid) => {
                    setId(sid);
                    setBoxIndex(-1);
                    close();
                  }}
                />
              </div>
            )}
          </ParamPill>
        </div>
        <button
          type="button"
          className="dict2-labels"
          aria-pressed={labels === 'degrees'}
          aria-label={`${t('home-tools.labels')} : ${t(labels === 'notes' ? 'home-tools.notes' : 'home-tools.degrees')}`}
          title={`${t('home-tools.labels')} : ${t(labels === 'notes' ? 'home-tools.notes' : 'home-tools.degrees')}`}
          onClick={() => setLabels((l) => (l === 'notes' ? 'degrees' : 'notes'))}
        >
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 12.5V4h8.5L21 13.5 13.5 21z" />
            <circle cx="7.5" cy="8.5" r="1.2" fill="currentColor" stroke="none" />
          </svg>
        </button>
      </aside>

      <section className="dict2-main" aria-live="polite">
        {
          <>
            <h3 className="dict-name dict-sr">
              {fmt(root)} <span>{scaleName(locale, id).toLowerCase()}</span>
            </h3>
            <div className="pos">
              <span className="pos-label">{t('scales.position')}</span>
              <div
                className="pos-strip"
                role="group"
                aria-label={t('scales.positionAria')}
                style={{ '--n': boxes.length } as CSSProperties}
              >
                <button type="button" aria-pressed={boxIndex === -1} onClick={() => choosePosition(-1)}>
                  {t('scales.allPositions')}
                </button>
                {boxes.map((b, i) => (
                  <button key={b.number} type="button" aria-pressed={boxIndex === i} onClick={() => choosePosition(i)}>
                    {b.number}
                  </button>
                ))}
              </div>
            </div>
            <div className={'neck-nav ' + (narrow ? 'v' : 'h')}>
              <button
                type="button"
                className="neck-arrow"
                onClick={() => moveNeck(-NECK_STEP)}
                aria-hidden={start <= 0}
                tabIndex={start <= 0 ? -1 : 0}
                aria-label={t('home-tools.neck-up')}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={narrow ? 'M6 15l6-6 6 6' : 'M15 6l-6 6 6 6'} />
                </svg>
              </button>
              <div className="dict-board">
                <Fretboard
                  marks={marks}
                  minFret={minFret}
                  maxFret={maxFret}
                  onPan={setStart}
                  onPositionClick={(p: FretPosition) => playNote(midiAt(p.string, p.fret))}
                  ariaLabel={t('home-tools.board', { name: scaleName(locale, id), root: fmt(root) })}
                />
              </div>
              <button
                type="button"
                className="neck-arrow"
                onClick={() => moveNeck(NECK_STEP)}
                aria-hidden={start >= MAX_PAN}
                tabIndex={start >= MAX_PAN ? -1 : 0}
                aria-label={t('home-tools.neck-down')}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={narrow ? 'M6 9l6 6 6-6' : 'M9 6l6 6-6 6'} />
                </svg>
              </button>
            </div>
            <DegreeLegend degrees={tones.map((tn) => simpleDegree(tn.interval))} />
            <NoteChips root={root} notes={tones} label={t('home-tools.scale-notes')} />
          </>
        }
      </section>
    </div>
  );
}
