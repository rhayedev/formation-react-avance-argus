# Fiche - Le state dérivé : calculer plutôt que stocker

**En une phrase** : toute valeur qui peut être calculée à partir des props et du state existants se calcule pendant le rendu, sans second `useState` ni `useEffect` pour la "synchroniser".

## Définitions

- **State minimal** : l'ensemble le plus petit de données dont on ne peut pas se passer. Tout le reste est **dérivé**.
- **Valeur dérivée** : obtenue par calcul à partir d'autres valeurs (un total, un pourcentage, une liste filtrée).
- **Source de vérité** : l'endroit unique où une donnée est stockée.

## Exemple : la progression d'une salle

```tsx
function usePuzzles(initialPuzzles: Puzzle[]) {
  const [puzzles, setPuzzles] = useState(initialPuzzles);

  // dérivée : calculée à chaque rendu, jamais stockée
  const progress =
    puzzles.length === 0
      ? 0
      : puzzles.filter((p) => p.status === "solved").length / puzzles.length;

  return { puzzles, progress /* ... */ };
}
```

`progress` n'a pas son propre state : il se déduit toujours de `puzzles`. Il ne peut donc **jamais** être incohérent avec la liste.

## L'anti-pattern à reconnaître

```tsx
const [puzzles, setPuzzles] = useState(initialPuzzles);
const [progress, setProgress] = useState(0);        // second state

useEffect(() => {
  setProgress(/* calcul à partir de puzzles */);    // synchronisation par effet
}, [puzzles]);
```

Cela produit un **rendu intermédiaire** avec un `progress` périmé, un rendu supplémentaire, et un risque d'oubli si une autre action modifie `puzzles`. Les deux valeurs peuvent diverger.

## Le piège classique

**Copier une prop dans le state** (`useState(props.room)`) : le state ne suit plus la prop quand le parent la change. Si la valeur vient du parent, utilisez-la directement, ou calculez ce qui en dépend.

## Si le calcul est coûteux ?

On le mémorise (`useMemo`, jour 2), mais on **le calcule toujours pendant le rendu**. Mémoriser ne change pas la nature de la valeur : elle reste dérivée.

## Questions fréquentes

**Quand faut-il un state en plus ?** Quand l'information ne se déduit de rien : ce que l'utilisateur a tapé, la salle sélectionnée, un panneau ouvert.

**Un `useEffect` qui appelle `setState` à partir d'autres valeurs : mauvais signe ?** Presque toujours. C'est le symptôme d'une valeur qui aurait dû être calculée.

## À retenir

- Stocker le minimum, calculer le reste pendant le rendu
- Un effet qui met à jour un state à partir d'un autre state est un signal d'alerte
- Une donnée a une seule source de vérité
- Un calcul coûteux se mémorise, il ne se stocke pas
