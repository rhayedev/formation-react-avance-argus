# Fiche - `console.count` et `StrictMode` : le réflexe de 30 secondes

**En une phrase** : une ligne `console.count(...)` dans le corps d'un composant affiche combien de fois il s'est rendu, ce qui confirme un soupçon en 30 secondes, à condition de se souvenir que `StrictMode` double les rendus en développement.

## Définitions

- **`console.count(label)`** : affiche dans la console le nombre cumulé d'appels avec ce libellé.
- **`StrictMode`** : composant de développement (activé dans `main.tsx`) qui exécute **volontairement chaque rendu deux fois** pour détecter les effets de bord impurs. Aucun effet en production.

## Utilisation

```tsx
function RoomCard({ room }: RoomCardProps) {
  console.count(`Render RoomCard: ${room.name}`);
  // ...
}
```

Scénario : le simulateur envoie un événement à **une seule** salle. Si **toutes** les cartes incrémentent leur compteur, on vient de confirmer que le rendu de l'ensemble de la liste est déclenché par le parent (fiche 26).

## Ce que `console.count` ne dit pas

- **Pourquoi** le composant s'est rendu (props, state, contexte, parent).
- **Combien de temps** son rendu a coûté.

Pour cela, il faut le Profiler (fiche 29). Ces lignes sont des **témoins temporaires** : on les retire une fois le diagnostic terminé.

## StrictMode : lire les compteurs correctement

En développement, chaque rendu est exécuté deux fois, donc les compteurs sont **doublés** par rapport à un build de production. Seules les valeurs **relatives** comptent : une carte qui compte autant que les autres alors qu'elle n'a rien reçu. On ne compare jamais une valeur absolue de développement à une mesure de production.

Autres effets de `StrictMode` à connaître :

- les **effets** sont montés, démontés puis remontés une fois, pour vérifier que le cleanup est correct (fiche 10) ;
- les **callbacks de ref** sont aussi appelés un cycle de plus.

Si un test de comptage se compare à une valeur de référence, faites-le sur un **build de production** (`npm run build` puis `npm run preview`) ou en désactivant provisoirement `StrictMode`.

## Le piège classique

Laisser des `console.count` dans le code livré, ou conclure "ça se rend 12 fois, c'est énorme" sans diviser par deux. Un compteur n'est un diagnostic que **comparé** : avant et après correction, ou entre deux composants frères.

## Questions fréquentes

**Peut-on compter autrement ?** `useRef` avec un compteur incrémenté dans le corps fonctionne mais est moins pratique. `console.count` est le plus simple.

**Pourquoi un `console.log` dans le corps affiche-t-il deux fois ?** C'est `StrictMode`, pas un bug.

## À retenir

- `console.count` : un soupçon confirmé en 30 secondes
- Il ne donne ni la cause ni la durée du rendu
- `StrictMode` double les rendus en développement : seules les valeurs relatives comptent
- Retirer ces lignes après le diagnostic
