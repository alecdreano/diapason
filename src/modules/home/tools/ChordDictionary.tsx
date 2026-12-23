import { useMemo, useState } from 'react';
import './dictionary.css';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { chordFullNameL } from '@/i18n/names';
import { playChord } from '@/audio/engine';
import { positionsFor } from '@/data/chordPositions';
import { typeLabel } from '@/modules/chords/selection';
import { positionLabel } from '@/modules/chords/view';
import { RootGrid } from '@/modules/shared/RootGrid';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { ParamPill } from '@/ui/ParamPill';
import { ChordTypeCards } from './ChordTypeCards';
import { NoteChips } from './NoteChips';
import { ChoiceStep, FunnelBack, RootStep } from './Funnel';
import { DegreeLegend } from '@/ui/DegreeLegend';
import { voicingDegrees } from '@/modules/chords/view';
import { CHORD_TYPES, type ChordTypeId, type Note, chordNotes, chordSymbol, simpleDegree, voicingMidi } from '@/theory';

/**
 * Dictionnaire d'accords en trois écrans, chacun léger :
 * 1. la fondamentale (une grille de 12 notes, rien d'autre) ;
 * 2. le type d'accord (les 6 courants, les autres dépliables), avec la note choisie en grand ;
 * 3. le résultat : les paramètres en pastilles en haut (modifiables d'un geste), les doigtés dessous.
 * L'accord s'ouvre dès que le type est choisi.
 */
export function ChordDictionary() {
  const { fmt, notation } = usePreferences();
  const { t, locale } = useI18n();
  const [root, setRoot] = useState<Note | null>(null);
  const [type, setType] = useState<ChordTypeId | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const def = type ? CHORD_TYPES[type] : null;
  const positions = useMemo(() => (root && type ? positionsFor(root, type) : []), [root, type]);

  if (!root) return <RootStep onPick={setRoot} />;

  if (!type || !def) {
    return (
      <ChoiceStep title={t('home-tools.chord-title-type')} backLabel={t('home-tools.chord-change-root')} onBack={() => setRoot(null)}>
        <ChordTypeCards root={root} current={null} onPick={setType} />
      </ChoiceStep>
    );
  }

  return (
    <div className="dict2">
      <aside className="dict2-side">
        {/* Retour : la flèche ramène au choix du type (la fondamentale est gardée), puis à la fondamentale */}
        <FunnelBack onClick={() => setType(null)} label={t('home-tools.chord-change-type')} />
        <div className="dict2-block">
          {/* Mêmes choix en un appui que l'entrée : pas de note puis d'altération à régler séparément */}
          <ParamPill hideLabel label={t('home-tools.root')} value={fmt(root)}>
            {(close) => (
              <div className="ck-pop">
                <RootGrid
                  label={t('home-tools.root')}
                  value={root}
                  onPick={(n) => {
                    setRoot(n);
                    close();
                  }}
                />
              </div>
            )}
          </ParamPill>
        </div>
        <div className="dict2-block">
          <ParamPill hideLabel label={t('home-tools.chord-type')} value={typeLabel(type, locale)}>
            {(close) => (
              <div className="ck-pop">
                <ChordTypeCards
                  root={root}
                  current={type}
                  onPick={(ct) => {
                    setType(ct);
                    close();
                  }}
                />
              </div>
            )}
          </ParamPill>
        </div>
      </aside>

      <section className="dict2-main" aria-live="polite">
        {
          <>
            <header className="dict2-hero">
              <h3 className="dict-name">{chordSymbol(root, def, notation)}</h3>
              <div className="dict-sub">
                <span>{chordFullNameL(locale, root, def, notation)}</span>
                <NoteChips
                  root={root}
                  notes={chordNotes(root, def).map((n, i) => ({ note: n, interval: def.intervals[i]! }))}
                  label={t('home-tools.chord-notes')}
                />
              </div>
            </header>
            {positions.length === 0 ? (
              <p className="muted">{t('home-tools.no-voicing')}</p>
            ) : (
              <div className="dict-grid">
                {positions.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="dict-card"
                    data-on={playing === p.id}
                    onClick={() => {
                      setPlaying(p.id);
                      playChord(voicingMidi(p.voicing));
                      window.setTimeout(() => setPlaying((c) => (c === p.id ? null : c)), 1200);
                    }}
                    aria-label={t('home-tools.listen', {
                      name: chordSymbol(root, def, notation),
                      position: positionLabel(p, fmt, false, locale),
                    })}
                  >
                    <ChordDiagram
                      frets={p.voicing.frets}
                      fingers={p.voicing.fingers}
                      barre={p.voicing.barre}
                      degrees={voicingDegrees(p.voicing, root, def)}
                      ariaLabel={t('home-tools.diagram', { name: chordFullNameL(locale, root, def, notation) })}
                    />
                    <span>{positionLabel(p, fmt, true, locale)}</span>
                  </button>
                ))}
              </div>
            )}
            <DegreeLegend degrees={def.intervals.map((iv) => simpleDegree(iv))} />
          </>
        }
      </section>
    </div>
  );
}
