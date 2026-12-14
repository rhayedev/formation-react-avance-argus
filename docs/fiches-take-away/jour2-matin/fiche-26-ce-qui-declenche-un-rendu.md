# Fiche - Ce qui déclenche un re-rendu

**En une phrase** : un composant se re-rend quand son state change, quand son parent se re-rend, ou quand un contexte qu'il lit change ; un changement de props n'est que la conséquence du rendu du parent.

## Les trois causes

1. **Son propre state change** (`useState`, `useReducer`) avec une valeur différente (comparaison par référence).
2. **Son parent se re-rend.** Par défaut, **tous les enfants se re-rendent avec lui**, indépendamment de leurs props.
3. **Un contexte qu'il consomme change** (`useContext`, voir la fiche sur les pièges du Context).

```tsx
function Dashboard() {
  const [tick, setTick] = useState(0);           // cause 1 pour Dashboard
  return (
    <>
      <button onClick={() => setTick(tick + 1)}>Tick</button>
      <RoomCard room={room} />                   {/* cause 2 : se re-rend à chaque tick */}
    </>
  );
}
```

`RoomCard` n'a reçu **aucune** nouvelle donnée, mais comme `Dashboard` s'est re-rendu, il s'exécute à nouveau.

## Le point le plus mal compris

> Un enfant se re-rend **même si ses props n'ont pas changé**, simplement parce que son parent s'est re-rendu.

C'est le comportement par défaut de React, et c'est volontaire : comparer les props à chaque rendu aurait lui-même un coût. La mémoization (`React.memo`, fiche 32) permet de le corriger **au cas par cas**.

## Ce qui ne déclenche pas de rendu

- Modifier une **variable locale** ou une **ref** (`ref.current = ...`).
- Muter un objet de state sans passer par le setter.
- Appeler `setState` avec **la même valeur** (même référence ou primitive égale) : React peut abandonner le rendu.
- Un changement dans le DOM fait directement par le navigateur.

## Rendu et mise à jour du DOM : deux choses distinctes

Un rendu consiste à **exécuter la fonction composant**. Si le résultat est identique au précédent, React ne touche pas au DOM. Un composant qui "re-rend pour rien" gaspille donc du **calcul**, pas forcément des mises à jour visibles. C'est pourquoi un rendu inutile passe souvent inaperçu, jusqu'à ce qu'il se répète sur un grand nombre de composants.

## Le piège classique

Croire que le changement d'une prop **cause** le rendu de l'enfant. La chaîne est l'inverse : le parent se re-rend (cause 1 ou 3 chez lui), et ses enfants le suivent. Pour limiter la cascade, on agit sur le parent (déplacer le state plus bas, voir fiche 37) ou sur l'enfant (`React.memo`).

## Questions fréquentes

**Les enfants passés en `children` se re-rendent-ils ?** Non, si le parent qui change de state les reçoit déjà construits : l'élément `children` est le même objet qu'au rendu précédent. C'est une technique de composition efficace.

**Comment savoir pourquoi un composant s'est rendu ?** Le Profiler de React DevTools l'indique (fiche 29).

## À retenir

- Trois causes : son state, son parent, un contexte consommé
- Par défaut, les enfants suivent le rendu de leur parent, props inchangées ou non
- Un rendu n'est pas une modification du DOM
- On agit sur le parent (déplacer le state) ou sur l'enfant (`React.memo`)
