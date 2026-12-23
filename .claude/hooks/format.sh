#!/bin/sh
# Après chaque édition d'un fichier du projet : le formater avec Prettier (ce fichier seulement, jamais tout le dépôt).
# Silencieux et sans effet si Node n'est pas dans le PATH ou si le fichier n'est pas formatable.
file=$(sed -n 's/.*"file_path"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -n 1)
[ -n "$file" ] && [ -f "$file" ] || exit 0
case "$file" in
  *.ts | *.tsx | *.css | *.json | *.md) ;;
  *) exit 0 ;;
esac
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
case "${file#"$root"/}" in
  node_modules/* | dist/* | public/* | design/* | .claude/worktrees/*) exit 0 ;;
esac
cd "$root" 2>/dev/null || exit 0
command -v npx >/dev/null 2>&1 || exit 0
npx --no-install prettier --write --log-level silent "$file" >/dev/null 2>&1
exit 0
