# Fiche de synthèse - Grille de relecture du code React

**En une phrase** : cinq questions, posées dans le même ordre, permettent de relire un projet React sans se perdre dans des préférences de style : state, requêtes, mise à jour optimiste, performances, lisibilité et tests.

## Comment s'en servir

Pour chaque question, **une phrase de réponse** avec un **fichier et une ligne** en exemple. Une remarque s'écrit sous la forme :

> "J'ai vu **X**, donc **Y**, as-tu pensé à **Z** ?"

Pas de "c'est mal". Chaque relecteur donne **une** remarque positive et **au plus trois** pistes d'amélioration.

## Les cinq questions

### 1. State

- Une donnée **serveur** est-elle dans un `useState` ou un Context ?
- Y a-t-il **deux sources de vérité** (un state qui copie une donnée de requête) ?
- Une valeur **dérivée** est-elle stockée au lieu d'être calculée ?

*Références : fiches 16, 50, 51, 61.*

### 2. Requêtes

- Les clés sont-elles **cohérentes**, définies une seule fois (`queryOptions`) ?
- Le test de **`res.ok`** est-il présent dans chaque `queryFn` et `mutationFn` ?
- L'invalidation vise-t-elle le **bon préfixe** ?
- Un état d'erreur de rafraîchissement **efface-t-il** l'écran alors que des données existent ?

*Références : fiches 52, 55, 56, 59, 60.*

### 3. Mise à jour optimiste

- `cancelQueries`, sauvegarde, restauration, invalidation dans `onSettled` : tout y est ?
- Le cache est-il **muté en place** quelque part ?

*Référence : fiche 57.*

### 4. Performances

- Un `React.memo` ou un `useCallback` **sans effet** (callback inline en prop, par exemple) ?
- Un `useMemo` sur une valeur **triviale** ?
- Un composant qui **rend sans raison**, que le Profiler confirme ?
- La `value` d'un Provider est-elle **recréée à chaque rendu** ?

*Références : fiches 32 à 37, 19.*

### 5. Lisibilité et tests

- Un **nom** qui ne dit pas ce que fait la fonction ?
- Un test qui vérifie **l'implémentation** plutôt que le **comportement** ?
- Des hooks appelés **conditionnellement** ou après un `return` ?
- Un effet sans **cleanup** alors qu'il ouvre un timer, un listener ou un abonnement ?

*Références : fiches 10, 12, 44, 48.*

## Un exemple de remarque bien formulée

> "Dans `HintForm.tsx`, ligne 24, j'ai vu que la `mutationFn` n'a pas de test `res.ok`, donc `onError` ne sera jamais appelé et la mise à jour optimiste ne sera jamais annulée si l'API répond 500. As-tu pensé à lever une exception quand `res.ok` est faux ?"

Elle nomme **l'observation**, la **conséquence** et une **piste**, avec un **repère** précis.

## Le piège classique

Des remarques de goût ("je n'aime pas ce nom", "j'aurais fait autrement") sans conséquence démontrable. Une bonne remarque se **vérifie** : on peut la reproduire, la mesurer ou la tester.

## À retenir

- Cinq questions, une phrase chacune, un fichier et une ligne en exemple
- Remarque : "j'ai vu X, donc Y, as-tu pensé à Z ?"
- Une remarque positive, au plus trois pistes
- Préférer l'argument mesurable à la préférence
