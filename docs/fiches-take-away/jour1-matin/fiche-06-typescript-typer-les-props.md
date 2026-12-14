# Fiche - TypeScript : typer les props d'un composant

**En une phrase** : on décrit la forme des props avec une `interface` (ou un `type`) et on l'applique directement au paramètre de la fonction composant ; TypeScript vérifie alors chaque utilisation du composant.

## Définitions

- **`interface`** : décrit la forme d'un objet. Choix par défaut pour des props simples (messages d'erreur plus lisibles, extensible).
- **`type`** : alias de type. Indispensable dès qu'on compose des **unions** (`"locked" | "solved"`) ou des intersections.
- **Prop optionnelle** : suffixe `?`. La valeur peut être absente, donc `undefined`.
- **`React.ReactNode`** : tout ce que React sait afficher (élément, texte, nombre, tableau, `null`...). C'est le type de `children`.

## Exemple

```tsx
interface RoomCardProps {
  name: string;
  remainingSeconds: number;
  onSelect: (id: string) => void;
  highlighted?: boolean;          // optionnelle
  children?: React.ReactNode;     // contenu entre les balises
}

function RoomCard({ name, remainingSeconds, onSelect, highlighted = false, children }: RoomCardProps) {
  return (
    <div className={highlighted ? "card card--on" : "card"} onClick={() => onSelect(name)}>
      {name} - {remainingSeconds}s
      {children}
    </div>
  );
}
```

On type les props **en paramètre de la fonction**, comme ci-dessus. TypeScript infère le reste (le type de retour, notamment).

## Ce que TypeScript vous apporte

```tsx
<RoomCard name="Tombeau Maudit" onSelect={select} />
//        ^ erreur : la prop requise "remainingSeconds" est manquante
<RoomCard name={42} remainingSeconds={600} onSelect={select} />
//               ^ erreur : number n'est pas assignable à string
```

Les fautes de frappe, les props oubliées et les mauvais types sont attrapés dans l'éditeur, avant d'exécuter quoi que ce soit.

## Le piège classique

**Une prop optionnelle sans valeur par défaut.** `highlighted?: boolean` vaut `undefined` quand elle est omise. Cela marche pour un booléen, mais pour `remainingSeconds?: number` un calcul `remainingSeconds - 1` donne `NaN`. Posez une valeur par défaut dans la déstructuration (`highlighted = false`) ou gérez explicitement l'absence.

## Questions fréquentes

**`React.FC<Props>` ?** On le voit encore dans du code existant. Il est plus verbeux, gère mal les composants génériques et n'apporte rien que l'inférence ne fasse déjà. Préférez le typage direct du paramètre.

**`defaultProps` ?** Supprimé pour les composants fonction en React 19. On utilise les valeurs par défaut de la déstructuration.

**`interface` ou `type` ?** Convention d'équipe : `interface` pour une forme d'objet, `type` pour les unions et intersections. Les deux fonctionnent pour des props.

## À retenir

- On type les props en paramètre : `function Comp({ a, b }: CompProps)`
- `?` rend une prop optionnelle : prévoir sa valeur par défaut
- `children` se type `React.ReactNode`
- `React.FC` et `defaultProps` : à reconnaître, pas à écrire dans du code neuf
