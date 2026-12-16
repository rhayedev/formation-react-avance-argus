# Fiche - Quel hook pour quel besoin ?

**En une phrase** : on part du besoin, pas du hook ; beaucoup de besoins se règlent sans hook (un calcul pendant le rendu, du code dans un gestionnaire), et `useEffect` est le dernier recours, réservé à la synchronisation avec ce qui est extérieur à React.

## Les questions, dans l'ordre

La première réponse « oui » donne le hook.

1. La donnée vient du serveur ? **`useQuery`** (TanStack Query), pas `useEffect` + `useState`.
2. Elle se calcule à partir des props ou du state ? **Aucun hook** : une constante pendant le rendu. `useMemo` seulement si le calcul est coûteux (mesuré au Profiler) ou si l'identité de l'objet compte.
3. Elle change à cause d'un clic ou d'une saisie, et l'écran doit suivre ? **`useState`**, et le code dans le gestionnaire d'événement.
4. Plusieurs valeurs changent ensemble, selon des actions nommées ? **`useReducer`**.
5. Elle doit survivre aux rendus sans s'afficher (id de minuteur, élément du DOM) ? **`useRef`**.
6. Plusieurs composants d'une branche la lisent ? **`useContext`**, avec une valeur stabilisée.
7. Il faut se synchroniser avec un système extérieur (minuteur, abonnement, API du navigateur, DOM) ? **`useEffect`**, avec son nettoyage.

## Le tableau

| Hook | Pour | Exemple Argus | Pas pour |
|---|---|---|---|
| `useQuery`, `useMutation` | les données serveur | `useRoomQuery(roomId)` | le state d'interface |
| aucun | une valeur dérivée | la progression d'une salle | |
| `useState` | une valeur qui change et s'affiche | l'onglet actif de `Console`, la salle sélectionnée | une valeur calculable ; la copie d'une prop |
| `useReducer` | plusieurs valeurs liées, des transitions nommées | pas dans Argus : un minuteur démarrer, pause, remise à zéro | un simple booléen |
| `useMemo` | un calcul coûteux, ou un objet dont l'identité compte (valeur d'un Context, prop d'un enfant `memo`) | `estimateCompletion` dans `RoomCard` ; la valeur de `GameSessionContext` | un calcul trivial ; une garantie de comportement (React peut vider ce cache) |
| `useCallback` | une fonction transmise à un enfant `memo` ou lue dans des dépendances | `handleHintSubmit` dans `RoomDetail` | une fonction appelée pendant le rendu |
| `useRef` | une valeur mutable qui ne provoque pas de rendu ; un élément du DOM | `inputRef` de `HintForm`, `feedEndRef` d'`EventFeed` | une valeur affichée : l'écran ne se met pas à jour |
| `useEffect` | synchroniser avec l'extérieur | le `setTimeout` de `useCountdown`, le `scrollIntoView` d'`EventFeed` | dériver, réagir à un clic, charger des données, réinitialiser |
| `useEffectEvent` | lire la dernière valeur d'une prop dans un effet, sans le relancer | `onExpire` dans `useCountdown` | un gestionnaire d'événement ordinaire |
| `useLayoutEffect` | mesurer le DOM avant que l'écran soit peint (position d'une infobulle) | | le reste : il retarde l'affichage |
| `useContext` | lire une valeur partagée par une branche | `useGameSession()` | une valeur qui change très souvent et que lisent beaucoup de composants : un store avec sélecteurs |
| `use` (React 19) | lire une promesse ou un Context ; le seul hook qu'on peut appeler dans une condition | | remplacer TanStack Query |
| `useId` | relier un label à un champ, `aria-describedby`, sans collision d'identifiants | | les clés de liste |
| `useTransition`, `useDeferredValue` | garder la saisie fluide pendant un rendu lourd (filtrer des milliers de lignes) | | accélérer un calcul : ils ne le raccourcissent pas, ils le rendent interruptible |
| `useSyncExternalStore` | s'abonner à une source extérieure (`navigator.onLine`, un store maison) | | les données serveur |

## Trois confusions fréquentes

### `useEffect` ou `useMemo` pour une valeur calculée ?

```tsx
// À éviter : un rendu de plus, et ce rendu affiche l'ancienne valeur
const [minutes, setMinutes] = useState(0);
useEffect(() => {
  setMinutes(estimateCompletion(room.puzzles));
}, [room.puzzles]);

// Correct : calculé pendant le rendu, mémoïsé parce que le calcul est coûteux
const minutes = useMemo(() => estimateCompletion(room.puzzles), [room.puzzles]);
```

L'effet s'exécute **après** l'affichage : React affiche d'abord l'ancienne valeur, puis `setMinutes` déclenche un second rendu. Vérifié par un test sur une salle de deux énigmes : avec l'effet, deux rendus, et le premier affiche 0 ; avec `useMemo`, un seul rendu, directement à 16.

### `useMemo` ou `useCallback` ?

`useCallback(fn, deps)` équivaut à `useMemo(() => fn, deps)`. Règle : **on mémoïse ce qu'on transmet**.

```tsx
// La fonction est transmise à un enfant memo (HintForm) : on mémoïse la fonction
const { mutate: sendHintMutate } = sendHint;
const handleHintSubmit = useCallback((message: string) => sendHintMutate(message), [sendHintMutate]);

// La fonction est appelée pendant le rendu : c'est son résultat qu'il faut mémoïser
const estimate = useCallback((puzzles: Puzzle[]) => estimateCompletion(puzzles), []);
return <span>{estimate(room.puzzles)}</span>; // recalculé à chaque rendu
```

Mesuré au jour 2 sur 20 salles : la variante `useCallback` appelée dans le JSX fait 25 calculs d'estimation, la version `useMemo` en fait 20. Avec le React Compiler, les deux en font 20.

### `useRef` ou `useState` ?

Une seule question : **l'écran doit-il changer quand la valeur change ?** Oui : `useState`. Non : `useRef`. Modifier `ref.current` ne provoque aucun rendu, et on ne lit pas `ref.current` pendant le rendu : seulement dans un gestionnaire ou un effet.

## Les dépendances

Toute valeur réactive lue dans `useEffect`, `useMemo` ou `useCallback` va dans le tableau de dépendances. Un `[]` qui ment ne fait pas d'erreur visible : il fige une valeur. Vérifié sur Argus : avec `useMemo(..., [])` dans `RoomCard`, « Fin estimée » reste à 24 min après une énigme résolue, au lieu de 16. La règle `react/exhaustive-deps` le signale : oxlint l'active par défaut, mais en **avertissement**, que tout le monde laisse passer. Dans `.oxlintrc.json`, `"react-hooks/exhaustive-deps": "error"` en fait une erreur qui bloque.

## Avec le React Compiler

Il mémoïse automatiquement : `useMemo`, `useCallback` et `memo` deviennent souvent inutiles dans le code neuf. Il ne change rien au reste : `useState`, `useRef`, `useEffect` et les dépendances gardent les mêmes règles.

## Les règles des hooks

- On appelle un hook au niveau supérieur d'un composant ou d'un hook personnalisé : jamais dans une condition, une boucle, ni après un `return` anticipé. Seule exception : `use`.
- Un hook personnalisé commence par `use` et appelle au moins un autre hook. Sinon, c'est une simple fonction : ne pas la préfixer par `use`.
- `react/rules-of-hooks` (oxlint) vérifie les deux.

## À retenir

- Partir du besoin : serveur, calcul, interaction, valeur cachée, partage, synchronisation
- Une valeur calculable ne se stocke pas : on la calcule, `useMemo` si c'est coûteux
- On mémoïse ce qu'on transmet : la fonction (`useCallback`) ou le résultat (`useMemo`)
- L'écran doit suivre : `useState` ; sinon `useRef`
- `useEffect` synchronise avec l'extérieur et nettoie toujours ; c'est le dernier recours
- Des dépendances complètes, vérifiées par `react/exhaustive-deps` passée en erreur
