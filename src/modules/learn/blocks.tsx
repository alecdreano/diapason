import { type ReactNode, useEffect, useRef, useState } from 'react';
import { audioNow, onStopAll, playChord, playNote, scheduleClick } from '@/audio/engine';
import { PlayButton } from '@/ui/PlayButton';
import { COURSE_CHORDS, type CourseChordId } from '@/data/courseChords';
import { type TabStep, scheduleTab, tabDurationMs, toTabColumns } from '@/data/tablature';
import { type RhythmPattern, countLabels, rhythmColumns, rhythmDurationMs, scheduleRhythm } from '@/data/courseRhythm';
import { PHOTOS, type PhotoId } from '@/data/photos';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { href } from '@/app/router';
import { type GoToId, goLabel, goTarget } from './links';
import './learn.css';
import { TabStaff } from '@/modules/technique/TabStaff';
import { ChordDiagram, type DiagramLabel } from '@/ui/ChordDiagram';
import { CHORD_TYPES, analyzeVoicing, chordSymbol, degreeLabel, simpleDegree, voicingMidi, type StringNumber } from '@/theory';

export function Callout({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="callout">
      {title && <p className="callout-title">{title}</p>}
      {children}
    </aside>
  );
}

const FR_NOTES: Record<string, string> = { Do: 'C', Ré: 'D', Mi: 'E', Fa: 'F', Sol: 'G', La: 'A', Si: 'B' };

/** Texte au-dessus d'une colonne de tablature (données en français : noms d'accords, mots-clés) selon la langue et la notation. */
export function aboveLabel(text: string, notation: 'fr' | 'en', t: (key: string) => string): string {
  return text
    .split(' ')
    .map((w) => {
      const word = t(`learn.above.${w}`);
      if (word !== `learn.above.${w}`) return word;
      const m = /^(Do|Ré|Mi|Fa|Sol|La|Si)([♯♭]?)(.*)$/.exec(w);
      return m && notation === 'en' ? FR_NOTES[m[1]!]! + m[2] + m[3] : w;
    })
    .join(' ');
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
  const { fmt, notation } = usePreferences();
  const { t } = useI18n();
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
  const name = chordSymbol(c.root, type, notation);
  const full = 'bass' in c ? `${fmt(c.root)}${type.suffix}/${fmt(c.bass)}` : `${fmt(c.root)}${type.suffix}`;
  return (
    <figure className="lfig">
      <ChordDiagram
        frets={c.voicing.frets}
        fingers={'fingers' in c.voicing ? c.voicing.fingers : undefined}
        barre={'barre' in c.voicing ? c.voicing.barre : undefined}
        roots={analysis.map((a) => a?.interval.semitones === 0)}
        degrees={analysis.map((a) => (a ? simpleDegree(a.interval) : null))}
        labels={diagramLabels}
        onStringClick={(s: StringNumber) => {
          const i = 6 - s;
          const a = analysis[i];
          if (a) playNote(a.midi);
        }}
        ariaLabel={t('learn.chord-figure.aria', { name })}
      />
      <figcaption>
        <b className="lfig-name">{title ?? full}</b>
        {caption && <span>{caption}</span>}
      </figcaption>
      <PlayButton className="btn ghost" start={() => playChord(voicingMidi(c.voicing))}>
        {t('learn.listen')}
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
  const { t } = useI18n();
  const { notation } = usePreferences();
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
  const { columns, above: rawAbove } = toTabColumns(steps);
  const above = rawAbove.map((a) => (a ? aboveLabel(a, notation, t) : a));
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
        <PlayButton start={play}>{t('learn.listen')}</PlayButton>
        <span className="legend-text" style={{ alignSelf: 'center' }}>
          {t('learn.bpm', { bpm })}
        </span>
      </div>
      {caption && <figcaption className="legend-text">{caption}</figcaption>}
    </figure>
  );
}

/** Tableau « symbole · nom · ce que ça veut dire ». */
export function SymbolTable({
  rows,
  head,
}: {
  rows: readonly (readonly [string, string, ReactNode])[];
  /** Intitulés des 3 colonnes ; par défaut Symbole / Nom / Ce que ça veut dire (localisés). */
  head?: readonly string[];
}) {
  const { t } = useI18n();
  head ??= [t('learn.symbols.symbol'), t('learn.symbols.name'), t('learn.symbols.meaning')];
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
              <td className="sym" data-label={head[0]}>
                {sym}
              </td>
              <td data-label={head[1]}>{name}</td>
              <td data-label={head[2]}>{text}</td>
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
  const { t } = useI18n();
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
  const labels = countLabels(pattern).map((x) => (x === 'la' || x === 'li' ? t(`learn.count.${x}`) : x));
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
                <div key={k} className={'rcell' + (beatStart ? ' rbeat' : '') + (active === i ? ' on' : '')} data-kind={c.kind}>
                  <span className="rcount">{labels[k]}</span>
                  <span className="rmark">{c.kind === 'hit' ? (c.dir === 'U' ? '↑' : '↓') : c.kind === 'held' ? '—' : '·'}</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="play-row" style={{ marginTop: 'var(--s-2)' }}>
        <PlayButton start={play}>{t('learn.listen')}</PlayButton>
        <span className="legend-text" style={{ alignSelf: 'center' }}>
          {t('learn.bpm', { bpm })}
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
  title,
  items,
}: {
  title?: string;
  /** `query` : mots-clés de la recherche YouTube (en anglais pour la version anglaise). */
  items: readonly { label: string; query: string }[];
}) {
  const { t } = useI18n();
  return (
    <aside className="callout vlinks">
      <p className="callout-title">{title ?? t('learn.video.title')}</p>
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
      <p className="legend-text">{t('learn.video.note')}</p>
    </aside>
  );
}

/** Photo libre de droits avec son crédit (obligatoire pour les licences CC BY / CC BY-SA). */
export function Photo({ id, caption }: { id: PhotoId; caption?: ReactNode }) {
  const p = PHOTOS[id];
  const { t, l } = useI18n();
  return (
    <figure className="lphoto">
      <img src={p.file} alt={l<string>(p.alt)} loading="lazy" decoding="async" />
      <figcaption className="legend-text">
        {caption && <span>{caption} </span>}
        <span className="credit">
          {t('learn.photo.credit', { author: l<string>(p.author) })} ·{' '}
          <a href={p.licenseUrl} target="_blank" rel="noreferrer">
            {l<string>(p.license)}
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
export function GoTo({ to, lead, children }: { to: GoToId | readonly GoToId[]; lead?: string; children?: ReactNode }) {
  const { t, locale } = useI18n();
  const ids = typeof to === 'string' ? [to] : to;
  return (
    <p className="goto">
      <span className="goto-lead">{lead ?? t('learn.goto.lead')}</span>
      {ids.map((id) => {
        const target = goTarget(id);
        return (
          <a key={id} className="goto-link" href={href(target.path)}>
            {goLabel(id, locale)} →
          </a>
        );
      })}
      {children && <span className="goto-note">{children}</span>}
    </p>
  );
}
