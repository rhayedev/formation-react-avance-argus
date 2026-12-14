# Fiche - Le React Compiler : la mémoization automatique

**En une phrase** : le React Compiler est un outil de compilation, stable depuis octobre 2025, qui insère automatiquement l'équivalent de `React.memo`, `useMemo` et `useCallback` là où son analyse prouve que c'est sans danger ; la mémoization manuelle devient l'exception.

## Définitions

- **Compilateur** : outil qui s'exécute au moment du build (intégré à Vite, Next.js et d'autres bundlers) et transforme votre code.
- **Mémoization automatique** : le compilateur analyse chaque composant et mémorise ce qui peut l'être sans changer le comportement.
- **`"use no memo"`** : directive qui exclut volontairement un composant de l'optimisation automatique.

## Ce que le compilateur mémoïse

- les **valeurs** calculées dans le corps du composant (équivalent de `useMemo`) ;
- les **fonctions** créées dans ce corps (équivalent de `useCallback`) ;
- la **`value` d'un Provider** de Context ;
- les **éléments JSX** dont les entrées n'ont pas changé, ce qui évite de re-rendre un enfant écrit directement dans ce JSX.

Il est **conservateur** : quand il ne peut pas garantir la sécurité d'une optimisation, il s'abstient plutôt que de risquer un résultat incorrect.

## La limite à connaître : les listes

Le compilateur n'ajoute **pas** de frontière `React.memo` autour des composants rendus dans une boucle `.map(...)`. À chaque rendu du parent, chaque élément de la liste est recréé et la fonction du composant d'élément **s'exécute quand même** : le calcul interne mémoïsé n'est pas refait, mais le composant tourne.

**Pour qu'une ligne de liste saute entièrement son rendu, `React.memo` sur le composant d'élément reste utile, même avec le compilateur activé.** C'est ce que montre le TP5.

## Quand écrire de la mémoization à la main (avec le compilateur)

- intégration d'une librairie tierce qui exige une **référence stable** (certains state managers, `watch` de react-hook-form) ;
- code dans un `try/catch` que le compilateur ne peut pas analyser en sécurité ;
- **réglage fin après mesure**, typiquement un composant d'élément de liste.

## Pourquoi apprendre le mécanisme manuel quand même

1. **Diagnostiquer** : c'est le seul moyen de lire ce que le compilateur a inséré, de repérer ce qu'il ne couvre pas, et de justifier un `"use no memo"`.
2. **Maintenir l'existant** : une grande partie du code en production n'a pas encore activé le compilateur.

C'est pourquoi le TP5 se fait d'abord **compilateur désactivé** (le mécanisme est alors observable), puis on active le compilateur pour comparer ce qu'il fait seul.

## Le piège classique

Retirer tous les `useMemo`, `useCallback` et `React.memo` d'un projet "parce que le compilateur s'en occupe", sans mesurer. Dans une liste, vous perdriez justement la protection utile. On ne retire du code que si une mesure montre qu'il ne sert plus.

## Questions fréquentes

**Faut-il l'activer sur un projet existant ?** C'est possible progressivement (par dossier ou par composant) ; le compilateur ignore ce qu'il ne comprend pas. Vérifiez avec un profilage avant et après.

**Le compilateur remplace-t-il `React.memo` ?** Pas entièrement : il couvre le corps des composants, pas la frontière d'un élément de liste.

## À retenir

- Le compilateur insère l'équivalent de `memo`, `useMemo`, `useCallback` automatiquement
- Il n'ajoute pas de frontière `memo` autour des éléments d'un `.map`
- Il reste à écrire de la mémoization à la main : listes, librairies tierces, réglages mesurés
- On apprend le mécanisme manuel pour diagnostiquer et maintenir
