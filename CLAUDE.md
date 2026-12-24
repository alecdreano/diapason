# Diapason — guide pour les agents IA

Application web statique d'outils pour guitaristes (débutant à intermédiaire, guitare folk) : **pas de backend, pas de base de
données**, interface en **français** (+ anglais). Projet personnel entre amis. React 19 + Vite + TypeScript strict + Vitest.

> **Reprendre le travail ?** Lis `docs/STATUS.md` (état module par module, décisions, points jamais vérifiés), puis
> `git log --oneline -15` et `git status`. Le skill `/new` fait ce tour d'horizon en une commande.

## Commandes

```bash
npm install --legacy-peer-deps   # toujours avec ce drapeau (TypeScript 6 vs typescript-eslint)
npm run dev        # serveur de développement (Vite)
npm run check      # lint + typecheck + tests : À LANCER avant de conclure toute modification
npm run build      # typecheck + build de production (dist/)
npm run format     # Prettier — voir « Pièges » avant de l'utiliser sur tout le dépôt
```

Node 22 (voir `.nvmrc`). Les tests ont un délai de 20 s (`vite.config.ts`) : un échec en cascade dans `components.test.tsx` signale un test trop lent, à relancer seul.

## Méthode de travail (décidée avec l'utilisateur)

- Avancer **un module à la fois**, valider chaque résultat avec l'utilisateur avant de passer au suivant.
- Expliquer toute décision structurante avant de la figer. Être force de proposition, contredire quand c'est pertinent.
- **Un module excellent plutôt que six moyens.** Pas de complexité sans justification concrète.
- Vérifier à l'écran (mobile 390×844 d'abord, puis ordinateur), pas seulement par les tests ; dire clairement ce qui n'a **pas** été vérifié
  (sons à l'oreille, micro, vrai téléphone).
- **Déploiement** : chaque push sur `main` déclenche `.github/workflows/deploy.yml` (check + build + GitHub Pages). `main` = production :
  tout passe par une branche + PR (`/end`), jamais de push direct.

## Architecture

```
src/theory/    Cœur musical : TypeScript pur, AUCUNE dépendance à React, au DOM ou à l'audio (notes, intervalles, gammes, accords, voicings)
src/data/      Données pédagogiques typées (doigtés, exercices, cours, morceaux, niveaux…) — vérifiées par tests
src/audio/     Moteur sonore (échantillons enregistrés), métronome, détection de hauteur ; interface : playNote / playChord
src/ui/        Composants visuels partagés, sans logique musicale (Fretboard, ChordDiagram, ParamPill, Dropdown, Modal…)
src/modules/   Un dossier par module (learn, chords, scales, ear, manche, technique, songs…) + home/ (accueil : outils et jeux) + registry.ts
src/app/       Coque : routage par « # », préférences, stockage local, réglages, PWA, accueil
src/i18n/      Traductions fr/en par zone (`<zone>.<clé>`)
src/styles/    tokens.css (jetons du design system) + global.css
tests/         Théorie, données, logique des modules, composants (jsdom)
design/        Maquettes de référence — ne pas importer depuis src/
docs/          STATUS.md (état et décisions), guides de reprise, API de localisation
```

Règles d'architecture :

1. **Source de vérité unique.** Toute logique musicale vit dans `src/theory/` ; les composants la _demandent_, ne la recalculent jamais.
2. `src/ui/` ne connaît pas la théorie : il dessine les repères qu'on lui donne.
3. Les doigtés d'accords sont **curés à la main** puis **vérifiés par test** (`tests/chord-positions.test.ts`, 12 fondamentales). Nouvel accord
   ouvert : entrée dans `OPEN_CHORDS` ; nouvelle forme mobile : entrée dans `SHAPES`.
4. Pas de bibliothèque de théorie musicale ni de composants : le cœur est petit, le design sur mesure.
5. État : état local React + contexte de préférences. Pas de gestionnaire d'état global.
6. Stockage : `localStorage` via `src/app/storage.ts` uniquement (préfixe `diapason.`).
7. Pas de noms de fichiers qui ne diffèrent que par la casse (`quiz.ts` / `Quiz.tsx` casse le build sur macOS).
8. Ajouter un module : objectif et interactions présentés à l'utilisateur → `src/theory/` d'abord (avec tests) → données → interface →
   `ready: true` dans `registry.ts` + route dans `App.tsx` → `npm run check`, `npm run build`, test réel dans le navigateur.

## Conventions musicales (non négociables)

- **Accordage standard** : Mi2 La2 Ré3 Sol3 Si3 Mi4. **Corde 1 = Mi aigu, corde 6 = Mi grave** (numérotation de tablature).
- Dans un doigté (`Voicing.frets`), l'ordre va de la **corde 6 à la corde 1**. `null` = corde étouffée ; `0` = corde à vide. Ne jamais confondre.
- Doigts de la main gauche : **1 = index, 2 = majeur, 3 = annulaire, 4 = auriculaire**. Main droite : p, i, m, a.
- Les notes sont **orthographiées** (lettre + altération) : Fa♯ ≠ Sol♭, Fa♯ majeur contient Mi♯. Utiliser `transpose` / `scaleTones`, jamais un
  tableau de 12 noms.
- Notation Do Ré Mi (défaut) ou C D E selon l'utilisateur : toujours `usePreferences().fmt`.
- Frettes 0 à 12 (zone réglable 5 / 7 / 12), le manche glissant va jusqu'à 24. La4 = 440 Hz, tempérament égal (`midiToFrequency`).
- Contenu musical : exemples originaux ou domaine public, **jamais de paroles ni de riffs note à note** ; aucune URL de vidéo inventée.

## Règles transverses (le détail est dans `.claude/rules/`, chargé selon les fichiers touchés)

- **Textes** : tout texte visible existe en **français et en anglais** (`src/i18n/{fr,en}/<zone>.ts`, mêmes clés des deux côtés, testé). Routes et clés de
  stockage restent en français. → `.claude/rules/i18n.md`
- **Design « Papier »** : tout vient de `src/styles/tokens.css` (aucune couleur ni espacement en dur), thèmes clair/sombre, un seul accent
  (vermillon). → `.claude/rules/design.md`
- **Jeux** : tous suivent la même structure (briques de `modules/home/games/kit/`) ; **réglages dans un écran qui remplace le jeu**, jamais de
  pastilles de réglage au-dessus du jeu. → `.claude/rules/games.md`
- **Visite guidée et parcours d'accueil** (`src/app/Tour.tsx`, `tourLogic.ts`, `Onboarding.tsx`, `Celebration.tsx`) : ils décrivent l'app et visent des zones
  par sélecteurs CSS. **Toute modification de l'accueil, des pages Dictionnaires / Leçons / Les bases, des raccourcis, des Réglages, de l'en-tête ou des
  modules** appelle une relecture des étapes (cibles, textes FR/EN `src/i18n/*/tour.ts`, ordre) ; un test échoue si une cible disparaît. **Un seul parcours** pour mobile et ordinateur (mêmes entrées Accueil / Dictionnaires / Leçons : barre du bas ou en-tête) — le vérifier sur les deux tailles.
- **Niveaux** (débutant / intermédiaire / avancé, `src/data/levels.ts`) : ils gradent les parcours (Les bases, jeux, Technique, Morceaux) mais
  **ne filtrent RIEN dans les outils de l'accueil** (dictionnaires d'accords et de gammes : tout est toujours proposé).
- **Listes de choix** : composant `ui/Dropdown` ou `ui/ParamPill`, jamais de `<select>` natif.
- **Mobile d'abord** (390×844) : cibles ≥ 44 px, grilles à une colonne en `minmax(0, 1fr)`, fenêtres en feuilles, zones sûres.
- **Son** : tout son de longue durée se déclare (`setBusy`) ou passe par `track` (`audio/engine.ts`) pour que la pastille de son et « tout couper »
  fonctionnent ; un second clic sur un bouton d'écoute coupe (`ui/PlayButton`).
- **Crédits** : tout asset externe (sons, photos) a sa licence vérifiée et son crédit (README, `src/data/photos.ts`). Ne jamais ajouter sans licence libre.

## Pièges connus

- **Ne jamais lancer `npm run format` ni `prettier --write .` sur tout le dépôt** : cela reformate des dizaines de fichiers sans rapport. Formater
  seulement les fichiers qu'on a modifiés (le hook de `.claude/settings.json` le fait après chaque édition).
- **Avant de créer une branche : `git fetch`**, puis partir de `origin/main` (une branche créée depuis un `origin/main` périmé perd le travail déjà fusionné).
- **Aucune boucle shell qui fait `git checkout --` / `git reset` sur une liste de fichiers** (le découpage de variables diffère entre bash et zsh) :
  nommer les fichiers explicitement.
- Les tests de composants utilisent `// @vitest-environment jsdom` en tête de fichier et un `localStorage` en mémoire ; `scrollIntoView` n'existe pas dans jsdom.
- Un `Modal` (`<dialog>`) se ferme quand la fenêtre est redimensionnée : tester en mobile en réglant la taille **avant** d'ouvrir.

## Cycle d'une session

- **Début** : `/new` (état du dépôt, PR, CI, santé du code, suite proposée).
- **Fin** : `/end` (vérifier, commiter, PR, fusion, contrôle du déploiement). En fin de session, tout est testé et en production.
- Autres automatismes : agent `relecteur` (relit un diff), hook de formatage (`.claude/settings.json`), règles par zone (`.claude/rules/`).
