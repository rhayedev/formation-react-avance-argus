# Fiche - TanStack Query : `QueryClient` et `useQuery`

**En une phrase** : `QueryClient` détient le cache de toute l'application, `QueryClientProvider` le met à disposition via Context, et `useQuery` lit une donnée serveur à partir d'une `queryKey` et d'une `queryFn` qui doit retourner la donnée ou lever une exception.

## Définitions

- **`QueryClient`** : l'objet qui contient le cache.
- **`QueryClientProvider`** : composant qui rend le client disponible à tous les descendants, par Context (fiche 18) : TanStack Query utilise en interne le mécanisme appris au jour 1.
- **`queryKey`** : tableau qui **identifie** la requête dans le cache.
- **`queryFn`** : fonction qui va chercher la donnée.

## Mise en place

```tsx
const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Console />
    </QueryClientProvider>
  );
}
```

Le client est créé **en dehors** du composant (ou dans un `useState`), jamais dans le corps sans précaution : un nouveau client à chaque rendu vide le cache.

## Une première requête

```tsx
function useRoomsQuery() {
  return useQuery({
    queryKey: ["rooms"],
    queryFn: async (): Promise<Room[]> => {
      const res = await fetch("/api/rooms");
      if (!res.ok) throw new Error("Impossible de récupérer les salles");
      return res.json();
    },
  });
}

function RoomList() {
  const { data: rooms, isError, error } = useRoomsQuery();

  // On décide d'après l'absence de données, pas d'après isError (fiche 60).
  if (!rooms) {
    return isError ? <ErrorMessage message={error.message} /> : <Spinner />;
  }

  return (
    <>
      {rooms.map((room) => <RoomCard key={room.id} room={room} />)}
    </>
  );
}
```

## Les trois éléments de la requête

- **`queryKey`** est un **tableau**, pas une chaîne : on y inclut les paramètres (`["rooms", roomId]`) pour permettre des invalidations ciblées ou larges (fiche 55). La clé est aussi **la dépendance** de la requête : si elle change, une nouvelle requête est lancée.
- **`queryFn`** doit **retourner la donnée** ou **lever une exception**. TanStack Query s'appuie sur l'exception pour remplir `isError` et `error`.
- **`res.ok`** : `fetch` ne rejette pas sur un 404 ou un 500 (fiche 05). Sans le test `if (!res.ok) throw ...`, une erreur HTTP passe pour une réponse valide et `isError` ne se déclenche jamais.

## Le piège classique

**Oublier `res.ok`.** C'est l'erreur la plus fréquente du TP8 : l'API renvoie un 500, `res.json()` réussit sur le corps d'erreur, et l'interface affiche des données absurdes au lieu d'un message d'erreur.

Autres pièges :

- **Mettre des paramètres dans `queryFn` mais pas dans `queryKey`** : deux appels différents partagent la même entrée de cache et se renvoient la même donnée.
- **Nouvelles tentatives** : par défaut, TanStack Query **réessaie 3 fois** avant de déclarer l'erreur, avec un délai croissant. Un état d'erreur peut donc mettre une dizaine de secondes à apparaître. Dans un test, on met `retry: false` pour l'obtenir immédiatement.

## Questions fréquentes

**`data` est-il toujours défini après le test ?** Oui : après `if (!rooms) return …`, TypeScript sait que `rooms` est défini. On teste l'absence de données plutôt que `isError`, car pendant un rafraîchissement qui échoue, `isError` est vrai **et** `data` reste présent : un `if (isError) return` effacerait un écran parfaitement affichable (fiche 60).

**Où mettre `queryFn` ?** Dans un hook dédié (`useRoomsQuery`) ou un objet `queryOptions` (fiche 59), pas inline dans chaque composant.

## À retenir

- `QueryClient` = le cache ; le Provider le distribue par Context
- `queryKey` : tableau qui identifie la requête, avec ses paramètres
- `queryFn` : retourne la donnée ou lève une exception ; tester `res.ok`
- Trois nouvelles tentatives par défaut : `retry: false` en test
