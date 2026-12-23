# Les bases (learn) — comment localiser un cours (agents B, C, D)

Tout est déjà en place et **rétro-compatible** : vos fichiers compilent tels quels (FR inchangé). Seul l'anglais reste à ajouter.

## 1. Titre / objectif des leçons et du cours

`src/modules/learn/Course.tsx` : `Lesson` et `CourseDef` gardent `title`, `goal`, `blurb` en **français** (le rendu FR et les tests en dépendent) et reçoivent un champ **`en`** :

```ts
{
  id: 'diagram',
  title: 'Le diagramme d’accord',            // FR, inchangé
  goal: 'Savoir ce que …',                    // FR, inchangé
  en: { title: 'The chord diagram', goal: 'Know what a diagram shows and read it left to right.' },
  body: <DiagramLesson />,
}
```

- Cours : titre et résumé anglais des 19 cours sont **déjà faits** dans `catalog.ts` (`COURSE_EN`) : ne pas les ajouter dans vos fichiers de cours.
- Chaque leçon doit avoir `en` (je ajouterai un test qui l'exige une fois tout migré).
- Dans l'UI, ne lisez jamais `lesson.title` directement : `lessonTitle(l, locale)`, `lessonGoal(l, locale)`, `courseTitle(c, locale)`, `courseBlurb(c, locale)` (exportés par `Course.tsx`).

## 2. Corps des leçons : un composant par leçon

`body` reste un `ReactNode` ; pour utiliser `useI18n()` (hooks), mettez le contenu dans un **composant** et passez son élément :

```tsx
function DiagramLesson() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{tr('learn-chord.diagram.intro')}</p>
      <ChordFigure id="G" caption={t('learn-chord.diagram.cap-g')} />
    </>
  );
}
… body: <DiagramLesson />,
```

- Dictionnaires : `src/i18n/fr/<zone>.ts` et `src/i18n/en/<zone>.ts`, mêmes clés. Zones : A = `learn-chord`, `learn-tab`, `learn-rhythm`, `learn-interval` ; B/C/D : vos propres préfixes (un fichier par cours : `learn-notes`, `learn-harmony`…). Le fichier `learn.ts` (clés `learn.*`) est à moi : n'y écrivez pas.
- Texte riche (gras, italique, `<code>`, variables React comme `{chord: <ChordName/>}`) : `tr()`. Tableaux de `SymbolTable` : passez `head={[t(…), t(…), t(…)]}` et les cellules via `t`/`tr`.
- Les test existants rendent `l.body` dans un `PreferencesProvider` : un élément `<MaLecon />` marche (le `PreferencesProvider` fournit la langue).
- Pour un texte FR **identique à l'existant**, copiez-le caractère pour caractère dans le dictionnaire FR (apostrophes `’`, insécables).

### Variante plus simple : corps anglais en JSX (`en.body`)

Au lieu de dictionnaires, une leçon peut porter son corps anglais directement : `en: { title, goal, body: <>…JSX anglais…</> }`. En anglais, `Course` affiche `lesson.en.body` (sinon `body`). Le corps français reste intact (donc FR strictement identique). Les `ariaLabel`/`caption` des blocs sont alors passés en anglais dans ce JSX. Pratique pour de longs cours ; les composants `blocks` se localisent seuls. (L'agent A utilise cette variante, dans des fichiers `<Cours>.en.tsx`.)

## 3. Blocs partagés (`blocks.tsx`) — déjà localisés

Ils lisent la langue eux-mêmes ; vous ne passez que vos textes (déjà traduits via `t`/`tr`) :

- `ChordFigure` (aria + « Écouter » localisés ; `caption`, `title` : à vous), `TabPlayer` / `RhythmPlayer` (`ariaLabel`, `caption` : à vous ; « Écouter » et « BPM » localisés), `Figure` (`caption`), `Callout` (`title`).
- `SymbolTable` : `head` par défaut localisé (Symbol / Name / What it means) ; sinon passez-le traduit.
- `VideoLinks` : titre par défaut et note localisés ; **`items={[{ label, query }]}` : `label` ET `query` traduits** (mots-clés de recherche en anglais pour l'anglais, ex. `l({ fr: 'tenir un médiator', en: 'how to hold a guitar pick' })`).
- `GoTo` : « S'exercer » (lead par défaut) et libellés de cibles localisés (`goLabel`) ; `children` (note) à traduire par vous.
- `Photo` / `Photos` : alt, licence et crédit sont déjà localisés (`PHOTOS` est bilingue) ; `caption` à vous.

## 4. Figures SVG (`modules/learn/figures/*.tsx`)

Tout `aria-label`, `<title>`, `<text>` doit passer par `useI18n()` (convertir la figure en composant qui appelle le hook si nécessaire).

## 5. Données `src/data/course*.ts`

Si une donnée contient du texte (libellés, noms), rendez-la bilingue avec `L10n` (`{ fr, en }`) et lisez avec `l()`. Ne cassez pas les tests de données existants (les ids ne changent pas).

## 6. Ce que je (agent A) ne touche pas

Vos fichiers `*Course.tsx` / figures / `data/course*.ts` des cours B, C, D. À noter : `SongPage.tsx` (autre zone) affiche `course.title` ; il devrait utiliser `courseTitle(course, locale)`.
