import { useI18n } from '@/i18n';
import { scaleName } from '@/i18n/names';
import type { ScaleId } from '@/theory';
import { ChoiceCards } from './ChoiceCards';

/** Gammes proposées d'emblée ; les modes et la mineure harmonique sont derrière « Autres gammes ». */
const COMMON_SCALES: readonly ScaleId[] = ['pentatonicMinor', 'pentatonicMajor', 'major', 'naturalMinor', 'blues'];
const OTHER_SCALES: readonly ScaleId[] = ['dorian', 'phrygian', 'lydian', 'mixolydian', 'locrian', 'harmonicMinor'];

/**
 * Choix de la gamme, en un appui : juste son nom (Pentatonique mineure, Blues, Dorien…).
 * Dans les outils, le niveau de l'utilisateur ne filtre rien : toutes les gammes sont proposées (comme au niveau avancé).
 */
export function ScaleCards({ current, onPick }: { current: ScaleId | null; onPick: (id: ScaleId) => void }) {
  const { t, locale } = useI18n();
  const choice = (id: ScaleId) => ({ id, label: scaleName(locale, id) });
  return (
    <ChoiceCards
      common={COMMON_SCALES.map(choice)}
      others={OTHER_SCALES.map(choice)}
      current={current}
      onPick={onPick}
      groupLabel={t('home-tools.scale')}
      moreLabel={t('home-tools.scale-more')}
      lessLabel={t('home-tools.scale-less')}
    />
  );
}
