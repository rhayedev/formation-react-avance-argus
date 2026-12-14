# Fiche - useReducer

**En une phrase** : `useReducer` remplace `useState` quand les transitions d'état deviennent nombreuses ou liées, en centralisant la logique dans une fonction pure `reducer(state, action)`.

## Définitions

- **Action** : un objet qui décrit **ce qui s'est passé** (`{ type: "solve", puzzleId: "cadenas-1" }`), pas comment modifier le state.
- **Reducer** : fonction **pure** `(state, action) => nouveauState`. Elle ne modifie jamais `state`, elle en retourne une copie modifiée.
- **`dispatch`** : fonction qui envoie une action au reducer. Elle est de référence stable.

## Exemple typé

```tsx
type PuzzleStatus = "locked" | "solved" | "skipped";
type PuzzleAction =
  | { type: "solve"; puzzleId: string }
  | { type: "skip"; puzzleId: string };

function puzzlesReducer(state: Record<string, PuzzleStatus>, action: PuzzleAction) {
  switch (action.type) {
    case "solve":
      return { ...state, [action.puzzleId]: "solved" as const };
    case "skip":
      return { ...state, [action.puzzleId]: "skipped" as const };
  }
}

function Board() {
  const [puzzles, dispatch] = useReducer(puzzlesReducer, initialPuzzles);
  return <button onClick={() => dispatch({ type: "solve", puzzleId: "cadenas-1" })}>Résoudre</button>;
}
```

L'union `PuzzleAction` rend le `switch` exhaustif : si vous ajoutez une action sans la traiter, TypeScript le signale.

## `useState` ou `useReducer` ?

| Situation | Choix |
|---|---|
| Une valeur simple, un booléen, un champ de formulaire | `useState` |
| Plusieurs valeurs qui changent ensemble | `useReducer` |
| Transitions nommées et testables isolément | `useReducer` |
| Le prochain état dépend de règles métier | `useReducer` |

Le reducer, étant une fonction pure, se **teste sans React** : on lui passe un état et une action, on vérifie le résultat.

## Le piège classique

**Muter le state dans le reducer** (`state[id] = "solved"; return state;`). La référence ne change pas, React ne voit aucune modification et ne re-rend pas. On retourne toujours un **nouvel objet** (`{ ...state, ... }`).

Autre oubli : ne pas gérer le cas par défaut. Avec une union TypeScript complète le compilateur vous protège ; sans, ajoutez un `default` qui lève une erreur.

## Questions fréquentes

**Peut-on faire un appel réseau dans un reducer ?** Non : un reducer est pur. Les effets de bord se font dans un handler ou un effet, puis on dispatche le résultat.

**Redux ?** Même idée (actions et reducers) à l'échelle de l'application. `useReducer` en est la version locale au composant. Le jour 3 compare les outils de state.

## À retenir

- `useReducer` : `dispatch(action)` puis `reducer(state, action)` produit le nouvel état
- Le reducer est pur et ne mute jamais
- Les actions en union typée rendent le `switch` vérifié par le compilateur
- On le choisit quand la logique de transition mérite d'être nommée et testée
