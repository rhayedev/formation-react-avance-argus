# Fiche - useEffect : dépendances et cleanup

**En une phrase** : `useEffect` synchronise le composant avec le monde extérieur (timer, réseau, listener) après le rendu ; son tableau de dépendances dit quand le relancer et sa fonction de nettoyage dit comment défaire ce qu'il a ouvert.

## Définitions

- **Effet** : code exécuté **après** le rendu, pour une action qui sort de React (timer, `fetch`, abonnement, écoute d'événements).
- **Tableau de dépendances** : liste des valeurs lues par l'effet. React relance l'effet quand l'une change (comparaison par référence).
- **Cleanup** : fonction retournée par l'effet. React l'appelle **avant** de relancer l'effet et au démontage.

## Les trois formes

```tsx
useEffect(() => { /* ... */ });          // sans tableau : après CHAQUE rendu (rare)
useEffect(() => { /* ... */ }, []);      // tableau vide : une fois, au montage
useEffect(() => { /* ... */ }, [roomId]);// à chaque changement de roomId
```

## Exemple avec cleanup

```tsx
function Timer() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);   // défait ce que l'effet a ouvert
  }, []);

  return <span>{seconds}s</span>;
}
```

Sans `clearInterval`, le timer continue de tourner après le démontage du composant : fuite mémoire et mises à jour sur un composant disparu.

## La règle des dépendances

**Tout ce que l'effet lit venant du rendu (props, state, fonctions locales) doit figurer dans le tableau.** Ce n'est pas une option : c'est ce qui garantit que l'effet voit les valeurs actuelles. Le linter signale les oublis, ne le faites pas taire.

## Le piège classique

Mettre `[]` pour "ne l'exécuter qu'une fois" alors que l'effet lit une valeur qui change : il garde alors la valeur du premier rendu (closure périmée, voir la fiche sur les closures). Si cela devient pénible (callback fourni par le parent, par exemple), la bonne sortie est `useEffectEvent`, pas un tableau menteur.

## Questions fréquentes

**Pourquoi mon effet s'exécute-t-il deux fois en développement ?** Le mode strict de React monte, démonte puis remonte volontairement chaque composant pour vérifier que votre cleanup est correct. En production, une seule fois.

**Récupérer des données dans un effet ?** Possible (voir la fiche promesses et async/await), mais il faut gérer l'annulation et les erreurs. Au jour 3, TanStack Query le fait à notre place.

**Un effet pour calculer une valeur à afficher ?** Non : on la calcule pendant le rendu (voir la fiche sur le state dérivé).

## À retenir

- Un effet synchronise avec l'extérieur, après le rendu
- Le tableau de dépendances liste tout ce que l'effet lit
- Tout ce qui s'ouvre (timer, listener, abonnement) se ferme dans le cleanup
- Ne pas mentir sur les dépendances : corriger la cause (`useEffectEvent`, forme fonctionnelle)
