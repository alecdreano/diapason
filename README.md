# Diapason

Outils gratuits pour guitaristes débutants et intermédiaires : manche, accords, gammes, intervalles, technique, morceaux, accordeur, métronome et jeux d'oreille.
Application web statique (React + Vite + TypeScript), en français et en anglais, sans compte ni backend. Installable (PWA) et utilisable hors-ligne.

## Démarrer

```bash
npm install --legacy-peer-deps   # le drapeau est obligatoire
npm run dev                      # serveur de développement
npm run check                    # lint + typecheck + tests
npm run build                    # build de production (dist/)
```

Node 22 (`.nvmrc`). Chaque push sur `main` déclenche le déploiement GitHub Pages (`.github/workflows/deploy.yml`) : on travaille par branches et pull requests.

## S'y retrouver

| Dossier                  | Contenu                                                                        |
| ------------------------ | ------------------------------------------------------------------------------ |
| `src/theory/`            | cœur musical en TypeScript pur (notes, intervalles, gammes, accords, doigtés)  |
| `src/data/`              | contenus pédagogiques typés (accords, exercices, cours, morceaux)              |
| `src/audio/`             | moteur sonore, métronome, détection de hauteur                                 |
| `src/modules/`           | un dossier par module + l'accueil (outils et jeux)                             |
| `src/ui/`, `src/styles/` | composants partagés et design system « Papier »                                |
| `docs/`                  | état du projet (`STATUS.md`), reprise sur une autre machine, guide Claude Code |

## Reprendre le projet (autre machine, nouvelle discussion avec une IA)

1. `docs/NEW_MACHINE.md` : installer les outils, cloner, se connecter à GitHub.
2. Ouvrir [Claude Code](https://docs.claude.com/en/docs/claude-code) dans le dossier et taper **`/reprise`**. Le contexte (conventions, règles, compétences, état des modules) est dans le dépôt :
   `CLAUDE.md`, `.claude/`, `docs/STATUS.md`. Voir `docs/CLAUDE_CODE.md`.

## Crédits photos

Les photos (Wikimedia Commons, et une de Flickr pour les mécaniques bloquantes) sont décrites avec auteur, licence et source dans `src/data/photos.ts`. Celles de « Changer ses cordes » s'affichent sans légende ; leur crédit est dans Réglages > Crédits photos.

## Crédits sonores

Les sons de guitare (Feu de camp, Sérénade, Velours) utilisent des notes de la banque FluidR3_GM (Frank Wen), licence [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), récupérées via [midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts) et découpées en une note par fichier dans `public/sounds/<son>/` (Mi2 à Mi6).

Le **Piano** par défaut (Salamander Grand Piano, Yamaha C5, par Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), via [tonejs/audio](https://github.com/tonejs/audio)) et le piano **Salon** d'Alex's mode (Headroom Piano, Yamaha C3, par Bengt Nilsson, micros rapprochés, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), mis en SFZ par kinwie, [sfzinstruments](https://github.com/sfzinstruments/BengtNilsson.HeadroomPiano)) sont rééchantillonnés en une note par fichier (Mi2 à Mi6) dans `public/sounds/concert/` et `public/sounds/salon/`.

Les instruments du backing track sont enregistrés et libres (sources vérifiées dans chaque dépôt) : batterie [Virtuosity Drums](https://github.com/sfzinstruments/virtuosity_drums), claquements de mains [body_percussion](https://github.com/sfzinstruments/body_percussion), contrebasse [dsmolken.double-bass](https://github.com/sfzinstruments/dsmolken.double-bass), basses [Karoryfer Sneaky Bass](https://github.com/sfzinstruments/karoryfer.sneakybass) et [Karoryfer Black And Blue Basses](https://github.com/sfzinstruments/karoryfer.black-and-blue-basses) (tous CC0) ; Rhodes [jRhodes3d](https://github.com/sfzinstruments/jlearman.jRhodes3d) de Jeffrey Learman ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) ; shaker [Dim Cabasa](https://github.com/sfzinstruments/kinwie.dim-cabasa) de kinwie ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) ; Wurlitzer EP200 et Pianet T de [Greg Sullivan](https://github.com/sfzinstruments/GregSullivan.E-Pianos) ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)). Reconstruits par `scripts/build-backing-samples.py`. L'orgue et la nappe sont synthétisés (`src/audio/synth.ts`). Les crédits s'affichent aussi dans l'outil Improvise (étape « Prêt ? »).
