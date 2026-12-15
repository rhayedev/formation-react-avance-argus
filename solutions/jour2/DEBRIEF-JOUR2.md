# Plan de passage : débriefs du jour 2

Document formateur. À ouvrir à côté du code : chaque point renvoie à un repère `DEBRIEF TPx` dans les fichiers.

- Retrouver les repères d'un TP : `grep -rn "DEBRIEF TP5" src e2e vite.config.ts`
- Compteurs fiables : `npm run build && npm run preview`. En `npm run dev`, StrictMode les double.

## L'essentiel, si tu n'as que deux minutes par TP

| TP | La phrase à faire retenir |
|---|---|
| TP4 | Une optimisation sans mesure est une opinion. |
| TP5 | `memo` ne sert que si toutes les props sont stables, et il ne protège pas du contexte. |
| TP6 | Le code splitting déplace un coût là où il est rarement payé, il ne le supprime pas. |
| TP7 | Un test vert ne prouve que ce qu'il vérifie : casser le code pour savoir s'il sert. |

---

## TP4 : diagnostiquer (débrief à 10h55, 5 min)

**Fichiers, dans l'ordre**

1. `src/App.tsx` : le state `rooms` change toutes les 1,5 s, tout part de là.
2. `src/sensors/useSensorSimulator.ts` : une seule salle change de référence. C'est ce qui rendra `memo` possible.
3. `src/lib/estimateCompletion.ts` : le calcul qui domine Bottom-Up.
4. `Console.tsx` **du starter** (`starters/jour2-tp4/src/components/Console.tsx`) : la `key` sur `RoomDetail`, lien avec la réconciliation vue le matin. N'ouvre pas celui de la solution, il montre tout le TP6.

**Question à poser**

- « Le contexte n'a rien à voir avec les salles. Pourquoi le Provider rend-il à chaque tick ? » Parce que son parent, `App`, rend.

**Attention** : ne révèle pas encore la solution du contexte instable (P2). Ils doivent la découvrir au TP5. N'ouvre pas `GameSessionContext.tsx` pendant ce débrief.

---

## TP5 : corriger (débrief à 12h25, 5 min)

**Fichiers, dans l'ordre**

1. `src/components/RoomCard.tsx` : `memo`, puis `isSelected` en booléen, puis `[room.puzzles]`.
2. `src/context/GameSessionContext.tsx` : pourquoi `memo` seul n'a rien changé.
3. `src/components/RoomList.tsx` : le contexte lu une fois, et le piège du callback inline.
4. `src/hooks/usePuzzles.ts` puis `src/components/RoomDetail.tsx` : `memo` et `useCallback` vont par deux.
5. `vite.config.ts` : compiler désactivé, état de départ du jour 3.

**Questions à poser**

| Question | Réponse attendue |
|---|---|
| J'ai mis `memo` sur `RoomCard` et rien n'a bougé. Pourquoi ? | La carte lisait le contexte, dont la valeur était un nouvel objet à chaque tick. |
| Pourquoi `[room.puzzles]` et pas `[room]` ? | Un événement change `room`, pas `room.puzzles`. |
| Faut-il un `useMemo` sur `progress` ? | Non : calcul trivial, et un nombre se compare par valeur. |
| `HintForm` est mémoïsé. Rend-il quand on tape ? | Oui, `memo` ne bloque pas son propre state. |
| Y a-t-il mieux que mémoïser quatre enfants ? | Descendre le minuteur dans `RoomHeader` et mettre un seul `memo` sur `RoomDetail`. |

**Chiffres** (production, 5 salles)

| Mesure | Avant | Après |
|---|---|---|
| `Render RoomCard`, total en 8 s | 30 | 10 |
| `estimateCompletion` en 8 s | 30 | 5 |
| `Render EventFeed`, salle ouverte, en 5 s | 9 | 1, plus 1 par événement reçu par cette salle |

**Le piège de la dernière question.** Descendre le minuteur ne suffit pas : le simulateur fait rendre `App`, donc `RoomDetail`, à chaque tick. Mesuré sur 5 s avec des timers simulés : `EventFeed` rend 8 fois au départ, 4 fois avec le minuteur déplacé, 1 fois si on ajoute `memo` sur `RoomDetail`. C'est un compromis : quand la salle ouverte reçoit un événement, tout le panneau rend, alors qu'avec quatre `memo`, seul `EventFeed` rend parmi les enfants mémoïsés.

Si on te demande pourquoi 8 ici et 9 dans le tableau : à 3 s, la seconde et le tick du simulateur peuvent tomber dans le même rendu.

**Manipulation** : cliquer d'une salle à l'autre, console ouverte. Seules deux cartes rendent.

---

## TP6 : découper (débrief à 14h55, 5 min)

**Fichiers, dans l'ordre**

1. `src/components/Console.tsx` : `lazy` au niveau du module, puis l'ordre boundary, `Suspense`, vue, puis `key={view}`.
2. `src/views/StatsView.tsx` : export par défaut, et `recharts` qui pèse l'essentiel.
3. `src/views/DebugView.tsx` : 0,8 kB, fallait-il la découper ?
4. `e2e/code-splitting.spec.ts` : le test regarde le réseau, pas le code.

**Questions à poser**

| Question | Réponse attendue |
|---|---|
| Le fallback s'affiche-t-il à chaque clic sur l'onglet ? | Non, au premier seulement. |
| Fallait-il découper `DebugView` ? | Pour la taille, non. C'est un exercice. |

**Chiffres** : fichier principal de 617 à 202 kB, `StatsView` 417 kB, `DebugView` 0,8 kB.

**Manipulations**

1. Onglet Network : `StatsView` n'est demandé qu'au premier clic.
2. Bloquer la requête, recharger la page, cliquer sur Statistiques : message d'erreur, les autres onglets fonctionnent.
3. Débloquer et revenir sur Statistiques sans recharger : l'erreur reste. `lazy` garde l'échec en cache.

---

## TP7 : tester (débrief à 16h40, 5 min)

**Fichiers, dans l'ordre**

1. `vite.config.ts` et `src/test/setup.ts` : `vitest/config`, `include`, `cleanup`.
2. `src/components/HintForm.test.tsx` : tester ce que voit l'utilisateur.
3. `src/hooks/useCountdown.test.ts` : une seconde par `act`.
4. `src/components/RoomCard.test.tsx` : quand mocker.
5. `e2e/console.spec.ts` : à 16h45, avec Playwright.

**Questions à poser**

| Question | Réponse attendue |
|---|---|
| Pourquoi pas un seul `act` de 2000 ms ? | Le compteur ne baisse que de 1 : le timer suivant est armé après le rendu. |
| Si on remet `onExpire` dans les dépendances de l'effet, le 3e test de `useCountdown` échoue-t-il ? | Non, il reste vert. Son titre promet plus qu'il ne vérifie. |

**Manipulations** (à annuler ensuite)

| Casser | Résultat |
|---|---|
| `s - 1` en `s - 2` dans `useCountdown` | 2 tests rouges |
| Retirer `setMessage("")` dans `HintForm` | 1 test rouge |
| `[secondsLeft]` en `[secondsLeft, onExpire]` dans `useCountdown` | aucun test rouge : c'est la leçon |
