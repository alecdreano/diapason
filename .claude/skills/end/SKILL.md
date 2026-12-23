---
name: end
description: Terminer une session sur Diapason : vérifier, commiter, ouvrir la PR, fusionner et confirmer le déploiement en production. Lancer ce skill vaut autorisation de fusionner et de déployer.
disable-model-invocation: true
---

Lancer `/end` autorise explicitement : commit, push de branche, PR, **fusion dans `main`** (= production). Ne jamais pousser directement sur `main`.

1. **Branche** : `git fetch --prune`. Si on est sur `main`, créer une branche courte depuis `origin/main` (`git switch -c <nom>`, les modifications suivent).
   Sinon `git merge origin/main` et résoudre les conflits.
2. **Périmètre** : `git status` + `git diff --stat` ; seuls les fichiers voulus changent (jamais de reformatage sans rapport, jamais `prettier --write .`).
3. **Vérifier** : `npm run check` (le timeout isolé « Les bases… » se relance seul ; tout autre échec bloque), puis `npm run build`.
   Si l'interface ou l'audio a changé : `npm run dev`, navigateur intégré en 390×844 (taille réglée **avant** d'ouvrir une fenêtre), puis ordinateur ;
   parcourir le geste complet, surveiller la console. Gros diff : demander une relecture à l'agent `relecteur`.
4. **Mémoire** : mettre à jour la ligne du module dans `docs/STATUS.md` si un comportement a changé.
5. **Livrer** : commit en français (résumé + détail utile, ligne `Co-Authored-By` de l'environnement) ; `git push -u origin <branche>` ;
   `gh pr create --base main` (ce qui a changé, ce qui est vérifié, ce qui **ne l'est pas** : sons à l'oreille, micro, vrai téléphone) ; `gh pr merge --merge`.
6. **Déploiement** : `gh run watch` sur le run « Déploiement GitHub Pages » ; confirmer qu'il est vert. S'il échoue, le dire avec la cause et corriger.
7. Ne pas supprimer la branche. Conclure par : ce qui est en production, ce qui reste non vérifié, et la suite proposée.
