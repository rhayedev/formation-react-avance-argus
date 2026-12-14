# Fiches take away - Jour 3, matin

**Formation React Avancé (TypeScript)** : gestion de l'état et TanStack Query (TP8).

La numérotation continue celle du jour 2. Chaque fiche est autonome.

## Gestion d'état : le cadre

| Fiche | Pour retrouver |
|---|---|
| [49 - Le spectre des solutions de state](fiche-49-le-spectre-des-solutions-de-state.md) | local, remonté, Context, state manager : quand monter d'un niveau |
| [50 - State client et state serveur](fiche-50-state-client-vs-state-serveur.md) | la distinction et son application à Argus |
| [51 - Pourquoi le state serveur n'est pas un state de plus](fiche-51-pourquoi-le-state-serveur-n-est-pas-un-state-de-plus.md) | ce que `useState` + `useEffect` ne gèrent pas |

## TanStack Query : lire

| Fiche | Pour retrouver |
|---|---|
| [52 - `QueryClient` et `useQuery`](fiche-52-usequery-et-queryclient.md) | mise en place, `queryKey`, `queryFn`, `res.ok`, nouvelles tentatives |
| [53 - Les états d'une requête](fiche-53-etats-dune-requete.md) | `isPending`, `isFetching`, `isLoading`, `isError` |
| [54 - Le cache : `queryKey`, `staleTime`, `gcTime`](fiche-54-le-cache-querykey-staletime-gctime.md) | fraîcheur contre conservation |
| [58 - Polling et partage structurel](fiche-58-polling-et-partage-structurel.md) | `refetchInterval`, lien avec `React.memo` |
| [59 - `queryOptions`](fiche-59-queryoptions.md) | une définition unique par requête |
| [60 - `useQuery` et données absentes](fiche-60-usequery-et-donnees-absentes.md) | hooks, chargement séparé de l'affichage, erreur de polling |

## TanStack Query : modifier

| Fiche | Pour retrouver |
|---|---|
| [55 - L'invalidation du cache](fiche-55-invalidation-du-cache.md) | par préfixe, clés de la plus générale à la plus précise |
| [56 - `useMutation`](fiche-56-usemutation.md) | `mutate`, `onSuccess`, `res.ok` |
| [57 - La mise à jour optimiste](fiche-57-mise-a-jour-optimiste.md) | `onMutate`, rollback, `onSettled` |

## Où ça sert dans le TP

| Étape du TP8 | Fiches utiles |
|---|---|
| Installation et requête de lecture | 52, 53, 54 |
| Polling et `queryOptions` | 58, 59 |
| Détail d'une salle | 60 |
| Mutation et invalidation | 55, 56 |
| Mutation optimiste | 57 |
