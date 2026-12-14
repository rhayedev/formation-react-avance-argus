# Fiche - Virtual DOM et réconciliation

**En une phrase** : à chaque rendu React construit un nouvel arbre virtuel, le compare au précédent grâce à des heuristiques simples (le type, puis la position ou la `key`), et ne modifie le vrai DOM que là où il y a une différence.

## Définitions

- **DOM réel** : l'arbre d'éléments du navigateur. Le modifier peut déclencher un recalcul de mise en page (*reflow*) et un nouveau dessin (*repaint*), ce qui est coûteux.
- **Virtual DOM** : représentation légère de l'arbre à afficher, en mémoire JavaScript.
- **Réconciliation** : comparaison entre l'ancien et le nouvel arbre virtuel pour calculer le minimum de modifications à appliquer au DOM réel.
- **Commit** : le moment où React applique ces modifications.

## Les trois heuristiques

React ne cherche pas un diff optimal (trop coûteux sur des arbres quelconques) mais applique des règles pragmatiques :

1. **Types différents** à un même endroit (`<div>` puis `<span>`, ou deux composants différents) : l'ancien sous-arbre est **détruit** et le nouveau reconstruit entièrement. L'état local des composants détruits est perdu.
2. **Même type** : on compare les attributs un par un, et seuls ceux qui ont changé sont mis à jour dans le DOM.
3. **Listes d'enfants** : comparées **par position**, sauf si chaque enfant porte une `key`, auquel cas React apparie les enfants par clé (fiche suivante).

## Ce que ça implique

- Un composant défini **dans le corps d'un autre composant** est un nouveau type à chaque rendu : il est détruit et recréé à chaque fois, avec perte de son state. Les composants se définissent au niveau du module.
- Changer le type d'un élément pour un même emplacement (par exemple `condition ? <Panel/> : <Autre/>`) réinitialise l'état du sous-arbre.
- Le rendu (appeler les fonctions composants) et le commit (toucher le DOM) sont deux étapes distinctes : **un composant peut se re-rendre sans que le DOM ne change**.

## Le piège classique

Penser que la réconciliation est le goulot d'étranglement. Le diffing est rapide dans l'immense majorité des cas. Les vrais problèmes viennent d'un **re-rendu répété d'un sous-arbre coûteux** (beaucoup de nœuds, calculs lourds dans le corps du composant), pas du mécanisme de comparaison lui-même. C'est pourquoi on mesure avant d'optimiser.

## Questions fréquentes

**Le Virtual DOM est-il toujours plus rapide que le DOM direct ?** Non : son intérêt est d'offrir un modèle déclaratif simple tout en limitant les modifications réelles. Une manipulation directe ciblée peut être plus rapide, mais ne passe pas à l'échelle d'une interface complexe.

**Qu'est-ce qui rend un rendu "inutile" ?** Un composant re-rendu dont le résultat est identique au précédent : React fait le travail de calcul, puis constate qu'il n'y a rien à modifier dans le DOM.

## À retenir

- Virtual DOM : arbre en mémoire comparé à l'ancien pour limiter les modifications du DOM réel
- Type différent : destruction et reconstruction. Même type : mise à jour des attributs
- Un composant défini dans un autre composant est recréé à chaque rendu : à éviter
- Le diffing est rarement le problème, les rendus répétés d'un sous-arbre coûteux le sont
