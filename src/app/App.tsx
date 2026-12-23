import { lazy, Suspense, useEffect, useRef } from 'react';
import { ChordsModule } from '@/modules/chords/ChordsModule';
import { IntervalsModule } from '@/modules/ear/IntervalsModule';
import { ScalesModule } from '@/modules/scales/ScalesModule';
import { MODULES } from '@/modules/registry';
import { useI18n } from '@/i18n';
import { Home } from './Home';
import { PreferencesProvider } from './preferences';
import { SettingsMenu } from './SettingsMenu';
import { SoundIndicator } from './SoundIndicator';
import { Onboarding } from './Onboarding';
import { UpdateToast } from './UpdateToast';
import { InstallInvite } from './InstallInvite';
import { InstallProvider } from './install';
import { Hub, TabBar } from './Hubs';
import { href, useRoute } from './router';

function Header({ path }: { path: string }) {
  const { t } = useI18n();
  const nav = useRef<HTMLElement>(null);
  // Sur téléphone la barre d'onglets défile : l'onglet courant reste visible (sans animer la page, juste la barre).
  useEffect(() => {
    const bar = nav.current;
    const cur = bar?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!bar || !cur || bar.scrollWidth <= bar.clientWidth) return;
    bar.scrollLeft = cur.offsetLeft - (bar.clientWidth - cur.offsetWidth) / 2;
  }, [path]);
  return (
    <header className="hdr">
      <a className="logo" href={href('/')}>
        Diapason<i>.</i>
      </a>
      <nav ref={nav} aria-label={t('app.nav.label')}>
        {MODULES.map((m) =>
          m.ready ? (
            <a key={m.id} href={href(m.path)} aria-current={path === m.path || path.startsWith(m.path + '/') ? 'page' : undefined}>
              {t(`app.nav.${m.id}.title`)}
            </a>
          ) : (
            <span key={m.id} title={t('app.nav.soon')}>
              {t(`app.nav.${m.id}.title`)}
            </span>
          ),
        )}
      </nav>
      <SettingsMenu />
    </header>
  );
}

function NotFound({ path }: { path: string }) {
  const { t } = useI18n();
  return (
    <div className="page-title">
      <p className="eyebrow">{t('app.notfound.eyebrow')}</p>
      <h1>{t('app.notfound.title')}</h1>
      <p className="lede" style={{ marginTop: 24 }}>
        {t('app.notfound.lede', { path })}
      </p>
      <ul className="nf-list">
        {MODULES.filter((m) => m.ready).map((m) => (
          <li key={m.id}>
            <a href={href(m.path)}>
              <b>{t(`app.nav.${m.id}.title`)}</b>
              <br />
              <span className="muted">{t(`app.nav.${m.id}.desc`)}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="lede" style={{ marginTop: 24 }}>
        <a href={href('/')}>{t('app.notfound.home')}</a>
      </p>
    </div>
  );
}

/** Ancienne adresse : on renvoie vers la nouvelle sans laisser de page vide. */
function Redirect({ to }: { to: string }) {
  useEffect(() => {
    window.location.replace(href(to));
  }, [to]);
  return null;
}

// Modules lourds chargés à la demande : l'accueil démarre plus vite.
const LearnModule = lazy(() => import('@/modules/learn/LearnModule').then((m) => ({ default: m.LearnModule })));
const SongsModule = lazy(() => import('@/modules/songs/SongsModule').then((m) => ({ default: m.SongsModule })));
const TechniqueModule = lazy(() => import('@/modules/technique/TechniqueModule').then((m) => ({ default: m.TechniqueModule })));
const Diagnostic = lazy(() => import('./Diagnostic').then((m) => ({ default: m.Diagnostic })));

function Page({ path }: { path: string }) {
  if (path === '/') return <Home />;
  if (path.startsWith('/jouer/')) return <Home key={path} initialOpen={path.split('/')[2]} sub={path.split('/')[3]} />;
  if (path === '/bases' || path.startsWith('/bases/')) return <LearnModule courseId={path.split('/')[2]} lessonId={path.split('/')[3]} />;
  if (path === '/accords') return <ChordsModule />;
  if (path === '/accords/changements') return <ChordsModule initialMode="changes" />;
  if (path === '/technique/changes') return <Redirect to="/accords/changements" />; // le travail des changements d'accords est une section d'Accords
  if (path === '/manche') return <Redirect to="/jouer/fretboard" />; // Le manche est un outil de l'accueil
  if (path === '/dictionnaires') return <Hub id="dictionaries" />;
  if (path === '/lecons') return <Hub id="lessons" />;
  if (path === '/gammes') return <ScalesModule />;
  if (path === '/tonalites') return <ChordsModule initialMode="keys" />;
  if (path === '/morceaux' || path.startsWith('/morceaux/')) return <SongsModule songId={path.split('/')[2]} />;
  if (path === '/technique' || path.startsWith('/technique/')) return <TechniqueModule key={path} sub={path.split('/')[2]} />;
  if (path === '/rythme') return <Redirect to="/technique/strumming" />; // l'ancien module Rythme est devenu la technique « Strumming »
  if (path === '/intervalles') return <IntervalsModule />;
  if (path === '/oreille' || path.startsWith('/oreille/')) return <Redirect to="/intervalles" />; // ancien module Oreille
  if (path === '/diagnostic') return <Diagnostic />;
  return <NotFound path={path} />;
}

function DocumentTitle() {
  const { t } = useI18n();
  useEffect(() => {
    document.title = t('app.doc.title');
  }, [t]);
  return null;
}

export function App() {
  const path = useRoute();
  return (
    <PreferencesProvider>
      <InstallProvider>
        <DocumentTitle />
        <div className="wrap">
          <Header path={path} />
          <main>
            <Suspense fallback={null}>
              <Page path={path} />
            </Suspense>
          </main>
        </div>
        <TabBar path={path} />
        <div className="toast-stack">
          <UpdateToast />
          <InstallInvite />
        </div>
        <SoundIndicator />
        <Onboarding />
      </InstallProvider>
    </PreferencesProvider>
  );
}
