# Fiche - Mesurer avant d'optimiser : la démarche

**En une phrase** : on n'ajoute de la mémoization qu'après avoir observé un symptôme, localisé les composants concernés et compris pourquoi ils se re-rendent ; puis on vérifie, avec la même mesure, que le correctif a vraiment amélioré les choses.

## Définitions

- **Goulot d'étranglement** : l'endroit précis où le temps est perdu. Optimiser ailleurs ne sert à rien.
- **Optimisation prématurée** : complexifier le code pour un gain non mesuré, parfois négatif.
- **Commit** : un cycle où React applique des changements (voir les fiches sur le Profiler).

## Pourquoi mesurer d'abord

Le diffing et le re-rendu sont rapides dans la plupart des cas. Une mémoization mal ciblée **ajoute de la complexité sans gain**, voire dégrade la performance : comparer les dépendances ou les props a lui-même un coût.

## La démarche en quatre temps

| Étape | Question | Outil |
|---|---|---|
| **Observer** | Quel est le symptôme (lenteur, clignotement, gel) ? | L'application, onglet Performance de Chrome |
| **Localiser** | Quels composants se re-rendent, combien de fois, pendant combien de temps ? | Profiler React (Ranked, Flamegraph), `console.count` |
| **Expliquer** | Pourquoi se re-rendent-ils ? | "Why did this render?" du Profiler |
| **Vérifier** | Le correctif a-t-il amélioré la mesure ? | Même scénario, même outil, avant et après |

## Mesurer dans de bonnes conditions

- **Amplifier le problème.** Avec 5 salles le coût est à peine visible. Le starter Argus accepte `/?rooms=20` pour afficher 20 salles et rendre les rendus inutiles mesurables.
- **Mode développement ou production ?** Le Profiler fonctionne en développement (`npm run dev`), avec des rendus plus lents et doublés par `StrictMode`. Les durées absolues sont gonflées : on compare des **avant/après dans les mêmes conditions**, on ne se fie pas à un chiffre isolé.
- **Un scénario, une mesure.** Toujours reproduire exactement le même scénario avant et après une modification, sinon la comparaison ne prouve rien.
- **Ralentir le processeur.** Un poste de développement est bien plus rapide que le téléphone d'un utilisateur : l'option "CPU 4x slowdown" de Chrome rend visibles des problèmes autrement masqués (fiche 30).

## Le piège classique

Optimiser "au cas où", ou parce qu'un article le recommande. Sans mesure, on ne sait ni si le problème existe, ni si le correctif l'a réglé. La règle d'équipe : **pas de `memo` sans mesure**, sauf si un compilateur (fiche 31) s'en charge.

## Questions fréquentes

**Un compteur de rendus suffit-il ?** Pour confirmer un soupçon, oui (fiche 28). Pour comprendre la cause ou le coût, il faut le Profiler.

**Et en production ?** Les chiffres réels se mesurent sur un build de production. Le jour de l'analyse, on se contente d'un protocole identique avant et après.

## À retenir

- Observer, localiser, expliquer, vérifier : toujours dans cet ordre
- Même scénario avant et après, dans les mêmes conditions
- Amplifier le problème pour le rendre mesurable
- Une optimisation non mesurée est une complexité gratuite
