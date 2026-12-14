# Fiche - useMemo

**En une phrase** : `useMemo(fn, deps)` mémorise la **valeur retournée** par `fn` et ne la recalcule que si un élément de `deps` a changé de référence ; il sert pour un calcul vraiment coûteux ou pour stabiliser la référence d'un objet passé à un composant mémoïsé.

## Définitions

- **`useMemo(fn, deps)`** : au premier rendu, exécute `fn` et garde le résultat. Aux suivants, si `deps` n'a pas changé, redonne le résultat gardé sans rappeler `fn`.
- **Dépendances** : valeurs lues par `fn`, comparées par référence.

## Exemple : un calcul coûteux

```tsx
function RoomCard({ room }: { room: Room }) {
  const progress = useMemo(
    () =>
      room.puzzles.length === 0
        ? 0
        : room.puzzles.filter((p) => p.status === "solved").length / room.puzzles.length,
    [room.puzzles]
  );

  return <ProgressBar value={progress} />;
}
```

(Ce calcul est en réalité bon marché : on l'écrit ici pour montrer la forme. Un filtrage ou un tri d'une grande liste, ou une agrégation, en justifierait davantage l'usage.)

## Deux usages légitimes

1. **Un calcul réellement coûteux** : filtrage ou tri d'une grande liste, agrégation, formatage lourd. Le Profiler (ou Bottom-Up dans Chrome) a montré qu'il pèse.
2. **Stabiliser une référence** : un objet ou un tableau construit dans le corps du composant et passé à un enfant en `React.memo`, ou utilisé comme dépendance d'un effet. Sans `useMemo`, un nouvel objet à chaque rendu casse la mémoization, même à contenu identique (fiche 02).

## Le piège classique

**Mémoriser un calcul bon marché**, ou dont les dépendances changent à presque chaque rendu : on paie la comparaison des dépendances et la mémoire du cache pour rien. Autre erreur : oublier une dépendance, ce qui renvoie une valeur **périmée** (le linter signale ces oublis, ne le faites pas taire).

Une troisième erreur : compter sur `useMemo` pour la **correction** du programme. C'est une optimisation, pas une garantie : React peut jeter le cache, le code doit donc rester correct sans lui.

## Questions fréquentes

**`useMemo` ou `React.memo` ?** `useMemo` mémorise une **valeur** à l'intérieur d'un composant, `React.memo` évite le rendu d'un **composant** entier.

**Peut-on mémoriser du JSX avec `useMemo` ?** Oui, mais c'est précisément ce que fait le compilateur (fiche 31).

## À retenir

- `useMemo` mémorise une valeur, recalculée seulement si les dépendances changent
- Deux usages : calcul coûteux mesuré, stabilisation d'une référence
- Pas de `useMemo` par réflexe
- C'est une optimisation, jamais une garantie sémantique
