import { type ReactNode, Suspense, createContext, lazy, useContext, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { playChord, playNote } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import type { IntroChord, IntroScale, StepSpec } from '@/app/seanceLogic';
import { useI18n } from '@/i18n';
import { chordFullNameL, scaleName } from '@/i18n/names';
import { ChordPractice } from '@/modules/chords/ChordPractice';
import { voicingDegrees } from '@/modules/chords/view';
import { GAMES } from '@/modules/home/games';
import { MiniTuner } from '@/modules/home/MiniTuner';
import { AlexScene } from '@/modules/home/tools/AlexMode';
import { BackingTrack } from '@/modules/home/tools/BackingTrack';
import { Quiz } from '@/modules/manche/Quiz';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { DegreeLegend } from '@/ui/DegreeLegend';
import { type FretMark, Fretboard } from '@/ui/Fretboard';
import { PlayButton } from '@/ui/PlayButton';
import { CHORD_TYPES, SCALES, midiAt, mod, pitchClass, scalePositions, scaleTones, simpleDegree, voicingMidi } from '@/theory';

// Chargés à la demande, comme dans « Travaille ton jeu ».
const RhythmGame = lazy(() => import('@/modules/home/games/RhythmGame').then((m) => ({ default: m.RhythmGame })));
const ArpeggioGame = lazy(() => import('@/modules/home/games/ArpeggioGame').then((m) => ({ default: m.ArpeggioGame })));

/** Un jeu de l'accueil, chargé à la demande (même composant que dans sa fenêtre : son usage autonome ne change pas). */
function Game({ id, sub }: { id: string; sub?: string }) {
  const { t } = useI18n();
  const C = GAMES.find((g) => g.id === id)!.Component;
  return (
    <Suspense fallback={<p className="muted">{t('home.loading')}</p>}>
      <C sub={sub} />
    </Suspense>
  );
}

/** Pied de la séance : tous les boutons « Suivant » y sont, au même endroit (fourni par `Seance`). */
export const FootContext = createContext<HTMLElement | null>(null);

/** Pas à pas : un élément à la fois, « Précédent » / « Suivant », et on sort par `onDone` après le dernier. */
function Stepper({ count, onDone, children }: { count: number; onDone: () => void; children: (i: number) => ReactNode }) {
  const { t } = useI18n();
  const [i, setI] = useState(0);
  const foot = useContext(FootContext);
  const actions = (
    <>
      {i > 0 && (
        <button type="button" className="btn ghost sn-prev-step" onClick={() => setI(i - 1)}>
          {t('seance.prev')}
        </button>
      )}
      <button type="button" className="btn primary sn-next" onClick={() => (i + 1 < count ? setI(i + 1) : onDone())}>
        {t('seance.next')}
      </button>
    </>
  );
  return (
    <div className="sn-intro">
      {children(i)}
      {foot && createPortal(actions, foot)}
    </div>
  );
}

function ChordIntro({ chords, onDone }: { chords: IntroChord[]; onDone: () => void }) {
  const { t, locale } = useI18n();
  const { notation } = usePreferences();
  return (
    <Stepper count={chords.length} onDone={onDone}>
      {(i) => {
        const c = chords[i]!;
        const type = CHORD_TYPES[c.type];
        const v = c.position.voicing;
        const name = chordFullNameL(locale, c.root, type, notation);
        return (
          <div className="sn-card" key={i}>
            <p className="eyebrow">{t('seance.chord-count', { n: i + 1, m: chords.length })}</p>
            <h3 className="sn-name">{name}</h3>
            <div className="sn-diagram">
              <ChordDiagram
                frets={v.frets}
                fingers={v.fingers}
                barre={v.barre}
                degrees={voicingDegrees(v, c.root, type)}
                onStringClick={(string) => {
                  const fret = v.frets[6 - string]; // doigté : de la corde 6 à la corde 1
                  if (fret !== null && fret !== undefined) playNote(midiAt(string, fret));
                }}
                ariaLabel={t('chords.diagram', { name })}
              />
            </div>
            <PlayButton className="btn" start={() => playChord(voicingMidi(v))}>
              {t('seance.chord-listen')}
            </PlayButton>
          </div>
        );
      }}
    </Stepper>
  );
}

function ScaleCard({ item, n, m }: { item: IntroScale; n: number; m: number }) {
  const { t, locale } = useI18n();
  const { fmt } = usePreferences();
  const def = SCALES[item.scale];
  const view = useMemo(() => {
    const boxes = scalePositions(item.root, def);
    const box = boxes.find((b) => b.number === item.position) ?? boxes[0]!;
    const tones = scaleTones(item.root, def);
    const byPc = new Map(tones.map((tn) => [pitchClass(tn.note), tn] as const));
    // La position la plus basse sur le manche (la même revient 12 frettes plus haut).
    const shift = box.from >= 12 ? -12 : 0;
    const from = box.from + shift;
    const to = box.to + shift;
    const here = box.positions.filter((p) => p.fret >= box.from && p.fret <= box.to).map((p) => ({ ...p, fret: p.fret + shift }));
    const marks: FretMark[] = here.map((p) => {
      const tone = byPc.get(mod(midiAt(p.string, p.fret), 12))!;
      return {
        string: p.string,
        fret: p.fret,
        variant: tone.interval.semitones === 0 ? 'root' : 'note',
        degree: simpleDegree(tone.interval),
        label: fmt(tone.note),
      };
    });
    return {
      box,
      from,
      to,
      marks,
      playable: new Set(here.map((p) => `${p.string}:${p.fret}`)),
      degrees: tones.map((tn) => simpleDegree(tn.interval)),
    };
  }, [item, def, fmt]);
  const scale = scaleName(locale, item.scale);
  return (
    <div className="sn-card">
      <p className="eyebrow">{t('seance.scale-count', { n, m })}</p>
      <h3 className="sn-name">{t('seance.scale-in', { scale, root: fmt(item.root) })}</h3>
      <p className="sn-pos">{t('seance.scale-position', { n: view.box.number })}</p>
      <div className="sn-board">
        <Fretboard
          marks={view.marks}
          minFret={Math.max(0, view.from - 1)}
          maxFret={view.to + 1}
          vLen={330}
          onPositionClick={(p) => view.playable.has(`${p.string}:${p.fret}`) && playNote(midiAt(p.string, p.fret))}
          ariaLabel={t('seance.scale-board', { n: view.box.number, scale, root: fmt(item.root) })}
        />
      </div>
      <DegreeLegend degrees={view.degrees} />
    </div>
  );
}

function ScaleIntro({ items, onDone }: { items: IntroScale[]; onDone: () => void }) {
  return (
    <Stepper count={items.length} onDone={onDone}>
      {(i) => <ScaleCard key={i} item={items[i]!} n={i + 1} m={items.length} />}
    </Stepper>
  );
}

/** Courte consigne de l'étape (clé de dictionnaire). */
export const stepHint = (s: StepSpec): string | null =>
  s.id === 'bridge' ? null : s.id === 'tempo' ? `seance.how-tempo-${s.mode}` : `seance.how-${s.id}`;

/** Titre de l'étape (clé de dictionnaire). */
export const stepTitleKey = (s: StepSpec): string => (s.id === 'recognize' ? `seance.step-recognize-${s.family}` : `seance.step-${s.id}`);

/** Le contenu d'une étape : les composants existants, tels quels. `next` passe à l'étape suivante. */
export function StepView({ spec, next, onStarted }: { spec: StepSpec; next: () => void; onStarted?: () => void }) {
  const { t } = useI18n();
  const loading = <p className="muted">{t('home.loading')}</p>;
  switch (spec.id) {
    case 'tuner':
      return <MiniTuner />;
    case 'chord-intro':
      return <ChordIntro chords={spec.chords} onDone={next} />;
    case 'chord-grid':
      return <ChordPractice single />;
    case 'scales':
      return <ScaleIntro items={spec.items} onDone={next} />;
    case 'fret-quiz':
      return <Quiz />;
    case 'rhythm':
      return (
        <Suspense fallback={loading}>
          <RhythmGame />
        </Suspense>
      );
    case 'arpeggio':
      return (
        <Suspense fallback={loading}>
          <ArpeggioGame />
        </Suspense>
      );
    case 'improv':
      return <BackingTrack preset={spec.preset} onStart={onStarted} />;
    case 'alex':
      return (
        <div className="sn-alex">
          <AlexScene onExit={next} fixedPace={0.3} />
        </div>
      );
    case 'recognize':
      return <Game id="recognize" sub={spec.family} />;
    case 'tempo':
      return <Game id="tempo" sub={spec.mode} />;
    case 'pitch':
      return <Game id="pitch" />;
    case 'melody':
      return <Game id="melody" />;
    case 'bridge':
      return null; // écran propre à la séance (Seance.tsx)
  }
}
