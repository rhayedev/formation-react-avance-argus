# Fiche - Hooks personnalisés et useEffectEvent

**En une phrase** : un hook personnalisé est une fonction dont le nom commence par `use` qui appelle d'autres hooks pour extraire une logique réutilisable, et `useEffectEvent` (React 19.2) permet à un effet de lire la dernière version d'un callback sans le mettre dans ses dépendances.

## Définitions

- **Hook personnalisé** : fonction `useXxx` qui utilise `useState`, `useEffect`, etc. Il réutilise de la **logique avec état** sans changer l'arbre de composants (contrairement à un HOC ou aux render props).
- **Effect Event (`useEffectEvent`)** : fonction qui lit toujours les props et le state les plus récents, mais qui ne compte **pas** comme une dépendance de l'effet. Elle ne s'appelle que **depuis un effet**.
- **Stable depuis React 19.2.**

## Exemple : `useCountdown`, le minuteur d'une salle

```tsx
function useCountdown(initialSeconds: number, onExpire?: () => void) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  const onExpireEvent = useEffectEvent(() => {
    onExpire?.();
  });

  useEffect(() => {
    if (secondsLeft <= 0) {
      onExpireEvent();
      return;
    }
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [secondsLeft]);

  return secondsLeft;
}
```

L'effet ne dépend que de `secondsLeft` : changer `onExpire` (fonction recréée à chaque rendu du parent) ne relance pas le minuteur, et `onExpireEvent` appelle toujours la **dernière** version du callback.

## Exemple : `usePuzzles`, la progression

```tsx
function usePuzzles(initialPuzzles: Puzzle[]) {
  const [puzzles, setPuzzles] = useState(initialPuzzles);

  const solve = (puzzleId: string) => {
    setPuzzles((prev) =>
      prev.map((p) => (p.id === puzzleId ? { ...p, status: "solved" } : p))
    );
  };

  const progress =
    puzzles.length === 0
      ? 0
      : puzzles.filter((p) => p.status === "solved").length / puzzles.length;

  return { puzzles, solve, progress };
}
```

Intérêt : réutilisable pour plusieurs salles, et testable isolément (jour 2).

## Le piège classique

**Mettre `onExpire` dans le tableau de dépendances** : à chaque rendu du parent le callback est recréé, donc l'effet est relancé, donc le timer est réinitialisé. À l'inverse, **l'omettre sans `useEffectEvent`** donne une closure périmée. `useEffectEvent` règle les deux problèmes.

Deux limites à retenir : un Effect Event ne se passe **pas** à un autre composant ni dans un tableau de dépendances, et ne s'appelle que depuis un effet.

## Questions fréquentes

**Et avant React 19.2 ?** On stockait le callback dans un `useRef` réassigné à chaque rendu. Ce pattern est encore très présent dans le code existant : il faut savoir le reconnaître.

**Un hook personnalisé partage-t-il son state entre composants ?** Non, chaque appel crée ses propres cases (fiche sur le modèle mental). Pour partager, on utilise un contexte (après-midi).

**Pourquoi le préfixe `use` ?** Pour que le linter applique les règles des hooks à cette fonction.

## À retenir

- Hook personnalisé = `useXxx` qui compose des hooks, pour réutiliser de la logique
- Il ne partage pas l'état entre composants, seulement le code
- `useEffectEvent` : lit les dernières valeurs sans entrer dans les dépendances, uniquement depuis un effet
- Le cleanup (`clearTimeout`) reste indispensable
