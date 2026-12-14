# React Avancé : défis experts, corrigés formateur (jours 2 et 3)

Document réservé au formateur. Chaque corrigé indique ce qui a été **vérifié expérimentalement** (build de production, Chromium via Playwright, Vitest) et ce qui reste une **valeur de principe** à confirmer en direct.

Conditions des mesures : starters du dépôt (React 19.2.8, Vite 8, TanStack Query 5), build de production, `?rooms=20`, observation de 9 s (environ 5 événements capteurs). Les chiffres changent légèrement avec la durée d'observation et la machine, la **structure** du résultat, elle, ne change pas.

## Mode d'emploi pour le formateur

- Ordre de priorité si peu de temps : D5.1, D7.1, D8.1 (les trois qui font changer d'avis), puis D6.1, D8.2, D7.2.
- Chaque défi se termine par une **question de débrief** à poser au stagiaire qui l'a fait. C'est là que se trouve la valeur.
- Profils : D5.1 et D5.2 pour Antoine (mémoïsation à défendre par la mesure), D7.1 et D7.2 pour Jordan, D8.1 et D8.2 pour Julien (le sujet "données absentes" et le cache le concerne directement), D6.1 pour Julien aussi (sens de l'échec en architecture).

---

## D4.1 : Prédire avant de mesurer

**Corrigé.** Avec N salles et k événements capteurs observés (1 événement toutes les 1,5 s, qui remplace le tableau des salles) :

- rendus totaux de `RoomCard` : **N × (1 + k)** (N au montage, puis N à chaque événement car toutes les cartes se re-rendent) ;
- rendus utiles : **N + k** (N au montage, puis une seule carte change par événement) ;
- rendus évitables : **(N − 1) × k**.

**Mesuré** (build de production, `?rooms=20`, 9 s, k = 5) : 6 rendus par carte, soit **120 rendus au total** et 120 appels à `estimateCompletion` ; utiles 25, évitables 95.

**Pourquoi le mode développement donne autre chose.** `StrictMode` rend chaque composant deux fois en développement, ce qui double les compteurs ; ces rendus supplémentaires n'existent pas en production. D'où la consigne de mesurer sur un build de production.

**À vérifier avec le stagiaire.** Qu'il ait compté k à partir des événements réellement observés et non à partir d'une durée théorique (le premier tick part 1,5 s après le montage, et la durée de chargement compte).

**Question de débrief.** "Si on passe à 60 salles, que se passe-t-il pour les rendus utiles et pour les rendus évitables ?" (les utiles restent proches de N + k, les évitables sont multipliés par environ 3.)

## D4.2 : Rendu légitime ou rendu évitable ?

**Pas de chiffre de référence imposé** : ce défi demande de mesurer sur sa machine. Les durées varient beaucoup selon le matériel et le throttling.

**Ce qu'il faut valider.**
- Le tableau contient un **coût cumulé** (durée × fréquence), pas seulement des durées.
- Le coût du composant est dominé par le calcul coûteux (boucle de 60 000 itérations dans `estimateCompletion`) et non par le JSX.
- Avec throttling x4, les durées augmentent mais l'ordre de priorité ne change pas dans ce projet ; ce qui change, c'est le seuil à partir duquel l'utilisateur perçoit la lenteur.

**Règle de décision attendue (forme).** "Je n'optimise que ce que j'ai mesuré, et je compare le coût cumulé par minute au coût de maintenance de l'optimisation (dépendances à tenir à jour, code plus difficile à lire)."

**Question de débrief.** "Un rendu de 0,2 ms qui a lieu 40 fois par seconde et un rendu de 15 ms qui a lieu une fois par minute : lequel optimiser en premier ?"

## D5.1 : Trois configurations, un tableau

**Mesuré** (build de production, `?rooms=20`, 9 s) :

| Configuration | Rendus de `RoomCard` | Appels à `estimateCompletion` |
|---|---|---|
| A. manuel (`memo` + `useMemo` + `useCallback`) | **25** | 20 |
| B. compiler + `React.memo` conservé | **25** | 20 |
| C. compiler, sans `memo`, `useMemo` ni `useCallback` manuels | **120** | **20** |

**Lecture.**
- Le compiler **remplace** `useMemo` et `useCallback` : en C, le calcul coûteux n'est fait qu'une fois par salle (20 appels, comme en A) alors qu'aucun `useMemo` n'est écrit.
- Le compiler **ne remplace pas** `React.memo` : en C, la fonction `RoomCard` est exécutée 120 fois. Le compiler mémoïse **à l'intérieur** d'un composant (valeurs, JSX), il ne pose pas de frontière autour d'un composant enfant dans un `.map`.
- B est identique à A : le compiler et `React.memo` ne se gênent pas.

**Piège de prédiction fréquent.** Beaucoup prédisent "le compiler fait tout, donc 25 partout". Ceux qui se limitent à regarder les appels à `estimateCompletion` concluent que la mémoïsation marche en C, alors que les rendus sont inchangés. C'est exactement ce que le tableau à deux colonnes met en évidence.

**Question de débrief.** "Quand le compiler est activé, que garde-t-on à la main, et pourquoi ?" (`React.memo` aux frontières de composants de liste ; le reste est en pratique couvert.)

## D5.2 : Casser la mémoïsation sans que rien ne se voie

**Mesuré** à partir de l'état final du TP5 (25 rendus, 20 appels au calcul) :

| Modification | Rendus | Appels à `estimateCompletion` |
|---|---|---|
| `onSelect={(id) => selectRoom(id)}` dans `RoomList` | **120** | 20 |
| `room={{ ...room }}` dans `RoomList` | **120** | 20 |

Troisième cas à attendre (non mesuré ici, même mécanisme) : une prop objet ou tableau créée au rendu du parent, par exemple `style={{ ... }}` ou une liste dérivée sans `useMemo`.

**Lecture.** `React.memo` compare les props avec `Object.is`. Un callback inline, un objet inline ou une copie sont de nouvelles **références** à chaque rendu du parent : `memo` ne sert plus à rien, sans erreur ni avertissement.

**Point fin.** Le nombre d'appels à `estimateCompletion` reste à 20 dans les deux cas car `useMemo([room.puzzles])` protège le calcul : `{ ...room }` copie `room` mais garde la même référence pour `room.puzzles`. Les rendus reviennent, le calcul coûteux reste évité. C'est ce que demande le troisième critère de réussite de la fiche.

**Question de débrief.** "Comment détecterait-on cette régression automatiquement ?" (introduction naturelle à D7.2.)

## D6.1 : Un vrai bouton "Réessayer"

**Fait vérifié.** `React.lazy` met en cache l'échec : quand l'import échoue, la promesse rejetée est mémorisée par React et le composant `lazy` relance la même erreur. Réinitialiser l'Error Boundary sans changer le composant `lazy` ne relance donc **aucune requête**.

**Mesuré** (Chromium, build de production, requête vers le chunk de `StatsView` avortée puis rétablie) :
- même composant `lazy` + reset de la boundary : **1 requête**, l'erreur revient (échec) ;
- un nouveau `lazy(...)` par tentative : **2 requêtes**, la vue se charge sans rechargement de page (succès).

**Solution de référence.**

```tsx
const loadStats = () => import("../views/StatsView");

function StatsPanel({ rooms }: { rooms: Room[] }) {
  const [attempt, setAttempt] = useState(0);
  // Un nouveau composant lazy par tentative : lazy met en cache un échec.
  const StatsView = useMemo(() => lazy(loadStats), [attempt]);

  return (
    <ErrorBoundary
      onReset={() => setAttempt((a) => a + 1)}
      fallbackRender={({ resetErrorBoundary }) => (
        <div role="alert">
          <p>Impossible de charger cette vue.</p>
          <button type="button" onClick={resetErrorBoundary}>Réessayer</button>
        </div>
      )}
    >
      <Suspense fallback={<p role="status">Chargement...</p>}>
        <StatsView rooms={rooms} />
      </Suspense>
    </ErrorBoundary>
  );
}
```

Le build de cette solution passe (bundle principal environ 202 kB, chunk `StatsView` environ 417 kB).

**Piège à surveiller.** Si le compilateur ou le linter propose de retirer `attempt` de la dépendance de `useMemo` parce qu'il n'est pas lu dans le corps, il faut garder la dépendance : c'est elle qui crée un nouveau composant à chaque tentative.

**Test e2e à compléter.** Le test existant du TP6 (abort puis rôle `alert`) passe toujours. Pour tester le retry : router la requête du chunk, l'avorter, cliquer "Statistiques", attendre l'alerte, laisser passer la requête (`route.continue()`), cliquer "Réessayer", vérifier le titre "Statistiques de session".

**Question de débrief.** "Pourquoi est-ce un piège qui passe inaperçu en développement ?" (l'échec de chargement est rare et ne se reproduit pas sans blocage volontaire du réseau : le bouton paraît fonctionner tant qu'on ne l'a pas testé dans ce scénario.)

## D6.2 : Faut-il découper la vue Debug ?

**Pas de réponse unique.** Critères d'évaluation :
- un chiffre issu du `npm run build` (taille avant/après du bundle principal) ;
- un critère non chiffré (public concerné, fréquence d'ouverture, risque d'échec de chargement, complexité ajoutée) ;
- la décision est cohérente avec ces éléments.

**Argument fréquent et juste.** La vue Debug n'embarque pas de grosse dépendance ; le gain est faible, le coût de complexité (état de chargement, erreur, retry) ne l'est pas. À l'inverse, découper une vue qui n'est ouverte que par un petit sous-ensemble d'utilisateurs a du sens même sans grosse bibliothèque. L'important est que la décision soit **mesurée**.

**Question de débrief.** "Combien d'octets économisés justifient un état de chargement et un état d'erreur de plus à maintenir ?"

## D7.1 : Vos tests détectent-ils vraiment les bugs ?

**Mesuré** sur la suite de référence du dépôt (10 tests : `HintForm` 3, `useCountdown` 3, `RoomCard` 2, `usePuzzles`, etc.) :

| Mutant | Résultat | Détail |
|---|---|---|
| M1 `<= 0` vers `< 0` | tué | |
| M2 décrément de 2 | tué | |
| M3 délai 1100 ms | tué | |
| M4 sans `clearTimeout` | **survit** | |
| M5 sans `trim()` | tué | |
| M6 sans `preventDefault` | **survit** | |
| M7 sans `setMessage("")` | tué | |
| M8 sans focus | tué | |
| M9 `=== 0` | **survit** | équivalent tant que la valeur initiale n'est pas négative |

**Tests qui tuent les survivants** (vérifiés : rouges avec le mutant, verts sur le code sain).

```ts
// useCountdown.extra.test.ts
it("ne laisse aucun minuteur actif après le démontage", () => {
  const { unmount } = renderHook(() => useCountdown(5));
  expect(vi.getTimerCount()).toBe(1);

  unmount();

  expect(vi.getTimerCount()).toBe(0);
});

it("expire immédiatement quand la durée initiale est négative", () => {
  const onExpire = vi.fn();
  const { result } = renderHook(() => useCountdown(-1, onExpire));

  act(() => {
    vi.advanceTimersByTime(3000);
  });

  expect(onExpire).toHaveBeenCalledTimes(1);
  expect(result.current).toBe(-1);
});
```

```tsx
// HintForm.extra.test.tsx
it("empêche le rechargement de la page à la soumission", () => {
  const { container } = render(<HintForm onSubmit={vi.fn()} />);
  const form = container.querySelector("form")!;

  // fireEvent.submit retourne false quand l'événement a été annulé (preventDefault).
  expect(fireEvent.submit(form)).toBe(false);
});
```

Le premier test tue M4, le deuxième tue M9, le troisième tue M6. Le mutant M9 est un cas de **mutant équivalent** : avec une durée initiale positive ou nulle, `=== 0` et `<= 0` se comportent pareil. Il n'est détectable que si l'on décide qu'une durée négative est un cas du domaine (ici, oui : une salle peut arriver avec une durée déjà dépassée).

**Point de vigilance.** Si le stagiaire a un test sur M6 qui passe quand même avec le mutant, vérifier qu'il observe bien l'annulation de l'événement natif (`fireEvent.submit(...)` renvoie `false`) et pas seulement l'appel de `onSubmit`.

**Question de débrief.** "Votre couverture de code est-elle de 100 % ? Et pourtant, combien de survivants ?" (la couverture mesure les lignes exécutées, pas les comportements vérifiés.)

## D7.2 : Un test qui protège la mémoïsation

**Test de référence** (vérifié : vert sur le code actuel, rouge si on retire `memo` de `RoomCard`, rouge si on passe un `onSelect` inline dans `RoomList`).

```tsx
import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GameSessionProvider } from "../context/GameSessionContext";
import type { Room } from "../types";
import { RoomList } from "./RoomList";

vi.mock("../lib/estimateCompletion", () => ({ estimateCompletion: () => 1 }));

function makeRoom(id: string): Room {
  return {
    id,
    name: `Salle ${id}`,
    durationSeconds: 600,
    events: [],
    puzzles: [{ id: `${id}-p1`, label: "Énigme", status: "locked" }],
  };
}

describe("RoomList : la mémoïsation de RoomCard", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("ne re-rend que la carte dont la salle a changé", () => {
    const count = vi.spyOn(console, "count").mockImplementation(() => {});
    const rooms = ["a", "b", "c", "d"].map(makeRoom);

    const { rerender } = render(
      <GameSessionProvider>
        <RoomList rooms={rooms} />
      </GameSessionProvider>,
    );
    count.mockClear(); // on ne s'intéresse qu'aux rendus qui suivent le premier

    const next = rooms.map((room) =>
      room.id === "b"
        ? { ...room, events: [{ id: "e1", message: "Porte ouverte", timestamp: 0 }] }
        : room,
    );
    rerender(
      <GameSessionProvider>
        <RoomList rooms={next} />
      </GameSessionProvider>,
    );

    expect(count.mock.calls.map(([label]) => label)).toEqual(["Render RoomCard: Salle b"]);
  });
});
```

**Remarque.** Ce test s'appuie sur le `console.count` déjà présent dans `RoomCard` (c'est le dispositif du TP4). Si un stagiaire supprime ce `console.count` en nettoyant son code, le test devient inutile : c'est un compromis à discuter (une alternative est le composant `Profiler` de React avec `onRender`).

**Question de débrief.** "Que teste ce test, et que ne teste-t-il pas ?" (il protège le nombre de rendus, pas la correction de l'affichage ; il dépend d'un détail d'implémentation.)

## D8.1 : Que se passe-t-il quand le polling échoue ?

**Bug reproduit** sur la solution complète (Chromium, requêtes GET sur `/api/rooms` avortées après chargement du détail d'une salle) :

| Temps depuis le blocage | Formulaire d'indice | Alerte |
|---|---|---|
| 2 à 8 s | présent | aucune |
| **environ 10 s** | **disparaît** | "Impossible de charger cette salle." (plein écran) |

Le délai d'environ 9 à 10 s correspond aux trois nouvelles tentatives par défaut de TanStack Query (délais 1 s, 2 s, 4 s) avant que la requête passe en état d'erreur. **Cause.** Dans TanStack Query v5, quand un rafraîchissement échoue alors qu'une donnée existe, `status` passe à `error` **et `data` reste disponible**. Un test `if (isError)` placé avant l'affichage de la donnée remplace donc un écran parfaitement exploitable par une erreur, et le formulaire (avec son texte en cours) est démonté.

**Correctif de référence** (`RoomDetail`) :

```tsx
export function RoomDetail({ roomId }: RoomDetailProps) {
  const { data: room, isError } = useRoomQuery(roomId);

  if (!room) {
    return isError ? (
      <p role="alert">Impossible de charger cette salle.</p>
    ) : (
      <p role="status">Chargement de la salle…</p>
    );
  }

  return (
    <>
      {isError && <p role="status">Connexion perdue : données potentiellement obsolètes.</p>}
      <RoomPanel room={room} />
    </>
  );
}
```

**Vérifié** (même scénario, après correctif) : le formulaire reste présent pendant toute la panne (14 s observées) ; le seul `alert` restant est celui de `App` pour la liste des salles, qui conserve déjà ses données (`rooms && <Console ... />`) ; le typage passe (`tsc` strict). Le rétablissement du réseau n'a pas été rejoué dans ce scénario : le bandeau dépend de `isError`, qui repasse à faux au prochain rafraîchissement réussi (comportement standard de la bibliothèque, à vérifier en direct).

**Cet écart existe aussi dans la solution fournie.** La solution complète et le cours utilisent encore `if (isError)` avant la donnée : c'est le bug connu, à corriger (voir la liste des corrections). Ce défi est une bonne occasion de le faire constater par les stagiaires plutôt que de le leur annoncer.

**Question de débrief.** "Quel test d'architecture appliqueriez-vous ici : isError, ou absence de donnée ?" (Julien : cela revient à séparer "état de la dernière tentative" et "disponibilité de la donnée".)

**Test e2e possible** (à ajouter si souhaité, même technique que la vérification) : charger le détail, router `/api/rooms` en `route.abort()` pour les GET, attendre environ 12 s, vérifier que le champ "Envoyer un indice" est toujours là.

## D8.2 : Prouver le partage structurel par un test

**Test de référence** (vérifié sur la solution complète, 2 tests verts) :

```ts
import { QueryClient } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Room } from "../types";
import { roomsQueryOptions } from "./rooms";

function makeRooms(): Room[] {
  return [
    { id: "a", name: "Salle a", durationSeconds: 3600, puzzles: [], events: [] },
    { id: "b", name: "Salle b", durationSeconds: 3600, puzzles: [], events: [] },
  ];
}

function mockFetchSequence(...payloads: Room[][]) {
  const fetchMock = vi.fn();
  for (const p of payloads) {
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(p), { status: 200 }));
  }
  vi.stubGlobal("fetch", fetchMock);
}

afterEach(() => vi.unstubAllGlobals());

describe("partage structurel de la liste des salles", () => {
  it("conserve la référence des salles inchangées entre deux requêtes", async () => {
    const second = makeRooms();
    second[1] = { ...second[1], name: "Salle b (modifiée)" };
    mockFetchSequence(makeRooms(), second);

    const client = new QueryClient();
    await client.fetchQuery({ ...roomsQueryOptions, staleTime: 0 });
    const first = client.getQueryData(roomsQueryOptions.queryKey)!;
    await client.fetchQuery({ ...roomsQueryOptions, staleTime: 0 });
    const next = client.getQueryData(roomsQueryOptions.queryKey)!;

    expect(next).not.toBe(first);
    expect(next[0]).toBe(first[0]);
    expect(next[1]).not.toBe(first[1]);
  });

  it("conserve la référence du tableau quand rien n'a changé", async () => {
    mockFetchSequence(makeRooms(), makeRooms());
    const client = new QueryClient();
    await client.fetchQuery({ ...roomsQueryOptions, staleTime: 0 });
    const first = client.getQueryData(roomsQueryOptions.queryKey)!;
    await client.fetchQuery({ ...roomsQueryOptions, staleTime: 0 });
    const next = client.getQueryData(roomsQueryOptions.queryKey)!;
    expect(next).toBe(first);
  });
});
```

**Pièges rencontrés pendant la vérification.**
- Comparer les valeurs **renvoyées par `fetchQuery`** ne marche pas : elles ne sont pas celles du cache (les deux tests échouent avec "serializes to the same string"). Il faut lire `client.getQueryData(...)`, qui contient la donnée après partage structurel.
- Le `fetch` est remplacé par un double ; aucun réseau réel n'est utilisé.

**Résultats des mutants.**

| Modification de la définition de la requête | Résultat |
|---|---|
| ajouter `structuralSharing: false` | **les 2 tests échouent** (il faut avoir trouvé cette option) |
| cloner chaque salle dans la fonction de lecture (`r.map((x) => ({ ...x }))`) | **les 2 tests restent verts** |

Le second résultat est le point de débrief principal : le partage structurel est appliqué **après** la fonction de lecture, en comparant la donnée reçue à celle du cache ; cloner dans la fonction de lecture ne le casse donc pas. Pour le casser, il faut désactiver l'option, ou perdre l'égalité de valeurs (par exemple en ajoutant à chaque salle un champ qui change à chaque réponse, comme un horodatage de réception).

**Question de débrief.** "Pourquoi ce test protège-t-il `React.memo` du TP5 alors qu'il ne contient aucun composant ?" (parce que `memo` compare des références, et que le cache de requêtes est ce qui les fournit.)

---

## Ce qui n'a pas été vérifié expérimentalement

- D4.2 : aucune valeur de durée n'est donnée (dépend de la machine).
- D5.2 : le troisième cas (prop objet ou tableau inline) est une extrapolation du même mécanisme, non mesurée.
- D6.2 : décision laissée au stagiaire, aucun chiffre de référence pour la taille d'un éventuel chunk Debug.
- D8.1 : disparition du bandeau après rétablissement du réseau.
- Défi écarté volontairement : mise à jour optimiste de l'envoi d'indice (non testée, donc non proposée).
