/**
 * Légende du code couleur des degrés (fondamentale en orange, puis une couleur par degré).
 * Composant visuel : le parent dit quels degrés afficher ; les couleurs viennent de `--deg-N` (tokens.css).
 */
export const DEGREE_NAMES: Record<number, string> = {
  1: 'Fondamentale',
  2: 'Seconde',
  3: 'Tierce',
  4: 'Quarte',
  5: 'Quinte',
  6: 'Sixte',
  7: 'Septième',
};

import { useI18n } from '@/i18n';

export function DegreeLegend({ degrees = [1, 2, 3, 4, 5, 6, 7] }: { degrees?: readonly number[] }) {
  const { t } = useI18n();
  const list = [...new Set(degrees)].filter((d) => d >= 1 && d <= 7).sort((a, b) => a - b);
  return (
    <ul className="deg-legend" aria-label={t('ui.legend.label')}>
      {list.map((d) => (
        <li key={d} className={`deg-chip d${d}`}>
          <span className="deg-swatch" aria-hidden="true" />
          {t(`ui.legend.${d}`)}
        </li>
      ))}
    </ul>
  );
}
