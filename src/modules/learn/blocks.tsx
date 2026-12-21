import { type ReactNode, useEffect, useRef, useState } from 'react';
import { audioNow, onStopAll, playChord, playNote, scheduleClick } from '@/audio/engine';
import { PlayButton } from '@/ui/PlayButton';
import { COURSE_CHORDS, type CourseChordId } from '@/data/courseChords';
import { type TabStep, scheduleTab, tabDurationMs, toTabColumns } from '@/data/tablature';
import { type RhythmPattern, countLabels, rhythmColumns, rhythmDurationMs, scheduleRhythm } from '@/data/courseRhythm';
import { PHOTOS, type PhotoId } from '@/data/photos';
import { usePreferences } from '@/app/preferences';
import { href } from '@/app/router';
import { type GoToId, goTarget } from './links';
import './learn.css';
import { TabStaff } from '@/modules/technique/TabStaff';
import { ChordDiagram, type DiagramLabel } from '@/ui/ChordDiagram';
import { CHORD_TYPES, analyzeVoicing, chordSymbol, degreeLabel, voicingMidi, type StringNumber } from '@/theory';

export function Callout({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="callout">
      {title && <p className="callout-title">{title}</p>}
      {children}
    </aside>
  );
}

export type LabelMode = 'none' | 'notes' | 'degrees';

/** Diagramme d'un accord d'exemple, jouable (bouton ▶ et clic sur une corde), avec noms de notes ou degrés au choix. */
export function ChordFigure({
  id,
  labels = 'none',
  caption,
  title,
}: {
  id: CourseChordId;
  labels?: LabelMode;
  caption?: ReactNode;
  title?: string;
}) {
  const { fmt } = usePreferences();
  const c = COURSE_CHORDS[id];
  const type = CHORD_TYPES[c.type];
  const analysis = analyzeVoicing(c.voicing, c.root, type);
  const bassIdx = analysis.findIndex((a) => a !== null);
  const diagramLabels: (DiagramLabel | null)[] | undefined =
    labels === 'none'
      ? undefined
      : analysis.map((a, i) =>
          a ? { text: labels === 'notes' ? fmt(a.note) : degreeLabel(a.interval), emphasis: i === bassIdx && 'bass' in c } : null,
        );
  const name = chordSymbol(c.root, type, 'fr');
  const full = 'bass' in c ? `${fmt(c.root)}${type.suffix}/${fmt(c.bass)}` : `${fmt(c.root)}${type.suffix}`;
  return (
    <figure className="lfig">
      <ChordDiagram
        frets={c.voicing.frets}
        fingers={'fingers' in c.voicing ? c.voicing.fingers : undefined}
        barre={'barre' in c.voicing ? c.voicing.barre : undefined}
        roots={analysis.map((a) => a?.interval.semitones === 0)}
        labels={diagramLabels}
        onStringClick={(s: StringNumber) => {
          const i = 6 - s;
          const a = analysis[i];
          if (a) playNote(a.midi);
        }}
        ariaLabel={`Diagramme de ${name}`}
      />
      <figcaption>
        <b className="lfig-name">{title ?? full}</b>
        {caption && <span>{caption}</span>}
      </figcaption>
      <PlayButton className="btn ghost" start={() => playChord(voicingMidi(c.voicing))}>
        ▶ Écouter
      </PlayButton>
    </figure>
  );
}

export function Figures({ children }: { children: ReactNode }) {
  return <div className="lfigs">{children}</div>;
}

/** Tablature jouable : bouton ▶, colonne active en surbrillance. */
export function TabPlayer({
  steps,
  bpm = 80,
  caption,
  ariaLabel,
  bars,
  footer,
}: {
  steps: readonly TabStep[];
  bpm?: number;
  caption?: ReactNode;
  ariaLabel: string;
  bars?: readonly number[];
  footer?: readonly string[];
}) {
  const [active, setActive] = useState<number | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const off = onStopAll(() => {
      timers.current.forEach(window.clearTimeout);
      timers.current = [];
      setActive(null);
    });
    return () => {
      off();
      timers.current.forEach(window.clearTimeout);
    };
  }, []);
  const { columns, above } = toTabColumns(steps);
  const play = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    for (const n of scheduleTab(steps, bpm)) {
      playNote(n.midi, { delay: n.timeMs / 1000, gain: n.gain, cutMs: n.cutMs, curve: n.curve });
    }
    const beatMs = 60000 / bpm;
    let t = 0;
    steps.forEach((s, i) => {
      timers.current.push(window.setTimeout(() => setActive(i), t));
      t += (s.beats ?? 1) * beatMs;
    });
    timers.current.push(window.setTimeout(() => setActive(null), tabDurationMs(steps, bpm) + 250));
  };
  return (
    <figure className="ltab">
      <TabStaff
        columns={columns}
        above={above.some(Boolean) ? above : undefined}
        bars={bars}
        footer={footer}
        active={active}
        ariaLabel={ariaLabel}
      />
      <div className="play-row" style={{ marginTop: 'var(--s-2)' }}>
        <PlayButton start={play}>▶ Écouter</PlayButton>
        <span className="legend-text" style={{ alignSelf: 'center' }}>
          {bpm} BPM
        </span>
      </div>
      {caption && <figcaption className="legend-text">{caption}</figcaption>}
    </figure>
  );
}

/** Tableau « symbole · nom · ce que ça veut dire ». */
export function SymbolTable({
  rows,
  head = ['Symbole', 'Nom', 'Ce que ça veut dire'],
}: {
  rows: readonly (readonly [string, string, ReactNode])[];
  head?: readonly string[];
}) {
  return (
    <div className="symtable-wrap">
      <table className="symtable">
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([sym, name, text]) => (
            <tr key={sym + name}>
              <td className="sym">{sym}</td>
              <td>{name}</td>
              <td>{text}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const STRUM_CHORD = voicingMidi(COURSE_CHORDS.G.voicing);

/** Rythme jouable : grille de comptage, coups (↓ ↑), tenues et silences, clic de métronome. */
export function RhythmPlayer({
  pattern,
  bpm = 80,
  caption,
  ariaLabel,
}: {
  pattern: RhythmPattern;
  bpm?: number;
  caption?: ReactNode;
  ariaLabel: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const off = onStopAll(() => {
      timers.current.forEach(window.clearTimeout);
      timers.current = [];
      setActive(null);
    });
    return () => {
      off();
      timers.current.forEach(window.clearTimeout);
    };
  }, []);
  const cells = rhythmColumns(pattern);
  const labels = countLabels(pattern);
  const perBar = pattern.beatsPerBar * pattern.sub;
  const play = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    const t0 = audioNow() + 0.05;
    for (const e of scheduleRhythm(pattern, bpm)) {
      if (e.kind === 'click') scheduleClick(t0 + e.timeMs / 1000, e.accent ? 'accent' : 'beat', 0.5, true);
      else
        playChord(STRUM_CHORD, {
          delay: 0.05 + e.timeMs / 1000,
          direction: e.dir === 'U' ? 'up' : 'down',
          strumMs: 10,
          gain: e.accent ? 0.95 : e.dir === 'U' ? 0.55 : 0.75,
        });
    }
    const colMs = 60000 / bpm / pattern.sub;
    cells.forEach((_, i) => timers.current.push(window.setTimeout(() => setActive(i), 50 + i * colMs)));
    timers.current.push(window.setTimeout(() => setActive(null), 50 + rhythmDurationMs(pattern, bpm) + 200));
  };
  return (
    <figure className="rhythm">
      <div className="rstrips" role="img" aria-label={ariaLabel}>
        {Array.from({ length: pattern.bars ?? 1 }, (_, bar) => (
          <div className="rstrip" key={bar} style={{ gridTemplateColumns: `repeat(${perBar}, minmax(0, 1fr))` }}>
            {cells.slice(bar * perBar, (bar + 1) * perBar).map((c, k) => {
              const i = bar * perBar + k;
              const beatStart = k % pattern.sub === 0;
              return (
                <div key={k} className={'rcell' + (beatStart ? ' beat' : '') + (active === i ? ' on' : '')} data-kind={c.kind}>
                  <span className="rcount">{labels[k]}</span>
                  <span className="rmark">{c.kind === 'hit' ? (c.dir === 'U' ? '↑' : '↓') : c.kind === 'held' ? '—' : '·'}</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="play-row" style={{ marginTop: 'var(--s-2)' }}>
        <PlayButton start={play}>▶ Écouter</PlayButton>
        <span className="legend-text" style={{ alignSelf: 'center' }}>
          {bpm} BPM
        </span>
      </div>
      {caption && <figcaption className="legend-text">{caption}</figcaption>}
    </figure>
  );
}

/** Schéma (SVG ou autre) avec sa légende. Le SVG doit porter son propre `role="img"` et `aria-label`. */
export function Figure({ children, caption }: { children: ReactNode; caption?: ReactNode }) {
  return (
    <figure className="lschema">
      <div className="lschema-art">{children}</div>
      {caption && <figcaption className="legend-text">{caption}</figcaption>}
    </figure>
  );
}

/**
 * Liens vers des vidéos. On ne cite jamais une vidéo précise (on ne peut pas garantir qu'elle reste en ligne) :
 * chaque lien ouvre une recherche YouTube déjà rédigée, triée par pertinence.
 */
export function VideoLinks({
  title = 'Pour voir le geste en vidéo',
  items,
}: {
  title?: string;
  items: readonly { label: string; query: string }[];
}) {
  return (
    <aside className="callout vlinks">
      <p className="callout-title">{title}</p>
      <ul>
        {items.map((it) => (
          <li key={it.query}>
            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(it.query)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {it.label} ↗
            </a>
          </li>
        ))}
      </ul>
      <p className="legend-text">
        Ces liens ouvrent une recherche YouTube ; choisis une vidéo récente, bien notée et d’un enseignant que tu comprends.
      </p>
    </aside>
  );
}

/** Photo libre de droits avec son crédit (obligatoire pour les licences CC BY / CC BY-SA). */
export function Photo({ id, caption }: { id: PhotoId; caption?: ReactNode }) {
  const p = PHOTOS[id];
  return (
    <figure className="lphoto">
      <img src={p.file} alt={p.alt} loading="lazy" decoding="async" />
      <figcaption className="legend-text">
        {caption && <span>{caption} </span>}
        <span className="credit">
          Photo : {p.author} ·{' '}
          <a href={p.licenseUrl} target="_blank" rel="noreferrer">
            {p.license}
          </a>{' '}
          ·{' '}
          <a href={p.source} target="_blank" rel="noreferrer">
            Wikimedia Commons
          </a>
        </span>
      </figcaption>
    </figure>
  );
}

/** Plusieurs photos côte à côte. */
export function Photos({ children }: { children: ReactNode }) {
  return <div className="lphotos">{children}</div>;
}

/** Renvoi sobre vers le module de l'application qui permet de pratiquer ce qui vient d'être appris. */
export function GoTo({ to, lead = 'S’exercer', children }: { to: GoToId | readonly GoToId[]; lead?: string; children?: ReactNode }) {
  const ids = typeof to === 'string' ? [to] : to;
  return (
    <p className="goto">
      <span className="goto-lead">{lead}</span>
      {ids.map((id) => {
        const t = goTarget(id);
        return (
          <a key={id} className="goto-link" href={href(t.path)}>
            {t.label} →
          </a>
        );
      })}
      {children && <span className="goto-note">{children}</span>}
    </p>
  );
}
