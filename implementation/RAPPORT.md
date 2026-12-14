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
