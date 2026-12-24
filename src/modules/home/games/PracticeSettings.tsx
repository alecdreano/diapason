import { Choices, GameSettings } from './kit/GameSettings';
import type { Level } from '@/data/levels';
import { useI18n } from '@/i18n';

/** Réglages communs aux deux exercices : le niveau des tirages (« Automatique » = celui de l'utilisateur). */
export function PracticeSettings({
  choice,
  userLevel,
  onLevel,
  onDone,
}: {
  choice: 'auto' | Level;
  userLevel: Level;
  onLevel: (v: 'auto' | Level) => void;
  onDone: () => void;
}) {
  const { t } = useI18n();
  const label = (v: 'auto' | Level) =>
    v === 'auto' ? t('game-practice.level-auto', { name: t(`app.level.${userLevel}`) }) : t(`app.level.${v}`);
  return (
    <GameSettings
      title={t('game-kit.settings')}
      onDone={onDone}
      rows={[
        {
          id: 'level',
          title: t('game-practice.level'),
          summary: label(choice),
          body: (
            <Choices
              label={t('game-practice.level')}
              value={choice}
              onChange={onLevel}
              options={(['auto', 1, 2, 3] as const).map((v) => ({ value: v, label: label(v) }))}
            />
          ),
        },
      ]}
    />
  );
}
