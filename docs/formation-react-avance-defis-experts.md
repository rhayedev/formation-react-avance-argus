# React Avancé : défis experts (jours 2 et 3)

Cette feuille est pour celles et ceux qui terminent un TP avant les autres. Chaque défi va **un cran plus loin** que le TP correspondant, sans changer le programme : même projet Argus, mêmes outils. Aucun défi n'est obligatoire.

## Comment utiliser cette feuille

- Un défi se fait **après** avoir terminé le TP associé (le TP reste la priorité).
- Chaque défi donne : un contexte, une mission, des **critères de réussite vérifiables**, et des indices à ouvrir **un par un**, seulement si vous bloquez.
- Le travail se fait sur votre propre code du TP. Faites un commit avant de commencer pour pouvoir revenir en arrière.
- Les durées sont indicatives (non chronométrées). Quand vous avez fini un défi, **montrez vos critères au formateur** : c'est lui qui vous donnera le corrigé et la question de débrief.
- Un défi peut très bien se conclure par "ça ne marche pas comme prévu, et voici pourquoi" : c'est un résultat valable si vous l'avez mesuré.

| Défi | TP | Thème | Durée indicative |
|---|---|---|---|
| D4.1 | TP4 | Prédire avant de mesurer | 15 min |
| D4.2 | TP4 | Rendu légitime ou rendu évitable | 15 min |
| D5.1 | TP5 | Trois configurations, un tableau | 20 min |
| D5.2 | TP5 | Casser la mémoïsation sans que rien ne se voie | 15 min |
| D6.1 | TP6 | Un vrai bouton "Réessayer" | 25 min |
| D6.2 | TP6 | Faut-il découper la vue Debug ? | 10 min |
| D7.1 | TP7 | Vos tests détectent-ils vraiment les bugs ? | 25 min |
| D7.2 | TP7 | Un test qui protège la mémoïsation | 20 min |
| D8.1 | TP8 | Que se passe-t-il quand le polling échoue ? | 25 min |
| D8.2 | TP8 | Prouver le partage structurel par un test | 20 min |

---

# Jour 2

## D4.1 : Prédire avant de mesurer (TP4)

**Contexte.** Dans l'état initial du TP4, le simulateur de capteurs envoie un événement à une salle tirée au hasard toutes les 1,5 s, et chaque événement remplace le tableau des salles.

**Mission.**
1. Ouvrez l'application avec `?rooms=20`. Sans rien mesurer, écrivez dans un fichier `defis.md` une **formule** donnant :
   - le nombre total de rendus de `RoomCard` après un certain nombre d'événements capteurs ;
   - le nombre de rendus **utiles** sur la même période (ceux dont l'affichage change vraiment).
2. Choisissez vos paramètres (nombre de salles, nombre d'événements observés) et calculez vos prédictions.
3. Mesurez ensuite, **sur un build de production** (`npm run build` puis `npm run preview`), avec les compteurs `console.count` du composant.
4. Comparez, puis expliquez pourquoi la mesure en mode développement ne donne pas les mêmes chiffres.

**Critères de réussite.**
- Prédiction écrite **avant** la mesure, avec la formule et les valeurs de N et de k.
- Écart entre prédiction et mesure expliqué (ou nul).
- Une phrase qui explique la différence entre mesure en développement et en production.
- Le nombre de rendus évitables, calculé, pour votre configuration.

**Indices (un par un).**
1. Combien de composants `RoomCard` existent, et lesquels sont concernés par un événement donné ?
2. Qu'est-ce qui déclenche le rendu d'une carte dont les données n'ont pas changé ?
3. Pour compter les événements capteurs, relevez le nombre de lignes ajoutées dans le fil d'une salle, ou comptez les rendus d'une seule carte.
4. Un rendu en plus par composant en développement a une cause précise liée au `StrictMode`.

## D4.2 : Rendu légitime ou rendu évitable ? (TP4)

**Contexte.** Tous les rendus inutiles ne se valent pas. Un rendu bon marché répété 10 fois peut coûter moins qu'un rendu coûteux répété 2 fois.

**Mission.**
1. Avec le Profiler React ou l'onglet Performance, relevez pour un commit déclenché par un événement capteur : la durée totale du commit, la part de `RoomCard`, et la part du calcul `estimateCompletion`.
2. Refaites la mesure avec le CPU ralenti (throttling x4 dans les outils Chrome).
3. Remplissez un tableau : composant, durée, nombre de rendus par minute, **coût cumulé par minute**.
4. Formulez une règle de décision en trois lignes : à partir de quand une optimisation vaut-elle la peine de complexité qu'elle ajoute ?

**Critères de réussite.**
- Tableau chiffré avec vos propres mesures (pas de chiffres inventés ni recopiés).
- La mesure est faite avec et sans throttling, et la conclusion dit si l'ordre de priorité des optimisations change.
- Une règle de décision qui parle à la fois du **coût** d'un rendu et de sa **fréquence**.

**Indices.**
1. Le Profiler distingue "temps de rendu" et "pourquoi ce rendu" : activez l'option qui enregistre la cause.
2. Un coût cumulé, c'est une durée multipliée par une fréquence.
3. Votre machine de développement est probablement plus rapide que celle d'un utilisateur : à quoi sert le throttling ?

## D5.1 : Trois configurations, un tableau (TP5)

**Contexte.** Le React Compiler promet de remplacer `useMemo`, `useCallback` et `React.memo`. À vous de vérifier ce qu'il remplace vraiment.

**Mission.** Sur un build de production avec `?rooms=20` et la même durée d'observation (par exemple 9 s), mesurez le nombre total de rendus de `RoomCard` **et** le nombre d'appels à `estimateCompletion` pour trois configurations :
- **A.** mémoïsation manuelle (`memo`, `useMemo`, `useCallback`), compiler désactivé ;
- **B.** compiler activé, en gardant `React.memo` sur `RoomCard` ;
- **C.** compiler activé, **sans** `React.memo`, `useMemo` ni `useCallback` manuels.

**Critères de réussite.**
- Un tableau 3 lignes, 2 colonnes de mesures (rendus de `RoomCard`, appels à `estimateCompletion`).
- Avant de mesurer C, une **prédiction écrite** pour chacune des deux colonnes.
- Une conclusion en deux phrases : ce que le compiler a remplacé, et ce qu'il n'a pas remplacé.

**Indices.**
1. La configuration du compiler est dans la fiche du TP5, palier 3. Pensez à revenir à votre état de départ entre deux configurations.
2. Mesurer deux choses différentes (rendus et calculs) est le cœur du défi.
3. Se demander : où le compiler place-t-il ses frontières de mémoïsation ? À l'intérieur d'un composant, ou autour de lui ?

## D5.2 : Casser la mémoïsation sans que rien ne se voie (TP5)

**Contexte.** Une optimisation par `React.memo` peut devenir inefficace après un changement anodin en apparence, **sans erreur ni avertissement**.

**Mission.** Partez de votre état final du TP5 (mémoïsation manuelle qui fonctionne). Trouvez **trois modifications** de `RoomList` ou de `RoomCard` qui font revenir le compteur au niveau d'avant l'optimisation alors que l'application s'affiche exactement pareil. Pour chacune : la modification, le compteur mesuré, et la raison.

**Critères de réussite.**
- Trois cas distincts, chacun avec une mesure avant/après.
- Pour chaque cas, une explication en une phrase qui utilise le mot "référence".
- Au moins un cas où le calcul coûteux reste protégé alors que les rendus reviennent : expliquez pourquoi.

**Indices.**
1. `React.memo` compare les props avec `Object.is`, une par une.
2. Qu'est-ce qui est recréé à chaque rendu du parent : un objet, une fonction, un tableau ?
3. Que protège `useMemo` dans `RoomCard`, et sur quelle valeur ?

## D6.1 : Un vrai bouton "Réessayer" (TP6)

**Contexte.** Dans le TP6, vous gérez l'échec du chargement du chunk de la vue Statistiques avec une Error Boundary. Un bouton "Réessayer" qui ne fait que réafficher la boundary semble marcher, mais est-ce que le réseau est réellement ré-interrogé ?

**Mission.**
1. Simulez un échec : dans Chrome DevTools, onglet Network, bloquez l'URL du chunk de la vue Statistiques, puis ouvrez l'onglet Statistiques. L'erreur doit s'afficher.
2. Ajoutez un bouton "Réessayer" dans le message d'erreur.
3. **Débloquez l'URL**, cliquez sur "Réessayer" : la vue doit se charger **sans recharger la page**.
4. Vérifiez dans le panneau Network qu'une **nouvelle requête** pour le chunk part au clic.

**Critères de réussite.**
- Après déblocage et clic, la vue "Statistiques de session" s'affiche sans rechargement de la page.
- Le panneau Network montre une seconde requête pour le chunk.
- Le test e2e existant du TP6 (échec du chargement) passe toujours.
- Vous savez expliquer pourquoi la première version de votre bouton (si elle ne marchait pas) échouait.

**Indices.**
1. Si votre bouton ne fait que réinitialiser la boundary, regardez le panneau Network : part-il une requête ?
2. `React.lazy` garde un résultat en mémoire. Que garde-t-il quand le chargement a échoué ?
3. Pour obtenir une nouvelle tentative, il faut une nouvelle chose à tenter. De quoi a-t-on besoin d'une nouvelle instance ?
4. La boundary de `react-error-boundary` offre une fonction qui est appelée au moment du reset.

## D6.2 : Faut-il découper la vue Debug ? (TP6)

**Contexte.** Vous avez découpé la vue Statistiques parce qu'elle embarque une grosse bibliothèque. Faut-il faire de même pour la vue Debug ?

**Mission.** Décidez **avec des chiffres** : taille du chunk potentiel, fréquence d'usage de la vue (qui l'ouvre, et quand), coût d'un chargement raté, complexité ajoutée. Faites le build avant/après si vous tentez, et rédigez votre décision en cinq lignes.

**Critères de réussite.**
- La taille du bundle principal relevée dans la sortie de `npm run build`, avant et après.
- Une décision argumentée (oui ou non) qui cite au moins un chiffre et un critère qui n'est pas un chiffre (usage, risque, lisibilité).
- Vous avez vérifié qu'un chunk séparé a bien été produit si vous répondez oui.

**Indices.**
1. Un import dynamique crée-t-il toujours un chunk ? Regardez la sortie du build.
2. À qui s'adresse la vue Debug ?

## D7.1 : Vos tests détectent-ils vraiment les bugs ? (TP7)

**Contexte.** Une suite de tests verte ne prouve pas qu'elle est utile. Le test de mutation consiste à **introduire volontairement un bug** et à vérifier que la suite devient rouge. Si elle reste verte, le bug est un "survivant" : un trou dans vos tests.

**Mission.** Appliquez **un par un** les 9 mutants ci-dessous à votre code, lancez la suite, notez le résultat, puis **annulez la modification** avant le mutant suivant.

| Mutant | Fichier | Modification |
|---|---|---|
| M1 | `useCountdown` | `secondsLeft <= 0` devient `secondsLeft < 0` |
| M2 | `useCountdown` | décrémenter de 2 au lieu de 1 |
| M3 | `useCountdown` | délai du minuteur 1100 ms au lieu de 1000 |
| M4 | `useCountdown` | supprimer le nettoyage `clearTimeout` |
| M5 | `HintForm` | supprimer le `trim()` dans le test du message vide |
| M6 | `HintForm` | supprimer `e.preventDefault()` |
| M7 | `HintForm` | supprimer le `setMessage("")` après envoi |
| M8 | `HintForm` | supprimer la mise au point (focus) automatique de l'input |
| M9 | `useCountdown` | `secondsLeft <= 0` devient `secondsLeft === 0` |

Pour **chaque survivant**, écrivez un test qui le tue. Vérifiez que le test échoue avec le mutant et passe sans.

**Critères de réussite.**
- Un tableau M1 à M9 avec "tué" ou "survivant".
- Pour chaque survivant, un nouveau test qui échoue avec le mutant et passe sur le code sain.
- Votre suite complète est de nouveau verte, mutants annulés.
- Pour M9 : une phrase qui dit si ce mutant est réellement détectable, et sous quelle condition.

**Indices.**
1. Un test unitaire vérifie un comportement observable. Un minuteur oublié après démontage est-il observable ? Avec quel outil de Vitest ?
2. `preventDefault` agit sur l'événement. Comment savoir si l'événement a été annulé quand on le déclenche soi-même ?
3. Pour M9, demandez-vous : quelles valeurs initiales sont possibles pour `useCountdown` ?

## D7.2 : Un test qui protège la mémoïsation (TP7)

**Contexte.** Vous avez optimisé avec `React.memo` au TP5. Rien ne vous empêche, dans six mois, de supprimer `memo` ou d'introduire un callback inline sans que personne ne s'en rende compte. Un test peut garder cette optimisation.

**Mission.** Écrivez un test qui échoue si quelqu'un :
- retire `memo` de `RoomCard`, **ou**
- passe un `onSelect` inline à `RoomCard` dans `RoomList`.

**Critères de réussite.**
- Le test passe sur votre code actuel.
- Il devient rouge si vous retirez `memo`, et rouge si vous passez `onSelect={(id) => selectRoom(id)}`.
- Il ne dépend **pas** du temps réel ni d'un `setTimeout`.
- Il ne laisse pas passer le calcul coûteux : `estimateCompletion` est remplacé par un double dans le test.

**Indices.**
1. Comment observer le nombre de rendus d'un composant depuis un test ? Votre composant écrit déjà quelque chose à chaque rendu.
2. Ce test ne doit pas dépendre de l'état initial : rendez d'abord, puis **remettez les compteurs à zéro**, puis changez une seule salle.
3. Le test n'a pas besoin du simulateur : il peut fabriquer deux tableaux de salles dont une seule diffère.
4. `vi.mock` remplace un module par un double.

---

# Jour 3

## D8.1 : Que se passe-t-il quand le polling échoue ? (TP8)

**Contexte.** Le polling toutes les 3 secondes fonctionne tant que le serveur répond. Dans une salle d'escape game, le Wi-Fi coupe. Le maître du jeu est en train de lire le détail d'une salle.

**Mission.**
1. Ouvrez le détail d'une salle, laissez le polling tourner.
2. Bloquez les requêtes vers `/api/rooms` (Network, "Block request URL", ou le mode hors ligne).
3. Observez l'écran pendant 15 à 20 secondes. Qu'arrive-t-il au détail de la salle ? Au formulaire d'indice que le maître du jeu était en train de remplir ?
4. Corrigez pour que, **tant qu'une donnée a déjà été chargée**, l'écran reste utilisable, avec un bandeau discret signalant que les données sont peut-être obsolètes.
5. Débloquez le réseau : le bandeau doit disparaître tout seul.

**Critères de réussite.**
- Pendant la panne, le formulaire d'indice reste affiché (et son contenu conservé).
- Un message discret signale la perte de connexion.
- Le plein écran d'erreur "Impossible de charger cette salle" n'apparaît que si **aucune** donnée n'a jamais été chargée pour cette salle.
- Après réseau rétabli, le bandeau disparaît sans action.
- Vous savez dire combien de temps après le début de la panne le problème apparaît, et pourquoi pas immédiatement.

**Indices.**
1. Dans TanStack Query v5, que valent `data` et `isError` après un échec de rafraîchissement quand une donnée existait déjà ?
2. Quelle condition teste "je n'ai rien à afficher" plutôt que "il y a eu une erreur" ?
3. Le délai avant l'apparition du problème dépend de la stratégie de nouvelle tentative par défaut.

## D8.2 : Prouver le partage structurel par un test (TP8)

**Contexte.** Le polling interroge `/api/rooms` toutes les 3 s. C'est le partage structurel de TanStack Query qui évite que les cartes inchangées se re-rendent, car il conserve les mêmes **références** pour ce qui n'a pas changé.

**Mission.** Écrivez un test Vitest (sans React, sans navigateur) qui prouve :
1. quand deux réponses successives ne diffèrent que par une salle, les **autres salles gardent la même référence** (`toBe`) ;
2. quand deux réponses sont identiques, **le tableau entier garde la même référence**.

Puis démontrez que votre test est utile : trouvez une modification de la définition de la requête qui le fait échouer. Essayez aussi de le faire échouer en **clonant les objets dans la fonction de lecture** : que se passe-t-il, et pourquoi ?

**Critères de réussite.**
- Le test passe sur le code actuel et ne fait aucune vraie requête réseau.
- Au moins une modification de la définition de la requête le fait passer au rouge.
- Vous avez essayé le clonage dans la fonction de lecture et pouvez expliquer le résultat.

**Indices.**
1. `fetch` peut être remplacé par un double qui renvoie deux réponses successives.
2. Avec un `QueryClient`, relancer deux fois la même requête force deux appels.
3. Lisez le résultat dans le cache du client, pas seulement la valeur renvoyée par l'appel.
4. Cherchez dans les options de la requête celle qui concerne le partage structurel.
