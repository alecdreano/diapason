---
name: new
description: Démarrer une session sur Diapason avec un contexte à jour : état du dépôt, PR, CI, santé du code, puis proposition de la suite. À lancer en première commande d'une nouvelle discussion.
disable-model-invocation: true
---

Tour d'horizon **sans rien modifier**, résumé en moins de 12 lignes :

1. Lis `docs/STATUS.md` (repère les ⚠️ réserves et ⏳ pas fait).
2. `git fetch --prune`, `git status --short`, `git log --oneline -10`, `git branch -vv`. Signale : modifications non commitées, branche en retard sur
   `origin/main`, branches ou worktrees oubliés.
3. `gh pr list --state open` et `gh run list --limit 3` : un déploiement en échec est la première chose à dire.
4. Si `node_modules` manque : `npm install --legacy-peer-deps`. Sinon `npm run check` (le timeout isolé « Les bases… » se relance seul).
5. Termine par : **en cours**, **laissé en plan**, **2 ou 3 prochaines étapes** ; demande laquelle prendre.
