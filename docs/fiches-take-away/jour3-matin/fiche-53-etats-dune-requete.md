# Fiche - Les états d'une requête : isPending, isFetching, isLoading, isError

**En une phrase** : `isPending` dit qu'on n'a encore aucune donnée, `isFetching` dit qu'une requête réseau est en cours (même avec des données déjà là), et `isLoading` combine les deux pour n'afficher un indicateur que sur le tout premier chargement.

## Définitions

| Indicateur | Vrai quand |
|---|---|
| `isPending` | **aucune donnée** n'est disponible pour cette clé (chargement initial) |
| `isFetching` | une **requête réseau est en cours**, y compris un rafraîchissement en arrière-plan |
| `isLoading` | `isPending && isFetching` : premier chargement **en cours** |
| `isError` / `error` | la `queryFn` a levé une exception |
| `isSuccess` | des données sont disponibles et la dernière requête a réussi |

## Les scénarios

| Situation | `isPending` | `isFetching` | `isLoading` | `data` |
|---|---|---|---|---|
| Premier chargement | true | true | true | `undefined` |
| Données en cache, rafraîchissement en arrière-plan | **false** | true | **false** | présentes |
| Données affichées, rien en cours | false | false | false | présentes |
| Premier chargement échoué | false (statut `error`) | false | false | `undefined` |

## Que choisir pour afficher un spinner

```tsx
const { data, isPending, isFetching } = useRoomsQuery();

if (isPending) return <Spinner />;                // premier chargement : page vide, on bloque
// ...
{isFetching && <small>Actualisation...</small>}   // rafraîchissement : discret, sans effacer l'écran
```

- **`isPending`** pour décider d'afficher un écran de chargement **à la place** du contenu.
- **`isFetching`** pour un petit indicateur **en plus** du contenu, qui ne fait pas clignoter l'interface à chaque rafraîchissement (surtout avec du polling).

## Le piège classique

Utiliser **`isFetching` pour bloquer l'affichage**. Avec du polling toutes les 3 secondes, `isFetching` repasse à `true` à chaque cycle : l'écran clignoterait en permanence. Utilisez `isPending`, ou `isLoading` si vous voulez la même chose sans reposer sur l'absence de donnée.

Autre piège : confondre l'état d'**erreur** et la **présence de données**. Après un premier succès, un rafraîchissement qui échoue met la requête en erreur **tout en gardant les données précédentes** (fiche 60).

## Questions fréquentes

**`isLoading` ou `isPending` ?** Presque équivalents pour un premier chargement ; `isPending` est le plus utilisé pour conditionner l'affichage car il est vrai tant qu'on n'a **pas** de donnée, y compris pour une requête désactivée.

**Où voir ces états ?** Les TanStack Query DevTools affichent chaque requête, son statut et son cache en direct.

## À retenir

- `isPending` : pas de donnée. `isFetching` : réseau en cours. `isLoading` : les deux
- Écran de chargement : `isPending`. Petit indicateur : `isFetching`
- Ne jamais bloquer l'écran sur `isFetching` avec du polling
- Une erreur de rafraîchissement n'efface pas les données déjà reçues
