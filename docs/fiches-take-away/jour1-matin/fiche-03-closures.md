# Fiche - Les closures (et le piège de la valeur périmée)

**En une phrase** : une closure est une fonction qui garde l'accès aux variables de l'endroit où elle a été créée ; dans React, chaque rendu crée de nouvelles closures qui voient les props et le state de **ce** rendu.

## Définitions

- **Portée lexicale** : une fonction peut lire les variables déclarées autour d'elle dans le code.
- **Closure** : une fonction qui conserve cet accès même après que la fonction englobante a terminé son exécution.

## Exemple générique

```ts
function makeCounter() {
  let count = 0;
  return () => {
    count += 1;
    return count;
  };
}

const counter = makeCounter();
counter(); // 1
counter(); // 2
```

`count` n'est pas recréée à chaque appel de `counter()`. Elle a été capturée à la création de la fonction retournée et reste vivante tant que cette fonction existe.

## Dans React : une photo par rendu

Un composant est une fonction rappelée à chaque rendu. Chaque appel crée de **nouvelles** fonctions (handlers, callbacks d'effets) qui capturent les valeurs de ce rendu :

```tsx
function Counter() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
    console.log(count); // affiche l'ancienne valeur : c'est la photo du rendu courant
  }
  return <button onClick={handleClick}>{count}</button>;
}
```

`count` n'est pas une variable qui évolue : c'est une constante pour ce rendu. `setCount` demande un **prochain** rendu, où une nouvelle fonction `Counter` s'exécutera avec une nouvelle valeur.

## Le piège classique : la valeur périmée (stale closure)

```tsx
useEffect(() => {
  const id = setInterval(() => {
    setCount(count + 1);   // count est figé à la valeur du rendu où l'effet a été créé
  }, 1000);
  return () => clearInterval(id);
}, []);                    // dépendances vides : l'effet n'est jamais recréé
```

Le compteur passe à 1 et reste bloqué : la fonction du `setInterval` voit toujours `count = 0`. Deux remèdes :

- **Forme fonctionnelle** : `setCount(c => c + 1)` reçoit toujours la valeur la plus récente (voir la fiche sur `useState`).
- **Ajouter la dépendance** : `[count]` recrée l'effet à chaque changement (et donc le timer).

Pour lire la dernière version d'un callback sans relancer un effet, React 19.2 fournit `useEffectEvent` (fiche sur les hooks personnalisés).

## Questions fréquentes

**Une closure fuit-elle de la mémoire ?** Elle garde vivantes les variables qu'elle capture, tant qu'elle existe. Dans React c'est rarement un problème, sauf avec des listeners ou timers jamais nettoyés.

**Pourquoi les hooks ont-ils besoin de comprendre les closures ?** Parce que toute leur logique (dépendances, valeurs périmées) découle de "quelle version des variables ma fonction voit-elle ?".

## À retenir

- Une closure garde accès aux variables de son contexte de création
- Chaque rendu crée de nouvelles closures qui voient les valeurs de ce rendu
- Un effet ou un callback qui ne se recrée pas peut voir des valeurs périmées
- Remèdes : forme fonctionnelle de `setState`, bon tableau de dépendances, `useEffectEvent`
