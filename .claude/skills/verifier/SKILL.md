---
name: verifier
description: Vérifier une modification de Diapason avant de conclure : npm run check, build si nécessaire, puis contrôle à l'écran en mobile et sur ordinateur. À utiliser après toute modification de code ou d'interface.
---

1. `npm run check` (lint + typecheck + tests). Si un test échoue, le relancer **seul** : « Les bases : l'accueil liste tous les cours… » est un timeout connu
   sous charge ; tout autre échec est une vraie régression à corriger.
2. Si la modification touche le routage, l'audio, le PWA ou les imports dynamiques : `npm run build`.
3. Formatage : seulement les fichiers modifiés (`npx prettier --check <fichiers>`) ; jamais `prettier --write .`.
4. **Vérification à l'écran** : serveur `npm run dev`, navigateur intégré, **taille réglée avant d'ouvrir une fenêtre** (390×844 puis ordinateur), thèmes clair
   et sombre si du CSS a changé. Parcourir le geste complet (ouvrir, jouer, répondre, réglages, retour) ; surveiller la console.
   Les captures d'écran peuvent avoir un cycle de retard : attendre une seconde avant de capturer.
5. Rapporter franchement : ce qui est vérifié, ce qui ne l'est pas (sons à l'oreille, micro, vrai téléphone, hors-ligne), et les échecs avec leur sortie.
6. Si le comportement d'un module a changé, mettre à jour sa ligne dans `docs/STATUS.md`.
