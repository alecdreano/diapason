import { useI18n } from '@/i18n';
import { MODULES, type ModuleInfo } from '@/modules/registry';
import { href } from './router';

export type HubId = ModuleInfo['section'];

/** Pictogrammes au trait des cartes (grand écran), par identifiant d'outil ; un outil sans pictogramme reste lisible. */
const CARD_ICONS: Record<string, string> = {
  chords: 'M6 4h12M6 4v16M10 4v16M14 4v16M18 4v16M6 9h12M6 14h12M6 20h12',
  scales: 'M4 20h4v-4h4v-4h4V8h4',
  intervals: 'M7 18a2.5 2.5 0 100-.1M17 8a2.5 2.5 0 100-.1M9 16l6-6',
  learn: 'M5 4h12a2 2 0 012 2v14H7a2 2 0 01-2-2V4zM9 8h6M9 12h6',
  theory: 'M12 3a6 6 0 00-3 11v3h6v-3a6 6 0 00-3-11zM10 21h4',
  technique: 'M12 4l-6 16h12L12 4zM12 14l4-7',
  songs: 'M9 18V5l10-2v13M9 18a3 2.5 0 11-6 0 3 2.5 0 016 0zM19 16a3 2.5 0 11-6 0 3 2.5 0 016 0z',
};

/** Les outils d'une famille, dans l'ordre du registre. */
const entriesOf = (id: HubId) => MODULES.filter((m) => m.ready && m.section === id);

export function Hub({ id }: { id: HubId }) {
  const { t } = useI18n();
  return (
    <>
      <div className="page-title">
        <h1>{t(`app.hub.${id}.title`)}</h1>
        <p className="lede">{t(`app.hub.${id}.lede`)}</p>
      </div>
      <ul className="hub-list">
        {entriesOf(id).map((e) => (
          <li key={e.id}>
            <a href={href(e.path)}>
              <svg className="hub-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d={CARD_ICONS[e.id]} />
              </svg>
              <b>{t(`app.nav.${e.id}.title`)}</b>
              <span>{t(`app.nav.${e.id}.desc`)}</span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Quel onglet est actif pour cette adresse. */
export type TabId = 'home' | HubId;
/** Adresses d'une famille qui ne sont pas celles d'un outil du registre (pages hub, anciennes adresses). */
const EXTRA_ROOTS: Record<HubId, readonly string[]> = {
  dictionaries: ['/dictionnaires', '/tonalites'],
  lessons: ['/lecons', '/rythme'],
};
export function tabFor(path: string): TabId {
  const root = '/' + (path.split('/')[1] ?? '');
  const hit = (['dictionaries', 'lessons'] as const).find(
    (id) => EXTRA_ROOTS[id].includes(root) || entriesOf(id).some((m) => m.path === root),
  );
  return hit ?? 'home';
}

export const TABS: { id: TabId; path: string; icon: string }[] = [
  { id: 'home', path: '/', icon: 'M4 11l8-7 8 7M6 10v9h4v-5h4v5h4v-9' },
  { id: 'dictionaries', path: '/dictionnaires', icon: 'M5 4h10a3 3 0 013 3v13H8a3 3 0 01-3-3V4zM8 8h6M8 12h6' },
  { id: 'lessons', path: '/lecons', icon: 'M3 9l9-5 9 5-9 5-9-5zM7 11.5V16c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5' },
];

/** Les trois onglets : en bas sur téléphone, dans l'en-tête sur grand écran (styles dans global.css). */
export function TabBar({ path }: { path: string }) {
  const { t } = useI18n();
  const cur = tabFor(path);
  return (
    <nav className="tabbar" aria-label={t('app.nav.tabs')} style={{ ['--i' as string]: TABS.findIndex((x) => x.id === cur) }}>
      <span className="tabbar-pill" aria-hidden="true" />
      {TABS.map((tab) => (
        <a key={tab.id} href={href(tab.path)} aria-current={cur === tab.id ? 'page' : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={tab.icon} />
          </svg>
          <span>{t(`app.tab.${tab.id}`)}</span>
        </a>
      ))}
    </nav>
  );
}
