import { useMemo, useState } from 'react';
import './ear.css';
import { RootPicker } from '@/modules/shared/RootPicker';
import { PlayButton } from '@/ui/PlayButton';
import { playNote } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { INTERVAL_LESSONS, exampleNotes, exampleTempo, lessonById, lessonView } from '@/data/intervalLessons';
import { useI18n } from '@/i18n';
import { ChipGroup } from '@/ui/Controls';
import { Fretboard, type FretMark } from '@/ui/Fretboard';
import {
  type FretPosition,
  type Note,
  formatNote,
  midiAt,
  mod,
  note,
  pitchClass,
  positionsOfMidi,
  transpose,
  transposeDown,
  simpleDegree,
} from '@/theory';
import { allowedIds } from '@/modules/home/games/recognizeLogic';
import { playExample, playInterval } from './playback';
import { DegreeLegend } from '@/ui/DegreeLegend';

/** Choisit, parmi les positions possibles des deux notes, la paire la plus proche sur le manche. */
export function closestPair(a: number, b: number): [FretPosition, FretPosition] | null {
  let best: [FretPosition, FretPosition] | null = null;
  let bestCost = Infinity;
  for (const p of positionsOfMidi(a))
    for (const q of positionsOfMidi(b)) {
      const cost = Math.abs(p.fret - q.fret) + 2 * Math.abs(p.string - q.string);
      if (cost < bestCost) {
        bestCost = cost;
        best = [p, q];
      }
    }
  return best;
}

/** Explorer : une fiche par intervalle (écoute, manche, morceaux repères). */
export function IntervalDiscover() {
  const { fmt, level: userLevel } = usePreferences();
  const { t, tr, locale } = useI18n();
  const allowed = allowedIds('intervals', userLevel);
  const [id, setId] = useState('M3');
  const [rootNote, setRootNote] = useState<Note>(note(0));
  const pc = pitchClass(rootNote);
  const lesson = lessonView(locale, lessonById(id));
  const interval = lessonById(id).interval;
  const n = interval.semitones;
  const rootMidi = 52 + mod(pc - 4, 12);
  const up = transpose(rootNote, interval);
  const down = transposeDown(rootNote, interval);

  // Tout le manche : toutes les fondamentales (note de départ, en orange) et toutes les notes d'arrivée montante (couleur de
  // l'intervalle) ; l'arrivée descendante apparaît en filigrane.
  const marks = useMemo<FretMark[]>(() => {
    const upPc = mod(pc + n, 12);
    const downPc = mod(pc - n, 12);
    const out: FretMark[] = [];
    for (let s = 1; s <= 6; s++)
      for (let f = 0; f <= 12; f++) {
        const p = mod(midiAt(s as 1, f), 12);
        const at = { string: s as 1, fret: f };
        if (p === pc) out.push({ ...at, variant: 'root', degree: 1, label: fmt(rootNote) });
        else if (p === upPc) out.push({ ...at, variant: 'note', degree: simpleDegree(interval), label: fmt(up) });
        else if (p === downPc) out.push({ ...at, variant: 'ghost', label: fmt(down) });
      }
    return out;
  }, [pc, n, fmt, rootNote, up, down, interval]);

  return (
    <div className="ear-disc">
      <div className="ear-disc-pick">
        <div className="ear-field">
          <span className="eyebrow">{t('ear.disc.interval')}</span>
          <ChipGroup
            label={t('ear.disc.interval')}
            value={id}
            onChange={setId}
            options={INTERVAL_LESSONS.filter((l) => allowed.includes(l.id)).map((l) => ({
              value: l.id,
              label: lessonView(locale, l).short,
            }))}
            square
          />
        </div>
        <div className="ear-field">
          <span className="eyebrow">{t('ear.disc.start')}</span>
          <RootPicker value={rootNote} onChange={setRootNote} />
        </div>
      </div>

      <div className="ear-disc-body" key={id}>
        <div className="ear-disc-lesson">
          <h2 className="ear-disc-title">{lesson.name}</h2>
          <p className="ear-disc-sum">{lesson.summary}</p>
          <p className="ear-disc-char">{lesson.character}</p>
          <div className="ear-disc-play">
            <PlayButton start={() => playInterval(rootMidi, rootMidi + n, 'up')}>{t('ear.disc.up')}</PlayButton>
            {n > 0 && (
              <PlayButton className="btn ghost" start={() => playInterval(rootMidi, rootMidi - n, 'down')}>
                {t('ear.disc.down')}
              </PlayButton>
            )}
            {n > 0 && (
              <PlayButton className="btn ghost" start={() => playInterval(rootMidi, rootMidi + n, 'together')}>
                {t('ear.disc.together')}
              </PlayButton>
            )}
          </div>
          <p className="ear-disc-names">
            {n > 0
              ? tr('ear.disc.names.both', { root: fmt(rootNote), up: fmt(up), down: fmt(down) })
              : tr('ear.disc.names.single', { root: fmt(rootNote), up: fmt(up) })}
          </p>
        </div>

        <div className="ear-disc-board">
          <Fretboard
            marks={marks}
            ariaLabel={t('ear.disc.boardLabel', { name: lesson.name, root: formatNote(rootNote, locale) })}
            onPositionClick={(p) => playNote(midiAt(p.string, p.fret))}
          />
          <DegreeLegend degrees={[1, simpleDegree(interval)]} />
          <p className="legend-text">{t('ear.disc.boardLegend')}</p>
        </div>

        <div className="ear-disc-songs">
          <h3 className="sub-title">{t('ear.disc.recognise')}</h3>
          <ul className="ear-songs">
            {lesson.examples.map((ex) => (
              <li key={ex.title}>
                <PlayButton
                  className="btn ghost ear-song-play"
                  start={() => playExample(exampleNotes(ex), exampleTempo(ex))}
                  ariaLabel={t('ear.disc.listenExample', { title: ex.title })}
                >
                  ▶ {t('ear.disc.listenShort')}
                </PlayButton>
                <span className="ear-song-text">
                  <span className="ear-song-dir">{ex.direction === 'up' ? t('ear.disc.dirUp') : t('ear.disc.dirDown')}</span>
                  <b>{ex.title}</b>
                  {ex.where && <span className="ear-song-where"> — {ex.where}</span>}
                  <span className="ear-song-kind">{ex.phrase ? t('ear.disc.kindTune') : t('ear.disc.kindMotif')}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="legend-text">{t('ear.disc.songsHint')}</p>
        </div>
      </div>
    </div>
  );
}
