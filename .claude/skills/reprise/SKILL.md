---
name: reprise
description: Reprendre le travail sur Diapason dans une nouvelle discussion ou sur une nouvelle machine : tour d'horizon du dépôt (état, branches, PR, santé du code) puis proposition de la suite. À utiliser au début d'une session, ou quand on dit « où en est-on ? », « reprends le projet ».
disable-model-invocation: true
---

Fais le tour d'horizon du projet, **sans rien modifier**, puis résume en moins de 15 lignes :

1. Lis `CLAUDE.md` (déjà chargé) et `docs/STATUS.md` : repère les sections ⚠️ (réserves, jamais vérifié) et ⏳ (pas fait).
2. État du dépôt : `git fetch --prune`, `git status --short`, `git branch -vv`, `git log --oneline -15`, `git worktree list`.
   Signale une branche en retard sur `origin/main`, des modifications non commitées, des worktrees oubliés dans `.claude/worktrees/`.
3. PR et CI : `gh pr list --state open` puis `gh run list --limit 3` (si `gh` n'est pas connecté, dis-le et renvoie à `docs/NEW_MACHINE.md`).
4. Santé du code : si `node_modules` manque, propose `npm install --legacy-peer-deps` ; sinon lance `npm run check` et rapporte le résultat
   (l'échec isolé « Les bases… » est un timeout connu : le relancer seul).
5. Termine par : **ce qui est en cours**, **ce qui a été laissé en plan** (d'après STATUS.md et l'historique), et **2 ou 3 prochaines étapes possibles**,
   en demandant laquelle prendre. N'entame rien sans réponse.
