# Fiche - Le piège de la `value` d'un Context recréée à chaque rendu

**En une phrase** : un objet littéral écrit dans le corps d'un Provider est une nouvelle référence à chaque rendu, donc tous les consommateurs du contexte se re-rendent à chaque rendu du Provider, et `React.memo` ne les protège pas.

## Le code qui coûte

```tsx
// `value` est un nouvel objet à chaque rendu de GameSessionProvider
export function GameSessionProvider({ children }: { children: ReactNode }) {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  const value = { selectedRoomId, selectRoom: setSelectedRoomId, theme: "dark" as const };
  return <GameSessionContext value={value}>{children}</GameSessionContext>;
}
```

Dès que le **parent** du Provider se re-rend (ici `App`, à chaque événement capteur), la fonction `GameSessionProvider` s'exécute, un nouvel objet `value` est créé, et **tous les consommateurs** se re-rendent, même si `selectedRoomId` n'a pas bougé.

Pire : un consommateur enveloppé de `React.memo` se re-rend quand même, car `memo` protège des changements de **props**, pas des changements de contexte.

## Comment le reconnaître

Dans le Profiler, le composant affiche la raison **"Context changed"** alors que la valeur du contexte n'a pas changé logiquement. C'est le signe d'une `value` instable.

## La correction : stabiliser la valeur

```tsx
const selectRoom = useCallback((id: string) => setSelectedRoomId(id), []);

const value = useMemo<GameSession>(
  () => ({ selectedRoomId, selectRoom, theme: "dark" }),
  [selectedRoomId, selectRoom],
);
```

Note : si `selectRoom` est simplement `setSelectedRoomId`, le `useCallback` est superflu (le setter est stable). On l'enveloppe ici seulement si la fonction fait autre chose.

## Une approche souvent plus simple

**Ne pas faire consommer le contexte par chaque élément d'une liste.** Le composant parent de la liste lit le contexte **une seule fois** et passe à chaque élément des **props simples** (`isSelected`, `onSelect`). L'élément devient un **composant pur** (fiche 32), facile à mémoïser avec `React.memo`, et il ne dépend plus du contexte.

```tsx
function RoomList({ rooms }: { rooms: Room[] }) {
  const { selectedRoomId, selectRoom } = useGameSession();   // une seule lecture
  return rooms.map((room) => (
    <RoomCard key={room.id} room={room} isSelected={room.id === selectedRoomId} onSelect={selectRoom} />
  ));
}
```

## Autres leviers

- **Découper** le contexte par fréquence de changement (fiche 19).
- **Le compilateur** (fiche 31) mémorise automatiquement la `value` d'un Provider.

## Le piège classique

Stabiliser `value` avec `useMemo` mais laisser dans ses dépendances un objet instable : la `value` change alors tout autant. Vérifiez chaque dépendance, ou lisez le Profiler.

## À retenir

- `value` littérale dans un Provider : nouvelle référence, rendu de tous les consommateurs
- `React.memo` ne protège pas d'un changement de contexte
- Remède : `useMemo` pour la valeur, lecture du contexte dans le parent de la liste, ou découpage
- Le Profiler affiche "Context changed" quand la valeur change
