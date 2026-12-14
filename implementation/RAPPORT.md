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
