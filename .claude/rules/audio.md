---
paths:
  - 'src/audio/**'
  - 'src/modules/**'
  - 'src/app/**'
---

# Son : perdre le son est le pire bug de l'app (iPhone, PWA)

- **Un seul point de passage** : `src/audio/context.ts` crée le seul `AudioContext`. Hors de `src/audio/` : ni contexte, ni nœud, ni
  `.destination`, ni `<audio>` (`tests/audio-guard.test.ts` échoue ; on n'ajoute pas d'exception, on ajoute une fonction au moteur).
- **Un contexte est jetable** : ne jamais le garder dans une variable au long cours, ni un nœud attaché à lui, ni un instant de son horloge.
  Un lecteur qui dure redemande le contexte à chaque tick (`getAudioContext` / `peekContext`), et s'il a changé, rebranche son graphe et
  recale son horloge (voir `metronome.ts`, `backing.ts`, `alex.ts`). Tout nouveau lecteur ajoute son test dans `tests/audio-health.test.ts`.
- Créer / réveiller le contexte **dans le geste**, avant tout `await` (iOS refuse sinon).
- Un téléchargement de son a toujours un délai maximal (`fetchSound`).
- Déclarer les sons longs (`setBusy` ou `track`) ; débrancher (`disconnect`) les nœuds d'un lecteur à l'arrêt.
- Nouvelle panne observée : l'ajouter d'abord comme test qui la simule (`tests/helpers/fakeAudio.ts`), puis la détecter dans `context.ts`.
