---
name: livrer
description: Livrer le travail de Diapason : branche à jour, vérifications, commit, PR, fusion. À utiliser quand l'utilisateur demande de commiter, d'ouvrir une PR, de fusionner ou de pousser.
disable-model-invocation: true
---

`main` déploie en production (GitHub Pages) à chaque push : **jamais de push direct sur `main`**. Ne commiter, pousser, ouvrir ou fusionner une PR que si
l'utilisateur l'a demandé dans la discussion en cours.

1. `git fetch --prune`. Si la branche n'existe pas encore : la créer depuis **`origin/main`** (jamais depuis une copie locale périmée).
   Si elle existe : `git merge origin/main` et résoudre les conflits avant tout.
2. Relire `git status` et `git diff --stat` : seuls les fichiers voulus doivent changer. Ne jamais ajouter de fichiers reformatés sans rapport.
3. `/verifier` doit être vert (hors timeout connu de « Les bases »).
4. Commit en français, une ligne de résumé claire puis le détail utile ; ajouter la ligne `Co-Authored-By` demandée par l'environnement.
5. `git push -u origin <branche>` puis `gh pr create --base main` (résumé, vérification faite, ce qui n'est **pas** vérifié) ; après accord, `gh pr merge --merge`.
6. Après fusion : `git fetch`, ne **pas** supprimer la branche sans demande, et mettre à jour `docs/STATUS.md` si ce n'était pas fait.

Compte GitHub : le dépôt appartient à un compte personnel ; si `gh` ou `git push` échoue sur les droits, voir `docs/NEW_MACHINE.md` (plusieurs comptes sur une machine).
