# Fiche - Primitives, références et comparaison en React

**En une phrase** : les primitives se comparent par valeur, les objets, tableaux et fonctions par référence ; React décide de re-rendre, de relancer un effet ou de recalculer une mémoization en comparant des références.

## Définitions

- **Primitive** : `string`, `number`, `boolean`, `null`, `undefined`, `symbol`, `bigint`. Deux primitives égales sont toujours `===`.
- **Référence** : pour un objet, un tableau ou une fonction, la variable ne contient pas la valeur mais "l'adresse" où elle se trouve. Deux objets distincts ont deux adresses distinctes, même avec le même contenu.
- **`Object.is`** : la comparaison que React utilise pour savoir si une valeur a changé (state, dépendances de hooks, props d'un composant mémoïsé). Elle se comporte comme `===` pour ce qui nous concerne.

## Exemples

```ts
"abc" === "abc";       // true  (primitives : comparées par valeur)
5 === 5;               // true

{ id: 1 } === { id: 1 }; // false (deux objets distincts, deux références)
[1, 2] === [1, 2];       // false

const a = { id: 1 };
const b = a;
a === b;                 // true (b pointe vers le même objet que a)
```

## Les conséquences directes dans React

1. **Un objet créé dans le corps d'un composant est nouveau à chaque rendu.**
   ```tsx
   function RoomPanel() {
     const options = { dense: true };        // nouvelle référence à chaque rendu
     const ids = rooms.filter(isActive);      // nouveau tableau à chaque rendu
     return <List options={options} ids={ids} />;
   }
   ```
   Même si le contenu est identique, `options` et `ids` ne sont jamais `===` à ceux du rendu précédent.
2. **Mettre à jour un state en mutant l'objet ne déclenche pas de rendu**, car la référence ne change pas :
   ```ts
   puzzles[0].status = "solved"; setPuzzles(puzzles); // même tableau : React ne voit aucun changement
   setPuzzles(prev => prev.map(p => p.id === id ? { ...p, status: "solved" } : p)); // nouvelle référence : OK
   ```
3. **Les tableaux de dépendances** (`useEffect`, `useMemo`, `useCallback`) comparent chaque élément par référence. Un objet recréé à chaque rendu relance l'effet à chaque rendu.
4. **`React.memo`, `useMemo`, `useCallback`** (jour 2) ne servent à rien si on leur passe des références instables.

## Le piège classique

Croire que `setState` avec "le même contenu" évite un rendu. Avec un objet, le contenu ne compte pas, seule la référence compte : un nouvel objet identique provoque un rendu, et le même objet muté n'en provoque aucun.

## Questions fréquentes

**Faut-il toujours copier avec `{ ...obj }` ?** Pour le state, oui : on ne modifie jamais l'ancien objet, on en produit un nouveau (immutabilité). Pour une variable locale dans un calcul, non.

**Pourquoi React ne compare-t-il pas en profondeur ?** Ce serait plus coûteux que le rendu qu'on cherche à éviter.

## À retenir

- Primitives : par valeur. Objets, tableaux, fonctions : par référence
- React compare des références : state, dépendances, props de composants mémoïsés
- On ne mute jamais le state, on produit un nouvel objet
- Un objet ou une fonction créé dans le corps d'un composant a une nouvelle référence à chaque rendu
