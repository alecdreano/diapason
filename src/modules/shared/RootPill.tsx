import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { ParamPill } from '@/ui/ParamPill';
import type { Note } from '@/theory';
import { RootPicker } from './RootPicker';

/** Fondamentale repliée : une pastille « Fondamentale · La ♭ » qui ouvre le sélecteur complet. */
export function RootPill({ value, onChange, label }: { value: Note | null; onChange: (n: Note) => void; label?: string }) {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  return (
    <ParamPill label={label ?? t('shared.root.label')} value={value ? fmt(value) : '—'}>
      {() => <RootPicker value={value} onChange={onChange} />}
    </ParamPill>
  );
}
