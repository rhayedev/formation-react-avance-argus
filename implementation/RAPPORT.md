# Rapport de vérification de la formation React Avancé (projet Argus)

Parcours d'un stagiaire qui fait tous les TP dans un seul projet (`implementation/argus`), du TP1a au TP8.
Implémentation à l'aveugle : chaque jour est fait avec la fiche TP, le cours complet et le README du starter,
puis comparé à la correction du jour.

Environnement : macOS, Node 24.18.0, npm, dépendances verrouillées par les `package-lock.json` des starters.

## Jour 1 : bilan avant comparaison

| TP | Étapes | Fait | type-check | lint | build | Remarques |
|---|---|---|---|---|---|---|
| TP1a | 1 à 4 | oui | OK | OK | OK | `React.SubmitEvent` au lieu de `React.FormEvent` (déprécié dans `@types/react` 19.2.18) |
| TP1b | 1 à 4 | oui | OK | OK | OK | hooks dans `src/hooks/`, `solvedCount` dérivé, garde division par zéro |
| TP2 | 1 à 4 | oui | OK | OK | OK | contexte en 3 fichiers (règle oxlint `only-export-components`), `RoomCard` consomme le contexte |
| TP3 | 1 et 2 | oui | OK | OK | OK | `scrollIntoView({ block: "nearest" })` |

Points relevés pendant le jour 1 (avant toute lecture de correction) :

- **Pas de moyen de vérifier dans un navigateur piloté au jour 1** : le starter n'a ni Vitest ni Playwright.
  Les étapes « vérifier que le comportement est identique » (TP1b étape 4, TP2 étape 4) se font à l'œil.
  Pour cette vérification, l'installation de Playwright hors projet a été refusée par la politique locale
  (nouvelle dépendance) : le contrôle navigateur du jour 1 est fait au jour 2, avec le Playwright du starter.
- **`React.FormEvent` est déprécié** dans `@types/react` 19.2.18, version installée par le lockfile.
  La fiche TP1a étape 3 demande de typer « le handler de soumission du formulaire » et le cours §2.4
  ne donne que l'exemple de `ChangeEvent`. Un stagiaire écrira `React.FormEvent` (réflexe et tutoriels)
  et l'éditeur le barrera. Le bon type est `React.SubmitEvent<HTMLFormElement>`.
- **Exemple `usePuzzles` du cours §3.5** : `progress = solved / puzzles.length` donne `NaN` pour une
  salle sans énigme. Garde ajoutée.
- **Exemple `EventFeed` du cours §5.3** : `scrollIntoView({ behavior: "smooth" })` utilise `block: "start"`
  par défaut, ce qui fait aussi défiler la fenêtre quand la page dépasse l'écran (écran étroit, passage
  en une colonne sous 900 px). `block: "nearest"` limite le défilement au conteneur du fil.
- **TP3 « à l'ouverture du panneau d'indices »** : aucun panneau ne s'ouvre dans le starter du jour 1,
  `HintForm` est monté avec `RoomDetail`. Le focus arrive donc à la sélection d'une salle.
- **TP2 thème** : la fiche demande un thème `"dark"` par défaut, mais aucun style du starter ne
  l'exploite. Le thème est exposé dans le contexte sans effet visible.
- **`index.html`** déclare `lang="en"` pour une interface entièrement en français (accessibilité,
  lecteurs d'écran).
- `App.css` contient déjà des styles `.tabs` (« Onglets de la console ») inutilisés au jour 1.

## Jour 1 : comparaison avec la correction et `solutions/jour1`

Aucun bug réel trouvé dans mon code du jour 1 : pas de commit `fix:`.

### Écarts de fond entre mon code et `solutions/jour1`

| Point | Mon code | `solutions/jour1` | Commentaire |
|---|---|---|---|
| Découpage du contexte | 3 fichiers : `gameSessionContext.ts`, `GameSessionProvider.tsx`, `useGameSession.ts` | 1 fichier `GameSessionContext.tsx` (provider + hook) | La solution produit **1 avertissement oxlint** `react(only-export-components)` (ligne 23, export de `useGameSession` à côté d'un composant). La correction annonce « types, lint et build passent » : c'est vrai au sens 0 erreur, pas 0 avertissement. |
| `usePuzzles.solve` | fonction simple | `useCallback(..., [])` | `useCallback` n'est vu qu'au jour 2 ; la correction écrite (doc) montre une fonction simple, la solution du dépôt un `useCallback`. Les deux sources de la même correction divergent. |
| Garde division par zéro | oui | oui | La correction écrite (doc) et le cours §3.5 ne l'ont pas ; `solutions/jour1` l'a. |
| Type de l'événement submit | `React.SubmitEvent` | `React.FormEvent` (déprécié) | voir plus haut |
| `scrollIntoView` | `block: "nearest"` | défaut (`start`) | voir plus haut |
| Thème | prop optionnelle `theme = "dark"` | constante `"dark"` | sans effet visible dans les deux cas |

Tout le reste est équivalent : même `useCountdown` (useEffectEvent), même `RoomDetail`, même répartition
des consommateurs du contexte (`Dashboard` et `RoomCard`), même sentinelle et même focus.

### Défauts de la correction écrite du jour 1 (`docs/formation-react-avance-jour1-corrections-tp.md`)

- **TP1a, solution `RoomHeader`** : le code montré remplace `<h2>` par `<h1>` et retire les classes
  `room-header` et `room-header__timer`. Recopié tel quel, il casse le style alors que la fiche exige
  « sans régression visuelle ». `solutions/jour1` garde le balisage du starter. Proposition : recopier le
  JSX exact de `solutions/jour1/src/components/RoomHeader.tsx`.
- **TP1a, solution `HintForm`** : le code montré supprime la garde `if (!message.trim()) return;`
  (on peut alors envoyer un indice vide, régression fonctionnelle) et la classe `hint-form`. Même
  proposition : recopier `solutions/jour1/src/components/HintForm.tsx`.
- **TP1a, `React.FormEvent<HTMLFormElement>`** : déprécié dans `@types/react` 19.2.18. Proposition :
  « `function handleSubmit(e: React.SubmitEvent<HTMLFormElement>)` (depuis `@types/react` 19.2,
  `FormEvent` est marqué déprécié) ». Ajouter la même ligne au cours §2.4.
- **TP1a, erreur fréquente** « Typer `handleChange` avec `React.FormEvent` au lieu de `React.ChangeEvent` » :
  toujours vrai, mais l'éditeur barre désormais `FormEvent` partout, ce qui change le diagnostic à donner.
- **TP1b, `usePuzzles`** : division par zéro absente (voir plus haut) et pas de `useCallback`, contrairement
  au dépôt. Proposition : aligner la doc sur `solutions/jour1/src/hooks/usePuzzles.ts`, ou retirer le
  `useCallback` du dépôt (il anticipe le jour 2).
- **TP3, solution `EventFeed`** : utilise un composant `EventRow` qui n'existe pas dans le starter et
  supprime le message « Aucun événement pour l'instant. ». Proposition : montrer le JSX du starter avec
  la sentinelle ajoutée, comme dans `solutions/jour1`.
- **TP3, erreur fréquente sur le focus** : « (à vérifier selon l'implémentation réelle du panneau dans le
  starter) ». Il n'y a pas de panneau : `HintForm` est monté avec `RoomDetail`. Proposition : « Il n'y a
  pas de panneau à ouvrir : `HintForm` est monté avec `RoomDetail`, donc un focus au montage suffit. »
- **En-tête de la correction** : parle de `argus-solution-jour1-formateur.zip` et du starter
  `argus-starter-jour1-tp1` (zip) alors que le dépôt contient `solutions/jour1` et `starters/jour1-tp1`.
