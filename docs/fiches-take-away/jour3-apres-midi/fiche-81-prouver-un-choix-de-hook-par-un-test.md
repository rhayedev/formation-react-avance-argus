# Fiche - Prouver un choix de hook par un test

**En une phrase** : un hook mal choisi ne se voit pas toujours à l'écran ; un test le révèle s'il mesure la bonne chose : le nombre de commits, la réaction à une nouvelle prop, ou le nombre d'appels d'un calcul.

## Cinq problèmes, cinq façons de les mesurer

| Problème | Ce qu'on mesure | Outil de test |
|---|---|---|
| Valeur calculable dans `useState` + `useEffect` | un seul commit au montage | `<Profiler onRender>` |
| Effet avec une dépendance oubliée | l'effet suit la nouvelle prop | `rerender` avec une autre prop |
| Prop copiée dans un state | l'affichage suit la nouvelle prop | `rerender` |
| `useRef` pour une valeur affichée | l'écran change après un clic | `userEvent` puis `getByText` |
| `useCallback` appelé pendant le rendu | le calcul n'est pas refait | `vi.mock(…, { spy: true })` |

## Les trois techniques

```tsx
// 1. Compter les commits : le Profiler est appelé à chaque rendu validé
const onRender = vi.fn();
render(<Profiler id="insights" onRender={onRender}><RoomInsights room={room} /></Profiler>);
expect(onRender).toHaveBeenCalledTimes(1);

// 2. Changer une prop sans démonter
const { rerender } = render(<RoomInsights room={room} />);
rerender(<RoomInsights room={{ ...room, name: "Le laboratoire" }} />);
expect(screen.getByRole("heading", { name: "Le laboratoire" })).toBeInTheDocument();

// 3. Espionner une fonction sans la remplacer
vi.mock("../../lib/estimateCompletion", { spy: true });
rerender(<RoomInsights room={room} />); // mêmes énigmes
expect(estimation.estimateCompletion).toHaveBeenCalledTimes(1);
```

`{ spy: true }` garde l'implémentation réelle et compte les appels : le résultat affiché reste juste. Pensez à `mockClear()` entre les tests.

## Ce que l'outil voit, ce que le test voit

Sur ces cinq problèmes, oxlint en signale **un** (la dépendance oubliée, en avertissement). Les quatre autres sont du code valide : seuls un test ou une mesure les révèlent.

## Les variantes vérifiées

- `useMemo(…, [])` pour l'estimation : le test « un seul calcul » passe, mais un test qui résout une énigme échoue, car l'estimation reste figée.
- Un effet **sans** tableau de dépendances : le test passe, l'effet tourne à chaque rendu. Acceptable pour une écriture légère, dangereux pour un abonnement.
- `useMemo` pour un `filter` sur trois éléments : le test passe, mais la mémoïsation est inutile.

## À retenir

- Mesurer ce qui distingue le bon hook du mauvais : commits, réaction aux props, nombre d'appels
- `Profiler` pour les commits, `rerender` pour les props, `vi.mock(…, { spy: true })` pour les appels
- Un test vert ne prouve que ce qu'il mesure : vérifiez qu'il échoue sur la version fautive
