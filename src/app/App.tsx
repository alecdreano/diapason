import { lazy, Suspense, useEffect, useRef, useState } from 'react';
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
import { Tour } from './Tour';
import { Celebration } from './Celebration';
import { UpdateToast } from './UpdateToast';
import { InstallInvite } from './InstallInvite';
import { InstallProvider } from './install';
import { Hub, TabBar } from './Hubs';
import { isCompact } from './layout';
import { href, useRoute } from './router';

function Header({ path, onTour }: { path: string; onTour: () => void }) {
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
        <svg className="logo-mark" viewBox="0 0 512 512" aria-hidden="true" focusable="false">
          <path d="M186 96v150a70 70 0 0 0 140 0V96M256 316v100" />
          <circle cx="256" cy="438" r="20" />
        </svg>
        <span className="logo-name">
          Diapason<i>.</i>
        </span>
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
      <div className="hdr-actions">
        <button type="button" className="settings-btn tour-btn" aria-label={t('tour.button')} title={t('tour.button')} onClick={onTour}>
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M9.6 9.4a2.5 2.5 0 114 2c-.9.6-1.6 1.1-1.6 2.1M12 16.8v.1" />
          </svg>
        </button>
        <SettingsMenu />
      </div>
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
const Feedback = lazy(() => import('./Feedback').then((m) => ({ default: m.Feedback })));
const LearnModule = lazy(() => import('@/modules/learn/LearnModule').then((m) => ({ default: m.LearnModule })));
const SongsModule = lazy(() => import('@/modules/songs/SongsModule').then((m) => ({ default: m.SongsModule })));
const TechniqueModule = lazy(() => import('@/modules/technique/TechniqueModule').then((m) => ({ default: m.TechniqueModule })));
const Seance = lazy(() => import('@/modules/home/seance/Seance').then((m) => ({ default: m.Seance })));
const TheorieModule = lazy(() => import('@/modules/theorie/TheorieModule').then((m) => ({ default: m.TheorieModule })));
const Diagnostic = lazy(() => import('./Diagnostic').then((m) => ({ default: m.Diagnostic })));

function Page({ path }: { path: string }) {
  if (path === '/') return <Home />;
  if (path.startsWith('/jouer/')) return <Home key={path} initialOpen={path.split('/')[2]} sub={path.split('/')[3]} />;
  if (path === '/bases' || path.startsWith('/bases/')) return <LearnModule courseId={path.split('/')[2]} lessonId={path.split('/')[3]} />;
  if (path === '/theorie' || path.startsWith('/theorie/'))
    return <TheorieModule courseId={path.split('/')[2]} lessonId={path.split('/')[3]} />;
  if (path === '/accords') return <ChordsModule key={path} />; // arrivée sur la galerie
  if (path === '/accords/explorer') return <ChordsModule key={path} initialMode="explore" />;
  if (path === '/accords/changements') return <ChordsModule key={path} initialMode="changes" />;
  if (path === '/technique/changes') return <Redirect to="/accords/changements" />; // le travail des changements d'accords est une section d'Accords
  if (path === '/manche') return <Redirect to="/jouer/fretboard" />; // Le manche est un outil de l'accueil
  // Pages d'étape de la barre du bas : sur grand écran le menu du haut mène directement aux modules.
  if (path === '/dictionnaires') return isCompact() ? <Hub id="dictionaries" /> : <Redirect to="/accords" />;
  if (path === '/lecons') return isCompact() ? <Hub id="lessons" /> : <Redirect to="/bases" />;
  if (path === '/gammes') return <ScalesModule />;
  if (path === '/tonalites') return <ChordsModule key={path} initialMode="keys" />;
  if (path === '/morceaux' || path.startsWith('/morceaux/')) return <SongsModule songId={path.split('/')[2]} />;
  if (path === '/technique' || path.startsWith('/technique/')) return <TechniqueModule key={path} sub={path.split('/')[2]} />;
  if (path === '/rythme') return <Redirect to="/technique/strumming" />; // l'ancien module Rythme est devenu la technique « Strumming »
  if (path === '/intervalles') return <IntervalsModule />;
  if (path === '/oreille' || path.startsWith('/oreille/')) return <Redirect to="/intervalles" />; // ancien module Oreille
  if (path === '/seance') return <Seance />;
  if (path === '/diagnostic') return <Diagnostic />;
  if (path === '/retours') return <Feedback />;
  return <NotFound path={path} />;
}

/** Clé du titre de page (hors accueil) selon l'adresse ; les adresses inconnues gardent le titre général. */
const TITLE_KEYS: [string, string][] = [
  ['/bases', 'app.nav.learn.title'],
  ['/theorie', 'app.nav.theory.title'],
  ['/accords', 'app.nav.chords.title'],
  ['/tonalites', 'app.nav.chords.title'],
  ['/gammes', 'app.nav.scales.title'],
  ['/intervalles', 'app.nav.intervals.title'],
  ['/technique', 'app.nav.technique.title'],
  ['/morceaux', 'app.nav.songs.title'],
  ['/dictionnaires', 'app.tab.dictionaries'],
  ['/lecons', 'app.tab.lessons'],
  ['/retours', 'app.settings.feedback'],
];

/** L'accueil n'a pas de titre visible : un titre de niveau 1 réservé aux lecteurs d'écran donne son repère à la page. */
function HomeHeading({ path }: { path: string }) {
  const { t } = useI18n();
  return path === '/' ? <h1 className="sr-only">{t('app.doc.title')}</h1> : null;
}

function DocumentTitle({ path }: { path: string }) {
  const { t } = useI18n();
  useEffect(() => {
    const hit = TITLE_KEYS.find(([p]) => path === p || path.startsWith(p + '/'));
    document.title = hit ? `${t(hit[1])} — Diapason` : t('app.doc.title');
  }, [t, path]);
  return null;
}

export function App() {
  const path = useRoute();
  const [tour, setTour] = useState(false);
  const [party, setParty] = useState(false);
  return (
    <PreferencesProvider>
      <InstallProvider>
        <DocumentTitle path={path} />
        <div className="wrap">
          <Header path={path} onTour={() => setTour(true)} />
          <main id="main">
            <HomeHeading path={path} />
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
        <Onboarding onTour={() => setTour(true)} />
        <Tour open={tour} onClose={() => setTour(false)} onDone={() => setParty(true)} />
        {party && <Celebration onDone={() => setParty(false)} />}
      </InstallProvider>
    </PreferencesProvider>
  );
}
