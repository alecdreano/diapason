import { useI18n } from '@/i18n';
import { usePreferences } from '@/app/preferences';
import { ChipGroup, Segmented } from '@/ui/Controls';
import { type Accidental, type Letter, type Note, note } from '@/theory';
import { LETTERS, allowedAccidentals, rootFor } from './rootChoices';

/** Choix d'une fondamentale : on prend d'abord la note, puis son altération (♭ ♮ ♯). */
export function RootPicker({ value, onChange }: { value: Note | null; onChange: (n: Note) => void }) {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  const allowed = value ? allowedAccidentals(value.letter) : [];
  return (
    <div className="root-picker">
      <ChipGroup
        square
        label={t('shared.root.note')}
        value={value ? value.letter : (-1 as Letter)}
        onChange={(letter) => onChange(rootFor(letter, value?.accidental ?? 0))}
        options={LETTERS.map((l) => ({ value: l, label: fmt(note(l)) }))}
      />
      <Segmented<Accidental>
        label={t('shared.root.accidental')}
        value={value ? value.accidental : 0}
        onChange={(a) => value && onChange(rootFor(value.letter, a))}
        options={([-1, 0, 1] as const).map((a) => ({
          value: a,
          label: a === -1 ? '♭' : a === 0 ? '♮' : '♯',
          disabled: !value || !allowed.includes(a),
        }))}
      />
    </div>
  );
}
