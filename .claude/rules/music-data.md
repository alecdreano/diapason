---
paths:
  - 'src/theory/**'
  - 'src/data/**'
  - 'tests/**'
---

# Théorie et données

- `src/theory/` : TypeScript pur, aucune dépendance à React / DOM / audio. Toute nouvelle règle musicale s'y ajoute **avec ses tests** avant l'interface.
- Doigtés : `Voicing.frets` de la corde 6 à la corde 1, `null` = étouffée, `0` = vide ; un doigt est indiqué si et seulement si la corde est appuyée ; la basse est la
  fondamentale. `tests/chord-positions.test.ts` valide tous les doigtés pour les 12 fondamentales : un nouvel accord doit le passer.
- Notes orthographiées : `transpose`, `scaleTones`, `enharmonicNames` ; jamais de table de 12 noms.
- Données graduées : déclarer le niveau (`level`) et passer par `forLevel` (`src/data/levels.ts`) ; ne jamais retester un booléen « expert ».
- Données pédagogiques validées par test (`validateExercise`, tablatures, morceaux : doigtés et accords hors tonalité déclarés en `exceptions`).
- Tests : Vitest ; composants avec `// @vitest-environment jsdom` en tête et un `localStorage` en mémoire ; un test = un comportement, nommé en français.
