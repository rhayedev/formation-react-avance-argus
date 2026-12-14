# Fiche - useRef ou useState : lequel choisir

**En une phrase** : `useRef` garde une valeur modifiable entre les rendus **sans en déclencher un nouveau** quand on la modifie, alors que chaque mise à jour d'un `useState` redessine le composant.

## Définitions

- **`useRef(valeurInitiale)`** : retourne un objet `{ current: valeur }` qui garde la même identité pendant toute la vie du composant.
- **Mutable** : on peut écrire dans `ref.current` directement, sans passer par un setter.
- **Pas de rendu** : modifier `ref.current` ne prévient pas React.

## Comparaison

| | `useState` | `useRef` |
|---|---|---|
| Modifier la valeur | `setX(...)` | `ref.current = ...` |
| Déclenche un rendu | oui | non |
| Lisible pendant le rendu | oui, c'est fait pour ça | à éviter (peut être périmée) |
| Sert à | ce qui s'affiche | ce qui ne s'affiche pas |

## Quand utiliser `useRef`

Quand la valeur n'a **pas besoin d'être reflétée à l'écran** :

- un identifiant de timer (`setInterval`, `setTimeout`) ;
- une référence vers un nœud DOM (fiche suivante) ;
- la valeur **précédente** d'une donnée pour la comparer ;
- un drapeau interne ("le premier rendu est passé").

```tsx
function Timer() {
  const [seconds, setSeconds] = useState(0);
  const timerId = useRef<number | null>(null);

  function start() {
    timerId.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
  }
  function stop() {
    if (timerId.current !== null) window.clearInterval(timerId.current);
  }

  return <button onClick={start}>{seconds}s</button>;
}
```

Ici l'identifiant du timer ne s'affiche pas : un `useState` provoquerait un rendu pour rien. Ce qui s'affiche (`seconds`), lui, reste dans un state.

## Le piège classique

**Utiliser une ref pour une donnée affichée.** Si vous modifiez `ref.current` et que l'écran doit changer, rien ne se passe : React n'a pas été prévenu. Règle simple : si l'utilisateur doit le voir, c'est un state.

L'inverse existe aussi : mettre dans un state quelque chose qui n'influence jamais l'affichage (un id de timer) produit des rendus inutiles.

## Questions fréquentes

**Peut-on lire `ref.current` pendant le rendu ?** C'est déconseillé : la valeur peut avoir changé sans que le composant le sache. On la lit dans les handlers et les effets.

**Une ref survit-elle au démontage ?** Non, comme le state, elle disparaît avec l'instance.

## À retenir

- `useRef` : valeur mutable qui persiste, sans rendu
- À utiliser pour des timers, des nœuds DOM, des valeurs précédentes, des drapeaux
- Si l'utilisateur doit le voir, c'est un state
- On écrit dans `ref.current` dans les handlers et les effets, pas pendant le rendu
