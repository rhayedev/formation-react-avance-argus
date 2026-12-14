# Fiche - Le spectre des solutions de state

**En une phrase** : du plus local au plus global, on choisit le niveau le plus bas qui résout le problème : state local, state remonté, Context, puis state manager externe ; chaque niveau répond à un défaut du précédent et ajoute sa propre complexité.

## Les quatre niveaux

| Niveau | Quand | Exemple Argus |
|---|---|---|
| **State local** (`useState`, `useReducer`) | une donnée utilisée par un seul composant | le texte d'un indice en cours de saisie |
| **Lifting state up** | plusieurs composants **proches** partagent la donnée : on la remonte à l'ancêtre commun et on la redescend en props | la salle ouverte, partagée par la liste et le détail |
| **Context** | une valeur qui descend de plusieurs niveaux et change **rarement** (voir les fiches 17 à 19) | la salle sélectionnée dans `GameSessionContext` |
| **State manager externe** (Zustand, Jotai, Redux Toolkit, MobX) | un état global, modifié **souvent**, lu par de nombreux composants **éloignés**, avec des **sélecteurs** qui évitent les rendus en cascade | un flux de relevés de capteurs temps réel |

## Ce n'est pas une hiérarchie "meilleur en haut"

Chaque niveau répond à un problème que le précédent gère mal :

- le state local ne se **partage** pas ;
- le state remonté devient pénible quand la chaîne de props s'allonge (**prop drilling**) ;
- le Context fait re-rendre **tous** ses consommateurs à chaque changement de valeur (fiche 19) ;
- le state manager ajoute des **sélecteurs**, au prix d'une dépendance, d'une convention et d'un concept de plus à apprendre.

Le bon choix est celui qui correspond à la **portée réelle** du problème, pas le plus sophistiqué disponible.

## Le piège classique

**Monter trop haut par réflexe** : mettre une donnée locale dans un store global "au cas où". Résultat : un état global qui grossit, des composants couplés au store, et plus de visibilité sur qui lit quoi. Inversement, **ne pas monter assez** : empiler du prop drilling ou un Context fourre-tout qui re-rend toute l'application.

## La question à se poser

1. Qui a besoin de cette donnée ? (un composant, deux voisins, beaucoup éloignés)
2. À quelle fréquence change-t-elle ?
3. D'où vient-elle ? Si elle vient d'une API, ce n'est pas une affaire de ce spectre : voir les fiches 50 et 51.

## Questions fréquentes

**Faut-il un state manager dans toute application ?** Non. Beaucoup d'applications se passent d'un state manager externe quand le state serveur est confié à TanStack Query et que le state client reste local ou dans un Context.

**Redux, Zustand, Jotai ?** Trois philosophies du même niveau (store central, store minimal, atomes). Le choix dépend de l'équipe et du projet, pas d'un classement absolu.

## À retenir

- Local, remonté, Context, state manager : du plus simple au plus lourd
- On monte d'un niveau seulement quand le niveau en dessous fait mal
- Context : valeur qui change rarement. Store avec sélecteurs : état global qui change souvent
- La donnée qui vient d'une API suit une autre logique (fiches suivantes)
