import './shared.css';
import { LEVEL_NAME, type Level } from '@/data/levels';
import { useI18n } from '@/i18n';

/** Niveaux de difficulté : mêmes libellés et même rendu (pastilles) partout. Les types et les noms vivent dans `data/levels.ts`. */
export { LEVEL_NAME, type Level };

/** Trois pastilles (autant de pleines que le niveau), puis le nom du niveau si `named`. */
export function LevelBadge({ level, named = false }: { level: Level; named?: boolean }) {
  const { t } = useI18n();
  const name = t(`app.level.${level}`);
  return (
    <span className="level-badge" title={name} role="img" aria-label={t('shared.level.aria', { n: level, name: name.toLowerCase() })}>
      {[1, 2, 3].map((n) => (
        <i key={n} className={n <= level ? 'on' : ''} aria-hidden="true" />
      ))}
      {named && <span aria-hidden="true">{name}</span>}
    </span>
  );
}
