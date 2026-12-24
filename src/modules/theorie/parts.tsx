import { playChord, playNote } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import type { LessonChord } from '@/data/theorie/minorChord';
import { useI18n } from '@/i18n';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { PlayButton } from '@/ui/PlayButton';
import {
  CHORD_TYPES,
  type Interval,
  type Note,
  type StringNumber,
  analyzeVoicing,
  chordSymbol,
  degreeLabel,
  simpleDegree,
  transpose,
  voicingMidi,
} from '@/theory';

/** Diagramme coloré par degrés, avec les degrés écrits sous les cordes, et son bouton d'écoute. */
export function ChordCard({ chord }: { chord: LessonChord }) {
  const { notation } = usePreferences();
  const { t } = useI18n();
  const type = CHORD_TYPES[chord.type];
  const analysis = analyzeVoicing(chord.voicing, chord.root, type);
  const name = chordSymbol(chord.root, type, notation);
  return (
    <figure className="th-chord">
      <ChordDiagram
        frets={chord.voicing.frets}
        fingers={chord.voicing.fingers}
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
        <PlayButton className="btn ghost" start={() => playChord(voicingMidi(chord.voicing))}>
          {t('theorie.listen')}
        </PlayButton>
      </figcaption>
    </figure>
  );
}

/**
 * Échelle des demi-tons de la fondamentale à la quinte : chaque note de l'accord est un bloc coloré posé sur sa case.
 * Le bloc de la tierce glisse d'une case quand on passe de majeur à mineur.
 */
export function SemitoneLadder({ root, rootMidi, intervals }: { root: Note; rootMidi: number; intervals: readonly Interval[] }) {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  return (
    <div className="th-ladder" role="group" aria-label={t('theorie.recipe.ladder', { root: fmt(root) })}>
      <div className="th-cells" aria-hidden="true">
        {Array.from({ length: 8 }, (_, n) => (
          <span key={n}>{n}</span>
        ))}
      </div>
      {intervals.map((iv) => (
        <button
          key={iv.degree}
          type="button"
          className={`th-block d${simpleDegree(iv)}`}
          style={{ ['--at' as string]: iv.semitones }}
          onClick={() => playNote(rootMidi + iv.semitones)}
        >
          <b>{fmt(transpose(root, iv))}</b>
          <span>{degreeLabel(iv)}</span>
        </button>
      ))}
    </div>
  );
}
