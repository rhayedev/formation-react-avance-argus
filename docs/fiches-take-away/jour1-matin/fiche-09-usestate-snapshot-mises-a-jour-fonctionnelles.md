# Fiche - useState : le snapshot et les mises à jour fonctionnelles

**En une phrase** : dans un rendu, la valeur de state est une photo figée ; appeler `setCount(count + 1)` trois fois ajoute 1 (trois lectures de la même photo), alors que `setCount(c => c + 1)` trois fois ajoute 3.

## Définitions

- **Snapshot** : le state d'un rendu est une constante pour tout ce rendu. `setX` ne modifie pas la variable, il **demande un prochain rendu**.
- **Mise à jour directe** : `setCount(count + 1)`, on passe une valeur calculée à partir de la photo courante.
- **Mise à jour fonctionnelle** : `setCount(c => c + 1)`, on passe une fonction. React l'appelle avec la valeur la **plus récente** en file d'attente.
- **File de mises à jour** : React empile les appels de setter d'un même handler, les applique dans l'ordre, puis fait **un seul** rendu.

## L'expérience qui éclaire tout

```tsx
function Counter() {
  const [count, setCount] = useState(0);

  function addThreeWrong() {
    setCount(count + 1); // count vaut 0 : on demande 1
    setCount(count + 1); // count vaut toujours 0 : on demande 1
    setCount(count + 1); // idem : on demande 1
  }                      // résultat : 1

  function addThreeRight() {
    setCount(c => c + 1); // 0 -> 1
    setCount(c => c + 1); // 1 -> 2
    setCount(c => c + 1); // 2 -> 3
  }                       // résultat : 3

  return <button onClick={addThreeRight}>{count}</button>;
}
```

Dans `addThreeWrong`, les trois appels lisent **la même photo** (`count === 0`). Ils demandent trois fois "mets la valeur à 1".

## Mélange des deux formes

| Séquence dans un handler (count = 0) | Résultat |
|---|---|
| `setCount(5)` puis `setCount(c => c + 1)` | 6 |
| `setCount(c => c + 1)` puis `setCount(5)` | 5 |
| `setCount(count + 1)` ×3 | 1 |
| `setCount(c => c + 1)` ×3 | 3 |

React applique la file dans l'ordre : une valeur directe écrase tout ce qui précède, une fonction part de ce qui précède.

## La règle à appliquer

> Si le nouvel état dépend de l'ancien, utilisez la forme fonctionnelle.

Cas typiques : compteurs, ajout ou retrait dans un tableau, bascule d'un booléen (`setOpen(o => !o)`), et surtout tout ce qui s'exécute plus tard que le rendu (timers, promesses, listeners), où la photo capturée peut être périmée.

## Le piège classique

**Lire le state juste après le setter.** `setCount(count + 1); console.log(count);` affiche l'**ancienne** valeur, car la photo du rendu courant ne change pas. La nouvelle valeur existe au rendu suivant.

## Questions fréquentes

**Pourquoi React ne met-il pas à jour tout de suite ?** Pour regrouper plusieurs mises à jour en un seul rendu (batching) et rester performant.

**Forme fonctionnelle partout ?** Pas nécessaire pour `setName(e.target.value)` : la nouvelle valeur ne dépend pas de l'ancienne.

## À retenir

- Le state d'un rendu est une photo constante
- `setCount(count + 1)` ×3 donne +1, `setCount(c => c + 1)` ×3 donne +3
- Nouvel état dépendant de l'ancien : forme fonctionnelle
- Un setter n'est pas immédiat : il programme le prochain rendu
