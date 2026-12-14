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

## Import du starter du jour 2 (fusion à trois voies)

base = `starters/jour1-tp1`, ours = `implementation/argus`, theirs = `starters/jour2-tp4`, avec
`git merge-file -p` fichier par fichier, puis régénération du lockfile par npm (résultat identique octet
pour octet à celui du starter).

### Fichiers repris du starter sans conflit

- Nouveaux : `e2e/code-splitting.spec.ts`, `playwright.config.ts`, `src/components/Console.tsx`,
  `src/data/generateRooms.ts`, `src/lib/estimateCompletion.ts`, `src/sensors/useSensorSimulator.ts`,
  `src/views/StatsView.tsx`, `src/views/DebugView.tsx`.
- Modifiés par le starter seulement : `package.json` (scripts `test`, `test:run`, `e2e` ; recharts,
  react-error-boundary, Vitest, RTL, jsdom, Playwright, Babel, React Compiler), `package-lock.json`,
  `README.md`, `tsconfig.node.json`, `vite.config.ts` (commentaire React Compiler),
  `src/components/PuzzleList.tsx` (`console.count`), `src/data/mockRooms.ts`.
- Fusion propre des deux côtés : `RoomHeader.tsx`, `RoomList.tsx` (identiques à mon code).
- Non repris : `src/context/GameSessionContext.tsx` (voir conflit 9).

### Conflits et décisions

| # | Fichier | Conflit | Décision |
|---|---|---|---|
| 1 | `src/App.tsx` | 2 blocs : `Dashboard` + `mockRooms` (moi) contre `Console` + `generateRooms` + simulateur (starter). **Plus un piège silencieux** : j'avais retiré `import { useState }` (TP2), le starter le garde ; la fusion supprime l'import alors que le code du starter en a besoin. | Structure du starter (salles en state, simulateur, `Console`), import du provider depuis mes fichiers, `useState` réimporté. |
| 2 | `EventFeed.tsx` | 2 blocs : nom de ref et `block: "nearest"` (moi) contre `console.count` (starter). | Mon code + `console.count("Render EventFeed")`. |
| 3 | `HintForm.tsx` | 3 blocs : commentaire, `SubmitEvent` (moi) contre `FormEvent` (starter), mise en forme de l'`input`. | Mon code. |
| 4 | `RoomCard.tsx` | 2 blocs : chemin d'import du hook ; `estimateCompletion`, `console.count` et commentaire (starter). | Mon code + extension du starter (calcul, ligne « Fin estimée », compteur, commentaire « non mémoïsé volontairement »). |
| 5 | `RoomDetail.tsx` | 2 blocs (mon state `events` et `handleHintSubmit`) **et une reprise silencieuse** : `git merge-file` prend sans conflit `events={room.events}` et `onSubmit={(message) => console.log(...)}` du starter, ce qui supprime l'envoi d'indice dans le fil. | Je garde l'envoi d'indice (TP3) et j'ajoute les événements en direct du starter : state local `hints`, fil = `room.events` + `hints` triés par horodatage. |
| 6 | `hooks/useCountdown.ts` | ajout des deux côtés, 1 bloc : commentaire et type de retour explicite. | Mon code (logique identique). |
| 7 | `hooks/usePuzzles.ts` | ajout des deux côtés, 2 blocs : interface de retour, garde division par zéro (moi) contre `as const` sans garde (starter). | Mon code. |
| 8 | `Dashboard.tsx`, `Sidebar.tsx` | modifiés par moi (TP2), **supprimés** par le starter (remplacés par `Console`). | Je les garde ; la vue Supervision de `Console` rend `<Dashboard rooms={rooms} />` au lieu de dupliquer la recherche de la salle sélectionnée. Pas de style `.sidebar`, donc aucun écart visuel. |
| 9 | `context/GameSessionContext.tsx` | le starter met contexte + provider + hook dans un fichier ; j'ai 3 fichiers. | Non importé : l'ajouter créerait un **second contexte** ; un composant qui lirait l'un sous le provider de l'autre lèverait « useGameSession doit être utilisé sous GameSessionProvider ». Imports de `Console` et `RoomCard` adaptés. |

Vérifications après import : type-check OK, lint OK, build OK (bundle `index-*.js` 617,16 kB, gzip 181,55 kB,
avertissement Vite « chunks larger than 500 kB »). Contrôle Chromium du jour 1 rejoué sur le projet fusionné
(minuteur 45:00 puis 44:58, focus sur le champ d'indice, progression 33 puis 67 %, indice vide refusé,
12 indices ajoutés, fil défilé en bas, fenêtre immobile, minuteur remis à 45:00 au changement de salle) :
tout passe, aucune erreur de page.

### Ce que révèlent ces conflits

Le starter du jour 2 n'est **pas** la correction du jour 1, contrairement à ce qu'annonce son README
(« correspond à l'état du projet après les corrections du jour 1 ») :

- **L'envoi d'indice ne fait plus rien de visible** : `RoomDetail` passe `onSubmit={(message) => console.log(...)}`.
  Le scénario du TP3 (« envoyer un indice : il s'ajoute à la liste », puis auto-scroll) n'est plus
  reproductible au jour 2. `solutions/jour1` a encore le state `events` et `handleHintSubmit`.
- **Les 12 événements du Tombeau Maudit ont disparu** de `mockRooms.ts` : le fil est vide à l'ouverture
  jusqu'au premier tick du simulateur qui tombe sur cette salle.
- **`usePuzzles` perd la garde division par zéro et le `useCallback`** présents dans `solutions/jour1`.
- **`Dashboard` et `Sidebar` sont supprimés** et remplacés par `Console` sans que le README le signale.
- `React.FormEvent` déprécié conservé.

Ce sont des choix défendables pour le jour 2 (les événements viennent du simulateur), mais un stagiaire
qui fusionne son propre travail perd l'envoi d'indice sans conflit visible (reprise silencieuse dans
`RoomDetail`). Proposition : garder `handleHintSubmit` dans le starter du jour 2 en ajoutant l'indice à
`room.events` via une fonction remontée dans `App` (`addEvent(roomId, message)`), ou au minimum
l'annoncer dans le README (« l'envoi d'indice est neutralisé au jour 2 »).

Autres constats sur le starter du jour 2 :

- **`StatsView` affiche toujours 0 énigme résolue** : la résolution vit dans le state local de `usePuzzles`
  (dans `RoomDetail`), jamais remonté dans `rooms`. La barre « Énigmes résolues » du graphique ne peut
  donc jamais bouger.
- **README : « `npx playwright install chromium` à faire avant le TP7 »**, alors que les tests
  d'acceptation du TP6 (`e2e/code-splitting.spec.ts`) en ont déjà besoin. Proposition : « à faire avant
  le TP6 ».
- npm signale **2 vulnérabilités hautes** (vite 8.2.0 à 8.2.2, source-map-js) dans les dépendances de
  développement verrouillées par le lockfile. 0 en production (`npm audit --omit=dev`).
- Le texte d'en-tête de `App.tsx` contient un tiret cadratin (« Poste de supervision — N salles »).
