import type { Card, EarOption, Iv, Sound, SoundMode, Text } from './types';

/** Raccourcis d'écriture des leçons. */
export const t = (fr: string, en: string): Text => ({ fr, en });

export const snd = (label: Text, iv: readonly Iv[], mode: SoundMode = 'chord', root?: string): Sound => ({
  label,
  iv,
  mode,
  ...(root ? { root } : {}),
});

export const opt = (id: string, label: Text, iv: readonly Iv[], degree?: number): EarOption => ({
  id,
  label,
  iv,
  ...(degree !== undefined ? { degree } : {}),
});

export const recap = (fr: string, en: string, textFr: string, textEn: string): Card => ({
  kind: 'recap',
  title: t('À retenir', 'Remember'),
  line: t(fr, en),
  text: t(textFr, textEn),
});

export const ear = (mode: SoundMode | 'degree', options: readonly EarOption[]): Card => ({
  kind: 'ear',
  title: t('À l’oreille', 'By ear'),
  text:
    mode === 'degree'
      ? t('On joue le I, puis un accord : lequel ? Il en faut 4 sur 5.', 'You hear the I, then a chord: which one? You need 4 out of 5.')
      : t('5 questions, il en faut 4.', '5 questions, you need 4.'),
  mode,
  options,
});

export const find = (targets: readonly (readonly [string, Iv])[]): Card => ({
  kind: 'find',
  title: t('Sur le manche', 'On the fretboard'),
  text: t('Touche la bonne note. La fondamentale est en vermillon.', 'Tap the right note. The root is in vermilion.'),
  targets: targets.map(([root, iv]) => ({ root, iv })),
});

export const build = (targets: readonly (readonly [string, readonly Iv[], Text])[]): Card => ({
  kind: 'build',
  title: t('Construis-le', 'Build it'),
  text: t('Choisis toutes les notes.', 'Pick all the notes.'),
  targets: targets.map(([root, iv, name]) => ({ root, iv, name })),
});
