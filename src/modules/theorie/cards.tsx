import { useEffect, useRef, useState } from 'react';
import { onStopAll, playChord, playNote, stopAll } from '@/audio/engine';
import { DegreeLegend } from '@/ui/DegreeLegend';
import { usePreferences } from '@/app/preferences';
import type { Card, ShapeRef, Sound, SoundMode } from '@/data/theorie/types';
import { useI18n } from '@/i18n';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { Fretboard, type FretMark } from '@/ui/Fretboard';
import { PlayButton } from '@/ui/PlayButton';
import {
  CHORD_TYPES,
  type Note,
  type StringNumber,
  analyzeVoicing,
  chordSymbol,
  degreeLabel,
  midiAt,
  parseNote,
  positionsOfNote,
  simpleDegree,
  transpose,
  voicingMidi,
} from '@/theory';
import { intervalsOf, midisOf, noteText, progression, rootMidi, shapeFor } from './logic';

/** Joue des notes selon le mode ; « scale » ajoute l'octave au bout. */
export function playMidis(midis: readonly number[], mode: SoundMode): void {
  if (mode === 'chord') return playChord(midis);
  const line = mode === 'scale' ? [...midis, midis[0]! + 12] : midis;
  const step = mode === 'scale' ? 0.3 : 0.55;
  line.forEach((m, i) => playNote(m, { delay: i * step }));
  if (mode === 'both') midis.forEach((m) => playNote(m, { delay: line.length * step + 0.25 }));
}

export const playSound = (s: Sound, fallback = 'A'): void => playMidis(midisOf(parseNote(s.root ?? fallback), s.iv), s.mode);

/** Texte d'une leçon dans la langue et la notation courantes. */
export function useText() {
  const { l } = useI18n();
  const { notation } = usePreferences();
  return (value: { fr: string; en: string }) => noteText(l<string>(value), notation);
}

// ---------- Devine ----------
function Guess({ card }: { card: Extract<Card, { kind: 'guess' }> }) {
  const { t } = useI18n();
  const tx = useText();
  const [goodAt] = useState(() => (Math.random() < 0.5 ? 0 : 1));
  const [pick, setPick] = useState<number | null>(null);
  return (
    <div className="th-quiz">
      <div className="th-answers">
        {[0, 1].map((n) => (
          <div key={n} className="th-pad">
            <PlayButton className="btn ghost th-big" start={() => playSound(card.sounds[n === goodAt ? 0 : 1])}>
              ▶ {n + 1}
            </PlayButton>
            <button type="button" className="chip" aria-pressed={pick === n} onClick={() => setPick(n)}>
              {t('theorie.guess.pick', { n: n + 1 })}
            </button>
          </div>
        ))}
      </div>
      <p className="th-verdict" role="status" data-ok={pick === goodAt}>
        {pick !== null && (pick === goodAt ? tx(card.right) : t('theorie.guess.wrong'))}
      </p>
      {pick !== null && pick === goodAt && (
        <p className="legend-text">{[0, 1].map((n) => `${n + 1} = ${tx(card.sounds[n === goodAt ? 0 : 1].label)}`).join(' · ')}</p>
      )}
    </div>
  );
}

// ---------- Échelle des demi-tons ----------
function Ladder({ card }: { card: Extract<Card, { kind: 'ladder' }> }) {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  const tx = useText();
  const [variant, setVariant] = useState(0);
  const root = parseNote(card.root);
  const ids = card.variants[variant]!.iv;
  const intervals = intervalsOf(ids);
  const base = rootMidi(root);
  const max = Math.max(...card.variants.flatMap((v) => intervalsOf(v.iv).map((iv) => iv.semitones)));
  const scale = card.scale === true;
  // Une rangée jusqu'à la quinte (0-7) ou l'octave (0-12) ; au-delà, deux rangées (0-11 puis 12-23).
  const perRow = max <= 7 ? 8 : max <= 12 ? 13 : 12;
  // La seconde rangée n'apparaît que pour la version qui dépasse l'octave.
  const rows = intervals.some((iv) => iv.semitones > 12) ? [0, 12] : [0];
  const notes = scale && max < 12 ? [...intervals, { degree: 8, semitones: 12 }] : intervals;
  const cellsMax = scale && max < 12 ? 13 : perRow;
  const rowWidth = max <= 12 ? cellsMax : perRow;
  const gaps = notes.slice(1).map((iv, i) => ({ from: notes[i]!.semitones, size: iv.semitones - notes[i]!.semitones }));
  const gapLabel = (size: number) => (scale ? (size === 1 ? '½' : size === 2 ? '1' : '1½') : t('theorie.ladder.st', { n: size }));
  return (
    <>
      {card.variants.length > 1 && (
        <div className="th-toggle" role="group" aria-label={t('theorie.ladder.variants')}>
          {card.variants.map((v, i) => (
            <button
              key={i}
              type="button"
              className="chip"
              aria-pressed={i === variant}
              onClick={() => {
                stopAll();
                setVariant(i);
                playMidis(midisOf(root, v.iv), scale ? 'scale' : v.iv.length === 2 ? 'both' : 'chord');
              }}
            >
              {v.label ? tx(v.label) : i + 1}
            </button>
          ))}
        </div>
      )}
      <div role="group" aria-label={t('theorie.ladder.aria', { root: fmt(root) })}>
        {rows.map((start) => (
          <div key={start} className="th-ladder-row" style={{ ['--cells' as string]: rowWidth }} data-dense={rowWidth > 8}>
            <div className="th-ladder">
              <div className="th-cells" aria-hidden="true">
                {Array.from({ length: rowWidth }, (_, n) => (
                  <span key={n}>{start + n}</span>
                ))}
              </div>
              {notes
                .filter((iv) => iv.semitones >= start && iv.semitones < start + rowWidth)
                .map((iv) => (
                  <button
                    // Clé par degré (le bloc glisse quand on compare deux versions), départagée pour 5 et ♭5 (blues).
                    key={`${iv.degree}-${notes.filter((o) => o.degree === iv.degree).indexOf(iv)}`}
                    type="button"
                    className={`th-block d${simpleDegree(iv)}`}
                    style={{ ['--at' as string]: iv.semitones - start }}
                    onClick={() => playNote(base + iv.semitones)}
                  >
                    <b>{fmt(transpose(root, iv))}</b>
                    <span>{degreeLabel(iv)}</span>
                  </button>
                ))}
            </div>
            {max <= 12 && gaps.length > 0 && (
              <div className="th-gaps" aria-hidden="true">
                {gaps.map((g) => (
                  <span key={g.from} style={{ ['--from' as string]: g.from, ['--size' as string]: g.size }}>
                    {gapLabel(g.size)}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="play-row th-center">
        <PlayButton className="btn ghost" start={() => playMidis(midisOf(root, ids), scale ? 'scale' : 'melodic')}>
          {t('theorie.ladder.one')}
        </PlayButton>
        {!scale && <PlayButton start={() => playMidis(midisOf(root, ids), 'chord')}>{t('theorie.ladder.together')}</PlayButton>}
      </div>
    </>
  );
}

// ---------- Écoute ----------
function Listen({ sounds }: { sounds: readonly Sound[] }) {
  const tx = useText();
  return (
    <div className="th-answers">
      {sounds.map((s, i) => (
        <PlayButton key={i} className="btn ghost th-big" start={() => playSound(s)}>
          ▶ {tx(s.label)}
        </PlayButton>
      ))}
    </div>
  );
}

// ---------- Doigtés ----------
export function ChordCard({ shape }: { shape: ShapeRef }) {
  const { notation } = usePreferences();
  const { t } = useI18n();
  const found = shapeFor(shape);
  if (!found) return null;
  const type = CHORD_TYPES[found.type];
  const analysis = analyzeVoicing(found.voicing, found.root, type);
  const name = shape.name ? noteText(shape.name, notation) : chordSymbol(found.root, type, notation);
  return (
    <figure className="th-chord">
      <ChordDiagram
        frets={found.voicing.frets}
        fingers={found.voicing.fingers}
        barre={found.voicing.barre}
        degrees={analysis.map((a) => (a ? simpleDegree(a.interval) : null))}
        labels={analysis.map((a) => (a ? { text: degreeLabel(a.interval) } : null))}
        onStringClick={(s: StringNumber) => {
          const a = analysis[6 - s];
          if (a) playNote(a.midi);
        }}
        ariaLabel={t('theorie.diagram.aria', { name })}
      />
      <figcaption>
        <b>{name}</b>
        <PlayButton
          className="btn ghost"
          start={() => playChord(voicingMidi(found.voicing))}
          ariaLabel={t('theorie.listen-name', { name })}
        >
          {t('theorie.listen')}
        </PlayButton>
      </figcaption>
    </figure>
  );
}

// ---------- Manche ----------
export function rootMarks(root: Note, frets: number, label: string): FretMark[] {
  return positionsOfNote(root, frets).map((p) => ({ ...p, label, variant: 'root', degree: 1 }));
}

function Neck({ card }: { card: Extract<Card, { kind: 'neck' }> }) {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  const frets = card.frets ?? 5;
  const root = parseNote(card.root);
  const marks: FretMark[] = intervalsOf(card.iv).flatMap((iv) => {
    const note = transpose(root, iv);
    const degree = simpleDegree(iv);
    return positionsOfNote(note, frets).map((p) => ({
      ...p,
      label: card.show === 'note' ? fmt(note) : degreeLabel(iv),
      variant: degree === 1 ? ('root' as const) : ('note' as const),
      degree,
    }));
  });
  const from = card.from ?? 0;
  return (
    <div className="th-neck">
      <Fretboard
        marks={marks.filter((m) => m.fret >= from)}
        minFret={from}
        maxFret={frets}
        vLen={frets > 5 ? 560 : 330}
        onPositionClick={(p) => playNote(midiAt(p.string, p.fret))}
        ariaLabel={t('theorie.neck.aria', { root: fmt(root) })}
      />
    </div>
  );
}

// ---------- Suite d'accords ----------
function Prog({ card }: { card: Extract<Card, { kind: 'prog' }> }) {
  const { notation } = usePreferences();
  const { t } = useI18n();
  const [keyAt, setKey] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const timers = useRef<number[]>([]);
  const clear = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    setActive(null);
  };
  useEffect(() => {
    const off = onStopAll(clear);
    return () => {
      off();
      timers.current.forEach(window.clearTimeout);
    };
  }, []);
  const chords = progression(card.keys[keyAt]!, card.steps, notation, card);
  const play = () => {
    clear();
    chords.forEach((c, i) => {
      playChord(c.midis, { delay: i * 1.1 });
      timers.current.push(window.setTimeout(() => setActive(i), i * 1100));
    });
    timers.current.push(window.setTimeout(() => setActive(null), chords.length * 1100));
  };
  return (
    <>
      {card.keys.length > 1 && (
        <div className="th-toggle" role="group" aria-label={t('theorie.prog.key')}>
          {card.keys.map((k, i) => (
            <button
              key={k}
              type="button"
              className="chip"
              aria-pressed={i === keyAt}
              onClick={() => {
                stopAll();
                setKey(i);
              }}
            >
              {noteText(`{${k}}`, notation)}
              {card.mode === 'minor' ? 'm' : ''}
            </button>
          ))}
        </div>
      )}
      <div className="th-prog">
        {chords.map((c, i) => (
          <button key={i} type="button" className="th-tile" data-on={active === i} onClick={() => playChord(c.midis)}>
            <span>{c.roman}</span>
            <b>{c.symbol}</b>
          </button>
        ))}
      </div>
      <div className="play-row th-center">
        <PlayButton start={play}>{t('theorie.listen')}</PlayButton>
      </div>
    </>
  );
}

/** Degrés colorés sur une carte : la légende n'affiche que ceux-là. */
function legendOf(card: Card): number[] {
  if (card.kind === 'ladder') return card.variants.flatMap((v) => intervalsOf(v.iv).map(simpleDegree));
  if (card.kind === 'neck') return intervalsOf(card.iv).map(simpleDegree);
  if (card.kind === 'shapes') return card.shapes.flatMap((s) => CHORD_TYPES[s.type].intervals.map(simpleDegree));
  return [];
}

function CardContent({ card }: { card: Exclude<Card, { kind: 'ear' | 'find' | 'build' | 'practice' | 'recap' }> }) {
  const tx = useText();
  switch (card.kind) {
    case 'guess':
      return <Guess card={card} />;
    case 'ladder':
      return <Ladder card={card} />;
    case 'listen':
      return <Listen sounds={card.sounds} />;
    case 'shapes':
      return (
        <div className="th-chords">
          {card.shapes.map((s, i) => (
            <ChordCard key={i} shape={s} />
          ))}
        </div>
      );
    case 'neck':
      return <Neck card={card} />;
    case 'prog':
      return <Prog card={card} />;
    case 'tips':
      return (
        <ol className="th-tips">
          {card.tips.map((tip, i) => (
            <li key={i}>{tx(tip)}</li>
          ))}
        </ol>
      );
  }
}

export function CardBody(props: Parameters<typeof CardContent>[0]) {
  const degrees = legendOf(props.card);
  return (
    <>
      <CardContent {...props} />
      {degrees.length > 0 && <DegreeLegend degrees={degrees} />}
    </>
  );
}
