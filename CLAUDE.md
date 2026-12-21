# Diapason — guide pour les agents IA

Application web statique d'outils pour guitaristes (niveau débutant à intermédiaire, guitare folk).
Projet personnel entre amis : **pas de backend, pas de base de données**. Interface en français.

## Commandes

```bash
npm run dev         # serveur de développement (Vite)
npm test            # tests (Vitest) — à lancer avant de conclure toute modification
npm run typecheck   # TypeScript strict
npm run lint        # ESLint (règles « React Compiler » désactivées volontairement, voir eslint.config.js)
npm run check       # lint + typecheck + tests
npm run build       # typecheck + build de production (dist/)
```

## Méthode de travail (décidée avec l'utilisateur)

- Avancer **un module à la fois**, valider chaque résultat avec l'utilisateur avant de passer au suivant.
- Expliquer toute décision structurante avant de la figer. Être force de proposition, contredire quand c'est pertinent.
- **Un module excellent plutôt que six moyens.** Pas de complexité sans justification concrète.
- Déploiement : **local uniquement pour l'instant** (pas de dépôt Git distant ni de GitHub Pages tant que non demandé).

## Architecture

```
src/theory/    Cœur musical : TypeScript pur, AUCUNE dépendance à React, au DOM ou à l'audio
src/data/      Données pédagogiques typées (doigtés d'accords, patterns…) — à venir
src/audio/     Synthèse (Karplus-Strong) et lecture ; interface unique : playNote / playChord / playSequence
src/ui/        Composants visuels partagés, sans logique musicale (Fretboard, contrôles)
src/modules/   Un dossier par outil (manche, accords, gammes…) + registry.ts (liste des outils)
src/app/       Coque : routage par « # », préférences (notation), stockage local
src/styles/    tokens.css (jetons du design system) + global.css
tests/         Tests du cœur théorique, de l'audio synthétisé et de la logique des modules
design/        Maquettes de référence (phase 2) — ne pas importer depuis src/
```

Règles :

1. **Source de vérité unique.** Toute logique musicale (notes, intervalles, gammes, accords, fréquences, positions)
   vit dans `src/theory/`. Les composants lui _demandent_ les données ; ils n'en recalculent jamais.
2. Les composants de `src/ui/` ne connaissent pas la théorie : ils dessinent des repères qu'on leur donne.
3. Les données d'accords (doigtés) sont **curées à la main** puis **vérifiées par test** contre la théorie
   (`voicingMatches` : aucune note étrangère, notes essentielles présentes ; la quinte peut manquer dans un accord de 4 notes,
   ex. Do7 x32310). `tests/chord-positions.test.ts` valide automatiquement TOUS les doigtés, pour les 12 fondamentales,
   et exige que la basse soit la fondamentale et qu'un doigt soit indiqué si et seulement si la corde est appuyée.
   Pour un nouvel accord ouvert, ajouter une entrée à `OPEN_CHORDS` ; pour une nouvelle forme mobile, une entrée à `SHAPES`.
4. Pas de bibliothèque de théorie musicale ni de bibliothèque de composants : le cœur est petit et le design est sur mesure.
5. État : état local React + contexte de préférences. Pas de gestionnaire d'état global.
6. Stockage : `localStorage` via `src/app/storage.ts` uniquement (préfixe `diapason.`).
7. Éviter les noms de fichiers qui ne diffèrent que par la casse (`quiz.ts` / `Quiz.tsx` casse le build sur macOS).

## Conventions musicales (non négociables)

- **Accordage standard** : Mi2 La2 Ré3 Sol3 Si3 Mi4. **Corde 1 = Mi aigu, corde 6 = Mi grave** (numérotation de tablature).
- Dans un doigté (`Voicing.frets`), l'ordre va de la **corde 6 à la corde 1** (lecture d'un diagramme, de gauche à droite).
  `null` = corde étouffée (non jouée) ; `0` = corde à vide. Ne jamais confondre les deux.
- Doigts de la main gauche : **1 = index, 2 = majeur, 3 = annulaire, 4 = auriculaire**. Main droite : p, i, m, a.
- Les notes sont **orthographiées** (lettre + altération) : Fa♯ ≠ Sol♭, Fa♯ majeur contient Mi♯. Utiliser `transpose` / `scaleTones`,
  jamais un tableau de 12 noms.
- Notation : Do Ré Mi (défaut) ou C D E, au choix de l'utilisateur (`usePreferences().fmt`).
- Positions : frettes 0 à 12 (zone réglable 5 / 7 / 12). La frette 12 = octave de la corde à vide.
- Fréquences : La4 = 440 Hz, tempérament égal (`midiToFrequency`).

## Design (direction « Papier », validée)

- Tout vient de `src/styles/tokens.css` ; ne pas écrire de couleur ou d'espacement « en dur ».
- Un seul accent : le vermillon. `--accent-deep` pour le texte et les fonds portant du texte (contraste 4,8:1) ; `--accent` pour grands titres et graphisme.
- Fraunces pour titres, noms de notes et d'accords ; Inter pour l'interface. Polices auto-hébergées (`@fontsource-variable`).
- Pas d'ombres portées. Rayon 6 px (cartes), forme « pilule » (boutons, chips, segments).
- États d'une note, identiques partout : `note`, `root`, `selected`, `ghost`, `hidden` (« ? »), `ok`, `ko`, `dim`.
- **Thèmes** : clair, sombre, ou réglage du système (défaut) ; choix dans Réglages > Thème (`usePreferences().theme`, `app/theme.ts`). Tous les jetons de couleur ont une valeur sombre dans `tokens.css` (`:root[data-theme='dark']`) ; `index.html` pose le thème avant l'affichage. Jamais de couleur en dur : texte sur couleur pleine = `--on-color`, manche = `--fb-*`, `--dim`. Les scènes sombres des jeux gardent leur aspect dans les deux thèmes (bloc « Scènes sombres » en fin de `global.css` : toute nouvelle scène y est ajoutée). Un test (`theme.test.ts`) vérifie les contrastes sombres.
- **Code couleur des degrés** (exigence utilisateur : identique PARTOUT) : `--deg-1` (fondamentale, orange-vermillon) à `--deg-7` dans `tokens.css`, un degré = une couleur (tierce mineure ou majeure = même bleu ; 9 = seconde, 11 = quarte, 13 = sixte, via `simpleDegree` de `src/theory`). `FretMark.degree` (Fretboard), `degrees` (ChordDiagram), classes `.dt.dN` (texte) et `<DegreeLegend>` (légende). Toute nouvelle vue de notes/accords/gammes/intervalles doit passer le degré et afficher la légende. Les tests `degree-colors.test.ts` vérifient contraste et complétude.
- Animations sobres, toujours liées à un geste ; elles s'annulent avec `prefers-reduced-motion`.
- Référence visuelle complète : `design/papier-system.html`.

## État d'avancement

- ✅ Cœur théorique + tests (`src/theory`), synthèse audio testée en justesse (±8 cents), coque d'app, design system.
- ✅ Module **Le manche** (explorateur + quiz à tirage pondéré par les erreurs) — validé par l'utilisateur.
- ✅ Module **Accords** livré et validé : 9 types (majeur, mineur, 7, maj7, m7, sus2, sus4, add9, power), formes mobiles Mi/La + ~19 accords ouverts, « ce qui change » entre deux types, doigtés vérifiés par test pour les 12 fondamentales.
- ✅ Module **Outils** : métronome (horloge audio `BeatClock` + `Metronome`, tap tempo) et accordeur (détection YIN `src/audio/pitch.ts`, micro, notes de référence).
- ✅ Module **Oreille** : Explorer (fiches `src/data/intervalLessons.ts`), S'entraîner (intervalles) et Accords (qualité), tirage pondéré par les erreurs (`src/app/adaptive.ts`, `modules/ear/earLogic.ts`). Les morceaux-repères sont cités de mémoire.
- ✅ Modules **Gammes** (boîtes calculées par `scaleBoxes`), **Tonalités + capo** (`src/theory/keys.ts` ; l'outil `modules/keys/KeysTool.tsx` est une section du module Accords, après Explorateur et Galerie ; l'ancienne adresse `#/tonalites` ouvre cette section), **Rythme** (`data/strumPatterns.ts`, lecture sur l'horloge audio), **Technique** (changements d'accords guidés + défi 1 min, arpèges `data/fingerPatterns.ts`, lire diagrammes/tablatures) — livrés, en attente de validation.
- ✅ PWA hors-ligne : `public/sw.js` (réseau d'abord pour la page, cache d'abord pour les ressources), manifeste, icône SVG ; enregistrée seulement en production.
- ⚠️ Jamais vérifié à l'oreille / avec un micro réel : sons, accordeur, métronome (testés en logique et à l'écran seulement).
- ✅ Contenu élargi : types d'accords (diminué, demi-diminué, sixte, mineur sixte, neuvième, 7sus4) vérifiés pour les 12 fondamentales ; modes et mineure harmonique dans Gammes (boîtes voisines en filigrane) ; shuffle et triolets dans Rythme ; **accordages alternatifs** dans Le manche et Accords (préférence `tuning` dans `usePreferences()`, doigtés calculés par `theory/voicings.ts` hors accordage standard).
- ✅ Solidité : ESLint (`npm run lint`) + Prettier (`npm run format`), `npm run check` = lint + typecheck + tests ; tests de composants (jsdom, `tests/components.test.tsx`) ; manche accessible au clavier (flèches, Entrée/Espace) ; page « introuvable » ; icônes PNG (192, 512, maskable, apple-touch).
- ✅ Module **Les bases** (`src/modules/learn/`, routes `/bases` puis `/bases/<cours>`, premier outil) : accueil par thèmes (Lire et comprendre / Bien jouer / Le matériel et la pratique) + « Par où commencer ? » (`STARTER_PATH`), 19 cours déclarés dans `learn/catalog.ts` (un `CourseDef` par fichier `*Course.tsx`, leçons `Lesson[]`, progression sauvegardée sous `learn.<id>`). Blocs partagés dans `learn/blocks.tsx` (`ChordFigure`, `TabPlayer`, `RhythmPlayer`, `Figure`, `VideoLinks`, `SymbolTable`, `Callout`) ; schémas SVG dans `learn/figures/` ; données testées dans `data/course*.ts` (accords, tablatures `tablature.ts`/`scheduleTab`, rythme, intervalles, cordes, enregistrement…). Règles : aucune URL de vidéo inventée (`VideoLinks` = recherches YouTube), contenu de matériel « indicatif » à relire, exemples musicaux originaux ou domaine public. Les numéros « Outil NN » viennent de `toolNumber()` (registry).
- ✅ **Bouton d'écoute à bascule partout** : `src/ui/PlayButton.tsx` + `audio/usePlayToggle.ts` ; le moteur (`audio/engine.ts`) suit les sources actives (`stopAll`, `onStopAll`, `remainingMs`). Un second clic coupe, un nouveau clic repart de zéro ; toute nouvelle écoute coupe la précédente. Les clics isolés (note du manche, corde d'un diagramme) restent de simples déclencheurs courts.
- ✅ **Sélecteur de fondamentale uniforme** : `modules/shared/RootPicker` (note + ♭♮♯) dans Accords, Tonalités, Gammes, Le manche, Oreille (découvrir).
- ✅ **Tonalités et capo** est une section du module Accords (`modules/keys/KeysTool.tsx`), plus un outil à part (`#/tonalites` y renvoie).
- ⚠️ Jamais vérifié à l'oreille / avec un micro réel : sons, accordeur, métronome, rendus des techniques de tablature (testés en logique et à l'écran seulement).
- ✅ **Trois niveaux** (Réglages > Niveau, `usePreferences().level`, remplace l'ancien « mode expert » ; migration : `expert` = vrai → avancé, sinon intermédiaire ; défaut **intermédiaire**) : `src/data/levels.ts` est la source de vérité (`Level` 1 débutant / 2 intermédiaire / 3 avancé, `SCALE_LEVEL`, `CHORD_LEVEL`, `forLevel`). Un contenu est visible si son niveau ≤ celui de l'utilisateur. Débutant : accords majeur/mineur/7/power, gammes pentatoniques + majeure + mineure naturelle, rythmiques et arpèges de niveau 1, progressions de niveau 1, intervalles courants. Intermédiaire : + maj7, m7, sus2, sus4, add9, blues, niveau 2. Avancé : tout (autres accords, modes, mineure harmonique, septièmes des tonalités, niveau 3, accords de jazz). Tout nouveau contenu gradué doit déclarer son niveau (`level`) et passer par `forLevel` ; ne jamais re-tester un booléen « expert ».
- ✅ **Accueil refondu** (`src/app/Home.tsx`) : accordeur et métronome compacts (`modules/home/MiniTuner.tsx`, `MiniMetronome.tsx` ; mêmes clés de stockage que la page Outils : `tools.tuner`, `tools.metronome`), puis 3 jeux d'oreille (`modules/home/games/` : `RecognizeGame` intervalles/gammes/accords/degrés, `PitchMatchGame` retrouver la hauteur, `TempoGame` le bon tempo ; un fichier de logique pure `*Logic.ts` testé par jeu, CSS propre préfixé `g-<nom>-`). `GamesSection` charge les jeux à la demande via `import.meta.glob`.
- ✅ **Plus de module Outils** (supprimé) : accordeur et métronome vivent uniquement sur l'accueil (`MiniTuner`, `MiniMetronome`). `modules/tools/` ne garde que les briques partagées de l'accordeur (`Dial`, `VibratingString`, `useMicrophonePitch`). Les cours de Les bases renvoient vers l'accueil.
- ✅ **Technique** : une seule page (puces : 12 techniques + « Changements d'accords » ; les arpèges sont sous Fingerstyle). ~150 exercices dans `src/data/exercises/` (types, `validateExercise`, tests `tests/exercises*.test.ts`), carte d'exercice avec tablature jouable, tempo, clic, répétitions, meilleur tempo sauvegardé (`technique.best.<id>`). Adresses `#/technique/<technique>` ; `#/bases/techniques/<leçon>` ouvre la leçon.
- ✅ **Pastille de son** (`app/SoundIndicator.tsx`) : visible dès que du son joue (`isSounding`, `onActivity`, `setBusy` dans `audio/engine.ts`), un clic coupe tout (`stopAll`, les métronomes aussi via `onHalt`). Tout nouveau son de longue durée doit se déclarer (`setBusy`) ou passer par `track`.
- ✅ **Photos** libres (Wikimedia Commons) dans `public/photos/`, crédits dans `src/data/photos.ts`, bloc `Photo`/`Photos` (`learn/blocks.tsx`) : le crédit est obligatoire (CC BY / CC BY-SA).
- Vocabulaire commun : sections **Explorer** / **S'entraîner** ; « Justes » et « Série » pour les scores ; « Fondamentale » (accords, gammes), « Tonalité ».
- ✅ **Accordeur** (`modules/home/MiniTuner.tsx`, `TuningPicker.tsx`, `tuner.css`) : accordages de l'accordeur **6 ou 7 cordes** dans `theory/tuner.ts` (`TUNER_PRESETS_6/_7`, hauteurs MIDI du grave à l'aigu, indépendants du `Tuning` du manche qui reste à 6 cordes). Pas de « demi-ton plus bas » ni « Ré standard » : on **transpose** n'importe quel préréglage (`shift`, bornes `shiftRange`, ±12 demi-tons). Mode **Personnalisé** : une note par corde, 6 ou 7 cordes, bémols/dièses. Feuille mobile des modales : poignée + glisser vers le bas (`ui/Modal.tsx`, `ui/modal.css`), plus de bandeau de fermeture en bas. Sélecteur = écran qui remplace l'accordeur dans la fenêtre (plus de menu flottant). **Un seul écran** (plus de modes « note de référence / micro ») : cadran, cordes qui s'étirent sur la hauteur, bouton micro + « son continu » en bas ; toucher une corde coupe le micro. **Jauge animée** `modules/home/TunerGauge.tsx` : arc rempli depuis le centre + point lumineux portés par un ressort (rAF, sans re-rendu), vermillon → vert selon l'écart, anneau d'« accroche » quand c'est juste **et tenu 0,8 s** (`useHold` dans `MiniTuner` : « Tiens la note… » pendant l'attente, aiguille neutre), ondes d'attente, halo vert ; pas de bouton pour éteindre le micro (il s'arrête en quittant l'accordeur). Pour tester sans micro : remplacer `navigator.mediaDevices.getUserMedia` par un flux d'oscillateur dans la console. Sauvegarde `tools.tuner` `{tuning, shift, custom, flat}` (anciens ids `halfDown`/`dStandard`/`dropC` migrés par `loadTunerSaved`). Fenêtre `Modal size="sm"` (contenu centré). ⚠️ Détection au micro des cordes 7 (≈ 41 Hz) non vérifiée avec un vrai micro.
- ✅ **Métronome** (`modules/home/MiniMetronome.tsx`, `metro.css`, classes `mt-*`) refait sur les mêmes principes que l'accordeur : fenêtre `size="sm"` (feuille plein écran sur téléphone), un seul écran, positions fixes (rien ne bouge quand l'état change), commandes au pouce (Tap tempo + Démarrer en bas), style neutre (l'accent ne sert qu'au premier temps). **Une seule animation : le balancier** (`transition` CSS de durée = 1 temps, courbe sinus, il atteint une extrémité au moment du clic ; le poids coulisse selon le BPM) + repères de mesure. Le grand nombre est un `<input>` : sa règle doit rester plus spécifique que la règle globale « champs tactiles 16 px » (`global.css`). **Écran de base minimal** (pastille `4/4 ⌄` en haut, grand tempo sans « BPM », −5/+5, Tap tempo, Démarrer) et **réglages détaillés** dans un écran qui le remplace (`MetronomeSettings.tsx`, comme le choix d'accordage ; le métronome continue de tourner pendant qu'on règle) : signatures (préréglages 2/4…12/8 + temps 1-12 et note qui bat noire/croche ; le tempo compte cette note), accents par temps (fort/moyen/faible/muet, groupes par défaut dans `audio/signatures.ts`), subdivision, timbre du clic (classique/doux/bois/charleston, `audio/engine.ts`), volume, accélération progressive (`trainedBpm`). Le tempo se règle aussi en **faisant glisser le poids du balancier** (`pendulum.ts`) ou en tapant le nombre. Réglages sauvegardés par `normalizeSettings` (`metroSettings.ts`, migre l'ancien format). Moteur : `MetronomeConfig` gagne `accents?` et `timbre?` (rétrocompatible). Pas encore : décompte, mesures muettes (« gap click »).
- ⏸️ Accordages alternatifs dans Le manche / Accords : mis de côté (UI retirée, `usePreferences().tuning` toujours standard ; `theory/voicings.ts` et `modules/chords/TunedChords.tsx` conservés, non branchés).
- ⏳ Non fait : version mobile, accordages alternatifs dans Gammes/Tonalités, doigtés curés à la main hors accordage standard.

- ✅ Accueil : les tuiles d'**outils** n'ont plus de description (`bare` dans `Home.tsx`), celles des jeux d'oreille et d'entraînement la gardent.
- ✅ **Accueil en cartes + fenêtres** (`src/app/Home.tsx`, `ui/Modal.tsx` sur `<dialog>`) : Outils (accordeur, métronome, dictionnaires d'accords et de gammes : `modules/home/tools/`) et « Travaille ton oreille » (3 jeux, `modules/home/games.tsx`).
- ✅ **Oreille** refondue en parcours (`#/oreille/<intervalles|accords|gammes|progressions|melodie|hauteur|tempo>`), jeux réutilisés (`RecognizeGame focus`), dictée mélodique (`ear/melodyLogic.ts`).
- ✅ **Les bases** renvoient vers les modules (`learn/links.ts`, bloc `GoTo`). 
- ✅ **Les morceaux** (`/morceaux`, `src/data/songs.ts`, `src/modules/songs/`) : 13 titres cultes de niveau 1 à 3, grilles d'accords seules (jamais de paroles ni de riffs note à note), « une mesure par accord » sauf mention, degrés calculés par `chordRoman`, capo et transposition. Chaque grille est vérifiée par test (doigtés, accords hors tonalité déclarés en `exceptions`). **Tempos et durées d'accords à faire relire par un guitariste.** (Une première version du module avait été supprimée : l'utilisateur la voulait recentrée sur des classiques que tout le monde apprend.)
- ✅ Accords / S'entraîner : grilles = vraies progressions de 4 accords dans une tonalité (`chords/practice.ts`).

## Ajouter un module

1. Définir objectif, contenu pédagogique et interactions ; les présenter à l'utilisateur.
2. Étendre `src/theory/` d'abord (avec tests), puis les données, puis l'interface.
3. Créer `src/modules/<nom>/`, passer `ready: true` dans `registry.ts`, ajouter la route dans `App.tsx`.
4. Vérifier : `npm test`, `npm run typecheck`, `npm run build`, puis test réel dans le navigateur (son compris).

- TypeScript est en 6.x (et non 7) car typescript-eslint ne supporte pas encore TS 7. Les installs se font avec `--legacy-peer-deps`.
- Les tests de composants utilisent `// @vitest-environment jsdom` en tête de fichier et un localStorage en mémoire.
- ✅ **Sons de guitare** (`audio/voice.ts`, choix dans Réglages > « Son de guitare », mémorisé sous `voice`) : 4 sons **uniquement enregistrés** (plus aucune synthèse), notes MIDI 40–88 de FluidR3_GM (CC BY 3.0, crédit dans le menu et le README) dans `public/sounds/<id>/<midi>.mp3` : `steel` « Feu de camp » (défaut), `nylon` « Sérénade », `clean` « Cristal », `jazz` « Velours ». `audio/engine.ts` télécharge le son courant dès le démarrage (`prefetchVoice`), charge un son à la demande (`loadVoice`) et **fait attendre** toute note demandée avant la fin du chargement (jamais un autre son à sa place) ; `stopAll` annule les notes en attente ; une note hors Mi2–Mi6 est transposée depuis la plus proche. Le menu affiche « Chargement… » + un indicateur sur la carte du son. Le générateur Karplus-Strong ne sert plus qu'aux tests (`tests/helpers/karplus.ts`). Jamais écouté par Claude : « Feu de camp » validé à l'oreille par l'utilisateur, les 3 autres à valider.
- ✅ **Localisation FR/EN** (Réglages > Langue, défaut français, clé `locale`) : `src/i18n/` (`useI18n()` → `t`/`tp`/`tr`/`l`, `L10n {fr,en}`, `names.ts` pour accords/gammes/intervalles). Dictionnaires `src/i18n/{fr,en}/<zone>.ts` (clé = `<zone>.<clé>`, mêmes clés des deux côtés, vérifié par `tests/i18n.test.ts`) ; contenus volumineux : champ `en` / fichiers `*.en.tsx` / `data/exercises/en/`, `data/songsEn.ts`. La notation (Do Ré Mi / C D E) suit la langue tant qu'elle n'a pas été choisie. Tout nouveau texte visible doit exister dans les deux langues ; les routes et clés de stockage restent françaises. Traductions anglaises (termes de métier) à faire relire ; consignes dans `I18N_BRIEF.md` / `I18N_LEARN_API.md`.
- ✅ **Mobile / PWA** (`MOBILE_BRIEF.md`) : navigation en onglets défilants sous 860 px, Réglages et fenêtres en feuilles, zones sûres (`--safe-*`), cibles ≥ 44 px (`src/ui/ui-mobile.css`), manche défilant avec bords estompés, `public/sw.js` + `sw-lib.js` (coque pré-cachée, sons mis en cache à la demande, `offline.html`, mise à jour par `UpdateToast`), invitation à installer (`InstallInvite`). ⚠️ Jamais testé sur un vrai téléphone ni hors-ligne en production.
- ✅ **Mobile : manche vertical** (`Fretboard`, ≤ 640 px : cordes 6→1 de gauche à droite, frettes vers le bas, plus de défilement latéral) ; toute grille à une colonne s'écrit `minmax(0, 1fr)` (sinon un contenu large dézoome la page sur mobile). **Installation PWA** : `app/install.tsx` (état), `pwa.ts` (`detectPlatform`, `inviteDue`, rappels 3/14/60 jours), `InstallInvite` (toast, mobile seulement, après 2 visites ou 45 s), Réglages > « Installer l'application » (gestes par appareil, `InstallSection`). Détection : mode installé, `appinstalled`, `getInstalledRelatedApps` ; iOS ne permet pas de savoir (rappel rare + « Je l'ai déjà installée »).
- ✅ **Niveaux dans Technique et Oreille** : `TechniqueInfo.level`, `techniquesFor/exercisesAt` (débutant : 3 techniques, 12 exercices ; intermédiaire : 7, 58 ; avancé : tout), `EarCourse.level`/`coursesFor` (débutant : intervalles, accords, hauteur), mélodie limitée au niveau, explorateur d'intervalles filtré. **Écoute des exemples d'intervalles** (`SongExample.phrase` pour les seuls airs du domaine public, sinon les deux notes de l'intervalle ; `exampleNotes`, `playExample`).
- ✅ **Backing track** (accueil, niveau avancé seulement, tuile ajoutée dans `ADVANCED_TOOLS` de `Home.tsx`) : `data/backing.ts` (styles blues/rock/bossa/jazz/funk/ballade/drone en motifs de 12 ou 16 pas par mesure, 12 grilles en demi-tons depuis la tonalité, `resolveGrid`, basse et voicings clavier), `audio/backing.ts` (lecteur par anticipation, batterie/basse/clavier **synthétisés** doux, pas de guitare : choix de l'utilisateur ; tempo, grille, style et mixage changent en direct), `modules/home/tools/BackingTrack.tsx` (11 styles, 24 grilles ; chaque grille déclare les `styles` pour lesquels elle sonne juste, `gridsFor(style, mode)` filtre ; entonnoir style → tonalité → grille → « Prêt ? » avec gammes conseillées `GRID_SCALES` → lecture : accord géant animé + grille qui défile ; retour possible à tout moment, Arrêter revient à « Prêt ? »), dictionnaire `backing`. Réglages sauvegardés sous `backing`. ⚠️ Jamais écouté par Claude : timbres à valider à l'oreille. Suite prévue : conseils de gamme par grille (couleurs de degrés + manche), éditeur de grille perso (sauvegarde locale/lien), éventuel module Improvisation dédié.
- ✅ **Parcours d'accueil** (`app/Onboarding.tsx`, logique `app/firstVisit.ts`) : à la toute première visite, fenêtre en 4 étapes (langue → thème → son de guitare → niveau → fin), « Passer » possible ; clés `onboarded` / `onboarding.pending` ; les utilisateurs qui avaient déjà réglé l'app (locale/theme/voice/level/notation) ne le voient pas. Tout reste modifiable dans Réglages. Les tests de composants posent `diapason.onboarded` dans `beforeEach`.
- ✅ **Module Oreille supprimé → module Intervalles** (`#/intervalles`, `modules/ear/IntervalsModule.tsx` : Explorer + S'entraîner ; le dossier `modules/ear/` garde la logique d'oreille partagée avec les jeux de l'accueil). Les anciennes adresses `#/oreille…` redirigent vers `#/intervalles`. Les autres entraînements (Reconnaître, hauteur, tempo, **dictée mélodique** déplacée à l'accueil) vivent dans « Travaille ton oreille ». Les renvois `GoTo` `ear-*` des cours pointent vers `/intervalles` ou l'accueil.

- ✅ **Manche glissant + positions de gammes** : le manche (24 frettes, `NECK_FRETS`) s'affiche par fenêtre de 12 (`VIEW_FRETS`, `Fretboard.minFret/maxFret`) qu'on déplace **uniquement en tirant le manche** (clic maintenu / doigt, prop `onPan`, `ui/neckWindow.ts`) — pas de boutons ni de jauge. Gammes : « Position 1…N » (`theory/scales.ts` `scalePositions` : schéma qui part du degré k sur le Mi grave, répété à +12 frettes) + « Toutes » ; toute la gamme est affichée partout, la position choisie en couleur, le reste en filigrane. Le manche (Explorer/Quiz) : plus de zones 0–7/0–12, même fenêtre glissante, plus de liste de positions ni de légende sous le manche. Mélodies d'exemple des intervalles revérifiées sur des transcriptions (Greensleeves, Saints, Beethoven 5 corrigés).

- ✅ **Paramètres repliés (`ui/ParamPill`, `modules/shared/RootPill`)** : partout, un paramètre = une pastille « Étiquette · valeur ▾ » qui ouvre le choix (petite fenêtre sur ordinateur, feuille en bas ≤ 640 px) ; `ChipGroup`/`Segmented`/`MultiChips` acceptent `pill`. Seuls les sélecteurs de section (Explorer/Galerie…) et les réponses des jeux restent à plat. Tests : `openPill` (`tests/helpers/pills.ts`).
- ✅ **Volet « Travaille ton jeu » sur l'accueil** (`modules/home/play.tsx`, adresses `#/jouer/<id>[/<technique>]`) : exercices de technique (entonnoir technique → exercices), changements d'accords, arpèges, rythmique, accords à jouer (ex-S'entraîner Accords), quiz du manche. **Les modules Technique et Rythme n'existent plus** (`/technique`, `/rythme` redirigent) ; Accords et Le manche n'ont plus de section S'entraîner.

- ✅ **Technique restaurée** (`#/technique[/<technique|changes|strumming|fingerpicking>]`, `modules/technique/TechniqueModule.tsx`) : sections Exercices (bibliothèque, ~150), Changements d'accords, Strumming (ex-module Rythme, `/rythme` redirige) et Arpèges. Accueil « Travaille ton jeu » = Accords à jouer, Quiz du manche, **Improvise** (Backing track, niveau avancé seulement). Ordre du menu : Les bases, Accords, Gammes, Intervalles, Le manche, Technique, Morceaux (`registry.ts`). Les lignes ci-dessus sur « Technique et Rythme supprimés » sont obsolètes.

- ✅ Intervalles : Explorer seulement (l'entraînement est sur l'accueil, « Reconnaître ») ; manche glissant comme Gammes et Le manche. Réglages compacts (icônes, listes déroulantes ; section Installer repliée).

- ✅ **Technique = une seule liste** (`modules/technique/ExerciseLibrary.tsx`, pastille « Technique à travailler ») : les 12 techniques + **Strumming** + **Arpèges** (fingerpicking) ; ces deux dernières utilisent des cartes de motifs au même format que les exercices (`PatternCards.tsx`, lecteur `usePatternPlayer.ts` sur l'horloge audio, tempo départ/objectif par niveau, meilleur tempo `technique.best.strum.<id>` / `technique.best.finger.<id>`). Plus de module Rythme ni de FingerpickingTool. **Changements d'accords** = section d'Accords (`/accords/changements`, `ChangesTool`) ; `/technique/changes` et `/rythme` redirigent.

- ✅ **Culture guitariste** (dernier groupe de Les bases, `learn/{Legends,Director,Channels}Course.tsx`, rendu par `CultureBlocks.tsx`) : 18 légendes + « La sélection du directeur » (11 artistes choisis par l'utilisateur) dans `src/data/culture.ts` (fiches FR/EN : histoire, titres, apport, conseil), 6 groupes de chaînes YouTube dans `src/data/channels.ts` (liens de chaînes ; seuls les @pseudo confirmés, sinon identifiant de chaîne ou ancienne adresse). Test `tests/culture.test.ts`. Règles : faits vérifiables, jamais de paroles ni de riffs ; titres non vérifiés écartés (André Nieri, Mateus Asato : pas de titres). « Ocean » (John Butler) : open C, guitare à cordes doublées, capo 4 d'après plusieurs sources. **À relire par l'utilisateur** : dates, matériel, handles YouTube (non ouverts directement : YouTube bloque les robots).
- ✅ Schéma de la prise du médiator refait (positions + angles, `PickGripFront`) ; cases de rythme des cours : classe `.rbeat` (l'ancienne `.beat` du métronome les déformait).
- ✅ **Photos des guitaristes** (`public/photos/g-<id>.jpg`, entrées `g-<id>` de `src/data/photos.ts`, affichées en tête de fiche par `CultureBlocks`) : 25 portraits libres (Wikimedia Commons, CC BY / CC BY-SA / CC0 / domaine public ; crédit affiché). Pas de photo libre trouvée pour Robert Johnson (droits contestés), Alan Gogoll, Mateus Asato, Pierre Danel : leurs fiches s'affichent sans photo. Ne jamais ajouter une photo sans licence libre vérifiée.
