# Fiche - useMemo et useCallback : l'aperçu

**En une phrase** : `useMemo` garde en mémoire la **valeur** calculée par une fonction et `useCallback` garde la **référence d'une fonction**, tous deux recalculés seulement quand leurs dépendances changent.

*Cette fiche donne le principe. L'usage réel, les mesures et les pièges sont détaillés au jour 2.*

## Définitions

- **`useMemo(fn, deps)`** : exécute `fn` et mémorise son résultat. Au rendu suivant, si `deps` n'a pas changé, React redonne le résultat précédent sans rappeler `fn`.
- **`useCallback(fn, deps)`** : mémorise la fonction `fn` elle-même. Au rendu suivant, si `deps` n'a pas changé, React redonne **la même référence**.
- Équivalence : `useCallback(fn, deps)` revient à `useMemo(() => fn, deps)`.

## Exemple

```tsx
function RoomPanel({ puzzles, onSolve }: Props) {
  // valeur : recalculée seulement si puzzles change
  const solvedCount = useMemo(
    () => puzzles.filter((p) => p.status === "solved").length,
    [puzzles]
  );

  // fonction : même référence tant que roomId ne change pas
  const handleSolve = useCallback(
    (puzzleId: string) => onSolve(roomId, puzzleId),
    [onSolve, roomId]
  );
}
```

## D'où vient leur utilité

Ils reposent directement sur la **comparaison par référence** (fiche sur les références). Sans eux, un tableau ou une fonction créé dans le corps du composant est une **nouvelle référence à chaque rendu**. Cela compte quand cette valeur est :

- une **prop** d'un composant enfant mémoïsé (`React.memo`) : une nouvelle référence l'obligerait à se re-rendre ;
- une **dépendance** d'un `useEffect`, `useMemo` ou `useCallback` ;
- le résultat d'un calcul réellement coûteux.

## Le piège classique

**Les mettre partout "par précaution".** Chaque `useMemo` coûte de la mémoire et une comparaison de dépendances à chaque rendu, et alourdit la lecture. Sans mesure préalable, vous ajoutez du code sans gain. De plus, un `useCallback` passé à un enfant **non** mémoïsé ne sert à rien : l'enfant se re-rend de toute façon quand le parent se re-rend.

Au jour 2 nous verrons aussi que React Compiler peut les insérer automatiquement, ce qui change la règle du "à la main".

## Questions fréquentes

**Quelle différence en une phrase ?** `useMemo` mémorise un **résultat**, `useCallback` mémorise une **fonction**.

**Garantit-il que la valeur ne sera jamais recalculée ?** Non, c'est une optimisation, pas une garantie sémantique : React peut jeter le cache. Le code doit rester correct sans.

## À retenir

- `useMemo` : valeur mémorisée. `useCallback` : référence de fonction mémorisée
- Ils s'appuient sur la comparaison par référence des dépendances
- Utiles pour des props d'enfants mémoïsés, des dépendances d'effets, des calculs coûteux
- On mesure avant d'en ajouter (jour 2)
