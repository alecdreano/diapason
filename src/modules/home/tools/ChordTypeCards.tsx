import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { typeLabel } from '@/modules/chords/selection';
import { CHORD_TYPES, CHORD_TYPE_ORDER, type ChordTypeId, type Note, chordSymbol } from '@/theory';
import { ChoiceCards } from './ChoiceCards';

/** Types proposés d'emblée ; les autres sont derrière « Autres types ». */
const COMMON_TYPES: readonly ChordTypeId[] = ['major', 'minor', 'dominant7', 'major7', 'minor7', 'sus4'];

/**
 * Choix du type d'accord, en un appui : le nom du type en avant, le symbole de l'accord obtenu dessous.
 * Dans les outils, le niveau de l'utilisateur ne filtre rien : tous les types sont proposés (comme au niveau avancé).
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
  const { notation } = usePreferences();
  const { t, locale } = useI18n();
  const choice = (ct: ChordTypeId) => ({ id: ct, label: typeLabel(ct, locale), sub: chordSymbol(root, CHORD_TYPES[ct], notation) });
  const types = CHORD_TYPE_ORDER;
  return (
    <ChoiceCards
      common={types.filter((ct) => COMMON_TYPES.includes(ct)).map(choice)}
      others={types.filter((ct) => !COMMON_TYPES.includes(ct)).map(choice)}
      current={current}
      onPick={onPick}
      groupLabel={t('home-tools.chord-type')}
      moreLabel={t('home-tools.chord-more')}
      lessLabel={t('home-tools.chord-less')}
    />
  );
}
