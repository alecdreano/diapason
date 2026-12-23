# Repartir sur une nouvelle machine

Objectif : de zéro à « je peux travailler avec Claude Code » en quelques minutes.

## 1. Outils

| Outil              | Pourquoi              | Installation (macOS)                                                                         |
| ------------------ | --------------------- | -------------------------------------------------------------------------------------------- |
| Node 22 (`.nvmrc`) | build, tests, serveur | `brew install nvm` puis `nvm install` dans le dépôt, ou `conda create -n diapason nodejs=22` |
| Git                | versions              | fourni avec Xcode CLT                                                                        |
| GitHub CLI `gh`    | PR, CI                | `brew install gh`                                                                            |
| Claude Code        | travail avec l'IA     | voir [la documentation d'installation](https://docs.claude.com/en/docs/claude-code)          |

## 2. Récupérer le code

```bash
git clone https://github.com/alecdreano/diapason.git
cd diapason
npm install --legacy-peer-deps   # le drapeau est obligatoire (TypeScript 6 / typescript-eslint)
npm run check                    # lint + typecheck + tests : tout doit être vert (un timeout isolé sur « Les bases » est connu)
npm run dev                      # http://127.0.0.1:5173
```

Sur un téléphone, ouvrir l'adresse « Network » affichée par Vite (même Wi-Fi), ou utiliser la taille mobile du navigateur intégré (390×844).

## 3. Se connecter à GitHub

```bash
gh auth login        # compte propriétaire du dépôt ; choisir HTTPS ou SSH
gh auth status
```

**Deux comptes GitHub sur la même machine** (personnel + travail) : une clé SSH par compte, et un fichier de configuration Git chargé selon le dossier.

```ini
# ~/.gitconfig
[includeIf "gitdir:~/Desktop/diapason/"]
    path = ~/.gitconfig-perso
# ~/.gitconfig-perso
[user]
    name = <nom>
    email = <e-mail du compte personnel>
[core]
    sshCommand = ssh -i ~/.ssh/id_ed25519_github_perso -o IdentitiesOnly=yes
```

Puis ajouter la clé publique au compte personnel (GitHub → Settings → SSH keys) et cloner avec `git@github.com:alecdreano/diapason.git`.
Avec `gh`, garder le bon compte actif : `gh auth switch`.

## 4. Lancer Claude Code

```bash
cd diapason
claude
```

Premier message conseillé : **`/reprise`** (état du dépôt, PR en cours, santé du code, propositions de suite). Tout le contexte du projet est dans le dépôt :
`CLAUDE.md`, `.claude/` (règles, compétences, agent, réglages) et `docs/STATUS.md`. Rien à recopier d'une machine à l'autre.

Ce qui reste **local** à chaque machine (jamais versionné) : `.claude/settings.local.json` (permissions personnelles), `.claude/worktrees/`, `node_modules/`, `dist/`,
et les mémoires personnelles de Claude Code.

## 5. Si quelque chose ne va pas

- `npm install` échoue sur les pairs de dépendances → relancer avec `--legacy-peer-deps`.
- Le serveur ne démarre pas : port occupé (`lsof -ti tcp:5173 | xargs kill`).
- Le hook de formatage ne fait rien : Node n'est pas dans le `PATH` de la session (`command -v npx`).
- Le site publié ne se met pas à jour : voir l'onglet Actions du dépôt (`.github/workflows/deploy.yml` : check + build + Pages à chaque push sur `main`).
