# Fiche - Le prop drilling

**En une phrase** : le prop drilling, c'est faire traverser une donnée par des composants intermédiaires qui ne s'en servent pas, uniquement pour qu'elle atteigne un composant profond ; c'est le problème que résout le Context.

## Définitions

- **Prop drilling** : passer une prop d'un composant à son enfant, puis à son petit-enfant, et ainsi de suite, alors que seuls les derniers niveaux l'utilisent.
- **Composant intermédiaire** : composant qui reçoit la prop uniquement pour la retransmettre.

## Exemple dans Argus

La salle sélectionnée est utilisée par l'en-tête, la liste des énigmes et le panneau d'indices, qui ne sont pas forcément parents et enfants directs :

```tsx
function App() {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  return <Dashboard selectedRoomId={selectedRoomId} onSelect={setSelectedRoomId} />;
}

function Dashboard({ selectedRoomId, onSelect }: DashboardProps) {
  // Dashboard n'utilise pas ces props : il les retransmet
  return <Sidebar selectedRoomId={selectedRoomId} onSelect={onSelect} />;
}

function Sidebar({ selectedRoomId, onSelect }: SidebarProps) {
  // Sidebar non plus
  return <RoomList selectedRoomId={selectedRoomId} onSelect={onSelect} />;
}

function RoomList({ selectedRoomId, onSelect }: RoomListProps) {
  // enfin utilisé ici
}
```

## Pourquoi c'est un problème

- **Couplage** : chaque composant intermédiaire doit connaître et déclarer des props qui ne le concernent pas.
- **Changements coûteux** : ajouter une donnée oblige à modifier tous les maillons.
- **Lisibilité** : en lisant `Dashboard`, on ne sait pas ce qui est vraiment de sa responsabilité.

## Ce que le prop drilling n'est pas

Passer des props sur **un ou deux niveaux** est parfaitement normal et même préférable : le flux de données reste explicite et facile à suivre. On parle de problème quand la chaîne devient longue et que les maillons du milieu n'utilisent rien.

## Les solutions, de la plus simple à la plus lourde

1. **Recomposer** : passer l'élément déjà construit en `children` ou en prop JSX (`<Sidebar list={<RoomList ... />} />`) pour que le niveau du milieu ne manipule plus la donnée.
2. **Context** : la donnée est publiée une fois et lue directement par les consommateurs (fiche suivante).
3. **Bibliothèque de state externe** (Zustand, jour 3) : quand l'état est global et partagé à grande échelle.

## Le piège classique

Utiliser un contexte dès le **premier** niveau de passage. Cela cache le flux de données et facilite les rendus inutiles (voir la fiche sur les pièges du Context). Passez par les props tant que la chaîne reste courte.

## À retenir

- Prop drilling : une donnée traverse des composants qui ne l'utilisent pas
- Un ou deux niveaux, c'est normal ; une longue chaîne est le signal
- Première piste : recomposer avec `children`. Ensuite : Context, puis state externe
