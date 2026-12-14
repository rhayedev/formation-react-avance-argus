# Fiche - Le piège `memo` + callback non stabilisé

**En une phrase** : envelopper un composant dans `React.memo` ne sert à rien si on lui passe une fonction (ou un objet) recréé à chaque rendu du parent : sa référence change toujours, donc la comparaison des props échoue toujours.

## Le code qui ne marche pas

```tsx
// RoomCard est mémoïsé, mais onSelect est recréé à chaque rendu du parent
function RoomList({ rooms }: { rooms: Room[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return (
    <>
      {rooms.map((room) => (
        <RoomCard key={room.id} room={room} onSelect={(id) => setSelectedId(id)} />
      ))}
    </>
  );
}
```

`(id) => setSelectedId(id)` est une **nouvelle fonction** à chaque rendu de `RoomList`. `RoomCard` a beau être dans `React.memo`, sa prop `onSelect` change de référence à tous les rendus : la mémoization ne sert **jamais**. C'est l'erreur la plus fréquente en TP : mémoïser un composant sans stabiliser les fonctions et objets qu'on lui passe.

## Comment la reconnaître

Dans le Profiler (fiche 29), le composant mémoïsé affiche encore **"Props changed: onSelect"** (ou "The parent component rendered" selon la version) alors que le comportement n'a pas changé. Un `console.count` (fiche 28) confirme que toutes les cartes se rendent à chaque événement.

## Les corrections

1. **Stabiliser le callback** avec `useCallback`, ou passer directement le setter :
   ```tsx
   <RoomCard key={room.id} room={room} onSelect={setSelectedId} />   // setSelectedId est stable
   ```
2. **Stabiliser l'objet** passé en prop avec `useMemo`, ou le sortir du corps du composant s'il est constant :
   ```tsx
   const STYLE = { padding: 8 };            // hors composant : référence unique
   <RoomCard style={STYLE} />               // et non style={{ padding: 8 }}
   ```
3. **Faire passer des données simples** plutôt que des fonctions créées par ligne : l'enfant appelle `onSelect(room.id)` avec son propre identifiant.

## La checklist complète pour qu'un `memo` fonctionne

- [ ] Le composant est enveloppé de `React.memo`.
- [ ] Chaque prop primitive est identique (par valeur).
- [ ] Chaque prop objet ou tableau garde sa référence (`useMemo`, ou hors composant).
- [ ] Chaque prop fonction garde sa référence (`useCallback`, ou setter direct).
- [ ] Le composant ne lit pas de contexte qui change souvent (fiche 36).
- [ ] Les `children` ne sont pas passés en JSX inline.

Une seule case non cochée suffit à annuler le bénéfice.

## Le piège classique

Corriger le callback mais oublier **l'objet** (`room={{ ...room, extra }}`) ou **`children`**. Le Profiler indique quelle prop a changé : lisez-le au lieu de supposer.

## À retenir

- `memo` compare les props par référence : fonction ou objet inline = nouvelle référence à chaque rendu
- Il faut stabiliser **toutes** les props non primitives
- Passer le setter directement évite un `useCallback`
- Vérifier au Profiler quelle prop change réellement
