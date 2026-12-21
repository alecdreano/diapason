import './shared.css';
/** Niveaux de difficulté : mêmes libellés et même rendu (pastilles) partout. */
export type Level = 1 | 2 | 3;

export const LEVEL_NAME: Record<Level, string> = { 1: 'Débutant', 2: 'Intermédiaire', 3: 'Avancé' };

/** Trois pastilles (autant de pleines que le niveau), puis le nom du niveau si `named`. */
export function LevelBadge({ level, named = false }: { level: Level; named?: boolean }) {
  return (
    <span
      className="level-badge"
      title={LEVEL_NAME[level]}
      role="img"
      aria-label={`Niveau ${level} sur 3, ${LEVEL_NAME[level].toLowerCase()}`}
    >
      {[1, 2, 3].map((n) => (
        <i key={n} className={n <= level ? 'on' : ''} aria-hidden="true" />
      ))}
      {named && <span aria-hidden="true">{LEVEL_NAME[level]}</span>}
    </span>
  );
}
