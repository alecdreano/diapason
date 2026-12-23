---
paths:
  - 'src/modules/home/games/**'
  - 'src/modules/home/games.tsx'
  - 'src/modules/home/play.tsx'
  - 'src/modules/ear/MelodyGame.tsx'
  - 'src/modules/manche/Quiz.tsx'
  - 'src/modules/chords/ChordPractice.tsx'
---

# Jeux (accueil : « Travaille ton oreille » et « Travaille ton jeu »)

Tous les jeux ont la **même structure**, faite des briques de `src/modules/home/games/kit/` :

1. **Entrée directe par mode** quand il y a plusieurs modes (cartes), sinon le jeu démarre dès l'ouverture (le geste qui ouvre la fenêtre débloque le son).
2. `GameTop` : « ← mode » à gauche, « Réglages » à droite. `ScoreBar` : Série / Meilleure / Réussite (`useScore(id)`, meilleure série sous `game.<id>.best`).
3. Zone de jeu ; **une réponse = un appui** ; le résultat s'affiche au centre (✓ / ✕), puis « Continuer » (`GameActions`).
4. **Réglages = écran qui remplace le jeu** (`GameSettings`, lignes « nom + valeur actuelle », une seule ouverte, bouton « Terminé »), jamais des pastilles au-dessus du jeu.
   Réglages **à la carte** quel que soit le niveau ; par défaut, le niveau de l'utilisateur décide.
5. Pas de bâtons d'historique rouge/vert, pas de consignes écrites inutiles. Positions fixes d'une phase à l'autre.
6. Réponses en **roue** (`IntervalWheel`) quand les choix sont peu nombreux et ordonnés (intervalles, gammes, accords, degrés).
7. Textes dans `game-kit.*` (communs) et dans la zone du jeu, en FR et EN. Logique pure dans un `*Logic.ts` testé ; CSS préfixé par jeu.
8. Un nouveau jeu : tuile dans `games.tsx` (ou `play.tsx`), titre/blurb dans `home.ts`, test de la logique, ligne dans `docs/STATUS.md`. Voir `/nouveau-jeu`.

**Ne pas modifier « Retrouver la hauteur »** (`PitchMatchGame.tsx`) ni Reconnaître sans demande explicite : leur design est validé.
