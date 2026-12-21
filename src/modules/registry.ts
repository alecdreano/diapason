/** Liste des outils de Diapason. `ready` passe à true quand le module est livré et validé. */
export interface ModuleInfo {
  id: string;
  path: string;
  title: string;
  description: string;
  ready: boolean;
}

export const MODULES: readonly ModuleInfo[] = [
  { id: 'learn', path: '/bases', title: 'Les bases', description: 'Lire un diagramme d’accord, lire une tablature', ready: true },
  { id: 'chords', path: '/accords', title: 'Accords', description: 'Explorer, tonalités et capo, s’entraîner', ready: true },
  { id: 'scales', path: '/gammes', title: 'Gammes', description: 'Notes et positions sur le manche', ready: true },
  { id: 'fretboard', path: '/manche', title: 'Le manche', description: 'Connaître chaque note, s’entraîner', ready: true },
  { id: 'songs', path: '/morceaux', title: 'Morceaux', description: 'Grilles d’accords de morceaux célèbres', ready: true },
  { id: 'rhythm', path: '/rythme', title: 'Rythme', description: 'Strumming, métronome, contretemps', ready: true },
  { id: 'intervals', path: '/intervalles', title: 'Intervalles', description: 'Explorer et reconnaître les intervalles', ready: true },
  { id: 'technique', path: '/technique', title: 'Technique', description: 'Changements d’accords, arpèges', ready: true },
];
