---
name: ajouter-texte
description: Ajouter ou modifier un texte visible de Diapason en français ET en anglais (dictionnaires i18n à clés symétriques). À utiliser pour tout nouveau libellé, message ou titre.
argument-hint: <zone> <clé> <texte français>
---

1. Choisir la zone (`src/i18n/fr/<zone>.ts`) : celle du module concerné, ou `game-kit` pour ce qui est commun aux jeux. Une nouvelle zone = un nouveau
   fichier **dans les deux langues** (découverte automatique).
2. Ajouter la **même clé** dans `src/i18n/fr/<zone>.ts` et `src/i18n/en/<zone>.ts`. Paramètres : `{n}` ; pluriels : `tp` ; balises : `tr`.
   Termes de métier musicaux anglais : usage courant des guitaristes (voir les clés voisines), à signaler comme « à relire ».
3. Utiliser `t('<zone>.<clé>')` dans le composant. Jamais de texte en dur, jamais de clé construite sans que toutes ses variantes existent.
4. `npx vitest run tests/i18n.test.ts` (parité des clés) ; supprimer les clés devenues inutiles.
5. Les routes (`#/gammes`) et clés de stockage (`diapason.*`) restent en français et ne se traduisent pas.
