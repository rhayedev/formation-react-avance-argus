# Mesures (projet Argus du stagiaire)

Protocole commun, sauf mention contraire :

- build de production (`npm run build`), servi par `vite preview` sur le port 4173 ;
- Chromium 1.65.2 piloté par Playwright (script hors projet `measure.mjs`, qui lit les messages
  `console.count` émis par la page) ;
- chaque scénario part d'un chargement neuf de la page ;
- « 10 s » = 10 secondes après `page.goto`, ce qui couvre le rendu initial et 6 ticks du simulateur
  (t ≈ 1,5 / 3 / 4,5 / 6 / 7,5 / 9 s) ;
- la production n'a pas `StrictMode` doublé : les chiffres sont des rendus réels.

## TP4 : diagnostic (code du starter du jour 2 fusionné, sans correction)

### Étape 1 : ouverture de `/?rooms=20`

La page affiche 20 cartes (5 salles de démo dupliquées `#6` à `#20`). Aucune erreur de page.

### Étape 2 : compteurs `Render RoomCard` par tick (10 s)

| Scénario | Commits relevés | `Render RoomCard` par tick | Salles ayant reçu un événement par tick | Total `RoomCard` en 10 s | `estimateCompletion` en 10 s |
|---|---|---|---|---|---|
| `/?rooms=20` | montage + 6 ticks | **20** à chaque tick | **1** | 140 (7 par carte) | 140 |
| `/` (5 salles) | montage + 6 ticks | **5** à chaque tick | **1** | 35 (7 par carte : 7, 7, 7, 7, 7) | 35 |

Chronologie brute (5 salles) : t = 41, 1563, 3058, 4559, 6058, 7558, 9059 ms, chaque fois `RoomCard x5`
et `estimateCompletion x5`. Un tick = une salle reçoit un événement (simulateur), mais toutes les cartes
se rendent.

### Étape 3 : salle ouverte (5 salles, clic sur « Le Tombeau Maudit » à t = 10 s, puis 10 s d'observation)

| Compteur | Rendus pendant les 10 s qui suivent le clic |
|---|---|
| `Render EventFeed` | **17** (1 montage + 1 par seconde du minuteur + 1 par tick du simulateur) |
| `Render PuzzleList` | **17** |
| `Render RoomCard` (chaque carte) | 8 (1 au changement de sélection + 7 ticks) |
| `estimateCompletion` | 40 |

`EventFeed` et `PuzzleList` se rendent à chaque seconde alors que ni les énigmes ni les événements ne
changent pendant la plupart de ces secondes. Remarque : dans mon projet, `EventFeed` reçoit en plus un
tableau `room.events + indices` recréé à chaque rendu (choix de fusion du jour 2), ce qui ne change rien
au compte ici (il se rendait déjà à chaque seconde par son parent).

### Étapes 4 à 7 : Profiler React (substitut scripté)

L'extension React Developer Tools ne se pilote pas depuis un agent (installation d'extension, réglages,
lecture du panneau). **Étape 4 non exécutable telle quelle.** Substitut : un faux
`__REACT_DEVTOOLS_GLOBAL_HOOK__` injecté par Playwright (`why.mjs`, hors projet) reçoit chaque commit,
parcourt l'arbre de fibres avec la même règle que DevTools (sous-arbre sauté si `child` inchangé,
composant rendu si le drapeau `PerformedWork` est posé) et déduit la raison : props modifiées (lesquelles),
hook modifié, contexte lu, parent rendu. Serveur de développement (noms non minifiés), 5 salles.
Ce substitut ne mesure pas les durées de rendu (vue Ranked) : les durées viennent de l'étape 9.

#### Étape 5 : sans salle sélectionnée, un commit de tick du simulateur

```
App              [hooks: 0]                     <- setRooms du simulateur
GameSessionProvider [parent rendu]              <- nouvelle `value` (objet littéral)
Console          [props: rooms ; parent rendu]
Dashboard        [props: rooms ; contexte lu ; parent rendu]
Sidebar          [props: rooms ; parent rendu]
RoomList         [props: rooms ; parent rendu]
RoomCard x1      [props: room ; contexte lu ; parent rendu]   <- la salle qui a reçu l'événement
RoomCard x4      [contexte lu ; parent rendu]                 <- aucune prop changée
```

Carte sans événement : raison = **parent rendu** (`RoomList`) **et contexte changé** (`value` du provider
recréée parce que `App` se rend à chaque tick). Composant le plus coûteux du commit : `RoomCard`
(il appelle `estimateCompletion`, voir étape 9).

#### Étape 6 : salle sélectionnée, commit d'une seconde du minuteur

```
RoomDetail   [hooks: 0]                               <- useCountdown (setSecondsLeft)
RoomHeader   [props: remainingSeconds ; parent rendu] <- seul rendu légitime
ProgressBar  [parent rendu]                           <- value identique
PuzzleList   [props: onSolve ; parent rendu]          <- `solve` recréée à chaque rendu de usePuzzles
EventFeed    [props: events ; parent rendu]           <- tableau fusionné recréé (mon RoomDetail)
HintForm     [props: onSubmit ; parent rendu]         <- `handleHintSubmit` recréée
```

Au clic de sélection, les 5 `RoomCard` se rendent aussi (`contexte lu ; parent rendu`), alors que
seules 2 cartes changent d'apparence (l'ancienne et la nouvelle sélection).

#### Étape 7 : « Highlight updates »

Non exécutable (option de l'extension). Équivalent tiré du même relevé : à chaque tick, toute la colonne
de cartes « clignoterait » (20 cadres sur 20 avec `?rooms=20`) ; salle ouverte, tout le panneau de détail
clignoterait chaque seconde.

### Étape 8 : Chrome Performance, CPU 4x, `/?rooms=20`, 10 s (build de production)

Ralentissement par CDP `Emulation.setCPUThrottlingRate { rate: 4 }`, tâches longues relevées par
`PerformanceObserver({ type: "longtask" })`.

| CPU | Tâches longues (> 50 ms) en 10 s | Durées | Total |
|---|---|---|---|
| 4x | **7** (montage + 6 ticks) | 78, 66, 61, 61, 63, 61, … ms | 451 ms |
| 1x (machine de développement) | 0 | | 0 |

Chaque tick du simulateur produit une tâche longue en CPU 4x : la page ne répond plus aux clics pendant
environ 60 ms toutes les 1,5 s.

### Étape 9 : Bottom-Up (profil CPU CDP, CPU 4x, `/?rooms=20`, 10 s)

Temps propre par fonction (hors `(idle)` et `(program)`) :

| Temps propre | Fonction (minifiée) | Identification |
|---|---|---|
| **416 ms** | `KB` (index-CGRSy9bO.js) | `estimateCompletion` (boucle de 60 000 `sin * cos`) |
| 10 ms | `qB` | `RoomCard` |
| < 6 ms | le reste | React, DOM |

`estimateCompletion` concentre l'essentiel du temps JavaScript : 140 appels en 10 s, environ 3 ms
chacun en CPU 4x, appelés depuis le corps de `RoomCard`.

### Étape 10 : tableau de diagnostic (livrable)

| Problème observé | Preuve (outil et valeur mesurée) | Cause | Piste de correction pour le TP5 |
|---|---|---|---|
| Toutes les cartes se rendent à chaque événement capteur | `console.count` : 20 `RoomCard` par tick avec `?rooms=20` pour 1 salle modifiée (140 en 10 s) ; relevé des commits : 4 cartes sur 5 « parent rendu ; contexte lu », sans prop changée | `App` change `rooms` à chaque tick, `RoomList` re-rend toutes ses cartes ; en plus chaque carte lit le contexte | `React.memo` sur `RoomCard` |
| La `value` du contexte change à chaque tick alors que la sélection ne change pas | relevé des commits : `GameSessionProvider [parent rendu]` à chaque tick, cartes « contexte lu » | objet littéral `value` recréé à chaque rendu du provider | `useMemo` sur `value` (+ `selectRoom` stable) ; mieux : `RoomCard` pur, `RoomList` lit le contexte |
| Calcul coûteux refait pour chaque carte à chaque tick | `console.count` : 140 `estimateCompletion` en 10 s ; Bottom-Up CPU 4x : 416 ms de temps propre, 7 tâches longues de 61 à 78 ms | `estimateCompletion(room.puzzles)` appelé dans le corps de `RoomCard` à chaque rendu | `useMemo(() => estimateCompletion(room.puzzles), [room.puzzles])` |
| Le panneau de détail se rend entièrement chaque seconde | `console.count` : 17 `EventFeed` et 17 `PuzzleList` en 10 s ; relevé : `ProgressBar [parent rendu]`, `PuzzleList [props: onSolve]`, `HintForm [props: onSubmit]`, `EventFeed [props: events]` | `useCountdown` met à jour le state de `RoomDetail` chaque seconde ; callbacks et tableau d'événements recréés | `React.memo` sur les enfants, `useCallback` sur `solve` et `handleHintSubmit`, `useMemo` sur le tableau d'événements ; ou isoler le minuteur dans `RoomHeader` |
| Changer de salle fait rendre toutes les cartes | relevé : 5 `RoomCard [contexte lu]` au clic | chaque carte lit `selectedRoomId` | carte pure avec `isSelected` en prop : seules 2 cartes changent |

## TP5 : mémoïsation (compiler désactivé)

Même protocole ; scénario standard : 5 salles, 10 s, puis clic sur « Le Tombeau Maudit » et 10 s.
Référence TP4 : `RoomCard` 7, 7, 7, 7, 7 (35) ; `estimateCompletion` 35 ; après sélection `RoomCard` 40,
`estimateCompletion` 40, `EventFeed` 17, `PuzzleList` 17.

### Palier 1, étape 1 : `React.memo` sur `RoomCard`

| Mesure | TP4 | Après étape 1 |
|---|---|---|
| `RoomCard` en 10 s | 7, 7, 7, 7, 7 (35) | 7, 7, 7, 7, 7 (35) |
| `RoomCard` 10 s après sélection | 40 | 40 |

Aucun gain. Raison (relevé des commits de l'étape 5 du TP4) : la carte lit le contexte et la `value` du
provider est un nouvel objet à chaque rendu d'`App` ; `memo` ne protège pas d'un changement de contexte.

### Palier 1, étape 2 : `value` du contexte stabilisée (`useMemo`)

| Mesure | TP4 | Étape 1 | Étape 2 |
|---|---|---|---|
| `RoomCard` en 10 s | 35 (7 par carte) | 35 | **11** (2, 2, 1, 2, 4 : 5 au montage + 1 par tick) |
| `estimateCompletion` en 10 s | 35 | 35 | 11 |
| `RoomCard` 10 s après sélection | 40 | 40 | 12 (5 au clic + 7 ticks) |

Chronologie : montage `RoomCard x5`, puis `RoomCard x1` à chacun des 6 ticks. Les compteurs par carte
dépendent du tirage aléatoire du simulateur (une carte touchée 3 fois monte à 4).

### Palier 1, étape 3 : `RoomCard` pur (`isSelected`, `onSelect` en props), `RoomList` lit le contexte

| Mesure | TP4 | Étape 2 | Étape 3 |
|---|---|---|---|
| `RoomCard` en 10 s | 35 | 11 | **11** |
| `RoomCard` 10 s après sélection | 40 | 12 | **8** (1 au clic + 7 ticks) |

Contrôle « une carte ne se rend que quand sa salle reçoit un événement » (run séparé de 10 s) :

| Salle | Rendus | Événements affichés sur la carte |
|---|---|---|
| Le Tombeau Maudit | 3 | 2 |
| Le Vaisseau Fantôme | 2 | 1 |
| Le Laboratoire Interdit | 3 | 2 |
| La Bibliothèque Hantée | 1 | 0 |
| Le Manoir des Secrets | 2 | 1 |

Rendus = 1 (montage) + événements reçus, pour chaque carte.

### Palier 2, étape 4 : `useMemo(() => estimateCompletion(room.puzzles), [room.puzzles])`

| Mesure | TP4 | Étape 3 | Étape 4 |
|---|---|---|---|
| `estimateCompletion` en 10 s | 35 | 11 | **5** (montage seulement) |
| `estimateCompletion` 10 s après sélection | 40 | 8 | **0** |
| `RoomCard` en 10 s | 35 | 11 | 11 |

Dépendance `room.puzzles` et non `room` : le simulateur recrée l'objet `room` à chaque événement mais
garde le même tableau `puzzles`. Avec `[room]`, le calcul serait refait à chaque événement de la salle
(11 au lieu de 5).

### Palier 2, étape 5 : panneau de détail

`memo` sur `EventFeed`, `PuzzleList`, `ProgressBar`, `HintForm` ; `useCallback` sur `solve` (`usePuzzles`)
et `handleHintSubmit` ; `useMemo` sur le tableau d'événements fusionné (`room.events` + indices).

| Mesure, 10 s après sélection | TP4 | Étape 4 | Étape 5 |
|---|---|---|---|
| `Render EventFeed` | 17 | 18 | **2** (montage + 1 événement reçu par la salle ouverte) |
| `Render PuzzleList` | 17 | 18 | **1** (montage) |
| `RoomCard` | 40 | 8 | 8 |
| `estimateCompletion` | 40 | 0 | 0 |

Relevé des commits (serveur de dev) : chaque seconde, seuls `RoomDetail [hooks: 0]` et
`RoomHeader [props: remainingSeconds]` se rendent. À un tick, `RoomDetail` et `RoomHeader` se rendent
aussi (parent rendu), les quatre enfants mémoïsés sautent leur rendu.
Contrôle fonctionnel du jour 1 rejoué : OK (minuteur, focus, progression, indices, défilement).

### Palier 3, étape 6 : React Compiler activé (mémoïsation manuelle conservée)

Code de la fiche recopié tel quel dans `vite.config.ts` : il compile (`reactCompilerPreset` est bien
exporté par `@vitejs/plugin-react` 6.0.5) et le bundle contient le cache du compiler
(`react.memo_cache_sentinel`).

| Mesure | Étape 5 | Étape 6 |
|---|---|---|
| `RoomCard` en 10 s | 11 | 11 |
| `estimateCompletion` en 10 s | 5 | 5 |
| `EventFeed` / `PuzzleList` 10 s après sélection | 2 / 1 | 1 / 1 |

(`EventFeed` 1 ou 2 selon que le simulateur touche ou non la salle ouverte pendant la fenêtre.)

### Palier 3, étape 7 : `useMemo` et `useCallback` manuels retirés, `React.memo` conservés

| Mesure | Étape 5 (manuel, sans compiler) | Étape 7 (compiler, `memo` gardés) | Contrôle : compiler **sans** `memo` sur `RoomCard` (non committé) |
|---|---|---|---|
| `RoomCard` en 10 s | 11 | **11** | 35 (7 par carte) |
| `estimateCompletion` en 10 s | 5 | **5** | 5 |
| `RoomCard` 10 s après sélection | 8 | 8 | 40 |
| `PuzzleList` 10 s après sélection | 1 | **1** | 1 |
| `EventFeed` 10 s après sélection | 2 | 5 (1 + 4 événements reçus par la salle ouverte pendant ce run) | 3 |

Ce que le compiler a remplacé : les 5 mémoïsations manuelles (`value` du contexte, `estimateCompletion`,
`solve`, tableau d'événements, `handleHintSubmit`). Ce qui reste utile à la main : `React.memo` sur
l'élément de liste `RoomCard`. Sans lui, le calcul coûteux reste mémoïsé (5 appels) mais la fonction
`RoomCard` tourne pour toutes les cartes à chaque tick (35 rendus), comme l'annonce le cours §2.1.

## TP6 : code splitting

### Étape 1 : build avant découpage (React Compiler actif depuis le TP5)

| Fichier | Taille | gzip |
|---|---|---|
| `index-*.js` | **622,52 kB** | 183,56 kB |
| `index-*.css` | 4,31 kB | 1,29 kB |

Avertissement Vite : « Some chunks are larger than 500 kB after minification ». Pour mémoire, le même code
sans compiler (import du jour 2) faisait 617,16 kB : le compiler ajoute environ 5 kB.

### Étape 4 : build après découpage (`lazy` + `Suspense` + `ErrorBoundary`)

| Fichier | Avant | Après | gzip après |
|---|---|---|---|
| `index-*.js` (principal) | 622,52 kB | **206,91 kB** | 66,03 kB |
| `StatsView-*.js` (recharts inclus) | | 417,56 kB | 119,07 kB |
| `DebugView-*.js` | | 1,01 kB | 0,51 kB |

Plus d'avertissement « larger than 500 kB » (StatsView fait 417,56 kB). Le principal passe à 205,23 kB
après l'étape 2 seule ; `react-error-boundary` ajoute 1,7 kB.

### Étape 5 : réseau (build de production, script `network-tp6.mjs`)

| Moment | Fichiers `*View-*.js` demandés |
|---|---|
| Chargement de la page | aucun |
| Premier clic sur Statistiques | `StatsView-Dr8ZOm21.js` |
| Retour Supervision puis second clic | aucun de plus (module en cache) |

Sous « Slow 4G » émulé par CDP (latence 562,5 ms, 1,4 Mbit/s) : fallback « Chargement de la vue... »
visible, vue affichée 1 350 ms après le clic.

### Étape 6 : échec de chargement (requête `StatsView-*.js` bloquée)

| Contrôle | Résultat |
|---|---|
| Message affiché | `role="alert"` « Impossible de charger cette vue. » |
| Onglet Debug capteurs ensuite | s'affiche |
| Supervision, sélection d'une salle | fonctionne |
| Erreurs de page non interceptées | aucune |
| Retour sur Statistiques **après rétablissement du réseau** | toujours « Impossible de charger cette vue. » |

La dernière ligne n'est pas demandée par la fiche : `React.lazy` met en cache la promesse rejetée, la
vue ne peut plus être chargée sans recharger la page.

### Étape 7 : tests d'acceptation `npm run e2e` (serveur de dev lancé par Playwright)

| Code | `e2e/code-splitting.spec.ts` |
|---|---|
| `Console.tsx` de l'étape 1 (imports statiques, remis temporairement) | 2 échecs (`toHaveLength` ; second test : page blanche, timeout 30 s sur le clic) |
| Après étapes 2 et 3 | **2 réussis** (1,7 s) |

Dans le second test, sans `ErrorBoundary`, le blocage de `StatsView` fait planter tout l'arbre : la
page est blanche et le test attend 30 s un onglet qui n'existe plus.

### Bonus : préchargement au survol (et au focus clavier) de l'onglet

Build de production, temps entre le clic et l'apparition du titre de la vue (`requestAnimationFrame`),
survol 6 s avant le clic quand il y a préchargement :

| Réseau | Sans survol préalable | Avec survol préalable |
|---|---|---|
| normal (local) | 333 ms, 1 requête après le clic | 345 ms, 0 requête après le clic |
| Slow 4G émulé | **1 250 ms**, 1 requête après le clic | **344 ms**, 0 requête après le clic |

Le fallback « Chargement de la vue... » apparaît dans les 4 cas : même module déjà téléchargé,
`lazy` appelle `import()` qui rend une promesse non résolue au premier rendu, React suspend et garde le
fallback environ 300 ms (délai minimal d'affichage d'un fallback dans React 19). Pour l'éviter, il
faudrait changer d'onglet dans une transition (`startTransition`), hors du périmètre du TP.

## TP8 : polling de la liste (`refetchInterval: 3000`)

Build de production, API mock servie par `vite preview` (5 salles), `/api/_reset` avant chaque run,
13 s après `page.goto`. React Compiler actif (laissé depuis le TP5).

| Variante | Run 1 | Run 2 | Run 3 | `estimateCompletion` |
|---|---|---|---|---|
| `RoomCard` avec `React.memo` | 11 (3, 2, 3, 1, 2) | 11 (3, 1, 2, 4, 1) | 12 (3, 3, 1, 3, 2) | 5 |
| `RoomCard` **sans** `React.memo` (contrôle, non committé) | 20 (4 par carte) | 20 | 20 | 5 |

Lecture : 1 rendu initial + 3 rafraîchissements dans la fenêtre. Grâce au partage structurel, une salle
inchangée garde la même référence d'objet entre deux réponses : `memo` saute son rendu. Sans `memo`,
toutes les cartes se rendent à chaque rafraîchissement ; le compiler garde quand même
`estimateCompletion` à 5 appels.

## TP8 bonus 18 : `staleTime` du détail

Serveur de dev, `/api/_reset`, cinq visites A, B, A, B, A (Tombeau Maudit, Vaisseau Fantôme),
1 s entre les clics, requêtes `GET /api/rooms/:id` comptées pendant le scénario. 2 runs par valeur,
identiques.

| `staleTime` du détail | Requêtes de détail | A | B | Retours sur une salle déjà vue |
|---|---|---|---|---|
| 0 (défaut) | 5 | 3 | 2 | affichés tout de suite depuis le cache (38 à 48 ms), puis rechargés en arrière-plan |
| 3 000 (retenu, = période de polling) | 3 | 2 | 1 | affichés tout de suite, rechargés seulement si la donnée a plus de 3 s |
| 10 000 | 2 | 1 | 1 | affichés tout de suite, jamais rechargés au retour |

Dans les trois cas, aucun écran « Chargement de la salle… » au retour : `gcTime` (5 min) garde le
cache, `staleTime` ne décide que de la requête en arrière-plan. Premier affichage d'une salle :
820 à 870 ms de chargement (latence de l'API mock), inchangé par `staleTime`.

## TP8 bonus 19 : préchargement du détail au survol (`prefetchQuery`)

Même scénario que le bonus 18 (`staleTime` 3 s), avec ou sans survol de 400 ms avant chaque clic.
Premier affichage de chaque salle :

| Variante | A (1re visite) | B (1re visite) | Requêtes de détail |
|---|---|---|---|
| clic direct (run 1 / run 2) | chargement 387 / 846 ms | chargement 839 / 840 ms | 3 / 3 |
| survol 400 ms puis clic (run 1 / run 2) | **immédiat** 82 / 81 ms | chargement 226 / 302 ms | 4 / 3 |

Le survol de 400 ms couvre une réponse de l'API mock sur deux (latence 300 à 700 ms) ; le reste
du chargement est raccourci d'autant. Un clic direct survole aussi la carte, mais trop tard pour
gagner quoi que ce soit. Polling vérifié après l'ajout de `onPrefetch` : 11 et 11 rendus de cartes
en 13 s, le `memo` tient (la fonction de préchargement est stable).
