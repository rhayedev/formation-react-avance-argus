# Fiche - State et effets : les bonnes pratiques

**En une phrase** : le meilleur state est celui qu'on n'a pas besoin de stocker ; on le place au plus près de son usage, on rend impossibles les états incohérents, et on réserve les effets à la synchronisation avec ce qui est extérieur à React.

## Où vit chaque donnée

| Donnée | Où | Exemple Argus |
|---|---|---|
| Vient du serveur | TanStack Query | `useRoomQuery(roomId)` |
| Doit survivre à un rechargement ou se partager par lien | l'URL (`?rooms=20`, onglet actif) | `?rooms=20` |
| Saisie d'un formulaire | la bibliothèque de formulaires | `useForm` |
| Utilisée par un seul composant | `useState` local | l'onglet de `Console` |
| Partagée par une branche, change rarement | Context | la salle sélectionnée |
| Partagée partout, change souvent | un store avec sélecteurs (Zustand…) | |
| Calculable à partir d'autre chose | **nulle part** : on la calcule au rendu | la progression d'une salle |

## Rendre les états impossibles impossibles

```ts
// Trois booléens : 8 combinaisons, dont « en chargement ET en erreur ET réussi »
const [isLoading, setIsLoading] = useState(false);
const [isError, setIsError] = useState(false);
const [data, setData] = useState<Room | null>(null);

// Une union discriminée : 3 états, pas un de plus
type RoomState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; room: Room };
```

TypeScript n'autorise `state.room` que si `state.status === "success"`. C'est exactement ce que fait `useQuery` avec `status` et le rétrécissement de `data`.

## Les effets : seulement pour synchroniser

| Besoin | Pas un effet | Mais |
|---|---|---|
| Une valeur calculée | `useEffect` + `setState` | un calcul au rendu, `useMemo` si coûteux |
| Réagir à un clic | un effet qui surveille un state | le code dans le gestionnaire |
| Remettre un composant à zéro quand un id change | un effet qui réinitialise chaque state | `key={roomId}` sur le composant |
| Charger des données | `useEffect` + `fetch` | TanStack Query |
| Minuteur, abonnement, API du navigateur, focus | | **un effet, avec son nettoyage** |

`key` pour réinitialiser : Argus le fait avec `<RoomDetail key={selectedRoomId} … />` ; changer de salle remonte le détail, minuteur compris.

Quand un effet doit lire une valeur récente sans se relancer à chaque changement (un callback `onExpire`), `useEffectEvent` (stable depuis React 19.2) sépare la partie réactive de la partie non réactive, comme dans `useCountdown`.

## Le piège classique

**Copier une prop dans un state** (`useState(props.room)`) : la copie ne suit plus la prop. Lisez la prop directement, ou utilisez `key` si vous voulez vraiment repartir de zéro.

**Un effet sans nettoyage** : en développement, StrictMode monte, démonte et remonte chaque composant pour le révéler. Un double abonnement ou un minuteur fantôme est un bug, pas un artefact de StrictMode.

## À retenir

- Chaque donnée a sa place : serveur, URL, formulaire, local, contexte, store, ou calculée
- Une union discriminée plutôt que des booléens qui peuvent se contredire
- Un effet synchronise avec l'extérieur, et nettoie toujours
- `key` pour réinitialiser un composant, pas un effet
