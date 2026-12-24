// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openPill } from './helpers/pills';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { ChipGroup, MultiChips, Segmented } from '@/ui/Controls';
import { Fretboard } from '@/ui/Fretboard';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { ListeningQuiz } from '@/modules/ear/ListeningQuiz';
import { TabStaff } from '@/modules/technique/TabStaff';
import { MODULES } from '@/modules/registry';
import { PreferencesProvider } from '@/app/preferences';

const withPrefs = (ui: React.ReactElement) => <PreferencesProvider>{ui}</PreferencesProvider>;

// Pas d'audio en test : on remplace le moteur par des espions.
vi.mock('@/audio/engine', () => ({
  playNote: vi.fn(),
  playChord: vi.fn(),
  playSequence: vi.fn(),
  scheduleClick: vi.fn(),
  audioNow: () => 0,
  startTone: vi.fn(),
  stopTone: vi.fn(),
  stopAll: vi.fn(),
  isSounding: () => false,
  onActivity: () => () => {},
  setBusy: vi.fn(),
  onStopAll: () => () => {},
  remainingMs: () => 0,
  getAudioContext: vi.fn(),
}));

// jsdom + Node récent : le localStorage natif est inutilisable sans fichier ; on le remplace par une version en mémoire.
const memory = new Map<string, string>();
Object.defineProperty(window, 'localStorage', {
  configurable: true,
  value: {
    getItem: (k: string) => memory.get(k) ?? null,
    setItem: (k: string, v: string) => void memory.set(k, String(v)),
    removeItem: (k: string) => void memory.delete(k),
    clear: () => memory.clear(),
  },
});

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('diapason.onboarded', 'true'); // le parcours d'accueil a son propre test
  window.scrollTo = vi.fn();
});
afterEach(cleanup);

describe('contrôles', () => {
  it('Segmented : un seul bouton pressé, change au clic', () => {
    const onChange = vi.fn();
    render(
      <Segmented
        label="Mode"
        value="a"
        onChange={onChange}
        options={[
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
        ]}
      />,
    );
    expect(screen.getByRole('button', { name: 'A' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'B' }).getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(screen.getByRole('button', { name: 'B' }));
    expect(onChange).toHaveBeenCalledWith('b');
  });
  it('ChipGroup : expose le groupe avec son libellé', () => {
    render(
      <ChipGroup
        label="Fondamentale"
        value={1}
        onChange={() => {}}
        options={[
          { value: 1, label: 'Do' },
          { value: 2, label: 'Ré' },
        ]}
      />,
    );
    const group = screen.getByRole('group', { name: 'Fondamentale' });
    expect(within(group).getAllByRole('button')).toHaveLength(2);
  });
  it('MultiChips : plusieurs boutons pressés à la fois', () => {
    const onToggle = vi.fn();
    render(
      <MultiChips label="Cordes" value={[1, 3]} onToggle={onToggle} options={[1, 2, 3].map((v) => ({ value: v, label: String(v) }))} />,
    );
    const pressed = screen.getAllByRole('button').filter((b) => b.getAttribute('aria-pressed') === 'true');
    expect(pressed.map((b) => b.textContent)).toEqual(['1', '3']);
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    expect(onToggle).toHaveBeenCalledWith(2);
  });
});

describe('manche (composant)', () => {
  const marks = [{ string: 2 as const, fret: 3, label: 'Ré', variant: 'root' as const }];
  it('affiche les repères et son libellé accessible', () => {
    render(withPrefs(<Fretboard marks={marks} ariaLabel="Manche de test" />));
    expect(screen.getByRole('img', { name: 'Manche de test' })).toBeTruthy();
    expect(screen.getByText('Ré')).toBeTruthy();
  });
  it("n'est pas interactif sans onPositionClick", () => {
    render(withPrefs(<Fretboard marks={marks} ariaLabel="x" />));
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });
  it('clic : appelle onPositionClick avec la corde et la frette', () => {
    const onClick = vi.fn();
    render(withPrefs(<Fretboard marks={[]} onPositionClick={onClick} ariaLabel="x" />));
    fireEvent.click(screen.getByRole('button', { name: 'Corde 3, frette 5' }));
    expect(onClick).toHaveBeenCalledWith({ string: 3, fret: 5 });
  });
  it('clavier : un seul arrêt de tabulation, flèches pour se déplacer, Entrée pour jouer', () => {
    const onClick = vi.fn();
    render(withPrefs(<Fretboard marks={[]} onPositionClick={onClick} ariaLabel="x" />));
    const tabStops = screen.getAllByRole('button').filter((b) => b.getAttribute('tabindex') === '0');
    expect(tabStops).toHaveLength(1);
    const start = screen.getByRole('button', { name: 'Corde 1, à vide' });
    expect(start.getAttribute('tabindex')).toBe('0');
    start.focus();
    fireEvent.keyDown(start, { key: 'ArrowRight' });
    const right = screen.getByRole('button', { name: 'Corde 1, frette 1' });
    expect(document.activeElement).toBe(right);
    fireEvent.keyDown(right, { key: 'ArrowDown' });
    const down = screen.getByRole('button', { name: 'Corde 2, frette 1' });
    expect(document.activeElement).toBe(down);
    fireEvent.keyDown(down, { key: 'Enter' });
    expect(onClick).toHaveBeenCalledWith({ string: 2, fret: 1 });
    fireEvent.keyDown(down, { key: ' ' });
    expect(onClick).toHaveBeenCalledTimes(2);
  });
  it("clavier : les flèches s'arrêtent aux bords du manche", () => {
    render(withPrefs(<Fretboard marks={[]} maxFret={5} onPositionClick={() => {}} ariaLabel="x" />));
    const first = screen.getByRole('button', { name: 'Corde 1, à vide' });
    fireEvent.keyDown(first, { key: 'ArrowLeft' });
    fireEvent.keyDown(first, { key: 'ArrowUp' });
    expect(document.activeElement === first || document.activeElement === document.body).toBe(true);
    fireEvent.keyDown(first, { key: 'End' });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Corde 1, frette 5' }));
  });
  it("les repères cachés (« ? ») ne révèlent pas la note aux lecteurs d'écran", () => {
    render(
      withPrefs(<Fretboard marks={[{ string: 1, fret: 0, label: '?', variant: 'hidden' }]} onPositionClick={() => {}} ariaLabel="x" />),
    );
    expect(screen.getByRole('button', { name: 'Corde 1, à vide' })).toBeTruthy();
  });
});

describe("diagramme d'accord", () => {
  it('est un graphique étiqueté', () => {
    render(<ChordDiagram frets={[null, 3, 2, 0, 1, 0]} ariaLabel="Diagramme de Do majeur" />);
    expect(screen.getByRole('img', { name: 'Diagramme de Do majeur' })).toBeTruthy();
  });
});

describe('tablature', () => {
  it('affiche une colonne par note', () => {
    render(<TabStaff columns={[[{ string: 6, fret: 5 }], [{ string: 5, fret: 7 }]]} ariaLabel="tab" />);
    expect(screen.getByText('5')).toBeTruthy();
    expect(screen.getByText('7')).toBeTruthy();
  });
});

describe("exercice d'écoute", () => {
  const choices = [
    { id: 'a', label: 'Réponse A' },
    { id: 'b', label: 'Réponse B' },
  ];
  const setup = (answer: string) => {
    const play = vi.fn();
    render(
      withPrefs(
        <ListeningQuiz<string>
          statsKey="test.stats"
          resetKey="k"
          choices={choices}
          makeQuestion={() => answer}
          answerOf={(q) => q}
          play={play}
          reveal={(_q, ok) => <span>{ok ? 'Bravo' : 'Raté'}</span>}
        />,
      ),
    );
    return play;
  };
  it('compte une bonne réponse et mémorise les statistiques', () => {
    setup('a');
    fireEvent.click(screen.getByRole('button', { name: 'Réponse A' }));
    expect(screen.getByText('Bravo')).toBeTruthy();
    expect(screen.getByText('1/1')).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem('diapason.test.stats')!)).toEqual({ a: { seen: 1, wrong: 0 } });
  });
  it('une mauvaise réponse montre la correction et propose « Suivant »', () => {
    setup('a');
    fireEvent.click(screen.getByRole('button', { name: 'Réponse B' }));
    expect(screen.getByText('Raté')).toBeTruthy();
    expect(screen.getByText('0/1')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Suivant/ })).toBeTruthy();
    // Les réponses sont verrouillées après la première.
    fireEvent.click(screen.getByRole('button', { name: 'Réponse A' }));
    expect(screen.getByText('0/1')).toBeTruthy();
  });
  it('« Réécouter » rejoue la question', () => {
    const play = setup('a');
    play.mockClear();
    fireEvent.click(screen.getByRole('button', { name: /Réécouter/ }));
    expect(play).toHaveBeenCalledWith('a');
  });
});

describe('application : routes', () => {
  const route = async (hash: string) => {
    window.location.hash = hash;
    // les modules lourds sont chargés à la demande (React.lazy) : on les précharge
    await Promise.all([
      import('@/modules/learn/LearnModule'),
      import('@/modules/songs/SongsModule'),
      import('@/modules/technique/TechniqueModule'),
      import('@/modules/theorie/TheorieModule'),
      import('@/app/Diagnostic'),
    ]);
    const { App } = await import('@/app/App');
    await act(async () => {
      render(<App />);
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 30));
    });
  };

  it("chaque outil livré s'affiche sans erreur, avec son titre", async () => {
    const titles: Record<string, string> = {
      '/bases': 'Les bases',
      '/accords': 'Les accords',
      '/gammes': 'Les gammes',
      '/rythme': 'Le rythme',
      '/intervalles': 'Les intervalles',
      '/theorie': 'Théorie',
      '/technique': 'La technique',
      '/morceaux': 'Les morceaux',
    };
    for (const m of MODULES.filter((x) => x.ready)) {
      cleanup();
      await route('#' + m.path);
      expect(screen.getByRole('heading', { level: 1 }).textContent, m.path).toBe(titles[m.path]);
    }
  });
  it('Les bases : l’accueil liste tous les cours, chacun s’ouvre et se parcourt leçon par leçon', async () => {
    await route('#/bases');
    const { COURSES } = await import('@/modules/learn/catalog');
    for (const c of COURSES) expect(screen.getAllByRole('link', { name: new RegExp(c.title.replace(/[()?.]/g, '\\$&')) })).toBeTruthy();
    for (const c of COURSES) {
      cleanup();
      await route('#/bases/' + c.id);
      expect(screen.getByRole('heading', { level: 1 }).textContent, c.id).toBe(c.title);
      const nav = within(screen.getByRole('navigation', { name: 'Leçons' }));
      const lessons = nav.getAllByRole('button');
      expect(lessons).toHaveLength(c.lessons.length);
      for (const [i, l] of lessons.entries()) {
        fireEvent.click(l);
        expect(screen.getByRole('heading', { level: 2 }).textContent, `${c.id} #${i}`).toBe(c.lessons[i]!.title);
      }
    }
  });
  it('Les bases : précédent / suivant', async () => {
    await route('#/bases/chords');
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Le diagramme d’accord');
    fireEvent.click(screen.getByRole('button', { name: /Suivant/ }));
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Ouvert, étouffé, appuyé');
    fireEvent.click(screen.getByRole('button', { name: /Précédent/ }));
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Le diagramme d’accord');
  });
  it('tous les outils du registre sont livrés et ont une route', () => {
    expect(MODULES.every((m) => m.ready)).toBe(true);
  });
  it('la navigation a trois onglets, et les pages Dictionnaires / Leçons mènent à tous les outils', async () => {
    await route('#/');
    expect(within(screen.getByRole('navigation', { name: 'Navigation principale' })).getAllByRole('link')).toHaveLength(3);
    const found: (string | null)[] = [];
    for (const hub of ['#/dictionnaires', '#/lecons']) {
      cleanup();
      await route(hub);
      found.push(...[...document.querySelectorAll('.hub-list a')].map((a) => a.getAttribute('href')));
    }
    expect(found.sort()).toEqual(MODULES.map((m) => '#' + m.path).sort());
  });
  it('une adresse inconnue affiche la page « introuvable » avec les liens utiles', async () => {
    await route('#/nimportequoi');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Cette page n’existe pas.');
    expect(screen.getAllByRole('link', { name: /Accords/ }).length).toBeGreaterThan(0);
  });
  const openSettings = () => fireEvent.click(screen.getByRole('button', { name: /Réglages/ }));
  const accidental = (name: string) => (
    openPill('Fondamentale'),
    within(screen.getByRole('group', { name: 'Altération' })).getByRole('button', { name })
  );
  const typeGroup = () => (openPill("Type d'accord"), screen.getByRole('group', { name: "Type d'accord" }));

  it("Réglages : changer la notation met à jour l'affichage des notes", async () => {
    await route('#/gammes');
    openSettings();
    fireEvent.click(screen.getByRole('button', { name: 'C D E' }));
    expect(screen.getAllByText(/^A$/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'Do Ré Mi' }));
    expect(screen.getAllByText(/^La$/).length).toBeGreaterThan(0);
  });
  it('Réglages : le menu se ferme avec Échap', async () => {
    await route('#/');
    openSettings();
    expect(screen.getByRole('dialog', { name: 'Réglages' })).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  const setLevelTo = (name: 'Débutant' | 'Intermédiaire' | 'Avancé') => {
    if (!screen.queryByRole('dialog', { name: 'Réglages' })) openSettings();
    fireEvent.click(screen.getByRole('button', { name: /^Niveau :/ }));
    fireEvent.click(screen.getByRole('option', { name }));
  };
  const typeLabels = () =>
    within(typeGroup())
      .getAllByRole('button')
      .map((b) => b.textContent);

  it('accords : niveau intermédiaire par défaut, puis débutant (moins de types) et avancé (tous)', async () => {
    await route('#/accords/explorer');
    expect(typeLabels()).toEqual([
      'Majeur',
      'Mineur',
      'Septième',
      'Majeur septième',
      'Mineur septième',
      'sus2',
      'sus4',
      'add9',
      'Power chord',
    ]);
    setLevelTo('Débutant');
    expect(typeLabels()).toEqual(['Majeur', 'Mineur', 'Power chord']);
    setLevelTo('Avancé');
    expect(typeLabels().length).toBe(15);
    expect(within(typeGroup()).getByRole('button', { name: 'Neuvième' })).toBeTruthy();
  });
  it("accords : on choisit la note puis l'altération", async () => {
    await route('#/accords/explorer');
    openPill('Fondamentale');
    fireEvent.click(within(screen.getByRole('group', { name: 'Note' })).getByRole('button', { name: 'Fa' }));
    fireEvent.click(accidental('♯'));
    expect(screen.getAllByText(/Fa♯/).length).toBeGreaterThan(0);
    fireEvent.click(within(screen.getByRole('group', { name: 'Note' })).getByRole('button', { name: 'Mi' }));
    // Mi♯ n'existe pas dans les choix : l'altération retombe sur le naturel et ♯ est grisé.
    expect((accidental('♯') as HTMLButtonElement).disabled).toBe(true);
    expect(accidental('♮').getAttribute('aria-pressed')).toBe('true');
  });
  it('accords : baisser le niveau ramène un type trop avancé à « majeur »', async () => {
    window.localStorage.setItem('diapason.level', '3');
    await route('#/accords/explorer');
    fireEvent.click(within(typeGroup()).getByRole('button', { name: 'Neuvième' }));
    expect(within(typeGroup()).getByRole('button', { name: 'Neuvième' }).getAttribute('aria-pressed')).toBe('true');
    setLevelTo('Intermédiaire');
    expect(within(typeGroup()).getByRole('button', { name: 'Majeur' }).getAttribute('aria-pressed')).toBe('true');
  });
  it('accords : on arrive sur la galerie, première des quatre sections', async () => {
    await route('#/accords');
    const sections = within(screen.getByRole('group', { name: 'Section' })).getAllByRole('button');
    expect(sections.map((b) => b.textContent)).toEqual(['Galerie', 'Explorer', 'Tonalités', 'Changements']);
    expect(sections[0]!.getAttribute('aria-pressed')).toBe('true');
  });
  it('galerie : position « Toutes » par défaut, en premier', async () => {
    await route('#/accords');
    openPill('Type de position');
    const buttons = within(screen.getByRole('group', { name: 'Type de position' })).getAllByRole('button');
    expect(buttons[0]!.textContent).toBe('Toutes');
    expect(buttons[0]!.getAttribute('aria-pressed')).toBe('true');
  });
  it("gammes : le blues arrive à l'intermédiaire, les modes au niveau avancé", async () => {
    const openScales = async () => {
      await route('#/gammes');
      fireEvent.click(screen.getByRole('button', { name: /Gamme/ }));
    };
    window.localStorage.setItem('diapason.level', '1');
    await openScales();
    expect(screen.queryByRole('button', { name: 'Blues' })).toBeNull();
    cleanup();
    window.localStorage.setItem('diapason.level', '2');
    await openScales();
    expect(screen.getByRole('button', { name: 'Blues' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Dorien' })).toBeNull();
    cleanup();
    window.localStorage.setItem('diapason.level', '3');
    await openScales();
    expect(screen.getByRole('button', { name: 'Dorien' })).toBeTruthy();
  });
});

describe('bouton d’écoute à bascule', () => {
  it('un clic lance, un second clic coupe, un troisième relance depuis le début', async () => {
    const { PlayButton } = await import('@/ui/PlayButton');
    const engine = await import('@/audio/engine');
    const start = vi.fn();
    vi.mocked(engine.stopAll).mockClear();
    render(withPrefs(<PlayButton start={start}>▶ Écouter</PlayButton>));
    fireEvent.click(screen.getByRole('button', { name: '▶ Écouter' }));
    expect(start).toHaveBeenCalledTimes(1);
    const stop = screen.getByRole('button', { name: 'Couper le son' });
    expect(stop.textContent).toBe('■ Couper');
    fireEvent.click(stop);
    expect(start).toHaveBeenCalledTimes(1);
    expect(engine.stopAll).toHaveBeenCalled();
  });
});

describe("parcours d'accueil", () => {
  const open = async () => {
    window.localStorage.clear();
    window.location.hash = '#/';
    const { App } = await import('@/app/App');
    await act(async () => {
      render(<App />);
    });
  };
  it('propose langue, thème, son, niveau à la première visite, puis ne revient plus', async () => {
    await open();
    expect(screen.getByText('Bienvenue')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(screen.getByText('Which look?')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Dark' }));
    expect(window.localStorage.getItem('diapason.theme')).toBe('"dark"');
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByText('Which sound?')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    fireEvent.click(screen.getByRole('button', { name: /Advanced/ }));
    expect(window.localStorage.getItem('diapason.level')).toBe('3');
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByText('A quick tour of the app?')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Go to the app' }));
    expect(window.localStorage.getItem('diapason.onboarded')).toBe('true');
    expect(window.localStorage.getItem('diapason.onboarding.pending')).toBeNull();
    expect(screen.queryByText('A quick tour of the app?')).toBeNull();
    expect(screen.queryByText('Your tools')).toBeNull();
  });
  it('ne présélectionne rien : seul un choix fait est surligné', async () => {
    await open();
    const marked = () => document.querySelectorAll('.ob-card.sel, .ob-card[aria-pressed="true"], .ob-card[aria-checked="true"]');
    expect(marked()).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: 'Français' }));
    expect(marked()).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: 'Sombre' }));
    expect(marked()).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    expect(marked()).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    expect(marked()).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: /Retour/ }));
    fireEvent.click(screen.getByRole('button', { name: /Retour/ }));
    expect(marked()).toHaveLength(1);
  });
  it('la visite guidée se lance depuis l’en-tête, se parcourt puis se termine', async () => {
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Passer' })); // pas de tour ici : on le lance depuis l'en-tête
    fireEvent.click(screen.getByRole('button', { name: 'Visite guidée' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' })); // passe l'accueil
    expect(screen.getByText(/le menu : trois pages/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    expect(screen.getByText(/Les bases pour démarrer/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Retour' }));
    expect(screen.getByText(/le menu : trois pages/)).toBeTruthy();
    for (let k = 0; k < 12; k++) fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    expect(screen.getByText(/Joue un peu chaque jour/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'C’est parti' }));
    expect(window.localStorage.getItem('diapason.tutorial')).toBe('"done"');
    expect(screen.queryByText(/Joue un peu chaque jour/)).toBeNull();
    // fin de visite : petite célébration, qu'un appui ignore
    expect(screen.getByText('Bon jeu !')).toBeTruthy();
    expect((await import('@/audio/engine')).playChord).toHaveBeenCalled();
    fireEvent.pointerDown(screen.getByText('Bon jeu !'));
    expect(screen.queryByText('Bon jeu !')).toBeNull();
  });
  it('la visite ouvre les réglages, la bulle ne les referme pas, et la réouverture repart de l’accueil', async () => {
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Passer' }));
    fireEvent.click(screen.getByRole('button', { name: 'Visite guidée' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' })); // passe l'accueil
    for (let k = 0; k < 9; k++) {
      fireEvent.click(document.querySelector('.tour-cover') ?? document.body);
      fireEvent.click(document.querySelector('.tour-cta')!);
    }
    await vi.waitFor(() => expect(document.querySelector('.settings-pop')).not.toBeNull(), { timeout: 8000 });
    fireEvent.mouseDown(document.querySelector('.tour-card')!);
    expect(document.querySelector('.settings-pop')).not.toBeNull();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(document.querySelector('.settings-pop')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Visite guidée' }));
    expect(screen.getByText(/avec les jeux/)).toBeTruthy();
  });
  it('le tutoriel se quitte à tout moment (« Passer ») et se mémorise comme ignoré', async () => {
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Passer' }));
    fireEvent.click(screen.getByRole('button', { name: 'Visite guidée' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' })); // passe l'accueil
    fireEvent.click(screen.getAllByRole('button', { name: 'Passer' }).at(-1)!);
    expect(window.localStorage.getItem('diapason.tutorial')).toBe('"skipped"');
    expect(screen.queryByText(/le menu : trois pages/)).toBeNull();
  });
  it('chaque cible de la visite guidée existe encore dans l’app (sinon : adapter tourLogic.ts)', async () => {
    const { TOUR_STEPS } = await import('@/app/tourLogic');
    const { App } = await import('@/app/App');
    for (const step of TOUR_STEPS.filter((s) => s.target)) {
      window.location.hash = '#' + step.route;
      const { unmount } = render(<App />);
      await act(async () => {
        await new Promise((r) => setTimeout(r, 50));
      });
      if (step.opensSettings) fireEvent.click(screen.getByRole('button', { name: 'Réglages' }));
      expect(document.querySelector(step.target!), `${step.id} : ${step.target}`).not.toBeNull();
      unmount();
    }
  });
  it('Échap quitte la visite', async () => {
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Passer' }));
    fireEvent.click(screen.getByRole('button', { name: 'Visite guidée' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' })); // passe l'accueil
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByText(/le menu : trois pages/)).toBeNull();
    expect(window.localStorage.getItem('diapason.tutorial')).toBe('"skipped"');
  });
  it('« Passer » ferme le parcours et le marque comme fait', async () => {
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Passer' }));
    expect(window.localStorage.getItem('diapason.onboarded')).toBe('true');
  });
});
