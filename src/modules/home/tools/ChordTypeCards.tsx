import { useState } from 'react';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { availableTypes, typeLabel } from '@/modules/chords/selection';
import { CHORD_TYPES, type ChordTypeId, type Note, chordSymbol } from '@/theory';

/** Types proposés d'emblée ; les autres sont derrière « Autres types ». */
const COMMON_TYPES: readonly ChordTypeId[] = ['major', 'minor', 'dominant7', 'major7', 'minor7', 'sus4'];

/**
 * Choix du type d'accord, en un appui : le nom du type en avant (Majeur, Mineur…), le symbole de l'accord obtenu dessous.
 * Les 6 types courants d'abord, les autres derrière « Autres types ». Sert à l'étape 2 de l'entrée et à la pastille « Type d'accord ».
 */
export function ChordTypeCards({
  root,
  current,
  onPick,
}: {
  root: Note;
  current: ChordTypeId | null;
  onPick: (type: ChordTypeId) => void;
}) {
  const { notation, level } = usePreferences();
  const { t, locale } = useI18n();
  const types = availableTypes(level);
  const common = types.filter((ct) => COMMON_TYPES.includes(ct));
  const others = types.filter((ct) => !COMMON_TYPES.includes(ct));
  // Si le type actuel est un type rare, on déplie d'emblée pour qu'on le voie.
  const [more, setMore] = useState(() => current !== null && others.includes(current));

  const card = (ct: ChordTypeId) => {
    const symbol = chordSymbol(root, CHORD_TYPES[ct], notation);
    return (
      <button
        key={ct}
        type="button"
        className="ck-type"
        aria-label={`${typeLabel(ct, locale)}, ${symbol}`}
        aria-pressed={current === ct ? true : undefined}
        onClick={() => onPick(ct)}
      >
        <b>{typeLabel(ct, locale)}</b>
        <span>{symbol}</span>
      </button>
    );
  };

  return (
    <div className="ck-choices">
      <div className="ck-types" role="group" aria-label={t('home-tools.chord-type')}>
        {common.map(card)}
        {more && others.map(card)}
      </div>
      {others.length > 0 && (
        <button type="button" className="ck-more" aria-expanded={more} onClick={() => setMore((m) => !m)}>
          {more ? t('home-tools.chord-less') : t('home-tools.chord-more')}
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d={more ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} />
          </svg>
        </button>
      )}
    </div>
  );
}
