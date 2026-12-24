# Maquettes « Papier » : 12 traitements de l'identité actuelle

Ouvrir `index.html` (galerie) via un serveur statique, par exemple `python3 -m http.server --directory design/papier`.

- `ecrans/` : quatre écrans réels de l'app, copiés du rendu (mobile et ordinateur). Figés : ils ne suivent pas les évolutions de `src/`.
- `app.css`, `fonts/` : CSS du build de l'app, polices latines seules.
- `v/00-base.css` : la couche commune (jetons de matière) ; `v/01` à `v/12` : une proposition par fichier. `v0` = écran actuel.
- Variante et thème se choisissent par le « # » : `ecrans/accueil-m.html#v6-dark`.

Appliquer une proposition = reporter ses jetons dans `src/styles/tokens.css`, ses règles (et celles de la base) dans les feuilles des composants,
sans le préfixe `[data-v]` ; réécrire la règle « pas d'ombres portées » de `.claude/rules/design.md`.
