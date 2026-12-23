import { Fragment } from 'react';
import { usePreferences } from '@/app/preferences';
import { type Accidental, type Letter, type Note, note, sameNote } from '@/theory';
import './root-grid.css';

/** Lettres des notes naturelles, puis celles qui ont un dièse et celles qui ont un bémol (on évite Do♭, Mi♯, Fa♭, Si♯ : voir `rootChoices`). */
const NATURALS: readonly Letter[] = [0, 1, 2, 3, 4, 5, 6];
const SHARPS: readonly Letter[] = [0, 1, 3, 4, 5];
const FLATS: readonly Letter[] = [1, 2, 4, 5, 6];

/**
 * Choix direct d'une fondamentale en trois blocs, comme les touches d'un piano : les 5 bémols en haut, les 7 notes naturelles au centre, les 5 dièses en bas.
 * Certaines notes apparaissent deux fois (Do♯ et Ré♭ sont la même touche) : c'est voulu, on choisit la graphie qu'on cherche.
 * Cases larges, assez pour « Sol♯ » ou « Ré♭ ». Un seul appui, pas de menu.
 */
export function RootGrid({ onPick, value = null, label }: { onPick: (n: Note) => void; value?: Note | null; label: string }) {
  const { fmt } = usePreferences();
  const group = (letters: readonly Letter[], accidental: Accidental, kind: 'natural' | 'sharp' | 'flat', breakAfter: number) => (
    <div className={'rg-group ' + kind}>
      {letters.map((letter, i) => {
        const n = note(letter, accidental);
        return (
          <Fragment key={letter}>
            <button
              type="button"
              className={'rg-key ' + kind}
              aria-pressed={value ? sameNote(value, n) : undefined}
              onClick={() => onPick(n)}
            >
              {fmt(n)}
            </button>
            {/* Retour à la ligne forcé : 4 + 3 pour les naturelles, 3 + 2 pour les dièses et les bémols, toutes les cases à la même taille */}
            {i === breakAfter - 1 && <span className="rg-break" aria-hidden="true" />}
          </Fragment>
        );
      })}
    </div>
  );
  /** Filet avec le symbole du bloc suivant au centre : les trois blocs se lisent d'un coup d'œil. */
  const separator = (glyph: string) => (
    <div className="rg-sep" aria-hidden="true">
      <span>{glyph}</span>
    </div>
  );
  return (
    <div className="rg" role="group" aria-label={label}>
      {group(FLATS, -1, 'flat', 3)}
      {separator('♮')}
      {group(NATURALS, 0, 'natural', 4)}
      {separator('♯')}
      {group(SHARPS, 1, 'sharp', 3)}
    </div>
  );
}
