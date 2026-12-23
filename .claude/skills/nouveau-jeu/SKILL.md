---
name: nouveau-jeu
description: Créer un nouveau jeu ou exercice pour l'accueil de Diapason en respectant la structure commune des jeux (kit, réglages, score, roue). À utiliser quand on demande d'ajouter ou de refaire un jeu.
argument-hint: <nom du jeu> <idée en une phrase>
---

Avant d'écrire du code, **présente à l'utilisateur** : objectif pédagogique, boucle de jeu (écoute / question / réponse / résultat), réglages à la carte
proposés, et ce qui change par rapport aux jeux existants. Attends sa validation (méthode « un module à la fois »).

Puis, dans l'ordre :

1. **Logique pure** dans `src/modules/home/games/<nom>Logic.ts` (tirage, correction, score) avec ses tests ; musique via `src/theory/`, niveaux via `src/data/levels.ts`.
2. **Composant** `<Nom>Game.tsx` (fichier terminé par `Game.tsx` : `games.tsx` le charge à la demande) construit avec le kit :
   `GameTop`, `ScoreBar` + `useScore('<id>')`, `GameSettings` / `Choices` / `MultiChoices`, `GameActions` ; `IntervalWheel` pour des réponses peu nombreuses.
   Modèle à suivre : `RecognizeGame.tsx` (modes + roue) ou `ear/MelodyGame.tsx` (jeu sur le manche).
3. **Réglages à la carte** sauvegardés sous `game.<id>.settings`, normalisés à la lecture (valeurs inconnues → défaut) ; le niveau décide par défaut.
4. **Textes** en français et en anglais (`/ajouter-texte`), zone dédiée + `game-kit.*` pour le commun.
5. **Tuile** : entrée dans `src/modules/home/games.tsx` (ou `play.tsx`), clés `home.game-<id>-title` / `-blurb`, icône SVG au trait.
6. **Son** : tout son long se déclare (`setBusy`) ; un nouveau clic coupe le précédent.
7. `/verifier`, puis ligne dans `docs/STATUS.md`. Ne pas toucher à « Retrouver la hauteur » ni à Reconnaître.
