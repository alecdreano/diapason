import { audioNow, playChord, playNote, scheduleClick } from '@/audio/engine';
import { FIRST_CHORDS, type FirstChordId, type FirstProgression } from '@/data/courseFirstChords';
import { R, scheduleRhythm } from '@/data/courseRhythm';
import { usePreferences } from '@/app/preferences';
import { PlayButton } from '@/ui/PlayButton';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { CHORD_TYPES, analyzeVoicing, chordSymbol, voicingMidi, type StringNumber } from '@/theory';
import type { CourseChord } from '@/data/courseChords';
import type { ReactNode } from 'react';

const UI = 'var(--font-ui)';

/** Diagramme jouable d'un accord de `FIRST_CHORDS` (y compris Mi majeur et Fa mini-barré). */
export function FirstChordFigure({ id, caption, title }: { id: FirstChordId; caption?: ReactNode; title?: string }) {
  const { fmt } = usePreferences();
  const c = FIRST_CHORDS[id] as CourseChord;
  const type = CHORD_TYPES[c.type];
  const analysis = analyzeVoicing(c.voicing, c.root, type);
  const name = chordSymbol(c.root, type, 'fr');
  return (
    <figure className="lfig">
      <ChordDiagram
        frets={c.voicing.frets}
        fingers={c.voicing.fingers}
        barre={c.voicing.barre}
        roots={analysis.map((a) => a?.interval.semitones === 0)}
        onStringClick={(s: StringNumber) => {
          const a = analysis[6 - s];
          if (a) playNote(a.midi);
        }}
        ariaLabel={`Diagramme de ${name}`}
      />
      <figcaption>
        <b className="lfig-name">{title ?? `${fmt(c.root)}${type.suffix}`}</b>
        {caption && <span>{caption}</span>}
      </figcaption>
      <PlayButton className="btn ghost" start={() => playChord(voicingMidi(c.voicing))}>
        ▶ Écouter
      </PlayButton>
    </figure>
  );
}

/** Joue une progression, un accord par mesure à 4 temps (un coup vers le bas par temps, le 1er accentué), deux fois de suite. */
export function ProgressionPlayer({ prog, loops = 2 }: { prog: FirstProgression; loops?: number }) {
  const { fmt } = usePreferences();
  const names = prog.chords.map((id) => {
    const c = FIRST_CHORDS[id] as CourseChord;
    return `${fmt(c.root)}${CHORD_TYPES[c.type].suffix}`;
  });
  const play = () => {
    const beatMs = 60000 / prog.bpm;
    const events = scheduleRhythm({ ...R.accentOne, bars: 1 }, prog.bpm);
    const t0 = audioNow() + 0.05;
    for (let bar = 0; bar < prog.chords.length * loops; bar++) {
      const midis = voicingMidi((FIRST_CHORDS[prog.chords[bar % prog.chords.length]!] as CourseChord).voicing);
      for (const e of events) {
        const ms = bar * 4 * beatMs + e.timeMs;
        if (e.kind === 'click') scheduleClick(t0 + ms / 1000, e.accent ? 'accent' : 'beat', 0.4, true);
        else playChord(midis, { delay: 0.05 + ms / 1000, strumMs: 14, gain: e.accent ? 0.9 : 0.7 });
      }
    }
  };
  return (
    <div className="callout">
      <p className="callout-title">
        {names.map((n, i) => (
          <span key={i}>
            {i > 0 && ' – '}
            {n} <span className="legend-text">({prog.romans[i]})</span>
          </span>
        ))}
      </p>
      <p className="legend-text">Un accord par mesure, quatre coups vers le bas, à {prog.bpm} BPM. Le clic t’aide à rester en place.</p>
      <PlayButton start={play}>▶ Écouter la grille</PlayButton>
    </div>
  );
}

/** Anticiper un changement d'accord : les trois premiers temps sur l'accord, le 4ᵉ sert à préparer le suivant. */
export function ChangeTimingFigure() {
  const box = (x: number, label: string, kind: 'play' | 'prep' | 'next') => (
    <g key={x}>
      <rect
        x={x}
        y={34}
        width={56}
        height={34}
        rx={6}
        fill={kind === 'prep' ? 'var(--accent-soft)' : 'var(--paper-2)'}
        stroke={kind === 'prep' ? 'var(--accent-deep)' : 'var(--ink-3)'}
        strokeWidth={1.2}
      />
      <text x={x + 28} y={56} textAnchor="middle" fontFamily={UI} fontSize={12} fill="var(--ink)">
        {label}
      </text>
    </g>
  );
  return (
    <svg
      viewBox="0 0 320 130"
      role="img"
      aria-label="Deux mesures : trois temps sur Am, le quatrième temps sert à préparer le changement, puis Do au temps 1 de la mesure suivante"
    >
      <text x={8} y={20} fontFamily={UI} fontSize={11} fill="var(--ink-3)">
        Mesure 1 : Am
      </text>
      <text x={312} y={20} textAnchor="end" fontFamily={UI} fontSize={11} fill="var(--ink-3)">
        Mesure 2 : Do
      </text>
      {box(8, 'temps 1', 'play')}
      {box(68, 'temps 2', 'play')}
      {box(128, 'temps 3', 'play')}
      {box(188, 'temps 4', 'prep')}
      {box(256, 'temps 1', 'next')}
      <path d="M216 74 L216 96 L284 96 L284 76" fill="none" stroke="var(--accent-deep)" strokeWidth={1.4} />
      <path d="M279 82 L284 74 L289 82" fill="none" stroke="var(--accent-deep)" strokeWidth={1.4} />
      <text x={216} y={114} textAnchor="middle" fontFamily={UI} fontSize={11} fill="var(--accent-deep)">
        les doigts partent vers Do
      </text>
      <text x={284} y={114} textAnchor="middle" fontFamily={UI} fontSize={11} fill="var(--ink-2)">
        arrivée
      </text>
    </svg>
  );
}
