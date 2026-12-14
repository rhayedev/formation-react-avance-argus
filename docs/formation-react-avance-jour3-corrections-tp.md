# Formation React Avancé : Jour 3
## Corrections TP

Document réservé au formateur. Solution complète, pas à pas, avec les résultats relevés en l'exécutant, les erreurs fréquentes à surveiller et des repères de timing. La solution de ce document a été exécutée sur le starter dans un environnement vierge (`npm install` depuis le zip) : types vérifiés, 8 tests Vitest passants, 7 tests Playwright passants (dont les 4 du TP8). Le zip `argus-solution-complete-formateur.zip` contient l'état final.

---

## Préparation avant le jour 3

À faire la veille ou le matin, sur chaque poste si possible :

- [ ] Le starter se lance : `npm install && npm run dev`, puis `http://localhost:5173/` affiche la console avec les salles **locales** (jour 2). Ouvrir `http://localhost:5173/api/rooms` : l'API mock répond en JSON, après 300 à 700 ms.
- [ ] `npx playwright install chromium` a été exécuté (déjà fait au jour 2 en principe).
- [ ] `npm run e2e -- e2e/tp8.spec.ts` donne **3 tests rouges et 1 vert** au départ (voir plus bas). Si les 4 sont verts, le stagiaire a déjà modifié le projet.
- [ ] Le formateur sait réinitialiser l'API : `http://localhost:5173/api/_reset` (données remises à zéro et taux d'échec ramené à 0). C'est le premier réflexe à donner si un stagiaire dit "ça ne marche plus" après avoir testé le mode chaos.

**Le mode chaos.** `/api/_chaos?rate=1` fait échouer **toutes** les écritures (POST et PATCH), `rate=0.5` une sur deux. Il reste actif jusqu'à `/api/_reset` ou un redémarrage du serveur. Les lectures ne sont jamais affectées. C'est la source la plus fréquente de "mon indice ne part plus".

---

## TP8 : Récupérer et modifier des données API avec TanStack Query

**Timing.** 2h prévues. Étape 0 : 10 min. Étape 1 : 25 min. Étape 2 : 10 min. Étape 3 : 25 min. Étape 4 : 20 min. Étape 5 : 25 min. Il reste environ 5 min de marge ; le bonus (étapes 18 et 19) se fait en démonstration si le groupe est dans les temps normaux. L'étape 3 est celle où les groupes perdent le plus de temps (structure des composants et hooks, voir plus bas).

### État du projet au départ

- Les salles sont générées dans `App.tsx` (`generateRooms`) et modifiées par `useSensorSimulator`.
- `RoomDetail` reçoit un objet `room` en props ; `usePuzzles` gère les énigmes en state local ; l'envoi d'un indice fait un `console.log`.
- `e2e/tp8.spec.ts` : **3 tests rouges** (état de chargement, indice dans le fil, retour arrière après échec) et **1 test vert** (mise à jour optimiste, qui passe déjà puisque le state local est instantané). C'est un bon moment pour faire remarquer au groupe que le test vert est **trompeur** : il doit rester vert avec l'API, ce qui est tout l'intérêt de l'étape 5.

### Étape 0 : `QueryClientProvider` (10 min)

```tsx
// src/main.tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
```

**Point de discussion.** Pourquoi `new QueryClient()` est-il **hors** du composant ? Parce que le client contient tout le cache : le recréer à chaque rendu reviendrait à vider le cache (FAQ jour 3, Q15). Ici, `main.tsx` n'a pas de composant, donc le niveau du module convient parfaitement.

### Étape 1 : liste des salles avec `useQuery` (25 min)

Fonction de lecture, avec le test de `res.ok` qui est **le** piège de ce TP :

```ts
// src/api/rooms.ts
async function request<T>(input: string, init?: RequestInit): Promise<T> {
  const res = await fetch(input, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    throw new Error(`Requête échouée (${res.status})`);
  }
  return res.json() as Promise<T>;
}
```

Version minimale attendue à cette étape (avant la factorisation de l'étape 2) :

```tsx
// src/App.tsx
const { data: rooms, isPending, isError, error, refetch } = useQuery({
  queryKey: ["rooms"],
  queryFn: (): Promise<Room[]> => request("/api/rooms"),
});
```

`App.tsx` complet à la fin du TP :

```tsx
import "./App.css";
import { useRoomsQuery } from "./api/rooms";
import { Console } from "./components/Console";
import { GameSessionProvider } from "./context/GameSessionContext";

function App() {
  const { data: rooms, isPending, isError, error, refetch } = useRoomsQuery();

  return (
    <GameSessionProvider>
      <div className="app">
        <header className="app__header">
          <h1>Argus</h1>
          <p>
            Poste de supervision
            {rooms ? ` : ${rooms.length} salles en cours` : ""}
          </p>
        </header>

        {isPending && <p role="status">Chargement des salles…</p>}
        {isError && (
          <div role="alert">
            <p>Impossible de charger les salles : {error.message}</p>
            <button type="button" onClick={() => refetch()}>
              Réessayer
            </button>
          </div>
        )}
        {rooms && <Console rooms={rooms} />}
      </div>
    </GameSessionProvider>
  );
}

export default App;
```

À supprimer : `src/sensors/useSensorSimulator.ts`, l'import de `generateRooms` dans `App.tsx`. `src/data/generateRooms.ts` peut rester (il n'est plus utilisé, mais il est inoffensif ; `lint` ne s'en plaint pas).

**Vérifications à faire constater.**

- Au rechargement, "Chargement des salles…" s'affiche 300 à 700 ms puis la liste apparaît. Le test `affiche un état de chargement puis la liste des salles` passe.
- État d'erreur : changer temporairement l'URL en `/api/rooms/inconnu` (l'API répond alors `404` avec un corps JSON). **Observation importante** : sans test de `res.ok`, `fetch` considère la réponse comme réussie, `res.json()` réussit aussi, et TanStack Query stocke l'objet d'erreur comme s'il s'agissait de la liste des salles : l'interface casse plus loin, sans état d'erreur. Avec le test, `isError` passe à `true`, le message et le bouton "Réessayer" apparaissent. Les stagiaires qui testent l'erreur avant d'avoir écrit le `if (!res.ok) throw` comprennent le mieux pourquoi il est indispensable : leur état d'erreur ne s'affiche jamais.
- Par défaut, TanStack Query **réessaie 3 fois** avec un délai croissant avant de passer en erreur. L'état d'erreur peut donc mettre quelques secondes à s'afficher. C'est normal, et c'est une bonne occasion de montrer l'option `retry` (non détaillée dans la fiche de cours, à présenter oralement). Pour accélérer les essais : `retry: false` dans le `QueryClient` pendant la démonstration, à ne pas laisser en place.

### Étape 2 : polling et `queryOptions` (10 min)

```ts
// src/api/rooms.ts
import { queryOptions, useQuery } from "@tanstack/react-query";
import type { Room } from "../types";

/** Une seule définition de la clé et de la fonction de lecture, partagée par tous les composants. */
export const roomsQueryOptions = queryOptions({
  queryKey: ["rooms"],
  queryFn: (): Promise<Room[]> => request("/api/rooms"),
  // Remplace le simulateur de capteurs du jour 2 : on interroge le serveur toutes les 3 s.
  refetchInterval: 3000,
});

export function roomQueryOptions(roomId: string) {
  return queryOptions({
    queryKey: ["rooms", roomId],
    queryFn: (): Promise<Room> => request(`/api/rooms/${roomId}`),
    refetchInterval: 3000,
  });
}

export function useRoomsQuery() {
  return useQuery(roomsQueryOptions);
}

export function useRoomQuery(roomId: string) {
  return useQuery(roomQueryOptions(roomId));
}
```

**Pourquoi `queryOptions`.** Un composant peut lire `["rooms"]` avec `useQuery`, un autre y toucher avec `queryClient.getQueryData`, un troisième l'invalider. Si la clé est écrite à la main à trois endroits, une faute de frappe suffit à désynchroniser le cache sans erreur. `queryOptions` donne un seul objet réutilisable, et TypeScript infère le type de `data` partout.

**Partage structurel (question 8 de la fiche).** À chaque rafraîchissement, le serveur renvoie un **nouveau** tableau de salles, mais TanStack Query compare la réponse à la précédente et **conserve la même référence** pour tout ce qui est identique. Résultat mesuré sur Argus, 5 salles, build de production, 13 secondes d'observation (4 rafraîchissements), compteurs `Render RoomCard` cumulés :

| Cas | Rendus de `RoomCard` cumulés (5 cartes) |
|---|---|
| Avec `React.memo` sur `RoomCard` (solution) | 11 à 12 (3 mesures) |
| Sans `React.memo` | 20 (4 par carte, à chaque rafraîchissement) |

Les cartes dont la salle n'a pas changé gardent la même référence et ne re-rendent pas, **à condition** que `RoomCard` soit mémoïsé (jour 2). À dire explicitement au groupe : la mémoization du jour 2 n'est pas une optimisation isolée, elle reste utile avec une API (FAQ jour 3, Q11). En `npm run dev`, attendre à peu près le double (StrictMode).

### Étape 3 : détail d'une salle (25 min)

C'est l'étape où il faut **structurer** pour respecter les règles des hooks. Solution :

```tsx
// src/components/Console.tsx (extrait)
export function Console({ rooms }: ConsoleProps) {
  const { selectedRoomId } = useGameSession();
  const [view, setView] = useState<View>("supervision");
  // Plus de `selectedRoom` : on ne passe que l'identifiant.

  // ...
  {view === "supervision" && (
    <div className="console">
      <RoomList rooms={rooms} />
      {selectedRoomId ? (
        <RoomDetail key={selectedRoomId} roomId={selectedRoomId} />
      ) : (
        <p className="console__placeholder">
          Sélectionnez une salle pour afficher son détail.
        </p>
      )}
    </div>
  )}
```

```tsx
// src/components/RoomDetail.tsx
import { useCallback } from "react";
import { useRoomQuery, useSendHintMutation, useSolvePuzzleMutation } from "../api/rooms";
import { useCountdown } from "../hooks/useCountdown";
import type { Room } from "../types";
import { EventFeed } from "./EventFeed";
import { HintForm } from "./HintForm";
import { ProgressBar } from "./ProgressBar";
import { PuzzleList } from "./PuzzleList";
import { RoomHeader } from "./RoomHeader";

interface RoomDetailProps {
  roomId: string;
}

/** Charge la salle puis délègue l'affichage : les hooks de RoomPanel ne s'exécutent qu'une fois la donnée présente. */
export function RoomDetail({ roomId }: RoomDetailProps) {
  const { data: room, isPending, isError } = useRoomQuery(roomId);

  if (isPending) return <p role="status">Chargement de la salle…</p>;
  if (isError) return <p role="alert">Impossible de charger cette salle.</p>;

  return <RoomPanel room={room} />;
}

function RoomPanel({ room }: { room: Room }) {
  const sendHint = useSendHintMutation(room.id);
  const solvePuzzle = useSolvePuzzleMutation(room.id);
  const secondsLeft = useCountdown(room.durationSeconds);

  const { mutate: sendHintMutate } = sendHint;
  const handleHintSubmit = useCallback(
    (message: string) => sendHintMutate(message),
    [sendHintMutate],
  );
  const { mutate: solvePuzzleMutate } = solvePuzzle;
  const handleSolve = useCallback(
    (puzzleId: string) => solvePuzzleMutate(puzzleId),
    [solvePuzzleMutate],
  );

  const solved = room.puzzles.filter((p) => p.status === "solved").length;
  const progress = room.puzzles.length === 0 ? 0 : solved / room.puzzles.length;

  return (
    <section className="room-detail">
      <RoomHeader name={room.name} remainingSeconds={secondsLeft} />
      <ProgressBar value={progress} />
      {solvePuzzle.isError && (
        <p role="alert">Impossible d'enregistrer l'énigme : la modification a été annulée.</p>
      )}
      <PuzzleList puzzles={room.puzzles} onSolve={handleSolve} />
      <EventFeed events={room.events} />
      {sendHint.isError && <p role="alert">L'indice n'a pas pu être envoyé.</p>}
      <HintForm onSubmit={handleHintSubmit} />
    </section>
  );
}
```

À supprimer : `src/hooks/usePuzzles.ts` et `src/hooks/usePuzzles.test.ts`. Les tests Vitest passent alors de 10 à 8 (le starter en a 10 sur 4 fichiers, la solution 8 sur 3).

**Pourquoi deux composants.** `useCountdown(room.durationSeconds)` n'utilise sa valeur initiale qu'au premier rendu (jour 1). Si le hook était appelé dans `RoomDetail` avec `room?.durationSeconds ?? 0`, le minuteur démarrerait à 0 et le resterait, même une fois la donnée arrivée. On ne peut pas non plus placer un `return` anticipé avant le hook : l'ordre des hooks doit être identique à chaque rendu. La séparation `RoomDetail` (chargement) / `RoomPanel` (affichage avec donnée garantie) résout les deux problèmes (FAQ jour 3, Q13 ; cours §2.10). Le type de `room` dans `RoomPanel` est `Room`, jamais `undefined` : TypeScript le confirme.

**Pourquoi `key={selectedRoomId}`.** Il vient du jour 1 : changer de salle **réinitialise** le composant, donc le minuteur et les formulaires repartent de zéro.

**Pourquoi `progress` n'est plus un state.** C'est une valeur **dérivée** de `room.puzzles` : la stocker dans un state créerait deux sources de vérité. Le test `room.puzzles.length === 0 ? 0 : ...` évite une division par zéro (`NaN`) sur une salle sans énigme.

### Étape 4 : envoyer un indice (20 min)

```ts
// src/api/rooms.ts
import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { GameEvent, Puzzle, Room } from "../types";

export function useSendHintMutation(roomId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (message: string) =>
      request<GameEvent>(`/api/rooms/${roomId}/hints`, {
        method: "POST",
        body: JSON.stringify({ message }),
      }),
    onSuccess: () => {
      // Invalide la liste ET le détail : les deux commencent par ["rooms"].
      return queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });
}
```

**Le choix de la clé (question 13 de la fiche).** `["rooms"]` et non `["rooms", roomId]` : l'indice ajoute un événement visible dans le fil du détail **et** dans le compteur de la carte. Invalider uniquement le détail laisserait la liste obsolète jusqu'au prochain polling. L'invalidation fonctionne par **préfixe** (cours §2.5, FAQ jour 3, Q12). Le `return` dans `onSuccess` fait attendre la fin du rafraîchissement avant de considérer la mutation comme terminée (`isPending` reste vrai pendant ce temps), ce qui évite un clignotement du bouton.

**Vérification.** Le test `un indice envoyé apparaît dans le fil d'événements` passe. Pour voir l'effet de la clé : invalider `["rooms", roomId]` seul, puis constater que le compteur de la carte attend le polling suivant (jusqu'à 3 s).

### Étape 5 : mise à jour optimiste (25 min)

```ts
// src/api/rooms.ts
export function useSolvePuzzleMutation(roomId: string) {
  const queryClient = useQueryClient();
  const detailKey = ["rooms", roomId];

  return useMutation({
    mutationFn: (puzzleId: string) =>
      request<Puzzle>(`/api/rooms/${roomId}/puzzles/${puzzleId}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "solved" }),
      }),
    onMutate: async (puzzleId) => {
      // Évite qu'un rafraîchissement en cours n'écrase la mise à jour optimiste.
      await queryClient.cancelQueries({ queryKey: detailKey });
      const previousRoom = queryClient.getQueryData<Room>(detailKey);

      queryClient.setQueryData<Room>(detailKey, (old) =>
        old
          ? {
              ...old,
              puzzles: old.puzzles.map((p) =>
                p.id === puzzleId ? { ...p, status: "solved" } : p,
              ),
            }
          : old,
      );

      return { previousRoom };
    },
    onError: (_error, _puzzleId, context) => {
      if (context?.previousRoom) {
        queryClient.setQueryData(detailKey, context.previousRoom);
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["rooms"] }),
  });
}
```

**Les quatre temps à faire verbaliser.**

1. `onMutate` : annuler les requêtes en cours (`cancelQueries`), sauvegarder l'état précédent, modifier le cache. La valeur **retournée** devient le `context` des callbacks suivants.
2. `onError` : restaurer la sauvegarde.
3. `onSettled` : dans tous les cas (succès **ou** échec), invalider pour resynchroniser avec la vérité du serveur.
4. `onSuccess` n'est pas nécessaire ici : `onSettled` couvre le succès.

**Vérification avec le mode chaos.**

1. Ouvrir `http://localhost:5173/api/_chaos?rate=1`.
2. Résoudre une énigme : la progression passe à 33 % immédiatement, puis revient à 0 % environ 300 à 700 ms plus tard, et le message "la modification a été annulée" s'affiche.
3. Ouvrir `/api/_reset` pour revenir à un fonctionnement normal.

Les 4 tests de `tp8.spec.ts` passent. Le test optimiste retarde la réponse du PATCH de 2 secondes et vérifie que `aria-valuenow` vaut `33` dans les 500 ms : seule une vraie mise à jour optimiste le satisfait.

### Résultats de la solution complète

| Contrôle | Résultat |
|---|---|
| `npm run type-check` | aucune erreur |
| `npm run lint` | 0 erreur, 1 avertissement préexistant (`only-export-components` sur `GameSessionContext.tsx`) |
| `npm run test:run` | 3 fichiers, 8 tests passants |
| `npm run e2e` | 7 tests passants (3 jour 2 + 4 TP8) |

**Bruit à connaître.** Pendant l'exécution de Playwright, le terminal peut afficher `[argus-mock-api] Error: aborted ... ECONNRESET` : c'est le navigateur qui ferme des requêtes en cours à la fin d'un test. C'est sans conséquence ; ne pas laisser un stagiaire y passer du temps.

### Erreurs fréquentes à surveiller

- **`fetch` sans test de `res.ok`.** Symptôme : l'état d'erreur ne s'affiche jamais, et `onError` n'est jamais appelé, donc le retour arrière optimiste ne se déclenche pas. Cause : `fetch` ne rejette que sur une erreur réseau (FAQ jour 3, Q10). Correction : `if (!res.ok) throw new Error(...)`, idéalement dans une fonction `request` partagée.
- **Hooks appelés avant que la donnée existe.** Symptôme : minuteur bloqué à 0:00, ou erreur "Rendered more hooks than during the previous render" si un `return` anticipé a été placé avant un hook. Correction : séparer le chargement de l'affichage en deux composants (FAQ jour 3, Q13).
- **Invalider seulement le détail après l'envoi d'un indice.** Symptôme : le fil se met à jour mais le compteur de la carte attend jusqu'à 3 s. Correction : invalider `["rooms"]`.
- **Oublier `cancelQueries` dans `onMutate`.** Symptôme intermittent : la progression clignote, la mise à jour optimiste est écrasée par un polling arrivé au même moment. À reproduire en retardant la réponse du serveur, puis expliquer la course entre la requête en vol et `setQueryData`.
- **Muter le cache au lieu de produire un nouvel objet.** `old.puzzles.find(...).status = "solved"` modifie la référence en place : TanStack Query et React ne détectent pas le changement. Toujours retourner un nouvel objet.
- **Créer le `QueryClient` dans un composant.** Symptôme : les données se rechargent en boucle (cache perdu à chaque rendu). Correction : niveau du module ou `useState(() => new QueryClient())` (FAQ jour 3, Q15).
- **Laisser le mode chaos actif.** Symptôme : tous les indices et toutes les énigmes échouent. Correction : `/api/_reset`.
- **Garder `usePuzzles`.** Certains stagiaires conservent le hook et le synchronisent avec les données de la requête (`useEffect` qui copie). C'est précisément l'anti-pattern du cours §1.3 (deux sources de vérité). Leur faire supprimer le hook.

### Points de discussion pour le débrief (15 min)

- Ce qui a disparu du code : le simulateur, le `useState` des salles, `usePuzzles`, les `console.log`. Compter les lignes supprimées par rapport aux lignes ajoutées.
- Ce que TanStack Query ne remplace pas : le `GameSessionContext` (la salle sélectionnée est du state **client**) reste un Context. Relier à §1.2.
- Quand ne **pas** utiliser la mise à jour optimiste : opérations dont l'échec est fréquent ou qui ont des effets externes difficiles à annuler (paiement, envoi d'un message). Ici, marquer une énigme comme résolue est quasi toujours un succès et trivial à annuler.
- Pour ceux qui ont du temps : `staleTime` et `prefetchQuery` au survol d'une carte (bonus). Avec `staleTime: 30_000` sur le détail, repasser sur une salle déjà ouverte ne déclenche plus d'état de chargement.

### En cas de blocage

- Ce que fait chaque callback d'une mutation → cours §2.6 et §2.7
- Pourquoi `["rooms"]` couvre `["rooms", id]` → cours §2.5
- Où appeler les hooks quand la donnée est absente → cours §2.10
