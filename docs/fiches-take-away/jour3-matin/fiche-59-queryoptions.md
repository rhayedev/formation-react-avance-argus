# Fiche - `queryOptions` : définir une requête une seule fois

**En une phrase** : `queryOptions` regroupe `queryKey`, `queryFn` et les options d'une requête dans un objet typé réutilisable, pour que le composant, le test et le préchargement utilisent exactement la même définition.

## Définitions

- **`queryOptions({...})`** : fonction utilitaire qui retourne l'objet d'options tel quel, mais avec les **types** correctement déduits.
- **Définition unique** : la clé et la fonction de lecture existent à un seul endroit.

## Exemple

```tsx
import { queryOptions, useQuery } from "@tanstack/react-query";

export const roomsQueryOptions = queryOptions({
  queryKey: ["rooms"],
  queryFn: (): Promise<Room[]> => request("/api/rooms"),
  refetchInterval: 3000,
});

export function useRoomsQuery() {
  return useQuery(roomsQueryOptions);
}

// ailleurs :
// queryClient.prefetchQuery(roomsQueryOptions)
// queryClient.getQueryData(roomsQueryOptions.queryKey)
```

Le type de la donnée (`Room[]`) est déduit **une seule fois** et suivi partout où l'objet est utilisé.

## Pourquoi c'est mieux que répéter

Quand la même requête est utilisée à plusieurs endroits (un composant, un test, un préchargement), répéter `queryKey` et `queryFn` est une source de **divergences** :

- une clé qui change dans un fichier mais pas dans l'autre : deux entrées de cache, des invalidations qui ne ciblent plus rien (fiche 55) ;
- une `queryFn` copiée avec un oubli de `res.ok` à un seul endroit ;
- un type de retour différent selon l'appel.

## Le même principe pour les requêtes paramétrées

```tsx
export const roomQueryOptions = (roomId: string) =>
  queryOptions({
    queryKey: ["rooms", roomId],
    queryFn: (): Promise<Room> => request(`/api/rooms/${roomId}`),
  });

const { data } = useQuery(roomQueryOptions(roomId));
queryClient.invalidateQueries({ queryKey: roomQueryOptions(roomId).queryKey });
```

La fonction construit la clé à partir du paramètre : on **ne reconstruit jamais la clé à la main** ailleurs.

## Le piège classique

**Dupliquer la clé en dur** (`["rooms", roomId]`) dans `invalidateQueries` alors que la définition utilise une autre forme. L'invalidation ne touche rien, sans aucun message. Passer par l'objet d'options supprime cette classe d'erreurs.

## Questions fréquentes

**`queryOptions` est-il obligatoire ?** Non, `useQuery` fonctionne sans. C'est une bonne pratique dès qu'une requête sert à plusieurs endroits.

**Pourquoi une fonction utilitaire qui retourne l'objet tel quel ?** Pour le **typage** : elle lie le type de `queryFn` à `queryKey`, ce qui rend `getQueryData(clé)` correctement typé.

## À retenir

- Une requête, une définition : `queryOptions`
- Les types sont déduits une fois et suivis partout
- Pour une requête paramétrée, une fonction qui construit les options
- On ne réécrit jamais une clé à la main ailleurs
