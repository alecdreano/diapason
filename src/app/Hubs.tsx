import { useI18n } from '@/i18n';
import { href } from './router';

export type HubId = 'dictionaries' | 'lessons';

/** Pages intermédiaires de la barre du bas : un point d'entrée par famille de sections. */
const HUBS: Record<HubId, readonly { id: string; path: string }[]> = {
  dictionaries: [
    { id: 'chords', path: '/accords' },
    { id: 'scales', path: '/gammes' },
    { id: 'intervals', path: '/intervalles' },
  ],
  lessons: [
    { id: 'learn', path: '/bases' },
    { id: 'theory', path: '/theorie' },
    { id: 'technique', path: '/technique' },
    { id: 'songs', path: '/morceaux' },
  ],
};

export function Hub({ id }: { id: HubId }) {
  const { t } = useI18n();
  return (
    <>
      <div className="page-title">
        <h1>{t(`app.hub.${id}.title`)}</h1>
        <p className="lede">{t(`app.hub.${id}.lede`)}</p>
      </div>
      <ul className="hub-list">
        {HUBS[id].map((e) => (
          <li key={e.id}>
            <a href={href(e.path)}>
              <b>{t(`app.nav.${e.id}.title`)}</b>
              <span>{t(`app.nav.${e.id}.desc`)}</span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Quelle entrée de la barre du bas est active pour cette adresse. */
export type TabId = 'home' | 'dictionaries' | 'lessons';
export function tabFor(path: string): TabId {
  const root = '/' + (path.split('/')[1] ?? '');
  if (['/dictionnaires', '/accords', '/tonalites', '/gammes', '/intervalles'].includes(root)) return 'dictionaries';
  if (['/lecons', '/bases', '/technique', '/rythme', '/morceaux', '/theorie'].includes(root)) return 'lessons';
  return 'home';
}

const TABS: { id: TabId; path: string; icon: string }[] = [
  { id: 'home', path: '/', icon: 'M4 11l8-7 8 7M6 10v9h4v-5h4v5h4v-9' },
  { id: 'dictionaries', path: '/dictionnaires', icon: 'M5 4h10a3 3 0 013 3v13H8a3 3 0 01-3-3V4zM8 8h6M8 12h6' },
  { id: 'lessons', path: '/lecons', icon: 'M3 9l9-5 9 5-9 5-9-5zM7 11.5V16c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5' },
];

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
