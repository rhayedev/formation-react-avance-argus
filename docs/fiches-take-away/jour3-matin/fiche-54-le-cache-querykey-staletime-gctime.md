# Fiche - Le cache : `queryKey`, `staleTime` et `gcTime`

**En une phrase** : le cache est indexé par `queryKey` et partagé entre composants ; `staleTime` dit combien de temps une donnée est considérée comme fraîche (donc sans nouvelle requête), `gcTime` dit combien de temps une entrée inutilisée est conservée avant d'être purgée.

## Définitions

- **Entrée de cache** : une donnée rangée sous une `queryKey`.
- **Fraîche (*fresh*)** : donnée jugée à jour, qui ne déclenche pas de nouvelle requête.
- **Périmée (*stale*)** : donnée en cache mais à revalider quand une occasion se présente (nouveau montage, retour de focus, reconnexion).
- **`gcTime`** (*garbage collection*) : durée de conservation d'une entrée que plus aucun composant n'observe.

## Le partage par `queryKey`

Deux composants qui appellent `useRoomsQuery()` (même `queryKey`) **partagent la même entrée** : une seule requête réseau est déclenchée et les deux composants reçoivent la même donnée.

## `staleTime` et `gcTime`

| | `staleTime` | `gcTime` |
|---|---|---|
| Question | combien de temps la donnée est-elle **à jour** ? | combien de temps garde-t-on une entrée **inutilisée** ? |
| Défaut | **0** (immédiatement périmée) | **5 minutes** |
| Effet quand on l'augmente | **moins de requêtes** en arrière-plan (la donnée fraîche n'est pas rechargée au remontage ni au focus) | la donnée reste **disponible plus longtemps** pour un retour sur l'écran |
| Effet sur l'affichage | aucun spinner n'apparaît ou disparaît à cause de lui | un retour sur un écran réaffiche immédiatement la donnée en cache, sans état de chargement |

Avec `staleTime: 0` (le défaut), une donnée en cache est **affichée tout de suite** puis **revalidée** en arrière-plan à chaque nouvelle utilisation : on voit `isFetching` passer à `true`, pas `isPending`.

## La confusion fréquente

> `staleTime` ne dit **pas** combien de temps la donnée reste en cache. C'est le rôle de `gcTime`.

Et aussi : `staleTime` ne **supprime pas l'état de chargement** : il évite une **requête réseau** en arrière-plan quand la donnée en cache est encore fraîche. L'absence de spinner au retour sur un écran vient du **cache** (`gcTime` : l'entrée existe encore), pas de `staleTime`.

## Exemples

```tsx
useQuery({
  queryKey: ["rooms"],
  queryFn: fetchRooms,
  staleTime: 30_000,   // 30 s sans nouvelle requête au remontage ou au focus
  gcTime: 10 * 60_000, // l'entrée survit 10 min après le dernier composant qui l'observait
});
```

## Le piège classique

**Mettre un `staleTime` long sur une donnée qui change vite** : le MJ ne voit plus les mises à jour au retour sur l'onglet. À l'inverse, **laisser `staleTime` à 0** sur une donnée quasi statique (une liste de référence) provoque des requêtes inutiles à chaque montage.

Autre piège : un `gcTime` **inférieur** au `staleTime`, qui purge l'entrée alors qu'elle est encore jugée fraîche.

## Le scénario qui fait comprendre

Sur Argus, avec `useRoomQuery` (`staleTime` à 0, `gcTime` à 5 min par défaut) :

| Ce que fait le MJ | Ce qui se passe |
|---|---|
| Ouvre la salle A | Pas de cache : écran de chargement, puis requête |
| Passe à la salle B | A n'est plus affichée : elle reste en cache, son compte à rebours de 5 min démarre |
| Revient à A au bout de 2 min | Affichage **immédiat** depuis le cache ; donnée périmée, donc requête **en arrière-plan** (`isFetching` vrai, `isPending` faux) |
| Revient à A au bout de 10 min | Le cache a été vidé : écran de chargement, comme la première fois |
| Avec `staleTime: 30_000`, revient à A au bout de 20 s | Affichage immédiat et **aucune requête** : la donnée est encore fraîche |

Une image : un yaourt au frigo. `staleTime`, c'est la date jusqu'à laquelle on le mange sans réfléchir ; après, on le mange quand même, mais on va en racheter. `gcTime`, c'est combien de temps on le laisse au frigo quand plus personne n'en mange, avant de le jeter.

Le polling (`refetchInterval`) ne dépend d'aucun des deux : il relance la requête à intervalle fixe.

## Questions fréquentes

**Comment forcer un rafraîchissement ?** `queryClient.invalidateQueries(...)` (fiche suivante) ou `refetch()`.

**Une donnée périmée est-elle supprimée ?** Non : elle reste affichée tant qu'elle est en cache ; "périmée" signifie seulement "à revalider".

## À retenir

- Même `queryKey`, même entrée de cache, une seule requête
- `staleTime` (défaut 0) : durée de fraîcheur. `gcTime` (défaut 5 min) : durée de conservation
- `staleTime` évite des requêtes ; il ne règle ni le cache ni le spinner
- La donnée en cache s'affiche d'abord, puis se revalide
- `staleTime`, c'est quand redemander ; `gcTime`, c'est quand oublier
