import { type ReactNode, useState } from 'react';
import { loadJson, saveJson } from '@/app/storage';
import {
  MAX_SHORTCUTS,
  SHORTCUTS,
  SHORTCUTS_KEY,
  type ShortcutDef,
  type ShortcutGroup,
  removeShortcut,
  sanitizeShortcuts,
  setShortcut,
  shortcutById,
} from '@/app/shortcutsLogic';
import { useI18n } from '@/i18n';
import { Modal } from '@/ui/Modal';
import './shortcuts.css';

const svg = (children: ReactNode) => (
  <svg viewBox="0 0 48 32" aria-hidden="true">
    {children}
  </svg>
);

/** Icônes des raccourcis qui précisent un sous-jeu (les autres reprennent l'icône de leur tuile). */
const SUB_ICONS: Record<string, ReactNode> = {
  'chord-practice': svg(
    <>
      <path d="M10 4 V28 M20 4 V28 M30 4 V28 M40 4 V28 M6 10 H44 M6 20 H44" />
      <circle cx="20" cy="15" r="2.6" />
      <circle cx="30" cy="25" r="2.6" />
      <path d="M36 4 L46 9 L36 14 Z" className="p" />
    </>,
  ),
  'fret-quiz': svg(
    <>
      <path d="M4 7 H44 M4 14 H44 M4 21 H44 M4 28 H44" />
      <path d="M16 5 V30 M30 5 V30" />
      <circle cx="23" cy="17" r="5" className="o" />
      <path d="M21.2 15.6 Q21.4 13.8 23 13.8 Q24.8 13.8 24.8 15.4 Q24.8 16.4 23 17.2 V18.2 M23 19.6 V19.8" className="q" />
    </>,
  ),
  melody: svg(
    <>
      <path d="M4 8 H44 M4 14 H44 M4 20 H44 M4 26 H44" />
      <circle cx="12" cy="20" r="3" />
      <circle cx="26" cy="11" r="3" />
      <circle cx="38" cy="17" r="3" />
      <path d="M15 20 V6 M29 11 V0 M41 17 V4" />
    </>,
  ),
  pitch: svg(<path d="M2 16 Q8 2 14 16 T26 16 T38 16 T50 16" />),
  improvise: svg(
    <>
      <path d="M4 26 H44" />
      <path d="M8 26 V16 M16 26 V8 M24 26 V18 M32 26 V6 M40 26 V13" />
    </>,
  ),
  'recognize-intervals': svg(
    <>
      <path d="M4 8 H44 M4 16 H44 M4 24 H44" />
      <circle cx="14" cy="24" r="3" />
      <circle cx="34" cy="8" r="3" />
    </>,
  ),
  'recognize-scales': svg(
    <>
      <path d="M4 26 H12 L18 16 H26 L32 6 H44" />
      <circle cx="12" cy="26" r="2.4" />
      <circle cx="26" cy="16" r="2.4" />
      <circle cx="44" cy="6" r="2.4" />
    </>,
  ),
  'recognize-chords': svg(
    <>
      <circle cx="24" cy="6" r="3.4" />
      <circle cx="24" cy="16" r="3.4" />
      <circle cx="24" cy="26" r="3.4" />
      <path d="M6 6 H15 M33 16 H42 M6 26 H15" />
    </>,
  ),
  'recognize-degrees': svg(
    <>
      <path d="M6 24 Q15 2 24 24 Q33 2 42 24" />
      <circle cx="6" cy="24" r="2.6" />
      <circle cx="24" cy="24" r="2.6" />
      <circle cx="42" cy="24" r="2.6" />
    </>,
  ),
  'tempo-guess': svg(<path d="M3 16 H10 L15 5 L22 27 L28 11 L33 20 L36 16 H45" />),
  'tempo-tap': svg(
    <>
      <circle cx="24" cy="16" r="5" />
      <circle cx="24" cy="16" r="12" className="o" />
    </>,
  ),
  'tempo-repro': svg(
    <>
      <circle cx="8" cy="16" r="3" className="o" />
      <circle cx="19" cy="16" r="3" className="o" />
      <circle cx="30" cy="16" r="3" />
      <circle cx="41" cy="16" r="3" />
    </>,
  ),
  alex: svg(
    <>
      <circle cx="24" cy="16" r="13" className="o" />
      <circle cx="24" cy="16" r="7" className="o b" />
      <circle cx="24" cy="16" r="2" />
    </>,
  ),
};

/** Clé de titre de l'entrée de l'accueil qu'ouvre un raccourci. */
const TITLE: Record<string, string> = {
  tuner: 'home.tool-tuner-title',
  metronome: 'home.tool-metronome-title',
  chords: 'home.tool-chords-title',
  scales: 'home.tool-scales-title',
  fretboard: 'home.tool-fretboard-title',
  strings: 'restring.title',
  recognize: 'home.game-recognize-title',
  pitch: 'home.game-pitch-title',
  tempo: 'home.game-tempo-title',
  melody: 'home.game-melody-title',
  'chord-practice': 'home.play-chordtrain-title',
  'fret-quiz': 'home.play-fretquiz-title',
  rhythm: 'home.play-rhythm-title',
  arpeggio: 'home.play-arpeggio-title',
  improvise: 'home.play-improvise-title',
  alex: 'backing.alex-title',
};
const FAMILY_KEY: Record<string, string> = {
  intervals: 'home-recognize.f4-intervals',
  scales: 'home-recognize.f4-scales',
  chords: 'home-recognize.f4-chords',
  progressions: 'home-recognize.f4-degrees',
};

const GROUPS: readonly { id: ShortcutGroup; titleKey: string }[] = [
  { id: 'tools', titleKey: 'home.tools' },
  { id: 'ear', titleKey: 'home.ear' },
  { id: 'play', titleKey: 'home.play' },
];

/** Raccourcis (jusqu'à 4) en tête de l'accueil : un appui ouvre directement la fenêtre ; « Modifier » permet de les changer, d'en retirer ou d'en ajouter. */
export function Shortcuts({ icons, onOpen }: { icons: Record<string, ReactNode>; onOpen: (entry: string, sub?: string) => void }) {
  const { t } = useI18n();
  const [list, setList] = useState<string[]>(() => sanitizeShortcuts(loadJson<unknown>(SHORTCUTS_KEY, null)));
  const [editing, setEditing] = useState(false);
  const [slot, setSlot] = useState<number | null>(null); // emplacement en cours de choix

  const commit = (next: string[]) => {
    setList(next);
    saveJson(SHORTCUTS_KEY, next);
  };
  const iconOf = (d: ShortcutDef): ReactNode => SUB_ICONS[d.id] ?? icons[d.entry];
  const parts = (d: ShortcutDef): { main: string; detail?: string } => {
    if (d.id === 'alex') return { main: t('backing.alex-title') };
    const main = t(TITLE[d.entry]!);
    if (d.entry === 'recognize') return { main, detail: t(FAMILY_KEY[d.sub!]!) };
    if (d.entry === 'tempo' && d.sub) return { main, detail: t(`home-tempo.mode-${d.sub}`) };
    return { main };
  };
  const fullLabel = (d: ShortcutDef): string => {
    const p = parts(d);
    return p.detail ? `${p.main} · ${p.detail}` : p.main;
  };

  const tiles = list.map((id, i) => {
    const d = shortcutById(id)!;
    return (
      <li key={id} className="sc-cell">
        <button
          type="button"
          className="sc-tile"
          onClick={() => (editing ? setSlot(i) : onOpen(d.entry, d.sub))}
          aria-haspopup="dialog"
          aria-label={editing ? t('home.sc-change', { name: fullLabel(d) }) : fullLabel(d)}
          title={fullLabel(d)}
        >
          <span className="sc-icon">{iconOf(d)}</span>
          {editing && <span className="sc-name">{fullLabel(d)}</span>}
        </button>
        {editing && (
          <button
            type="button"
            className="sc-x"
            onClick={() => commit(removeShortcut(list, i))}
            aria-label={t('home.sc-remove', { name: fullLabel(d) })}
          >
            <svg
              viewBox="0 0 24 24"
              width="14"
              height="14"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        )}
      </li>
    );
  });

  return (
    <section className="hl-section sc" aria-label={t('home.sc-title')}>
      <ul className="sc-row">
        {tiles}
        {(editing || list.length === 0) && list.length < MAX_SHORTCUTS && (
          <li className="sc-cell">
            <button
              type="button"
              className="sc-tile sc-add"
              onClick={() => setSlot(list.length)}
              aria-haspopup="dialog"
              aria-label={t('home.sc-add')}
              title={t('home.sc-add')}
            >
              <span className="sc-icon">
                {svg(
                  <>
                    <path d="M24 6 V26 M14 16 H34" />
                  </>,
                )}
              </span>
            </button>
          </li>
        )}
      </ul>
      <button
        type="button"
        className="sc-edit"
        onClick={() => setEditing((e) => !e)}
        aria-pressed={editing}
        aria-label={t(editing ? 'home.sc-done' : 'home.sc-edit')}
        title={t(editing ? 'home.sc-done' : 'home.sc-edit')}
      >
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {editing ? <path d="M5 12.5 L10 17.5 L19 7" /> : <path d="M4 20 L5 15.5 L16.5 4 L20 7.5 L8.5 19 Z M14 6.5 L17.5 10" />}
        </svg>
      </button>

      <Modal open={slot !== null} onClose={() => setSlot(null)} title={t('home.sc-pick')} size="md">
        <div className="sc-picker">
          <h3 className="sc-pick-title">{t('home.sc-pick')}</h3>
          {GROUPS.map((g) => (
            <div key={g.id} className="sc-group">
              <h4>{t(g.titleKey)}</h4>
              <div className="sc-options">
                {SHORTCUTS.filter((d) => d.group === g.id).map((d) => {
                  const here = slot !== null && list[slot] === d.id;
                  const used = list.includes(d.id) && !here;
                  const p = parts(d);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      className={'sc-opt' + (here ? ' sel' : '')}
                      disabled={used}
                      onClick={() => {
                        if (slot !== null) commit(setShortcut(list, slot, d.id));
                        setSlot(null);
                      }}
                    >
                      <span className="sc-icon">{iconOf(d)}</span>
                      <span className="sc-opt-text">
                        <b>{p.main}</b>
                        {p.detail && <small>{p.detail}</small>}
                        {used && <small className="sc-used">{t('home.sc-used')}</small>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </section>
  );
}
