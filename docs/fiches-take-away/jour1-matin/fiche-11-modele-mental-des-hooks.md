# Fiche - Le modèle mental des hooks

**En une phrase** : un hook n'est pas magique, c'est un accès à une case mémoire que React associe au composant, repérée uniquement par l'**ordre d'appel** des hooks pendant le rendu.

## Définitions

- **Liste de hooks** : pour chaque instance de composant, React garde une liste ordonnée de cases (une par appel de hook).
- **Instance** : un composant monté à un endroit de l'arbre. Deux `<RoomCard />` côte à côte ont chacun leur liste.
- **Rendu** : React exécute la fonction composant du début à la fin.

## Ce qui se passe à chaque rendu

1. React appelle la fonction composant.
2. Chaque `useState`, `useEffect`... lit ou écrit la **case suivante** de la liste, selon sa position dans la fonction.
3. Le corps de la fonction crée de **nouvelles closures** qui capturent les props et le state **de ce rendu précis** (voir la fiche sur les closures).

```tsx
function Panel() {
  const [name, setName] = useState("");      // case 0
  const [open, setOpen] = useState(false);   // case 1
  useEffect(() => { /* ... */ }, [name]);    // case 2
  // ...
}
```

Au premier rendu, React crée les cases 0, 1 et 2. Aux rendus suivants, il retrouve "la case 0" pour le premier appel, "la case 1" pour le deuxième, etc. **Le nom de la variable ne compte pas**, seule la position compte.

## Ce que ce modèle explique

- Pourquoi les hooks suivent des **règles** (fiche suivante) : si l'ordre d'appel change, React associe la mauvaise case au mauvais hook.
- Pourquoi le state **survit** entre deux rendus alors que les variables locales sont recréées : il vit dans la liste de React, pas dans la fonction.
- Pourquoi chaque rendu a "sa photo" des valeurs (fiche sur `useState`).
- Pourquoi un composant démonté **perd** son state : sa liste est jetée.

## Le piège classique

Croire que `useState` "stocke dans la variable". La variable `name` est une simple constante locale recréée à chaque rendu avec la valeur lue dans la case. Si vous écrivez `let` et la modifiez, le changement disparaît au prochain rendu.

## Questions fréquentes

**Deux composants qui utilisent le même hook partagent-ils leur state ?** Non : chaque appel de hook crée sa propre case, dans la liste de l'instance qui l'appelle. Un hook personnalisé réutilise de la **logique**, pas de la mémoire.

**Où est la liste exactement ?** À l'intérieur de React, associée à l'instance. Vous n'y accédez jamais directement.

## À retenir

- Un hook = une case mémoire de l'instance, repérée par l'ordre d'appel
- Le state survit parce qu'il vit chez React, pas dans la fonction
- Chaque rendu recrée les closures avec les valeurs de ce rendu
- C'est ce modèle qui justifie les règles des hooks
