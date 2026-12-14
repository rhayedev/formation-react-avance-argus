# Fiche - La mise à jour optimiste

**En une phrase** : la mise à jour optimiste modifie le cache immédiatement, avant la réponse du serveur, pour que l'interface paraisse instantanée, puis annule la modification si la mutation échoue et resynchronise dans tous les cas.

## Définitions

- **Optimiste** : on suppose que la mutation va réussir et on affiche déjà le résultat.
- **`onMutate`** : appelé avant l'envoi. C'est là qu'on modifie le cache et qu'on sauvegarde l'état précédent.
- **`context`** : la valeur retournée par `onMutate`, transmise à `onError` et `onSettled`.
- **Rollback** : restaurer l'état précédent en cas d'échec.

## Pourquoi

Pour une interaction qui doit être instantanée (marquer une énigme résolue pendant une session en direct), attendre la confirmation du serveur introduit un délai perceptible.

## Les quatre temps

```tsx
useMutation({
  mutationFn: async (puzzleId: string) => {
    const res = await fetch(`/api/rooms/${roomId}/puzzles/${puzzleId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "solved" }),
    });
    // fetch ne rejette PAS pour une réponse 4xx/5xx : sans ce test, onError ne serait jamais appelé.
    if (!res.ok) throw new Error("Impossible d'enregistrer l'énigme");
    return res.json();
  },

  // 1. AVANT l'envoi
  onMutate: async (puzzleId) => {
    await queryClient.cancelQueries({ queryKey: ["rooms", roomId] });     // a. couper les requêtes en cours
    const previousRoom = queryClient.getQueryData<Room>(["rooms", roomId]); // b. sauvegarder
    queryClient.setQueryData<Room>(["rooms", roomId], (old) =>             // c. écrire le nouvel état
      old
        ? { ...old, puzzles: old.puzzles.map((p) => p.id === puzzleId ? { ...p, status: "solved" } : p) }
        : old
    );
    return { previousRoom };
  },

  // 2. EN CAS D'ÉCHEC
  onError: (_err, _puzzleId, context) => {
    if (context?.previousRoom) {
      queryClient.setQueryData(["rooms", roomId], context.previousRoom);   // rollback
    }
  },

  // 3. DANS TOUS LES CAS
  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: ["rooms"] });                // resynchroniser avec le serveur
  },
});
```

| Étape | Rôle |
|---|---|
| `cancelQueries` | évite qu'une revalidation en cours **écrase** la mise à jour optimiste en revenant avec l'ancienne donnée |
| `getQueryData` | garde l'état précédent pour le rollback |
| `setQueryData` | écrit le nouvel état tout de suite, **sans muter** l'ancien (nouvelle référence) |
| `onError` | restaure l'état sauvegardé |
| `onSettled` | succès **ou** échec : on resynchronise avec la vérité du serveur (préfixe `["rooms"]` pour la liste aussi) |

## Les pièges classiques

- **Muter le cache en place** (`old.puzzles[0].status = "solved"`) : même référence, TanStack Query et React ne voient aucun changement. On écrit toujours une **copie** (fiche 02).
- **Oublier `cancelQueries`** : avec du polling, une réponse arrivée juste après remet l'ancienne valeur : l'énigme "clignote" résolue puis non résolue.
- **Oublier `res.ok`** : `onError` ne s'exécute jamais, le rollback n'a jamais lieu, l'écran affiche un état faux.
- **Oublier `onSettled`** : après un échec, l'écran garde l'état restauré mais peut diverger du serveur.

## Quand l'éviter

Si l'échec est fréquent ou si l'état affiché à tort est grave (un paiement), mieux vaut attendre le serveur et afficher `isPending`. L'optimiste convient aux actions **rarement refusées** et **peu coûteuses à annuler**.

## À retenir

- Optimiste : on écrit dans le cache avant la réponse
- `onMutate` : `cancelQueries`, sauvegarde, `setQueryData` (copie). `onError` : restauration. `onSettled` : invalidation
- Jamais de mutation en place du cache
- Tester `res.ok`, sinon le rollback ne se déclenche pas
