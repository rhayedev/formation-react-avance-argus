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
- Le texte d'en-tête de `App.tsx` contient un tiret cadratin (entre « Poste de supervision » et « N salles », caractère U+2014).

## Jour 2 : bilan avant comparaison

| TP | Étapes | Fait | type-check | lint | build | tests | Remarques |
|---|---|---|---|---|---|---|---|
| TP4 | 1 à 10 | oui (4 et 7 par substitut) | OK | OK | OK | | aucun code modifié ; mesures dans `argus/MESURES.md` |
| TP5 | 1 à 7 | oui | OK | OK | OK | | paliers 1, 2, 3 ; compiler activé et conservé |
| TP6 | 1 à 7 + bonus | oui | OK | OK | OK | e2e 2/2 | |
| TP7 | 0 à 3, 5, 6 | oui | OK | OK | OK | Vitest 8/8, e2e 3/3 | test cassé : 3 échecs détectés |

Points relevés pendant le jour 2 (avant toute lecture de correction) :

- **TP4 étapes 4 à 7 (Profiler React DevTools) et 8, 9 (onglet Performance)** : non pilotables par un agent.
  Substituts scriptés : relevé des commits par un faux hook DevTools (composants rendus et raison),
  `PerformanceObserver` pour les tâches longues, profil CPU CDP pour le Bottom-Up. Pas de durée par
  composant (vue Ranked). Pour un stagiaire humain, ces étapes sont faisables telles quelles.
- **TP5 étape 2 nomme `GameSessionContext.tsx`** : vrai pour le starter, pas pour un stagiaire qui a
  découpé son contexte autrement au TP2. Proposition : « dans le fichier qui définit le provider
  (`GameSessionContext.tsx` dans le starter) ».
- **TP5 étape 2 puis étape 3** : l'étape 2 (stabiliser `value`) suffit déjà à ramener les cartes à
  1 rendu par tick (35 vers 11 en 10 s). L'étape 3 n'apporte un gain mesurable qu'au **changement de
  sélection** (12 vers 8). La fiche dit pour l'étape 3 « Vérifier que le compteur d'une carte ne
  s'incrémente plus que lorsque sa salle reçoit un événement », ce qui est déjà vrai après l'étape 2.
  Proposition : « Vérifier qu'au changement de sélection, seules l'ancienne et la nouvelle carte se
  re-rendent ».
- **TP5 étape 2, `useCallback(selectRoom)`** (cours §2.8) : inutile, `setSelectedRoomId` est déjà stable
  (setter de `useState`). Le cours pourrait le dire, c'est une erreur de compréhension fréquente.
- **TP5 étape 4, « Fin estimée » ne change jamais** : résoudre une énigme modifie le state local de
  `usePuzzles` (dans `RoomDetail`), jamais `room.puzzles`. Le `useMemo` sur `room.puzzles` est donc
  correct mais ne sera jamais invalidé : l'exemple ne montre pas un cas où la dépendance change. Même
  cause que la barre « Énigmes résolues » toujours à 0 dans `StatsView`.
- **TP5 palier 3, code de la fiche** : compile et fonctionne tel quel (`reactCompilerPreset` exporté par
  `@vitejs/plugin-react` 6.0.5). L'affirmation du cours §2.1 (pas de frontière `memo` sur les éléments
  d'une liste) est vérifiée : sans `memo` sur `RoomCard`, 35 rendus au lieu de 11, mais
  `estimateCompletion` reste à 5.
- **TP6 étape 1 et le chiffre de 617 kB** : avec le compiler activé au TP5 palier 3 (et laissé actif),
  le bundle fait 622,52 kB. La fiche ne dit pas s'il faut désactiver le compiler après le palier 3.
- **TP6 étape 6, échec de chargement définitif** : `React.lazy` met en cache la promesse rejetée. Après
  rétablissement du réseau, la vue Statistiques reste en échec jusqu'au rechargement de la page. Le
  `resetKeys` de l'`ErrorBoundary` ne suffit pas. Proposition pour le cours §3.4 : le signaler, avec la
  piste d'un `lazy` recréé dans `onReset`, ou un rechargement proposé dans le message de repli.
- **TP6 bonus** : sous Slow 4G, 1 250 ms vers 344 ms. Le fallback flashe encore environ 300 ms même avec
  le module en cache (React 19 garde un fallback affiché un temps minimum). Le résultat attendu de la
  fiche (« le chargement soit déjà terminé au clic ») est atteint côté réseau, pas visuellement.
- **TP7 étape 0, « Vérifier avec `npm test` »** : sans fichier de test, `npm run test:run` sort en erreur
  (« No test files found, exiting with code 1 »). `npm test` (watch) attend dans un vrai terminal, mais
  sort aussi en code 1 hors terminal interactif (Vitest ne passe en watch que si l'entrée est un TTY).
  Proposition :
  « Vérifier avec `npm run test:run` : tant qu'aucun test n'existe, Vitest répond "No test files found",
  c'est normal ; la configuration est validée par le premier test de l'étape 1. »
- **TP7, numérotation** : les titres « Étape 0 » à « Étape 3 » coexistent avec une liste numérotée 1 à 6
  (« Étape 1 » = point 2). Mes commits suivent les titres pour 0 à 3, puis les numéros de liste (5 et 6).
  Proposition : numéroter les titres comme la liste, ou retirer la liste.
- **TP7 étape 5** : casser `useCountdown` (`s - 2`) fait échouer les 3 tests du hook ; le décompte
  passe à -1 : la garde `secondsLeft <= 0` arrête le minuteur mais n'empêche pas une valeur négative.

## Jour 2 : comparaison avec la correction (`docs/formation-react-avance-jour2-corrections-tp.md`)

Aucun bug réel trouvé dans mon code du jour 2 : pas de commit `fix:`. (Une phrase fausse de mon bilan
sur la garde `<= 0` a été corrigée dans le rapport.)

### Écarts de fond entre mon code et la correction

| TP | Point | Mon code | Correction | Commentaire |
|---|---|---|---|---|
| TP5 ét. 2 | stabilisation du contexte | `useMemo` seul, setter passé tel quel | `useCallback(selectRoom)` + `useMemo` | équivalent : le setter de `useState` est déjà stable |
| TP5 ét. 3 | `onSelect` | `selectRoom` passé tel quel, carte appelle `onSelect(room.id)` | idem | je n'ai pas eu le piège du callback inline que la correction décrit (palier « 6, 6, 6, 6, 6 ») |
| TP5 ét. 5 | indices | state local `hints` fusionné à `room.events` (`useMemo`) | `handleHintSubmit` = `console.log` | la référence a abandonné l'envoi d'indice depuis le starter du jour 2 |
| TP5 ét. 5 | `usePuzzles` | garde division par zéro | sans garde | `NaN` pour une salle sans énigme |
| TP5 ét. 7 | état final | `useMemo`/`useCallback` retirés, compiler **actif** | la solution écrite garde la mémoïsation manuelle | la fiche ne dit pas quel état garder après le palier 3 ; voir l'import du jour 3 |
| TP6 | reset de la frontière d'erreur | `resetKeys={[view]}`, `Suspense` toujours monté | `key={view}`, monté seulement pour stats/debug | équivalent pour les tests |
| TP6 | bonus | préchargement au survol et au focus | non montré | |
| TP7 | tests | 8 tests (3 + 3 + 2) | annonce **10 tests sur 4 fichiers** avec un `usePuzzles.test.ts` « supplémentaire » | le README du dépôt annonce 8 tests Vitest : la correction et le README se contredisent |
| TP7 | mutation `s - 2` | 3 tests rouges | 2 tests rouges | mon 3e test avance d'une seconde avant le `rerender`, il voit donc la mutation |
| TP7 | test e2e | `e2e/supervision.spec.ts` | `e2e/console.spec.ts`, vérifie aussi `aria-valuenow="0"` avant le clic | |

### Écarts de chiffres avec la correction

| Mesure | Correction | Mes mesures | Explication |
|---|---|---|---|
| `RoomCard` au départ | 6, 6, 6, 6, 6 « après 8 s » | 7, 7, 7, 7, 7 après 10 s | **la fiche TP4 dit 10 s**, la correction mesure à 8 s (montage + 5 ticks). Même comportement. |
| `RoomCard` après correction | somme 10 | 11 en 10 s | idem, 1 tick de plus |
| `estimateCompletion` | 30 vers 5 | 35 vers 5 | idem |
| `EventFeed` salle ouverte | 9 vers 1 « en 5 secondes » | 17 vers 2 en 10 s | fenêtre double ; le 2 vient d'un événement reçu par la salle ouverte |
| tâches longues CPU 4x, 20 salles | « environ 8 sur 10 s, 1,5 s cumulé, max 240 ms » | 7 sur 10 s, 451 ms cumulé, max 78 ms | dépend de la machine (la correction le dit) ; 8 tâches en 10 s n'est pas possible avec un tick toutes les 1,5 s (montage + 6 ticks = 7) sauf tâches de chargement |
| bundle principal | 617 vers 202 kB | 622,52 vers 206,91 kB | compiler laissé actif depuis le TP5 (+ 5 kB) ; `react-error-boundary` compté dans les deux |
| `DebugView` | 0,8 kB | 1,01 kB | |
| fallback sous Slow 4G | « visible plusieurs secondes » | 1,35 s | dépend des réglages de limitation |

### Défauts de la correction et des fiches du jour 2

- **Durée d'observation incohérente** : fiche TP4 étape 2 « Laisser tourner 10 secondes », correction
  « 8 secondes d'observation ». Un stagiaire trouvera 7 et non 6. Proposition : écrire 8 secondes dans
  la fiche, ou « 6 ou 7 selon le moment où on lit les compteurs ».
- **TP5, piège du callback inline** : la correction en fait un palier entier, mais la fiche (étape 3)
  ne donne pas la signature de `onSelect`. Proposition : rien à changer si le piège est voulu ; sinon
  « `onSelect: (id: string) => void`, appelé par la carte avec `room.id` ».
- **TP5 étape 5, `EventFeed` 9 vers 1** : vrai seulement si la salle ouverte ne reçoit aucun événement
  pendant la fenêtre (la correction le précise entre parenthèses). Avec 5 salles et un tick toutes les
  1,5 s, c'est rare au-delà de 5 s.
- **TP6, `key={view}`** : la correction dit qu'il faut une clé pour sortir de l'erreur en changeant
  d'onglet, mais pas qu'un retour sur l'onglet en échec reste en échec même réseau rétabli (cache de
  `lazy`). À ajouter aux « erreurs fréquentes » ou au cours §3.4.
- **TP7, nombre de tests** : 10 dans la correction, 8 dans le README du dépôt et dans la consigne de
  vérification. Proposition : « 8 tests (10 avec l'exercice supplémentaire `usePuzzles.test.ts`) ».
- **TP7, test « dernier callback »** : la correction l'intitule « sans relancer le minuteur » mais
  n'assert rien sur le minuteur (pas de vérification de la valeur après le `rerender`). Proposition :
  ajouter `expect(result.current).toBe(1)` après le `rerender` et la première seconde.
- **Préparation, plan B Playwright `channel: "chrome"`** : pertinent ; à ajouter aussi au README du
  starter.
- **Synthèse de la correction** : « Cette base est exactement celle du starter `argus-starter-jour3-tp8` »
  (vérifié à l'import du jour 3).

## Import du starter du jour 3 (fusion à trois voies)

base = `starters/jour2-tp4`, ours = `implementation/argus`, theirs = `starters/jour3-tp8`, `git merge-file -p`
fichier par fichier, lockfile régénéré par npm (identique octet pour octet à celui du starter).

### Repris du starter

- Nouveaux : `server/mockApi.ts`, `e2e/tp8.spec.ts`, `e2e/console.spec.ts`, `src/hooks/usePuzzles.test.ts`.
- Modifiés par le starter seulement : `package.json` (`@tanstack/react-query`), `package-lock.json`,
  `README.md`, `tsconfig.node.json` (inclut `server`), `e2e/code-splitting.spec.ts` (commentaire retiré).
- Identiques des deux côtés (même correction) : `ProgressBar.tsx`, `PuzzleList.tsx` ; `HintForm.tsx` fusionne
  proprement et redonne exactement mon fichier.
- Non repris : `src/context/GameSessionContext.tsx` (je ne l'ai jamais importé, voir jour 2).

### Conflits et décisions

| # | Fichier | Conflit | Décision |
|---|---|---|---|
| 1 | `vite.config.ts` | 2 blocs : React Compiler (moi) contre API mock sans compiler (starter) | mon code + `argusMockApi()` ; **le compiler reste actif** chez moi, il est désactivé dans le starter |
| 2 | `Console.tsx` | 2 blocs : `Dashboard`, préchargement, `resetKeys` (moi) contre `RoomList`/`RoomDetail` en ligne, `key={view}` (starter) | mon code (même découpage TP6 sur le fond) |
| 3 | `EventFeed.tsx` | 1 bloc : nom de la ref | mon code |
| 4 | `RoomCard.tsx` | 2 blocs : sans `useMemo` (compiler) contre `useMemo` | mon code |
| 5 | `RoomDetail.tsx` | 2 blocs **et une fusion silencieuse cassante** : le résultat contient deux déclarations de `handleHintSubmit` (la mienne et le `useCallback` du starter, inséré hors conflit) | mon code ; sans relecture, erreur de compilation « Cannot redeclare » |
| 6 | `RoomList.tsx` | 3 blocs : chemin d'import, commentaire, ordre de l'égalité | mon code |
| 7 | `usePuzzles.ts` | 1 bloc **et une fusion silencieuse cassante** : la fermeture `}, []);` du `useCallback` du starter est reprise hors conflit sous ma `function solve` | mon code ; sans relecture, erreur de syntaxe |
| 8 | `HintForm.test.tsx`, `RoomCard.test.tsx`, `useCountdown.test.ts`, `src/test/setup.ts` | ajout des deux côtés (4, 3, 5 et 1 blocs) : mêmes tests, libellés et requêtes un peu différents | mes fichiers |
| 9 | `e2e/supervision.spec.ts` (moi) / `e2e/console.spec.ts` (starter) | même scénario, deux fichiers | **le mien est supprimé**, celui du starter gardé : il remet l'API à zéro (`/api/_reset`) avant le test, indispensable dès que la résolution d'énigme est enregistrée côté serveur (TP8) et que les tests tournent en parallèle |

Vérifications après import : type-check OK, lint OK, build OK, Vitest **10/10** (le starter ajoute les
2 tests de `usePuzzles`), e2e complet 5 réussis et 2 échecs.

### État de départ du TP8 : écart avec l'état annoncé

`npm run e2e -- e2e/tp8.spec.ts` :

| Test | Annoncé (README du starter) | Starter brut (copie dans le scratchpad) | Mon projet |
|---|---|---|---|
| chargement puis liste | rouge | rouge | rouge |
| indice envoyé visible dans le fil | rouge | rouge | **vert** |
| mise à jour optimiste | vert | vert | vert |
| échec serveur, retour arrière et message | rouge | rouge | rouge |
| **Total** | 3 rouges, 1 vert | 3 rouges, 1 vert | **2 rouges, 2 verts** |

Le test d'indice passe chez moi parce que j'ai gardé l'envoi d'indice local au jour 2 (le starter et la
correction l'ont remplacé par un `console.log`). Il passe pour une mauvaise raison : l'indice n'est pas
envoyé au serveur. Aucun autre test n'est cassé par mon code du jour 2.

### Ce que révèlent ces conflits

- Le starter du jour 3 correspond bien à la correction du jour 2 (mêmes fichiers que les extraits de la
  correction). Mes écarts de fond : React Compiler laissé actif avec mémoïsation manuelle retirée (le
  starter revient à la mémoïsation manuelle sans compiler), indices locaux, contexte en trois fichiers,
  `Dashboard`/`Sidebar` conservés.
- **La fiche TP5 palier 3 ne dit pas dans quel état laisser le projet** : retirer les `useMemo` et
  `useCallback` (étape 7) puis découvrir le lendemain un starter sans compiler et avec la mémoïsation
  manuelle. Proposition pour la fiche : « À la fin du palier 3, remettez le projet dans l'état du
  palier 2 (compiler désactivé, `useMemo`/`useCallback` en place) : c'est la base du jour 3. »
- `git merge-file` produit deux fois une fusion « propre » qui ne compile pas (conflits 5 et 7) : un
  stagiaire qui fusionne son projet sans relire voit des erreurs dans des lignes qu'il n'a pas écrites.
- Le starter du jour 3 apporte `e2e/console.spec.ts`, le test que les stagiaires ont écrit avec le
  formateur au TP7 : un stagiaire qui garde son propre fichier aura le même test en double (et le sien,
  sans `/api/_reset`, deviendra fragile après le TP8).

## Jour 3 : bilan avant comparaison

| TP8 | Fait | Commit | type-check | lint | build | Vitest | e2e tp8 (parallèle) |
|---|---|---|---|---|---|---|---|
| Étape 0 (QueryClient) | oui | `79073bd` | OK | OK | OK | 10 | non lancé |
| Étape 1 (liste, trois états) | oui | `849216b` | OK | OK | OK | 10 | 3/4 (reste l'échec serveur) |
| Étape 2 (polling, `queryOptions`) | oui | `b9a01c7` | OK | OK | OK | 10 | non lancé |
| Étape 3 (détail par `roomId`) | oui | `ed5d94b` | OK | OK | OK | **8** (`usePuzzles.test` supprimé, point 11) | 2/4, `console.spec` rouge (bouton non branché) |
| Étape 4 (indice par mutation) | oui | `8be44c9` | OK | OK | OK | 8 | non lancé |
| Étape 5 (optimiste) | oui | `3afec06` | OK | OK | OK | 8 | **3/4** à chaque run (voir ci-dessous) ; 4/4 en série |
| Bonus 18 (`staleTime`) | oui | `e71b174` | OK | OK | OK | 8 | |
| Bonus 19 (`prefetchQuery`) | oui | `ad32e1c` | OK | OK | OK | 8 | |

État final : type-check sans erreur, lint 0 erreur et 0 avertissement, Vitest 8/8, e2e complet
**6 réussis, 1 échec** (`npm run e2e`, 6 runs sur 6 depuis l'étape 5). En série (`--workers=1`) : 7/7.

Choix d'implémentation :

- `QueryClient` au niveau du module de `main.tsx` (créé dans un composant, il serait recréé à chaque rendu).
- `src/api/rooms.ts` : `request<T>()` lève sur `!res.ok`, `roomsQueryOptions` (`["rooms"]`, polling 3 s),
  `roomQueryOptions(id)` (`["rooms", id]`, polling 3 s, `staleTime` 3 s), `postHint`, `patchPuzzleStatus`.
  `src/api/roomMutations.ts` : `useSendHintMutation`, `useSolvePuzzleMutation`.
- `RoomDetail` (chargement, erreur) puis `RoomPanel` (affichage, `useCountdown`), comme le cours §2.10.
- `Dashboard`, `Sidebar`, contexte en trois fichiers et React Compiler gardés depuis les jours 1 et 2.
- Le détail se rafraîchit aussi toutes les 3 s : la fiche ne le demande que pour la liste, mais sans cela le
  fil d'événements du détail reste figé alors que le compteur de la carte avance.
- Polling du détail suspendu pendant une écriture (`useIsMutating` sur une `mutationKey` commune).
  **Corrigé après mesure (comparaison du jour 3)** : le bilan disait qu'avec un PATCH de 300 à 700 ms
  le polling pouvait écraser la valeur optimiste. C'est faux : `setQueryData` relance le minuteur de
  `refetchInterval`, aucune relecture ne part avant 3 s. La suspension ne sert que pour une écriture de
  plus de 3 s (mesure ci-dessous, « Jour 3 : comparaison »). Le message du commit `3afec06` contient la
  même affirmation inexacte ; l'historique n'est pas réécrit.

### Problèmes relevés pendant le jour 3 (avant toute lecture de correction)

- **Les tests e2e du TP8 se gênent en parallèle.** `playwright.config.ts` a `fullyParallel: true`, l'API
  mock garde un état global (taux d'échec `_chaos`, indices, énigmes résolues) et le test « en cas d'échec
  serveur » met `_chaos?rate=1` pour tout le serveur. Le test « un indice envoyé apparaît » envoie son
  POST pendant ce temps et reçoit une erreur : l'application affiche « L'indice n'a pas pu être
  envoyé. », comportement attendu. Le `beforeEach` qui appelle `/api/_reset` ne protège que le début de
  chaque test. Résultat : le critère « à la fin du TP, les 4 tests passent » n'est pas atteint avec la
  commande de la fiche (`npm run e2e -- e2e/tp8.spec.ts`) sur une application correcte, et il l'est en
  série. Tests non modifiés. Avant l'étape 5, le test d'échec serveur échouait et le test d'indice
  passait : l'ordre des requêtes `_reset` et `_chaos` dépend du minutage, l'échec peut donc aussi être
  intermittent chez d'autres stagiaires.
- **Étape 1 point 5** (« arrêter l'API en renommant temporairement l'URL ») : avec `/api/roomz`, le
  serveur de dev de Vite répond `index.html` en **200** ; l'erreur affichée vient de `res.json()` sur du
  HTML (« Unexpected token '<' »), pas du test `res.ok` que l'étape veut faire vérifier. Pour voir une
  vraie erreur HTTP, il faut une URL que l'API mock traite (`/api/rooms/salle-inconnue` : 404).
  Dans les deux cas, le message n'apparaît qu'après **9,5 à 9,8 s** (3 nouvelles tentatives par défaut,
  avec délai croissant) : un stagiaire peut croire que l'état d'erreur ne marche pas. La fiche ne parle
  pas de `retry`.
- **Étape 3 point 11** : supprimer `usePuzzles` et son test ramène Vitest de 10 à 8 tests. Le README du
  starter du jour 3 compte 10 tests ; le chiffre de fin de formation (8 tests) suppose cette suppression.
- **Étape 4** : `HintForm` vide le champ dès l'envoi ; en cas d'échec, le texte de l'indice est perdu
  alors que le message d'erreur invite à recommencer. La fiche ne dit rien du formulaire en cas d'échec.
- **Étape 2 point 8** : mesure conforme au cours §2.8, 11 à 12 rendus de cartes en 13 s avec `memo`,
  20 sans (voir `MESURES.md`).
- **Bonus 18** : avec `staleTime` à 0, le retour sur une salle déjà vue est déjà instantané (cache,
  `gcTime`) : seule la requête en arrière-plan disparaît (5 requêtes contre 3). La consigne « n'entraîne
  pas de rechargement inutile » est juste, mais l'effet n'est visible que dans l'onglet Réseau.
- **Code mort laissé par le starter** : `src/data/mockRooms.ts` et `roomCountFromUrl` ne sont plus utilisés
  côté client (`generateRooms` sert au serveur mock).

## Jour 3 : comparaison avec la correction

Lu après le bilan : `docs/formation-react-avance-jour3-corrections-tp.md`.

| Étape | Correction | Mon implémentation | Écart |
|---|---|---|---|
| 0 | `QueryClient` au niveau du module de `main.tsx` | identique | aucun |
| 1 | `request<T>()` avec `Content-Type` sur toutes les requêtes ; trois rendus conditionnels juxtaposés | `request<T>()` (en-tête seulement sur les écritures), ternaire | forme |
| 1 (erreur) | URL `/api/rooms/inconnu` (404 JSON), `retry` présenté oralement | même constat fait à l'aveugle, plus le piège `/api/roomz` (200 HTML) | la fiche dit « renommer l'URL » sans dire laquelle (voir ci-dessous) |
| 2 | `roomsQueryOptions`, `roomQueryOptions` avec polling, `useRoomsQuery`/`useRoomQuery` | identique, sans les deux hooks d'enrobage | forme |
| 2 (mesure) | 11 à 12 rendus avec `memo`, 20 sans | 11, 11, 12 avec ; 20, 20, 20 sans | **conforme** |
| 3 | `Console` passe `selectedRoomId` ; `RoomDetail` + `RoomPanel` dans le même fichier ; erreur sans bouton | `Dashboard` (gardé du jour 1) passe `selectedRoomId` ; `RoomPanel` dans son fichier (règle oxlint) ; bouton « Réessayer » | forme |
| 3 (tests) | 10 vers 8 tests Vitest | 10 vers 8 | conforme |
| 4 | `onSuccess` **retourne** la promesse d'invalidation (le bouton reste en attente jusqu'à la relecture) | `onSuccess: () => queryClient.invalidateQueries(...)` : retourne aussi la promesse | aucun |
| 5 | `onMutate`/`onError`/`onSettled`, message « Impossible d'enregistrer l'énigme : la modification a été annulée. » | identique, plus la suspension du polling pendant l'écriture | voir mesure ci-dessous |
| Bonus 18 | « Avec `staleTime: 30_000` sur le détail, repasser sur une salle déjà ouverte ne déclenche plus d'état de chargement. » | `staleTime: 3000` | **la correction se trompe sur l'effet** (ci-dessous) |
| Bonus 19 | non détaillé | `prefetchQuery` au survol et au focus | |
| Résultats | lint : 1 avertissement (`only-export-components`) ; e2e 7/7 | lint 0 avertissement ; e2e **6/7 en parallèle**, 7/7 en série | à vérifier sur la solution (phase finale) |

### Écarts et erreurs de la correction

- **Bonus 18, effet de `staleTime` mal décrit.** Mesure (`MESURES.md`, bonus 18) : avec `staleTime` à 0,
  le retour sur une salle déjà ouverte n'affiche **pas** d'état de chargement (affichage en 38 à 48 ms
  depuis le cache, conservé 5 min par `gcTime`). `isPending` ne vaut `true` que sans donnée en cache.
  `staleTime` supprime seulement la requête en arrière-plan (5 requêtes contre 3 avec 3 s et 2 avec
  10 s). La phrase de la correction confond `staleTime` et `gcTime`, précisément la confusion que le
  cours §2.4 met en garde. Reformulation proposée : « Avec `staleTime: 30_000` sur le détail, repasser
  sur une salle déjà ouverte n'envoie plus de requête : l'onglet Réseau le montre. L'affichage, lui, est
  déjà instantané avec la valeur par défaut, grâce au cache (`gcTime`). »
- **`cancelQueries` et polling : la correction a raison, mon bilan avait tort.** Mesure (6 essais par
  cas, PATCH retardé par `page.route`, `aria-valuenow` relevé toutes les 100 ms) :

  | PATCH | Polling suspendu pendant l'écriture (mon code) | `cancelQueries` seul (correction) |
  |---|---|---|
  | 2,5 s | 0 retour arrière sur 6 | 0 sur 6 (aucune relecture avant 2,9 s) |
  | 4 s | 0 sur 6 | **6 sur 6** : 33 % puis 0 % à 3,3 s, puis 33 % à 4,6 à 5 s |

  `setQueryData` relance le minuteur de `refetchInterval`, donc le polling ne frappe qu'après une
  écriture de plus de 3 s. Pour l'API du TP (300 à 700 ms), la solution de la correction suffit ; ma
  suspension n'est utile que sur un réseau lent. La correction (« Oublier `cancelQueries` » :
  « la mise à jour optimiste est écrasée par un polling arrivé au même moment ») vise la relecture déjà
  partie au moment du clic, que `cancelQueries` annule bien (vu dans l'essai 6 : réponse `0` ignorée).
- **e2e « 7 tests passants »** : chez moi, 6/7 à chaque exécution parallèle, échec du test d'indice
  pendant que le test chaos a mis `rate=1`. La cause est dans les tests (état global du serveur mock),
  pas dans l'application : à confirmer sur `solutions/complete` en phase finale.
- **Durée de l'étape 1** : la correction compte sur l'affichage de l'erreur « quelques secondes »
  après ; mesuré à 9,5 à 9,8 s. Avec « 25 min » pour l'étape et 3 essais d'erreur, c'est 30 s
  d'attente par essai (rechargement compris) : sans `retry: false`, le stagiaire croit son code faux.
- **Consigne ambiguë, étape 1 point 5.** Phrase exacte : « arrêter l'API en renommant temporairement
  l'URL dans votre fonction ». Avec `/api/roomz` (le renommage le plus probable), le serveur Vite répond
  `index.html` en 200 et l'erreur vient de `res.json()`, pas de `res.ok`. Reformulation : « remplacer
  temporairement l'URL par `/api/rooms/inconnu` (l'API répond 404) : l'erreur s'affiche après les
  3 nouvelles tentatives par défaut, environ 10 s ; ajoutez `retry: false` le temps de l'essai ».

Pas de bug réel dans mon code : rien à corriger.

## Phase finale : comparaison avec `solutions/complete` et synthèse

Lus en phase finale : `solutions/complete`, `docs/*faq-formateur.md`, `docs/*notes-intervenant.md` (jours 1 à 3).
La solution complète a été copiée dans le scratchpad, installée par `npm ci` et vérifiée sur la même
machine (macOS, Node 24.18.0, 11 cœurs).

### Vérifications finales, mon projet et la solution

| Contrôle | Annoncé (correction J3, notes J3, README) | `solutions/complete` | Mon projet |
|---|---|---|---|
| `npm run type-check` | aucune erreur | aucune erreur | aucune erreur |
| `npm run lint` | 0 erreur, 1 avertissement | 0 erreur, 1 avertissement (`only-export-components`) | 0 erreur, 0 avertissement |
| `npm run test:run` | 8 tests, 3 fichiers | 8 tests, 3 fichiers | 8 tests, 3 fichiers |
| `npm run e2e` (parallèle, défaut) | 7 réussis | **6 réussis, 1 échec, 4 runs sur 4** | **6 réussis, 1 échec, 6 runs sur 6** |
| `npm run e2e -- e2e/tp8.spec.ts` (commande de la fiche) | 4 réussis | **3 réussis, 1 échec, 2 runs sur 2** | 3 réussis, 1 échec |
| e2e en série (`--workers=1`) | | 7/7 | 7/7 |
| bundle principal | « autour de 202 kB » (notes J3) | **236,21 kB** (gzip 74,09) | **243,75 kB** (gzip 76,79) |
| polling, 13 s, rendus `RoomCard` | 11 à 12 avec `memo`, 20 sans | 12, 11, 12 | 11, 11, 12 ; 20 sans `memo` |

Le test qui échoue est le même partout : « un indice envoyé apparaît dans le fil d'événements ». La
solution officielle échoue exactement comme mon projet : **le défaut est dans les tests, pas dans le
code des stagiaires** (voir « Bugs des starters »).

### Code final : écarts avec `solutions/complete`

| Point | `solutions/complete` | Mon projet | Commentaire |
|---|---|---|---|
| React Compiler | absent (`vite.config.ts` sans Babel) | actif depuis le TP5 palier 3 | la fiche TP5 active le compiler sans dire de le retirer ; mémoïsation manuelle retirée à l'étape 7, donc pas de `useMemo`/`useCallback` chez moi |
| Contexte | 1 fichier `GameSessionContext.tsx` (provider + hook), `useCallback` + `useMemo` | 3 fichiers, objet `value` simple (compiler) | 1 avertissement oxlint chez la solution, aucun chez moi |
| Mise en page | `Console` contient la liste et le détail | `Console` rend `Dashboard` (jour 1) qui rend `Sidebar` + `RoomDetail` | équivalent à l'écran |
| API | `src/api/rooms.ts` : requêtes, options, hooks et mutations | `rooms.ts` (requêtes, options) + `roomMutations.ts` (mutations) | forme |
| Détail | `RoomDetail` + `RoomPanel` dans un fichier ; erreur sans bouton | deux fichiers ; erreur avec « Réessayer » | |
| Polling pendant une écriture | `cancelQueries` seul | `cancelQueries` + polling suspendu (`useIsMutating`) | utile seulement si l'écriture dure plus de 3 s (mesuré) |
| `staleTime` / préchargement | aucun (bonus non intégrés) | `staleTime: 3000`, `prefetchQuery` au survol et au focus | bonus 18 et 19 |
| `usePuzzles` | supprimé | supprimé | conforme |
| Indices | `POST` puis invalidation de `["rooms"]` | idem | conforme |
| `onSuccess` de l'indice | retourne la promesse d'invalidation | idem | conforme |

### Un tableau par TP

| TP | Fait | Vérifications à la fin du TP | Écart principal avec la correction | Chiffres |
|---|---|---|---|---|
| TP1a | étapes 1 à 4 | type-check, lint, build OK | `React.SubmitEvent` (le `FormEvent` de la correction est déprécié) | |
| TP1b | étapes 1 à 4 | OK | garde division par zéro (absente du cours et de la correction écrite) | |
| TP2 | étapes 1 à 4 | OK | contexte en 3 fichiers (0 avertissement oxlint, la solution en a 1) | |
| TP3 | étapes 1 et 2 | OK | `block: "nearest"` ; pas de « panneau d'indices » à ouvrir | |
| TP4 | étapes 1 à 10 (Profiler et Performance par substituts scriptés) | OK, code inchangé | fenêtre de 10 s (fiche) contre 8 s (correction) | 7 par carte, 35 au total ; `estimateCompletion` 35 ; `EventFeed` 17 ; 7 tâches longues, max 78 ms |
| TP5 | paliers 1 à 3, étapes 1 à 7 | OK | pas de piège du callback inline chez moi ; compiler laissé actif | 35 vers 11 ; `estimateCompletion` 35 vers 5 ; `EventFeed` 17 vers 2 |
| TP6 | étapes 1 à 7 + bonus | OK, e2e 2/2 | `resetKeys` au lieu de `key` ; préchargement au survol | 622,52 vers 206,91 kB ; StatsView 417,56 kB |
| TP7 | étapes 0 à 3, 5, 6 | Vitest 8/8, e2e 3/3 | correction : 10 tests (avec `usePuzzles.test`), README : 8 | mutation `s - 2` : 3 rouges (correction : 2) |
| TP8 | étapes 0 à 5 + bonus 18 et 19 | Vitest 8/8, e2e 6/7 (7/7 en série) | même code de fond que la correction ; bonus en plus | polling 11 à 12 contre 20 ; `staleTime` 5 vers 3 requêtes ; préchargement 840 vers 82 ms |

### Conflits de fusion (récapitulatif)

| Import | Conflits | Fusions silencieuses dangereuses | Décisions |
|---|---|---|---|
| Starter du jour 2 | 9 (App, EventFeed, HintForm, RoomCard, RoomDetail, useCountdown, usePuzzles, Dashboard/Sidebar supprimés, contexte en double) | `App.tsx` perd `import { useState }` (ne compile plus) ; `RoomDetail.tsx` prend sans conflit `console.log` à la place de l'envoi d'indice | mon code gardé, extensions du starter ajoutées (compteurs, `estimateCompletion`, simulateur, `Console`) |
| Starter du jour 3 | 9 (vite.config, Console, EventFeed, RoomCard, RoomDetail, RoomList, usePuzzles, 4 fichiers de test, e2e en double) | `RoomDetail.tsx` : `handleHintSubmit` déclaré deux fois ; `usePuzzles.ts` : `}, []);` orphelin. Les deux ne compilent plus | mon code gardé, API mock ajoutée, compiler conservé, `supervision.spec.ts` remplacé par `console.spec.ts` |

Détail et justification de chaque décision : sections « Import du starter du jour 2 » et « Import du
starter du jour 3 ». Les deux lockfiles régénérés sont identiques à ceux des starters.

### Consignes ambiguës (phrase exacte, puis reformulation proposée)

1. **TP3** : « `HintForm.tsx` ne prend pas le focus automatiquement à l'ouverture du panneau d'indices. »
   Il n'y a pas de panneau : `HintForm` est monté avec `RoomDetail`. Reformulation : « `HintForm` ne
   prend pas le focus quand on sélectionne une salle : donnez-lui le focus à son montage. »
2. **TP2** : « un thème ("dark" par défaut) ». Aucun style n'utilise le thème. Reformulation : « un thème
   ("dark" par défaut), sans effet visuel pour l'instant : il sert à montrer qu'un contexte porte
   plusieurs valeurs ».
3. **TP4 étape 2** : « Laisser tourner 10 secondes. » La correction, les notes et la FAQ mesurent à
   8 s (6, 6, 6, 6, 6 ; 30 ; 9). Reformulation : « Laisser tourner 8 secondes (environ 5 ticks). »
4. **TP5 étape 2** : « Corriger la cause que vous avez identifiée à l'étape 1 dans
   `GameSessionContext.tsx`. » Le nom de fichier vient du starter, pas du TP2 du stagiaire.
   Reformulation : « dans le fichier qui définit le provider (`GameSessionContext.tsx` dans le starter) ».
5. **TP5 étape 3** : « Vérifier que le compteur d'une carte ne s'incrémente plus que lorsque **sa**
   salle reçoit un événement. » C'est déjà vrai après l'étape 2. Reformulation : « Vérifier qu'au
   changement de sélection, seules l'ancienne et la nouvelle carte se re-rendent. »
6. **TP5, titre et palier 3** : « TP5 : Corriger par la mémoization (compiler désactivé) », puis le
   palier 3 active le compiler et l'étape 7 dit « Retirer vos `useMemo` et `useCallback` manuels ».
   Rien ne dit dans quel état laisser le projet ; le starter du jour 3 repart sans compiler, avec la
   mémoïsation manuelle. Reformulation à ajouter en fin de palier 3 : « Remettez ensuite le projet dans
   l'état du palier 2 (compiler retiré, `useMemo`/`useCallback` en place) : c'est la base du jour 3. »
7. **TP7 étape 0** : « Vérifier avec `npm test`. » Sans test, Vitest répond « No test files found » et
   sort en code 1. Reformulation : « Vérifier avec `npm run test:run` : tant qu'aucun test n'existe,
   "No test files found" est normal ; le premier test de l'étape 1 valide la configuration. »
8. **TP8 étape 1 point 5** : « arrêter l'API en renommant temporairement l'URL dans votre fonction ».
   `/api/roomz` renvoie `index.html` en 200 et l'erreur ne passe pas par `res.ok` ; l'erreur apparaît
   au bout de 9,5 à 9,8 s (3 nouvelles tentatives). Reformulation : « remplacer temporairement l'URL par
   `/api/rooms/inconnu` (l'API répond 404) et ajouter `retry: false` au `QueryClient` le temps de
   l'essai ; sans cela, l'erreur met une dizaine de secondes à s'afficher ».
9. **TP8 critère d'acceptation** : « À la fin du TP, les 4 tests passent. » Faux en parallèle, même
   avec la solution. Reformulation tant que les tests ne sont pas corrigés : « `npm run e2e --
   e2e/tp8.spec.ts --workers=1` ».

### Écarts de chiffres (consolidé)

| Chiffre documenté | Où | Mesuré | Verdict |
|---|---|---|---|
| `RoomCard` 6, 6, 6, 6, 6 puis 10 au total | correction J2, notes J2 | 7, 7, 7, 7, 7 puis 11 (fenêtre de 10 s de la fiche) | conforme à 1 tick près : écart de durée d'observation |
| `estimateCompletion` 30 vers 5 | correction J2, notes J2, FAQ J2 Q16 | 35 vers 5 | idem |
| `EventFeed` 9 vers 1 en 5 s | correction J2, notes J2 | 17 vers 2 en 10 s | conforme (le 2 : un événement reçu par la salle ouverte) |
| tâches longues : environ 8 sur 10 s, 1,5 s cumulé, max 240 ms | correction J2, notes J2 | 7, 451 ms cumulé, max 78 ms | dépend de la machine ; 8 tâches en 10 s dépasse le nombre de ticks possibles |
| bundle 617 vers 202 kB | correction J2, notes J2 et J3 | 617,16 kB avant (starter) ; 622,52 vers 206,91 kB avec le compiler | conforme |
| bundle « autour de 202 kB » en fin de jour 3 | notes J3 (vérifications finales) | 236,21 kB (solution), 243,75 kB (moi) | **faux** : TanStack Query ajoute 34 kB |
| polling 11 à 12 contre 20 | cours J3 §2.8, correction J3, FAQ J3, notes J3 | 11, 11, 12 contre 20 ; solution 12, 11, 12 | **conforme** |
| 8 tests Vitest | README solution, notes J3, correction J3 | 8 | conforme ; la correction J2 en annonce 10 au jour 2 |
| 7 tests Playwright | correction J3, notes J3, README solution | 6/7 en parallèle (solution comprise), 7/7 en série | **faux en exécution par défaut** |
| e2e TP8 au départ : 3 rouges, 1 vert | fiche, correction, notes J3 | starter : 3 rouges, 1 vert ; mon projet : 2 et 2 | conforme pour le starter ; un stagiaire qui a gardé l'envoi d'indice voit 2 rouges |
| état d'erreur « quelques secondes » | correction J3, notes J3 | 9,5 à 9,8 s | sous-estimé |
| `staleTime: 30_000` supprime l'état de chargement au retour | correction J3, notes J3 (l. 341) | aucun état de chargement au retour, même avec `staleTime: 0` | **faux** (effet de `gcTime`) |

### Durées irréalistes

Mes durées d'agent ne se comparent pas à celles d'un stagiaire ; les points ci-dessous s'appuient sur la
quantité de travail et les temps d'attente mesurés, pas sur un chronomètre.

- **TP5 (45 min)** : trois paliers, sept étapes, chacune suivie d'une mesure de 8 à 10 s en build de
  production (build + preview à chaque fois). La grille horaire elle-même le dit « serré ». Le palier 3
  ne tient que s'il est fait en démonstration.
- **TP8 étape 1 (25 min)** : chaque essai d'état d'erreur coûte 10 s d'attente sans `retry: false`,
  et le renommage d'URL le plus naturel (`/api/roomz`) ne montre pas ce que l'étape veut montrer.
  Tenable si le formateur donne `retry: false` d'entrée ; la fiche ne le dit pas.
- **TP8, repère « 12h25 : 4 tests verts »** (notes J3) : inatteignable avec la commande de la fiche
  (3/4, solution comprise). Avec 5 minutes de marge sur 2 h, le formateur n'a pas le temps de
  diagnostiquer un échec qui vient des tests.
- **TP4 (1h15)** : le volume (4 parties, 10 relevés) paraît tenable, à condition que React DevTools
  soit installé avant la séance ; les parties Profiler et Performance n'ont pas pu être chronométrées
  ici (faites par substituts scriptés).
- **Imports des starters** : pour un stagiaire qui garde son projet (comme demandé ici), chaque fusion
  produit 9 conflits dont 2 fusions silencieuses qui cassent la compilation. Aucun créneau n'est prévu
  pour cela dans la grille ; c'est pourquoi la formation fournit un starter par jour, mais rien ne le
  dit explicitement aux stagiaires.

### Bugs des starters et de la solution

| Où | Bug | Effet | Correction proposée |
|---|---|---|---|
| starter J3, `e2e/tp8.spec.ts` + `playwright.config.ts` | `fullyParallel: true` avec un serveur mock à état global ; le test d'échec serveur met `_chaos?rate=1` pour tous | le test d'indice échoue à chaque exécution parallèle, solution comprise | `test.describe.configure({ mode: "serial" })` dans `tp8.spec.ts`, ou un taux d'échec par en-tête de requête plutôt que global |
| starter J2 | envoi d'indice remplacé par `console.log` sans le dire ; 12 événements du Tombeau Maudit retirés | le scénario du TP3 n'est plus reproductible ; fusion silencieuse | l'annoncer dans le README ou garder l'envoi d'indice |
| starter J2 | `StatsView` « Énigmes résolues » toujours à 0 ; « Fin estimée » jamais recalculée | la résolution reste dans le state local de `usePuzzles` | sans conséquence au jour 3 (API) ; à signaler au TP5 étape 4 |
| starter J2 | README : Playwright « avant le TP7 » | les tests d'acceptation du TP6 en ont besoin | « avant le TP6 » |
| starters J2 et J3 | 2 vulnérabilités hautes en développement (vite 8.2.0 à 8.2.2, source-map-js) | aucune en production | mettre à jour vite dans les lockfiles |
| starter J1 | `index.html` en `lang="en"` | lecteurs d'écran en anglais sur une interface française | `lang="fr"` |
| starter J3 | `src/data/mockRooms.ts` et `roomCountFromUrl` restent après le TP8 | code mort | à retirer de la solution, ou à mentionner |
| solution complète et solution J1 | 1 avertissement oxlint `only-export-components` | « lint propre » annoncé au sens 0 erreur seulement | contexte en deux fichiers |
| `App.tsx` des starters | tiret cadratin (U+2014) dans l'en-tête « Poste de supervision ... N salles » | aucun | |

### Les cinq écarts les plus importants

1. **Les tests e2e du TP8 échouent en parallèle, solution officielle comprise** (6/7 et 3/4 à chaque
   exécution) alors que la fiche, la correction et les notes annoncent 7/7 et « 4 tests verts ».
2. **L'effet de `staleTime` est mal décrit** dans la correction et les notes du jour 3 : il ne
   supprime pas un état de chargement (déjà absent grâce à `gcTime`), il supprime une requête. C'est
   la confusion que le cours §2.4 et la FAQ Q6 demandent de lever.
3. **Le starter du jour 2 n'est pas la correction du jour 1** : l'envoi d'indice disparaît sans
   conflit, et les deux imports produisent des fusions silencieuses qui ne compilent plus.
4. **Durée d'observation 10 s dans la fiche TP4, 8 s dans tous les chiffres de référence** : les
   stagiaires trouvent 7 et 35 au lieu de 6 et 30. S'y ajoute le palier 3 du TP5, qui ne dit pas s'il
   faut garder le compiler (le jour 3 repart sans).
5. **Les chiffres de fin de formation ne sont plus tous justes** : bundle de 236 kB et non 202 kB
   après TanStack Query, 10 tests Vitest annoncés au jour 2 contre 8 ailleurs, état d'erreur du TP8 à
   10 s et non « quelques secondes ».

## Relecture indépendante avant le push (2026-12-14)

Cinq relecteurs neufs, en lecture seule, qui n'ont pas écrit le code (pack architecte, skill `relecture-equipe`).

| Relecteur | Verdict | Points |
|---|---|---|
| Vérificateur (conformité aux fiches TP) | APPROUVÉ | rien de manquant ni de contraire à la consigne ; suspension du polling et préchargement au focus jugés « en trop, justifiés » ; e2e 6/7 (défaut connu des tests), 7/7 en série |
| UX | À CORRIGER | 1. échec du polling : la console et le détail sont remplacés par l'écran d'erreur ; 2. indice perdu si l'envoi échoue |
| Simplicité | APPROUVÉ | mineur : le `3000` du polling est répété dans `RoomDetail.tsx` et `rooms.ts` |
| Cas limites | À CORRIGER (point 1) | même point 1 que l'UX ; indice perdu ; clignotement possible si deux énigmes sont résolues coup sur coup (l'invalidation de la première relit le détail pendant que la seconde est en vol) |
| Sécurité | APPROUVÉ | rien |

### Bug réel corrigé : un échec du polling démontait l'écran

- **Reproduction** (script Playwright, lectures `GET /api/rooms*` en 500 après le chargement) : au bout
  de **9,1 s** (3 nouvelles tentatives), la liste, le détail et la saisie en cours disparaissent au profit
  de « Impossible de charger les salles » ; au retour du réseau, le détail est remonté et le minuteur
  repart de 45:00.
- **Cause** : en TanStack Query v5, une relecture en échec passe `isError` à vrai **en gardant `data`**.
  `App.tsx` et `RoomDetail.tsx` testaient `isError` avant les données.
- **Correction** (commit `fix:` séparé, plan validé par Romain) : écran d'erreur seulement sans aucune
  donnée ; sinon console et détail restent montés avec un bandeau `role="alert"` (« les données
  affichées peuvent être anciennes »). Après correction, même script : rien ne disparaît, saisie
  conservée, minuteur continu (44:36 après 24 s), deux bandeaux affichés.
- **Solution officielle** : `App.tsx` n'a pas le défaut (erreur et console rendues côte à côte),
  `RoomDetail.tsx` l'a (`if (isError) return <p role="alert">…`). Le cours §2.10 donne le même modèle
  (`if (isError) return …` avant les données) : à corriger dans le cours et la solution en
  `if (!room)` (ou `isError && !data`).

### Écartés (consignés, code inchangé)

- **Indice perdu en cas d'échec** : `HintForm` vide le champ dès l'envoi. La fiche ne demande rien et la
  correction officielle fait de même : écart de consigne, déjà noté au bilan du jour 3.
- **Deux énigmes résolues coup sur coup** : l'`onSettled` de la première invalide `["rooms"]` pendant
  que la seconde est en vol ; la relecture peut ramener la seconde à « non résolue » jusqu'à son propre
  `onSettled`. Se corrige seul en moins d'une seconde ; la solution officielle a le même comportement.
  Piste pour la correction : n'invalider que si `queryClient.isMutating({ mutationKey }) === 1`.
- **`3000` répété** : la suspension du polling dans `RoomDetail.tsx` redonne la valeur de
  `roomQueryOptions`. Non bloquant.

### Audit adversarial (agent `auditeur`, qui n'a pas écrit le code)

Aucune faille critique ni haute. Une trouvaille moyenne, consignée sans correctif : pendant une panne des
lectures, un clic « Marquer résolue » réécrit le cache (`setQueryData` remet `isError` à faux), ce qui
masque le bandeau « données anciennes » du détail ; si le PATCH échoue aussi, le message « la
modification a été annulée » n'apparaît qu'après la relecture d'`onSettled` et ses 3 nouvelles
tentatives (environ 9 s). Pas de donnée corrompue ; la solution officielle a le même délai. Correctifs
proposés : `isStale={isError || failureCount > 0}` dans `RoomDetail.tsx`, et une invalidation non
attendue (`void queryClient.invalidateQueries(...)`) dans `onSettled`.
