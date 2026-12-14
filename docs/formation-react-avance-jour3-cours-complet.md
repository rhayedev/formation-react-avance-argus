# Formation React Avancé : Jour 3
## Fiche de cours complet : Gestion de l'état et écosystème React

Cette fiche couvre la théorie du jour 3. Chaque section est numérotée pour permettre des renvois précis depuis les fiches de TP (ex. "voir §2.4"). Le créneau modulable de l'après-midi (bonus & options) n'est pas détaillé ici : son contenu dépend des attentes recueillies auprès du groupe et sera préparé séparément une fois ce choix connu.

---

## 1. Gestion d'état : état de l'art

### 1.1 Le spectre des solutions

Du plus local au plus global :

- **State local** (`useState`, `useReducer`) : une donnée utilisée par un seul composant.
- **Lifting state up** : remonter le state au plus proche ancêtre commun quand plusieurs composants doivent le partager, puis le redescendre en props.
- **Context** (jour 1, §4) : propager une valeur à travers l'arbre sans prop drilling, quand la remontée devient impraticable.
- **State manager externe** (Zustand, Jotai, Redux Toolkit, MobX) : pour un state global consulté et modifié fréquemment par de nombreux composants disparates, avec des sélecteurs qui évitent les re-renders en cascade d'un Context unique.

Ce spectre n'est pas une hiérarchie de "meilleur en haut" : chaque niveau répond à un problème que le niveau précédent gère mal, et ajoute sa propre part de complexité. Le bon choix est celui qui correspond à la portée réelle du problème, pas le plus sophistiqué disponible.

### 1.2 State client vs state serveur : une distinction essentielle

- **State client** : une donnée dont l'UI est la source de vérité, elle n'existe nulle part ailleurs. La valeur d'un champ de formulaire en cours de saisie, l'état ouvert/fermé d'une modale, l'onglet actif.
- **State serveur** : une donnée qui vit ailleurs (une base de données, une API), le frontend n'en détient qu'une copie temporaire, potentiellement obsolète dès l'instant où elle est reçue.

Dans Argus : la salle actuellement sélectionnée dans l'interface est du state client. La liste des salles, leurs énigmes et leurs indices, telles qu'elles existent côté serveur, sont du state serveur.

### 1.3 Pourquoi le state serveur n'est pas "juste un state de plus"

L'approche naïve consiste à traiter une donnée serveur comme n'importe quel state local :

```tsx
function RoomList() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/rooms")
      .then((res) => res.json())
      .then((data) => {
        setRooms(data);
        setIsLoading(false);
      });
  }, []);

  // ...
}
```

Cette approche fonctionne pour un cas isolé, mais ne résout aucun des problèmes propres au state serveur : deux composants qui montent la même requête la déclenchent chacun séparément (pas de partage ni de déduplication), rien ne revalide les données si elles deviennent obsolètes (retour sur l'onglet après un moment, reconnexion réseau), la gestion du chargement/erreur est à réécrire à chaque nouvel appel, et rien ne gère les tentatives en cas d'échec réseau temporaire.

### 1.4 Où se situe TanStack Query

TanStack Query n'est pas un concurrent de Context ou d'un state manager comme Zustand : c'est une librairie spécialisée dans le state serveur (cache, synchronisation, revalidation), pas dans le state client. Une application réelle combine généralement les deux : TanStack Query pour tout ce qui vient d'une API, un state local/Context/state manager pour tout ce qui est purement UI.

---

## 2. TanStack Query : queries et mutations

### 2.1 Setup : QueryClient et QueryClientProvider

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

Le `QueryClient` détient le cache de toute l'application. `QueryClientProvider` le rend disponible à tous les composants descendants via Context (jour 1, §4), TanStack Query utilise en interne le mécanisme même qu'on vient d'apprendre.

### 2.2 useQuery : récupérer des données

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
  const { data: rooms, isPending, isError, error } = useRoomsQuery();

  if (isPending) return <Spinner />;
  if (isError) return <ErrorMessage message={error.message} />;

  return (
    <>
      {rooms.map((room) => (
        <RoomCard key={room.id} room={room} />
      ))}
    </>
  );
}
```

- `queryKey` identifie la requête dans le cache (§2.4), un tableau, pas une simple chaîne, pour pouvoir inclure des paramètres (`["rooms", roomId]`) et permettre des invalidations ciblées ou larges (§2.5).
- `queryFn` est la fonction qui va effectivement chercher la donnée ; elle doit soit retourner la donnée, soit lever une exception en cas d'échec (TanStack Query s'appuie sur cette exception pour peupler `isError`/`error`).
- `isPending` est `true` tant qu'aucune donnée n'est encore disponible pour cette clé (chargement initial). `isError` et `error` reflètent un `queryFn` qui a levé une exception.

### 2.3 Les états dérivés

Au-delà de `isPending`/`isError`, `useQuery` expose plusieurs indicateurs dérivés utiles :

- `isFetching` : `true` dès qu'une requête réseau est en cours, y compris un rafraîchissement en arrière-plan de données déjà présentes en cache (contrairement à `isPending`, qui ne concerne que l'absence totale de donnée).
- `isLoading` : raccourci équivalent à `isPending && isFetching`, pratique pour n'afficher un indicateur de chargement que sur le tout premier chargement, sans clignoter à chaque revalidation en arrière-plan.

### 2.4 Le cache : `queryKey`, `staleTime`, `gcTime`

Le cache est indexé par `queryKey`. Deux composants qui appellent `useRoomsQuery()` (même `queryKey`) partagent la même entrée de cache : une seule requête réseau est déclenchée, les deux composants reçoivent la même donnée.

- `staleTime` : durée pendant laquelle une donnée en cache est considérée à jour ("fraîche") et ne redéclenche pas de requête réseau lors d'un nouveau montage ou d'un focus de fenêtre. Par défaut à `0` : chaque nouvel accès revalide.
- `gcTime` : durée pendant laquelle une entrée de cache inutilisée (plus aucun composant monté ne l'observe) est conservée avant d'être purgée par le "garbage collector" interne de TanStack Query. Par défaut à 5 minutes.

Une confusion fréquente : `staleTime` ne dit pas combien de temps la donnée reste en cache (c'est le rôle de `gcTime`), il dit combien de temps elle reste considérée fraîche avant qu'une revalidation redevienne possible.

### 2.5 Invalidation du cache

Après une mutation (§2.6), la donnée en cache doit être remise à jour pour refléter le changement côté serveur. `invalidateQueries` marque une ou plusieurs entrées comme obsolètes, ce qui déclenche une revalidation (nouvelle requête) pour tout composant qui les observe actuellement :

```tsx
queryClient.invalidateQueries({ queryKey: ["rooms", roomId] });
```

L'invalidation fonctionne **par préfixe** : `invalidateQueries({ queryKey: ["rooms"] })` invalide à la fois la liste `["rooms"]` et chaque détail `["rooms", roomId]`, alors que `["rooms", roomId]` ne cible que le détail d'une salle. C'est la raison pour laquelle on construit les clés de la plus générale à la plus précise.

Invalider plutôt que d'insérer directement la réponse de la mutation dans le cache garde une seule source de vérité (le serveur), et évite de dupliquer la logique de transformation de la donnée entre la requête de lecture et la réponse de la mutation, qui n'ont pas toujours exactement la même forme.

### 2.6 useMutation : modifier des données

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

`mutationFn` déclenche l'action côté serveur (contrairement à `queryFn`, elle n'est jamais appelée automatiquement, seulement via `mutate(...)`). `onSuccess` est l'endroit typique pour invalider le cache concerné (§2.5) une fois la mutation confirmée par le serveur.

### 2.7 Mise à jour optimiste

Pour une interaction qui doit paraître instantanée (marquer une énigme résolue pendant une session en direct), attendre la confirmation serveur avant de mettre à jour l'UI introduit un délai perceptible. La mise à jour optimiste modifie le cache immédiatement, avant la réponse serveur, puis corrige si la mutation échoue :

```tsx
function useSolvePuzzleMutation(roomId: string) {
  const queryClient = useQueryClient();

  return useMutation({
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
    onMutate: async (puzzleId) => {
      await queryClient.cancelQueries({ queryKey: ["rooms", roomId] });
      const previousRoom = queryClient.getQueryData<Room>(["rooms", roomId]);

      queryClient.setQueryData<Room>(["rooms", roomId], (old) =>
        old
          ? {
              ...old,
              puzzles: old.puzzles.map((p) =>
                p.id === puzzleId ? { ...p, status: "solved" } : p
              ),
            }
          : old
      );

      return { previousRoom };
    },
    onError: (_err, _puzzleId, context) => {
      if (context?.previousRoom) {
        queryClient.setQueryData(["rooms", roomId], context.previousRoom);
      }
    },
    onSettled: () => {
      // Préfixe : resynchronise aussi la liste des salles (progression affichée sur la carte).
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });
}
```

Trois étapes : `onMutate` annule toute revalidation en cours pour cette clé (éviter qu'elle n'écrase la mise à jour optimiste), sauvegarde l'état précédent, puis écrit directement le nouvel état dans le cache. `onError` restaure l'état sauvegardé si la mutation échoue côté serveur. `onSettled` (appelé dans tous les cas, succès ou échec) invalide le cache pour resynchroniser avec la donnée serveur réelle.

### 2.8 Rafraîchir automatiquement : le polling

Par défaut, TanStack Query revalide une donnée périmée au remontage d'un composant, au retour du focus sur la fenêtre et à la reconnexion réseau. Pour une donnée qui évolue en continu sans action de l'utilisateur (les événements capteurs d'Argus), l'option `refetchInterval` relance la requête à intervalle régulier :

```tsx
useQuery({
  queryKey: ["rooms"],
  queryFn: fetchRooms,
  refetchInterval: 3000, // toutes les 3 secondes
});
```

Dans Argus, cette option remplace le simulateur de capteurs du jour 2 : l'API reçoit les événements et le client l'interroge toutes les 3 secondes.

TanStack Query applique un **partage structurel** : quand la réponse reçue contient des parties identiques à celles déjà en cache (une salle qui n'a pas changé), il conserve la **même référence** pour ces parties. C'est directement utile avec la mémoization du jour 2 : un `RoomCard` enveloppé de `React.memo` ne re-rend que pour les salles qui ont réellement changé, même si toute la liste est rechargée. Mesuré sur Argus pendant 13 secondes avec 5 salles : 11 à 12 rendus de carte au total avec `React.memo`, contre 20 sans.

Le polling convient à un débit modeste. Pour du temps réel strict, on passe à des WebSockets ou à des Server-Sent Events, hors du périmètre de cette formation.

### 2.9 Définir une requête une fois avec `queryOptions`

Quand la même requête est utilisée à plusieurs endroits (un composant, un test, un préchargement), répéter `queryKey` et `queryFn` est source de divergences. `queryOptions` regroupe leur définition en un objet typé réutilisable :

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

// ailleurs : queryClient.prefetchQuery(roomsQueryOptions), ou queryClient.getQueryData(roomsQueryOptions.queryKey)
```

Le type de la donnée (`Room[]`) est déduit une seule fois et suivi partout où l'objet est utilisé.

### 2.10 Où appeler `useQuery` quand la donnée n'est pas encore là

Tant qu'une requête est en attente, `data` vaut `undefined`. Or les règles des hooks (jour 1, §3.1) interdisent un `return` anticipé **avant** d'avoir appelé tous les hooks d'un composant. Piège classique : un composant qui appelle `useQuery`, puis un hook qui a besoin de la donnée (par exemple `useCountdown(room.durationSeconds)`), et qui n'a pas encore la donnée au premier rendu.

```tsx
// ❌ useCountdown est appelé avec 0 au premier rendu, et son state initial reste 0 ensuite
function RoomDetail({ roomId }: { roomId: string }) {
  const { data: room } = useRoomQuery(roomId);
  const secondsLeft = useCountdown(room?.durationSeconds ?? 0);
  // ...
}
```

La solution la plus simple est de séparer le **chargement** de l'**affichage** : un premier composant gère `isPending` et `isError`, puis rend un second composant qui reçoit la donnée en props, garantie présente.

```tsx
function RoomDetail({ roomId }: { roomId: string }) {
  const { data: room, isPending, isError } = useRoomQuery(roomId);
  if (isPending) return <p role="status">Chargement de la salle…</p>;
  if (isError) return <p role="alert">Impossible de charger cette salle.</p>;
  return <RoomPanel room={room} />; // les hooks de RoomPanel s'exécutent avec une donnée présente
}
```

---

## Récapitulatif : table de références pour la fiche de TP

| TP | Notion clé | Référence |
|---|---|---|
| TP8 | Installation, requête de lecture (`useQuery`), états chargement/erreur | §2.1 à §2.4 |
| TP8 | Rafraîchissement automatique (polling), `queryOptions` | §2.8, §2.9 |
| TP8 | Détail d'une salle, hooks et données absentes | §2.10 |
| TP8 | Mutation et invalidation (`useMutation`) | §2.5, §2.6 |
| TP8 | Mutation optimiste | §2.7 |
