# Théorie — plan proposé (à valider)

Demande : des cours dédiés aux accords, intervalles, gammes et degrés, après Les bases et avant Technique ; très visuels et
sonores, jamais verbeux ; des exercices réguliers (oreille et/ou pratique). « Compliqués » a été compris comme **fouillés et
progressifs** (à confirmer).

## Place dans l'app

- Nouveau module **Théorie** (`#/theorie/<cours>/<leçon>`), distinct des Bases.
- Téléphone : page Leçons → Les bases, **Théorie**, Technique, Morceaux.
- Ordinateur : menu → Les bases, Accords, Gammes, Intervalles, **Théorie**, Technique, Morceaux.
- Visite guidée : texte des étapes « leçons » à adapter dans les deux parcours.

## Parcours (ordre conseillé, rien n'est verrouillé)

★ débutant · ★★ intermédiaire · ★★★ avancé (marqueur seulement, rien n'est masqué). ✎ = exercice de validation.

**1. Intervalles** — la brique de tout le reste
1. Demi-ton et ton ★ · 2. La seconde ★ · 3. Tierce mineure, tierce majeure ★ ✎ oreille
4. Quarte et quinte ★ · 5. Le triton ★★ · 6. Sixtes et septièmes ★★ ✎ oreille + manche
7. Octave et renversement d'intervalle ★★ · 8. Au-delà de l'octave : 9, 11, 13 ★★★ ✎ bilan

**2. Accords**
1. La triade ★ · 2. L'accord majeur ★ · 3. L'accord mineur ★ (leçon témoin) ✎
4. Le barré : le geste, la position du pouce, conseils ★ ✎ pratique
5. Les barrés forme de Mi ★★ · 6. Les barrés forme de La ★★ ✎ pratique + manche
7. Power chord, sus2, sus4 ★★ · 8. L'accord 7 ★★ · 9. maj7 et m7 ★★ ✎
10. 6 et add9 ★★ · 11. Diminué et demi-diminué ★★★ · 12. La neuvième et 7sus4 ★★★
13. Renversements et basse (Do/Mi) ★★★ · 14. Voicings : ouvrir, déplacer, omettre ★★★
15. Enchaîner sans sauter : la conduite des voix ★★★ ✎ bilan

**3. Gammes**
1. Une gamme est une formule ★ · 2. Majeure ★ · 3. Pentatonique mineure ★ · 4. Pentatonique majeure ★ ✎
5. Mineure naturelle ★★ · 6. Relatives ★★ · 7. La gamme blues ★★ ✎ · 8. Mineure harmonique ★★★
9. Les modes : dorien, mixolydien ★★★ · 10. Les autres modes ★★★ ✎ bilan

**4. Degrés**
1. Numéroter la gamme ★ · 2. Les accords de la gamme majeure ★★ · 3. Repos, mouvement, tension ★★ ✎
4. I – IV – V ★ · 5. I – V – vi – IV ★★ · 6. ii – V – I ★★ ✎ · 7. Les degrés en mineur ★★★
8. Transposer ★★ · 9. Accords empruntés ★★★ ✎ bilan

42 leçons. L'accord augmenté n'existe pas dans `src/theory/` : à ajouter si une leçon le traite.

## Format d'une leçon

5 à 7 cartes, une idée par carte, une phrase ou deux au plus : **Écoute** (accroche) → **Vois** → **Touche** →
**Exercice** → **À retenir**. Barre de progression, Précédent / Suivant au pouce.

## Exercices

| Type | Principe | Validé par |
| --- | --- | --- |
| Oreille | reconnaître / comparer, 5 questions | 4 sur 5 |
| Manche | toucher la bonne note | toutes trouvées |
| Construire | choisir les notes d'un accord ou d'une gamme | sans faute au 2ᵉ essai |
| Pratique | jouer sur sa guitare (barrés surtout), métronome ou chrono | auto-évaluation |

Pas de reconnaissance d'accords au micro (peu fiable). Progression sauvegardée sous `theorie.<cours>`.

## Recouvrement avec Les bases

Les bases a déjà « Intervalles », « Tonalités, degrés et capo » et « Lire les accords ». Proposition : les garder tels quels
(survol), et ajouter à leur fin un renvoi « Aller plus loin → Théorie ».

## Ordre d'écriture

Un cours à la fois, validé avant le suivant : Accords d'abord (la leçon témoin en fait partie), puis Intervalles, Gammes,
Degrés.

## Leçon témoin

`npm run dev`, puis `#/theorie` (hors menus). Code : `src/modules/theorie/`, `src/data/theorie/`, textes
`src/i18n/*/theorie.ts`, tests `tests/theorie.test.ts`.
