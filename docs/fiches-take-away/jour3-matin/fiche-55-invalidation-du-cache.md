# Fiche - L'invalidation du cache

**En une phrase** : `invalidateQueries` marque des entrées de cache comme périmées et relance automatiquement la requête de celles qu'un composant observe ; elle fonctionne **par préfixe** de `queryKey`, d'où la règle de construire les clés de la plus générale à la plus précise.

## Définitions

- **Invalidation** : déclarer une ou plusieurs entrées obsolètes. Celles qui sont observées sont revalidées tout de suite, les autres au prochain usage.
- **Préfixe** : une clé en couvre toutes celles qui commencent par elle.
- **Source de vérité** : le serveur. On le réinterroge plutôt que de deviner la nouvelle forme de la donnée.

## Le principe

Après une mutation (fiche 56), la donnée en cache ne reflète plus le serveur. On l'invalide :

```tsx
queryClient.invalidateQueries({ queryKey: ["rooms", roomId] });
```

Tout composant qui observe cette entrée déclenche une nouvelle requête et se met à jour.

## L'invalidation par préfixe

| Appel | Entrées invalidées |
|---|---|
| `invalidateQueries({ queryKey: ["rooms"] })` | la liste `["rooms"]` **et** chaque détail `["rooms", roomId]` |
| `invalidateQueries({ queryKey: ["rooms", roomId] })` | uniquement le détail de cette salle |

C'est pourquoi on construit les clés de la **plus générale à la plus précise** : `["rooms"]`, puis `["rooms", roomId]`, puis éventuellement `["rooms", roomId, "hints"]`.

Dans Argus, un indice envoyé change le détail de la salle **et** le compteur affiché sur sa carte dans la liste : on invalide le préfixe `["rooms"]` pour resynchroniser les deux d'un coup.

## Pourquoi invalider plutôt qu'écrire la réponse dans le cache

Insérer directement la réponse de la mutation dans le cache est possible, mais :

- on **duplique la logique de transformation** entre la requête de lecture et la réponse de la mutation, qui n'ont pas toujours la même forme ;
- on a deux endroits à garder cohérents ;
- invalider garde **une seule source de vérité** : le serveur.

La mise à jour directe du cache a sa place pour l'**optimiste** (fiche 57), où l'on veut afficher le résultat avant la réponse.

## Le piège classique

**Invalider une clé qui ne correspond à rien** : `["room", roomId]` (au singulier) alors que la requête utilise `["rooms", roomId]`. Rien ne se passe, aucune erreur n'est signalée, et l'interface reste périmée. Définir les clés **une seule fois** (`queryOptions`, fiche 59) évite cette faute de frappe.

Autre piège : invalider un préfixe **trop large** (`invalidateQueries()` sans clé invalide tout le cache) : beaucoup de requêtes inutiles.

## Questions fréquentes

**L'invalidation attend-elle la fin de la requête ?** `invalidateQueries` retourne une promesse qui se résout quand les requêtes sont terminées. En la retournant depuis `onSuccess` (`return queryClient.invalidateQueries(...)`), la mutation reste "en cours" jusqu'à la resynchronisation.

**Invalidation ou `refetch` ?** `refetch` relance **une** requête précise ; `invalidateQueries` cible un ensemble par préfixe et laisse TanStack Query décider ce qui est observé.

## À retenir

- `invalidateQueries` marque périmé et relance ce qui est observé
- Par préfixe : `["rooms"]` couvre la liste et tous les détails
- Clés de la plus générale à la plus précise
- Invalider plutôt que dupliquer la logique de la réponse
