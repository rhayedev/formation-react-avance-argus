# Fiche - TypeScript pour React

**En une phrase** : TypeScript sert surtout à décrire le contrat des composants et à rendre impossibles les mauvaises combinaisons ; quelques motifs couvrent l'essentiel.

## Les motifs à connaître

```tsx
// Props : une interface locale, pas de React.FC
interface RoomCardProps {
  room: Room;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

// Enfants : ReactNode accepte texte, éléments, listes, null
interface PanelProps {
  title: string;
  children: ReactNode;
}

// Étendre un élément natif
interface HintButtonProps extends ComponentProps<"button"> {
  tone?: "nudge" | "direct";
}

// Événements (React 19.2 : SubmitEvent pour un formulaire)
function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
  e.preventDefault();
}
```

## Des props qui s'excluent

```tsx
type StatusBadgeProps =
  | { status: "running"; remainingSeconds: number }
  | { status: "finished"; finishedAt: number };
```

`<StatusBadge status="finished" remainingSeconds={30} />` ne compile pas. Une union discriminée remplace avantageusement deux props optionnelles « dont une seule doit être fournie ».

## Un composant générique

```tsx
interface ListProps<T> {
  items: T[];
  getKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
}

export function List<T>({ items, getKey, renderItem }: ListProps<T>) {
  return <ul>{items.map((item) => <li key={getKey(item)}>{renderItem(item)}</li>)}</ul>;
}
```

`<List items={rooms} … />` déduit `T = Room` : `renderItem` reçoit une `Room` typée.

## Les petits outils

- **`satisfies`** : vérifie une valeur contre un type sans l'élargir (`en satisfies Translation`, fiche 67).
- **`as const`** : fige un tableau ou un objet en valeurs littérales (`["fr", "en"] as const`).
- **Des unions de chaînes plutôt que des `enum`** : avec l'option `erasableSyntaxOnly` d'Argus, un `enum` est une erreur de compilation (vérifié). `type Status = "locked" | "solved"` fait le même travail sans code généré.
- **`import type`** pour les types (obligatoire avec `verbatimModuleSyntax`).

## Le piège classique

**`as` pour faire taire une erreur** : `data as Room` ne vérifie rien, il ment au compilateur. Si une donnée vient de l'extérieur (API, `localStorage`), validez-la (un schéma zod) plutôt que de la caster.

## À retenir

- Une `interface` de props, `ReactNode` pour les enfants, `ComponentProps<"x">` pour étendre
- Une union discriminée pour des props ou des états qui s'excluent
- Des composants génériques quand la forme des données varie
- Unions de chaînes plutôt qu'`enum`, `satisfies` plutôt que `as`
