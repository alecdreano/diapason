---
paths:
  - '**/*.css'
  - 'src/ui/**'
  - 'src/styles/**'
---

# Design « Papier »

- Tout vient de `src/styles/tokens.css` : **jamais de couleur, d'espacement ou de durée en dur**. Texte sur couleur pleine : `--on-color` ; manche : `--fb-*`.
- Un seul accent, le vermillon. `--accent-deep` pour le texte et les fonds portant du texte (contraste 4,8:1) ; `--accent` pour grands titres et graphisme.
- Fraunces pour les titres, noms de notes et d'accords ; Inter pour l'interface (polices auto-hébergées).
- Pas d'ombres portées. Rayon 6 px (cartes), forme « pilule » (boutons, chips, segments).
- **Thèmes** clair / sombre / système : chaque jeton de couleur a une valeur sombre (`:root[data-theme='dark']`) ; `tests/theme.test.ts` vérifie les contrastes.
  Les scènes sombres des jeux gardent leur aspect dans les deux thèmes (bloc « Scènes sombres » en fin de `global.css`).
- **Code couleur des degrés**, identique partout : `--deg-1` (fondamentale) à `--deg-7`. Toute vue de notes, d'accords, de gammes ou d'intervalles passe le
  degré (`FretMark.degree`, `degrees` du `ChordDiagram`, classes `.dt.dN`) et affiche `<DegreeLegend>`.
- États d'une note, identiques partout : `note`, `root`, `selected`, `ghost`, `hidden`, `ok`, `ko`, `dim`.
- Animations sobres, liées à un geste, annulées par `prefers-reduced-motion`.
- **Aucun survol sur tactile** : tout `:hover` s'écrit sous `@media (hover: hover)` (testé, `tests/hover-tactile.test.ts`) ; le retour d'un appui passe par `:active`.
- Mobile : cibles ≥ 44 px (`src/ui/ui-mobile.css`), toute grille à une colonne en `minmax(0, 1fr)`, `--safe-*` pour les zones sûres.
- Un champ de saisie doit rester plus spécifique que la règle globale « champs tactiles 16 px » (`global.css`).
- **Couches** (testé, `tests/layers.test.ts`) : rien ne passe au-dessus de la page avec un `z-index` en chiffres — on prend un jeton `--z-*` de `tokens.css`
  (les petits `z-index` < 10, internes à un composant, restent libres). Un **choix** qui s'ouvre passe par `ui/ParamPill` (feuille `ui/Sheet` sous 860 px ou
  520 px de haut : un `<dialog>` modal, au-dessus de la barre du bas et des fenêtres) ou `ui/Modal` : **jamais de panneau `position: fixed` maison**.
- Référence visuelle complète : `design/papier-system.html`.
