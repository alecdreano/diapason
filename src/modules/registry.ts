/** Liste des outils de Diapason. `ready` passe à true quand le module est livré et validé. */
export interface ModuleInfo {
  id: string;
  path: string;
  title: string;
  description: string;
  ready: boolean;
  /** Onglet (et page hub) qui mène à l'outil : la même liste sert sur téléphone et sur ordinateur. */
  section: 'dictionaries' | 'lessons';
}

export const MODULES: readonly ModuleInfo[] = [
  {
    id: 'learn',
    path: '/bases',
    title: 'Les bases',
    description: 'Lire un diagramme d’accord, lire une tablature',
    ready: true,
    section: 'lessons',
  },
  {
    id: 'chords',
    path: '/accords',
    title: 'Accords',
    description: 'Galerie, explorer, tonalités et capo',
    ready: true,
    section: 'dictionaries',
  },
  { id: 'scales', path: '/gammes', title: 'Gammes', description: 'Notes et positions sur le manche', ready: true, section: 'dictionaries' },
  {
    id: 'intervals',
    path: '/intervalles',
    title: 'Intervalles',
    description: 'Explorer et reconnaître les intervalles',
    ready: true,
    section: 'dictionaries',
  },
  {
    id: 'theory',
    path: '/theorie',
    title: 'Théorie',
    description: 'Intervalles, accords, gammes, degrés',
    ready: true,
    section: 'lessons',
  },
  {
    id: 'technique',
    path: '/technique',
    title: 'Technique',
    description: 'Exercices, strumming, arpèges',
    ready: true,
    section: 'lessons',
  },
  {
    id: 'songs',
    path: '/morceaux',
    title: 'Morceaux',
    description: 'Grilles d’accords de morceaux célèbres',
    ready: true,
    section: 'lessons',
  },
];
