# Fiche - useCallback

**En une phrase** : `useCallback(fn, deps)` mémorise la **référence de la fonction** elle-même, pour qu'elle ne change que lorsque ses dépendances changent ; il ne sert que si la fonction est passée à un composant mémoïsé ou utilisée comme dépendance.

## Définitions

- **`useCallback(fn, deps)`** : renvoie la même fonction d'un rendu à l'autre tant que `deps` ne change pas. Équivalent à `useMemo(() => fn, deps)`.
- **Référence stable** : même objet fonction, donc `===` au rendu précédent.

## Exemple

```tsx
function RoomList({ rooms }: { rooms: Room[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSelect = useCallback((id: string) => {
    setSelectedId(id);
  }, []);

  return (
    <>
      {rooms.map((room) => (
        <RoomCard key={room.id} room={room} onSelect={handleSelect} />
      ))}
    </>
  );
}
```

Sans `useCallback`, `handleSelect` serait une nouvelle fonction à chaque rendu de `RoomList` ; `onSelect` changerait de référence à chaque fois et casserait le `React.memo` de `RoomCard`, **même si son comportement est identique**.

## Quand ça sert vraiment

| Cas | `useCallback` utile ? |
|---|---|
| Fonction passée à un enfant enveloppé de `React.memo` | **oui** |
| Fonction utilisée comme dépendance d'un `useEffect` ou `useMemo` | oui |
| Fonction passée à un enfant **non** mémoïsé | non : l'enfant se re-rend de toute façon |
| Fonction utilisée seulement dans un handler du composant | non |

## Le piège classique

**L'utiliser sans `React.memo` en face.** Passer une fonction stabilisée à un enfant qui n'est pas mémoïsé ne change rien : l'enfant se re-rend quand le parent se re-rend. `useCallback` et `React.memo` vont **par paire** (fiche 35).

Autre erreur : envelopper **un setter** de `useState` (`useCallback((id) => setSelectedId(id), [])`) alors qu'on peut passer le setter lui-même : `setSelectedId` est de référence stable par construction et n'a besoin d'aucune enveloppe.

Dernière erreur : un tableau de dépendances **incomplet**, qui fige la fonction sur des valeurs périmées (fiche 03).

## Questions fréquentes

**Peut-on éviter `useCallback` ?** Souvent oui : avec le compilateur (fiche 31), ou en passant une prop plus simple (`id` plutôt qu'un callback créé par ligne), ou en laissant l'enfant appeler le callback avec son propre identifiant.

**Fonction avec arguments ?** Elle garde ses arguments : `useCallback((id: string) => ..., [])`.

## À retenir

- `useCallback` mémorise la référence d'une fonction
- Il n'a de sens que face à un `React.memo` ou une dépendance d'effet
- Un setter de `useState` est déjà stable
- Dépendances complètes, sinon valeurs périmées
