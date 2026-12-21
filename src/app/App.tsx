import { LearnModule } from '@/modules/learn/LearnModule';
import { ChordsModule } from '@/modules/chords/ChordsModule';
import { MancheModule } from '@/modules/manche/MancheModule';
import { EarModule } from '@/modules/ear/EarModule';
import { ScalesModule } from '@/modules/scales/ScalesModule';
import { RhythmModule } from '@/modules/rhythm/RhythmModule';
import { SongsModule } from '@/modules/songs/SongsModule';
import { TechniqueModule } from '@/modules/technique/TechniqueModule';
import { MODULES } from '@/modules/registry';
import { Home } from './Home';
import { PreferencesProvider } from './preferences';
import { SettingsMenu } from './SettingsMenu';
import { SoundIndicator } from './SoundIndicator';
import { href, useRoute } from './router';

function Header({ path }: { path: string }) {
  return (
    <header className="hdr">
      <a className="logo" href={href('/')}>
        Diapason<i>.</i>
      </a>
      <nav aria-label="Outils">
        {MODULES.map((m) =>
          m.ready ? (
            <a key={m.id} href={href(m.path)} aria-current={path === m.path || path.startsWith(m.path + '/') ? 'page' : undefined}>
              {m.title}
            </a>
          ) : (
            <span key={m.id} title="Bientôt disponible">
              {m.title}
            </span>
          ),
        )}
      </nav>
      <SettingsMenu />
    </header>
  );
}

function NotFound({ path }: { path: string }) {
  return (
    <div className="page-title">
      <p className="eyebrow">Page introuvable</p>
      <h1>Cette page n’existe pas.</h1>
      <p className="lede" style={{ marginTop: 24 }}>
        L’adresse « {path} » ne correspond à aucun outil. Voici ceux qui existent :
      </p>
      <ul className="nf-list">
        {MODULES.filter((m) => m.ready).map((m) => (
          <li key={m.id}>
            <a href={href(m.path)}>
              <b>{m.title}</b>
              <br />
              <span className="muted">{m.description}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="lede" style={{ marginTop: 24 }}>
        <a href={href('/')}>Retour à l’accueil</a>
      </p>
    </div>
  );
}

function Page({ path }: { path: string }) {
  if (path === '/') return <Home />;
  if (path === '/bases' || path.startsWith('/bases/')) return <LearnModule courseId={path.split('/')[2]} lessonId={path.split('/')[3]} />;
  if (path === '/accords') return <ChordsModule />;
  if (path === '/manche') return <MancheModule />;
  if (path === '/gammes') return <ScalesModule />;
  if (path === '/tonalites') return <ChordsModule initialMode="keys" />;
  if (path === '/morceaux' || path.startsWith('/morceaux/')) return <SongsModule songId={path.split('/')[2]} />;
  if (path === '/rythme') return <RhythmModule />;
  if (path === '/technique' || path.startsWith('/technique/')) return <TechniqueModule technique={path.split('/')[2]} />;
  if (path === '/oreille' || path.startsWith('/oreille/')) return <EarModule section={path.split('/')[2]} />;
  return <NotFound path={path} />;
}

export function App() {
  const path = useRoute();
  return (
    <PreferencesProvider>
      <div className="wrap">
        <Header path={path} />
        <main>
          <Page path={path} />
        </main>
      </div>
      <SoundIndicator />
    </PreferencesProvider>
  );
}
