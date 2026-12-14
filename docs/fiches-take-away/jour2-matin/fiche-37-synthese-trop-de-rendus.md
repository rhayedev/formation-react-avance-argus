# Fiche de synthèse - Un composant se re-rend trop : que faire ?

**En une phrase** : on suit toujours le même parcours (mesurer, comprendre la cause, appliquer le remède le moins coûteux), et on ne descend vers la mémoization que si les remèdes structurels ne suffisent pas.

## L'arbre de décision

1. **Y a-t-il vraiment un problème ?** Symptôme visible ou long task mesurée ? Non : on s'arrête (fiche 27).
2. **Quel composant, et pourquoi ?** Profiler, option "Record why each component rendered" (fiche 29).
3. **Selon la raison affichée :**

| Raison | Remède, du moins au plus coûteux |
|---|---|
| *The parent component rendered* | **a.** déplacer le state plus bas ou passer l'enfant en `children` ; **b.** `React.memo` sur l'enfant (+ props stables) |
| *Props changed* | stabiliser la prop (`useMemo`, `useCallback`, sortir la constante du composant) |
| *Hooks changed* | légitime, ou state placé trop haut : le descendre |
| *Context changed* | stabiliser la `value` du Provider, découper le contexte, lire le contexte dans le parent de la liste |
| Calcul coûteux dans le rendu | `useMemo`, ou déplacer hors du rendu |

## Les remèdes structurels d'abord

Avant toute mémoization, deux techniques qui n'ajoutent aucun hook :

- **Déplacer le state vers le bas** : un compteur ou un champ de saisie qui ne concerne qu'un petit sous-arbre doit vivre dans un petit composant. Le reste de la page ne se re-rend plus.
- **Passer le contenu en `children`** : le composant qui porte le state reçoit ses enfants déjà construits ; ils ne sont pas recréés à chaque changement de state.

```tsx
// Avant : tick fait re-rendre tout Dashboard, y compris la liste
function Dashboard() {
  const [tick, setTick] = useState(0);
  return <><Clock tick={tick} /><RoomList /></>;
}

// Après : le state est isolé dans Clock, RoomList n'est plus concerné
function Dashboard() {
  return <><Clock /><RoomList /></>;
}
function Clock() {
  const [tick, setTick] = useState(0);
  /* ... */
}
```

## Les outils de mémoization, quand les remèdes structurels ne suffisent pas

| Besoin | Outil | Fiche |
|---|---|---|
| Éviter le rendu d'un composant dont les props ne changent pas | `React.memo` | 32 |
| Garder une référence d'objet ou d'un calcul coûteux | `useMemo` | 33 |
| Garder une référence de fonction | `useCallback` | 34 |
| Tout cela automatiquement | React Compiler | 31 |

## Vérifier

Rejouer **le même scénario** avec le même outil. Pas d'amélioration mesurée : on retire le code ajouté.

## Le piège classique

Commencer par `useMemo` partout. L'ordre correct est inverse : mesurer, déplacer le state, puis seulement mémoïser, et vérifier.

## À retenir

- Mesurer, expliquer, corriger, vérifier
- D'abord les remèdes structurels (state plus bas, `children`), ensuite la mémoization
- Chaque raison de rendu du Profiler a son remède
- Pas d'amélioration mesurée : on annule
