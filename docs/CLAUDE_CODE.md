# Travailler sur Diapason avec Claude Code

Tout ce qui aide l'IA est **dans le dépôt** : on clone, on ouvre `claude`, on travaille.

## Ce qui est chargé automatiquement

| Quoi              | Où                         | Rôle                                                                                                       |
| ----------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Guide du projet   | `CLAUDE.md` (≈ 100 lignes) | commandes, méthode, architecture, conventions musicales, pièges ; toujours en contexte                     |
| Règles par zone   | `.claude/rules/*.md`       | design, i18n, jeux, théorie/données ; chargées seulement quand on touche les fichiers concernés (`paths:`) |
| Réglages partagés | `.claude/settings.json`    | permissions des commandes courantes, refus des commandes destructrices, hook de formatage                  |
| État et décisions | `docs/STATUS.md`           | module par module : ce qui est livré, décidé, jamais vérifié ; **lu à la demande**, pas chargé d'office    |

## Compétences (commandes `/…`)

| Commande         | Quand                                                                                          |
| ---------------- | ---------------------------------------------------------------------------------------------- |
| `/reprise`       | début de session ou nouvelle machine : état du dépôt, PR, CI, santé du code, prochaines étapes |
| `/verifier`      | avant de conclure une modification : `npm run check`, build, vérification à l'écran            |
| `/nouveau-jeu`   | ajouter ou refaire un jeu avec les briques communes                                            |
| `/ajouter-texte` | tout libellé visible, en français **et** en anglais                                            |
| `/livrer`        | branche à jour → commit → PR → fusion (jamais de push direct sur `main`, qui déploie)          |

Agent : **`relecteur`** (lecture seule) relit un diff au regard des conventions ; à demander avant une grosse PR (« fais relire par le relecteur »).

Hook : après chaque édition, le fichier modifié (et lui seul) est formaté avec Prettier (`.claude/hooks/format.sh`).

## Bonnes habitudes (apprises à la dure)

- Une tâche = une branche courte partie de `origin/main` à jour (`git fetch` d'abord) ; une PR par sujet.
- Ne jamais formater tout le dépôt ; ne jamais défaire des fichiers par une boucle shell.
- Vérifier à l'écran en mobile avant d'annoncer qu'une interface est finie, et dire ce qui n'a pas pu l'être (sons, micro, téléphone réel).
- Mettre à jour `docs/STATUS.md` quand le comportement d'un module change : c'est la mémoire entre deux sessions et deux machines.
- Garder `CLAUDE.md` court : tout détail propre à un module va dans `docs/STATUS.md`, toute règle propre à une zone dans `.claude/rules/`.
- Sessions longues : demander un résumé (`/compact`) plutôt que de tout répéter ; nouvelle discussion = `/reprise`.

## Réglages personnels

`.claude/settings.local.json` (ignoré par Git) pour ses propres permissions ; `~/.claude/CLAUDE.md` pour ses préférences valables partout (langue de réponse, style).
