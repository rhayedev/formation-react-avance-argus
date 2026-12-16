# Fiche - `useMutation` : modifier des données

**En une phrase** : `useMutation` encapsule une action qui modifie le serveur (POST, PATCH, DELETE) ; contrairement à `queryFn`, elle n'est jamais appelée automatiquement mais seulement via `mutate(...)`, et `onSuccess` est l'endroit habituel pour invalider le cache concerné.

## Définitions

- **Mutation** : une action qui modifie des données côté serveur.
- **`mutationFn`** : la fonction qui exécute l'action. Elle reçoit les variables passées à `mutate`.
- **`mutate(variables)`** : déclenche la mutation.
- **`isPending`** : vrai pendant l'exécution de la mutation.
- **`onSuccess`, `onError`, `onSettled`** : callbacks appelés au succès, à l'échec, ou dans les deux cas.

## Exemple : envoyer un indice

```tsx
function useSendHintMutation(roomId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (message: string) => {
      const res = await fetch(`/api/rooms/${roomId}/hints`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      if (!res.ok) throw new Error("Envoi de l'indice impossible");
      return res.json();
    },
    onSuccess: () => {
      // Préfixe ["rooms"] : invalide la liste (compteur de la carte) ET le détail de la salle.
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });
}

function HintForm({ roomId }: { roomId: string }) {
  const { mutate: sendHint, isPending } = useSendHintMutation(roomId);

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      const message = new FormData(e.currentTarget).get("message") as string;
      sendHint(message);
    }}>
      <input name="message" />
      <button disabled={isPending}>Envoyer</button>
    </form>
  );
}
```

## Query ou mutation ?

| | `useQuery` | `useMutation` |
|---|---|---|
| Rôle | **lire** | **modifier** |
| Déclenchement | automatique (montage, focus, intervalle) | **manuel** : `mutate(...)` |
| Mise en cache | par `queryKey` | aucune |
| Effet sur le cache | le remplit | l'**invalide** ou le modifie |

## Le piège classique

**Oublier `res.ok` dans `mutationFn`** : `fetch` ne rejette pas sur un 4xx ou 5xx, donc sans `throw` la mutation est considérée comme réussie, `onSuccess` s'exécute, et `onError` n'est **jamais** appelé. C'est la première chose à vérifier quand "l'erreur n'est pas gérée".

Autres pièges :

- **Oublier l'invalidation** dans `onSuccess` : l'envoi réussit mais l'écran affiche les anciennes données.
- **Ne pas désactiver le bouton pendant `isPending`** : l'utilisateur peut envoyer deux fois le même indice. `disabled={isPending}` règle le cas courant.
- **`mutate` ne retourne pas de promesse.** Pour attendre le résultat, utiliser `mutateAsync` (et gérer l'exception).

## Questions fréquentes

**`mutate` ou `mutateAsync` ?** `mutate` suffit presque toujours (les callbacks gèrent le suivi). `mutateAsync` retourne une promesse et sert quand on enchaîne du code après la mutation, ou quand un formulaire doit attendre la réponse du serveur avant de se vider (`isSubmitting` de react-hook-form, fiche 65).

**Où afficher l'erreur ?** `isError` et `error` sont exposés par `useMutation` comme par `useQuery`.

## À retenir

- `useMutation` : action manuelle qui modifie le serveur
- `onSuccess` pour invalider, `onError` pour réagir, `onSettled` dans tous les cas
- Tester `res.ok` : sinon `onError` ne sera jamais appelé
- Invalider le bon préfixe pour rafraîchir l'écran
