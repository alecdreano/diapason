# Diapason

Outils gratuits pour guitaristes débutants et intermédiaires : manche, accords, gammes, oreille, rythme, technique, morceaux.
Application web statique en français, sans compte ni backend.

```bash
npm install --legacy-peer-deps
npm run dev      # serveur de développement
npm run check    # lint + typecheck + tests
npm run build    # build de production (dist/)
```

Voir `CLAUDE.md` pour l'architecture et les conventions.

## Crédits sonores

Les sons de guitare (Feu de camp, Sérénade, Cristal, Velours) utilisent des notes de la banque FluidR3_GM (Frank Wen), licence [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), récupérées via [midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts) et découpées en une note par fichier dans `public/sounds/<son>/` (Mi2 à Mi6).
