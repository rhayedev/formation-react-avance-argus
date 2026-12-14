# Fiche - `useQuery` et données absentes : hooks, chargement et erreurs

**En une phrase** : tant que la requête n'a pas répondu, `data` vaut `undefined` ; comme les règles des hooks interdisent un `return` anticipé avant d'avoir appelé tous les hooks, on sépare le composant qui **charge** du composant qui **affiche**, et on décide d'afficher une erreur d'après l'**absence de données**, pas d'après `isError`.

## Le problème

```tsx
// useCountdown est appelé avec 0 au premier rendu, et son state initial reste 0 ensuite
function RoomDetail({ roomId }: { roomId: string }) {
  const { data: room } = useRoomQuery(roomId);
  const secondsLeft = useCountdown(room?.durationSeconds ?? 0);
  // ...
}
```

`useCountdown(initialSeconds)` n'utilise sa valeur initiale **qu'au premier rendu**. Au premier rendu `room` est `undefined`, donc le minuteur démarre à 0 et ne se corrige jamais quand la donnée arrive.

On ne peut pas non plus écrire `if (!room) return ...` avant le hook : un `return` anticipé **avant** un hook casse les règles des hooks (fiche 12).

## La solution : séparer chargement et affichage

```tsx
function RoomDetail({ roomId }: { roomId: string }) {
  const { data: room, isError } = useRoomQuery(roomId);

  if (!room) {
    return isError
      ? <p role="alert">Impossible de charger cette salle.</p>
      : <p role="status">Chargement de la salle...</p>;
  }
  return <RoomPanel room={room} />;   // les hooks de RoomPanel s'exécutent avec une donnée présente
}

function RoomPanel({ room }: { room: Room }) {
  const secondsLeft = useCountdown(room.durationSeconds);   // donnée garantie
  // ...
}
```

Un premier composant gère l'attente et l'erreur ; il rend un second qui reçoit la donnée **en props, garantie présente**. Tous les hooks du second composant s'exécutent avec une valeur correcte.

## Le piège : `if (isError)` avant `if (!room)`

Dans un composant en polling, une erreur de rafraîchissement met la requête en **état d'erreur tout en gardant les données précédentes**. Si le code fait :

```tsx
if (isPending) return <Chargement />;
if (isError) return <Erreur />;          // ne regarde pas si data existe
return <RoomPanel room={room} />;
```

alors **un seul échec réseau pendant le polling** remplace tout l'écran de la salle par un message d'erreur, démontant le panneau (et son état local) alors qu'on avait des données parfaitement affichables.

Règle : **afficher l'erreur seulement quand on n'a rien à montrer** (`!room`, ou `isError && !data`). Quand des données existent, on garde l'écran et, au besoin, on signale discrètement que l'actualisation a échoué.

## Autres pièges

- **Valeur par défaut qui masque l'absence** (`room?.durationSeconds ?? 0`) : le code a l'air de marcher et produit un état faux.
- **`key` pour réinitialiser** : si `roomId` change, passer `key={roomId}` à `RoomPanel` repart d'un minuteur neuf pour la nouvelle salle (fiche 25).

## Questions fréquentes

**`placeholderData` ou `initialData` ?** Ils fournissent une donnée provisoire pour éviter l'état vide. Ils changent la forme du problème sans supprimer la nécessité de distinguer "pas de donnée" et "erreur".

**Suspense avec TanStack Query ?** Il existe `useSuspenseQuery`, qui supprime le cas `undefined` en déléguant l'attente à `Suspense` (fiche 39) et l'erreur à un Error Boundary (fiche 40). Hors du périmètre du TP.

## À retenir

- `data` est `undefined` avant la réponse : ne jamais initialiser un hook avec un `?? 0`
- Séparer le composant qui charge de celui qui affiche, avec la donnée en props
- Décider de l'erreur d'après `!data`, pas seulement `isError`
- Une erreur de polling ne doit pas faire disparaître l'écran
