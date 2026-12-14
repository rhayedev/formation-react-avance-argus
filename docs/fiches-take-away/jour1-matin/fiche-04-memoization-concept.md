# Fiche - La mémoization (le concept)

**En une phrase** : la mémoization consiste à garder en cache le résultat d'un calcul pour ne pas le refaire quand on le rappelle avec les mêmes entrées.

## Définitions

- **Fonction pure** : une fonction dont le résultat ne dépend que de ses arguments et qui n'a pas d'effet de bord. Seules ces fonctions peuvent être mémoïsées sans risque.
- **Cache** : une table qui associe des entrées à un résultat déjà calculé.
- **Mémoization** : ranger le résultat dans le cache à la première exécution, le relire ensuite.

## Exemple générique

```ts
function memoize<Args extends unknown[], R>(fn: (...args: Args) => R) {
  const cache = new Map<string, R>();
  return (...args: Args): R => {
    const key = JSON.stringify(args);
    if (!cache.has(key)) {
      cache.set(key, fn(...args));
    }
    return cache.get(key)!;
  };
}

const slowSquare = (n: number) => { /* calcul coûteux */ return n * n; };
const fastSquare = memoize(slowSquare);
fastSquare(12); // calculé
fastSquare(12); // lu dans le cache
```

C'est un concept **générique**, indépendant de React. L'application aux composants (`React.memo`, `useMemo`, `useCallback`) est étudiée au jour 2.

## Le compromis

La mémoization n'est pas gratuite :

- elle consomme de la mémoire (le cache) ;
- elle coûte une comparaison des entrées à chaque appel ;
- elle ajoute du code à lire.

Elle ne vaut le coup que si le calcul est coûteux ou si on appelle la fonction très souvent avec les mêmes entrées.

## Le piège classique

Mémoïser un calcul bon marché, ou dont les entrées changent presque à chaque fois : le coût de la vérification dépasse le gain. La règle : on mesure d'abord, on mémoïse ensuite.

## Questions fréquentes

**Comment le cache sait-il que les entrées sont identiques ?** Ici par `JSON.stringify`, ce qui est un choix simpliste. React compare les références (voir la fiche sur les références), ce qui est beaucoup moins coûteux mais exige des références stables.

**Peut-on mémoïser une fonction avec effet de bord ?** Non : au deuxième appel, l'effet ne se produirait plus.

## À retenir

- Mémoization = résultat mis en cache pour les mêmes entrées
- Valable uniquement pour des fonctions pures
- C'est un compromis mémoire et comparaison contre temps de calcul
- On mesure avant de mémoïser
