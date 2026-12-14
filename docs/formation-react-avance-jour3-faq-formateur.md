# Formation React Avancé : Jour 3
## FAQ formateur : questions fréquentes et rappels détaillés

Document réservé au formateur. Organisé selon le même découpage que la fiche de cours complet (§1 à §2).

---

## Chapitre 1 : Gestion d'état : état de l'art

### Q1. Pourquoi ne pas juste tout mettre dans un Context plutôt que de multiplier les solutions ?

**Rappel de théorie.** Tout composant qui consomme un contexte se re-rend quand la `value` change, quelle que soit la portion qu'il lit réellement (jour 1, §4.3 et FAQ jour 1 Q20). Un unique Context global qui porterait tout l'état de l'application (state UI, données serveur, préférences) provoquerait des re-renders en cascade à chaque changement, aussi minime soit-il.

**Réponse courte.** Context est fait pour propager une valeur, pas pour orchestrer un état global performant à grande échelle. Un state manager avec sélecteurs (Zustand, Jotai) permet à chaque composant de ne se re-rendre que si la portion précise qu'il lit a changé, c'est ce que Context seul ne sait pas faire nativement. Voir aussi jour 1, FAQ Q21, qui détaille ce critère de bascule.

### Q2. Comment distinguer state client et state serveur quand ce n'est pas évident : par exemple un filtre de recherche appliqué à une liste venant de l'API ?

**Rappel de théorie.** La distinction du §1.2 repose sur la question "où est la source de vérité ?". Le texte tapé dans un champ de recherche n'existe que dans l'UI, c'est du state client, même s'il sert ensuite de paramètre à une requête serveur.

**Réponse courte.** Le filtre lui-même (le texte tapé) est du state client classique (`useState`). Le résultat filtré, s'il vient d'un appel API paramétré par ce filtre, est du state serveur, à gérer avec TanStack Query en incluant le filtre dans la `queryKey` (`["rooms", { search: query }]`) : chaque valeur de filtre devient sa propre entrée de cache. Ce découpage, state client pour le paramètre, state serveur pour le résultat, se retrouve dans la majorité des cas ambigus.

### Q3. TanStack Query peut-il remplacer un state manager comme Zustand ?

**Rappel de théorie.** TanStack Query gère spécifiquement le cycle de vie d'une donnée qui vit sur un serveur (cache, revalidation, synchronisation), voir §1.4. Un state manager généraliste gère n'importe quelle donnée, y compris purement locale, sans notion de fraîcheur ou de synchronisation réseau.

**Réponse courte.** Non, ce sont deux outils complémentaires plutôt que concurrents. Utiliser TanStack Query comme state manager généraliste (y stocker de l'état purement UI) détourne son mécanisme de cache pour un usage auquel il n'est pas destiné. Inversement, réimplémenter le cache et la revalidation de TanStack Query à la main dans un state manager généraliste reviendrait à reconstruire une bonne partie de la librairie.

---

## Chapitre 2 : TanStack Query

### Q4. Pourquoi `isPending` plutôt que `isLoading`, ça semble être le même concept : un stagiaire habitué à une version antérieure trouve ça déroutant ?

**Rappel de théorie.** Dans TanStack Query v5, `isPending` signifie précisément "aucune donnée disponible pour cette clé", tandis que `isLoading` est redéfini comme un raccourci dérivé (`isPending && isFetching`, §2.3), utile spécifiquement pour n'afficher un indicateur que sur le tout premier chargement, pas sur chaque revalidation en arrière-plan.

**Réponse courte.** Le renommage vient d'une ambiguïté dans l'ancien `isLoading` (v4) : il ne distinguait pas clairement "aucune donnée du tout" de "une revalidation est en cours en arrière-plan sur une donnée déjà là". `isPending` clarifie le premier cas ; `isFetching` couvre le second, indépendamment de la présence de données. `isLoading` reste disponible mais comme combinaison des deux, pas comme concept primitif.

### Q5. Pourquoi la `queryKey` est-elle un tableau et pas une simple chaîne ?

**Rappel de théorie.** Une clé structurée (`["rooms", roomId]`) permet une invalidation à différents niveaux de granularité : invalider `["rooms"]` invalide toutes les requêtes dont la clé commence par cet élément (donc `["rooms", "salle-1"]`, `["rooms", "salle-2"]`, etc.), tandis qu'invalider `["rooms", "salle-1"]` ne touche que cette entrée précise.

**Réponse courte.** Une simple chaîne obligerait à construire des clés composites à la main (`"rooms-" + roomId`) sans que TanStack Query puisse comprendre leur structure hiérarchique, impossible alors d'invalider "toutes les salles" en une seule opération. Le tableau encode cette hiérarchie nativement.

### Q6. `staleTime` vs `gcTime` : confusion fréquente, comment la lever clairement ?

**Rappel de théorie.** `staleTime` répond à "cette donnée est-elle encore considérée à jour ?" (contrôle si une revalidation réseau se déclenche). `gcTime` répond à "cette entrée de cache doit-elle encore exister ?" (contrôle si la donnée est purgée de la mémoire une fois plus aucun composant ne l'observant).

**Réponse courte.** Une image utile : `staleTime` est une date de péremption ("jusqu'à quand je fais confiance à cette donnée sans revérifier"), `gcTime` est une durée de stockage ("combien de temps je garde la donnée sur l'étagère même si plus personne n'en veut, au cas où quelqu'un la redemande bientôt"). Une donnée peut être "stale" (périmée, revalidation nécessaire) tout en restant en cache (pas encore garbage-collectée) : les deux mécanismes sont indépendants.

### Q7. Pourquoi invalider le cache après une mutation plutôt que d'insérer directement la réponse reçue ?

**Rappel de théorie.** `invalidateQueries` (§2.5) déclenche une nouvelle requête vers le serveur, source de vérité unique. Insérer directement la réponse de la mutation dans le cache suppose que cette réponse a exactement la même forme que ce que retournerait la requête de lecture correspondante, une hypothèse qui peut se rompre silencieusement si les deux endpoints évoluent différemment côté API.

**Réponse courte.** Invalider est plus sûr par défaut : ça garantit que l'UI affiche exactement ce que le serveur retournerait à une lecture fraîche, sans dupliquer de logique de transformation entre deux réponses potentiellement différentes. Insérer directement la réponse de mutation reste possible et plus rapide (`setQueryData` dans `onSuccess`), mais c'est une optimisation à réserver aux cas où la forme des deux réponses est garantie identique.

### Q8. Le pattern optimistic update (`onMutate`/`onError`/`onSettled`, §2.7) semble complexe : vaut-il le coup pour toutes les mutations ?

**Rappel de théorie.** La mise à jour optimiste ajoute de la complexité (état précédent à sauvegarder, logique de restauration en cas d'échec, risque de désynchronisation si plusieurs mutations optimistes se chevauchent sur la même clé) en échange d'une UI perçue comme instantanée.

**Réponse courte.** Non, à réserver aux interactions où la latence serait vraiment gênante pour l'utilisateur, typiquement une action fréquente et à faible risque d'échec (marquer une énigme résolue pendant une session en direct, où le MJ doit voir la salle réagir immédiatement). Pour une mutation rare ou dont l'échec est probable et significatif (créer une nouvelle salle, une action ponctuelle), attendre simplement la confirmation serveur (`onSuccess` + invalidation, §2.6) reste plus simple à maintenir et tout aussi acceptable pour l'utilisateur.

### Q9. TanStack Query fonctionne-t-il correctement avec une API mock (json-server, MSW, ou autre), ou seulement avec un vrai backend ?

**Rappel de théorie.** TanStack Query ne connaît rien de l'implémentation derrière `queryFn`/`mutationFn` : seulement qu'elle retourne une promesse qui résout ou rejette. Une API mock qui répond via HTTP ou qui intercepte les requêtes réseau (MSW) est indiscernable d'un vrai backend de ce point de vue.

**Réponse courte.** Oui, sans aucune différence de comportement pour le TP. Le starter du jour 3 embarque une API mock branchée sur le serveur de développement Vite (`server/mockApi.ts`) : `npm run dev` suffit, sans second processus, avec une latence artificielle de 300 à 700 ms pour rendre les états de chargement visibles et un mode d'échec (`/api/_chaos?rate=1`) pour tester le retour arrière d'une mise à jour optimiste. Un stagiaire qui préfère json-server ou MSW peut les utiliser à la place : le code TanStack Query ne change pas.

### Q10. Ma mutation échoue côté serveur (erreur 500) mais `isError` reste `false` et `onError` n'est jamais appelé. Pourquoi ?

**Rappel de théorie.** `fetch` ne rejette sa promesse que pour une erreur réseau (serveur injoignable, coupure). Une réponse HTTP 4xx ou 5xx **résout** normalement, avec `res.ok === false`. TanStack Query ne déclenche `isError` que si la fonction (`queryFn`/`mutationFn`) rejette ou lève une exception (§2.2).

**Réponse courte.** C'est l'erreur la plus fréquente du TP8. Il faut tester `res.ok` et lever soi-même une exception : `if (!res.ok) throw new Error(...)`. Le corrigé factorise ce test dans une petite fonction `request` partagée par toutes les requêtes. Sans cela, le retour arrière de la mise à jour optimiste ne se déclenche jamais, et l'interface reste dans un état faux.

### Q11. Le polling toutes les 3 secondes va-t-il re-rendre toute l'application à chaque fois ?

**Rappel de théorie.** TanStack Query applique un partage structurel : si une partie de la nouvelle réponse est identique à celle en cache, il conserve la même référence (§2.8).

**Réponse courte.** Non, seuls les composants dont la donnée a réellement changé re-rendent, à condition qu'ils soient mémoïsés (jour 2). Mesuré sur Argus (5 salles, build de production, 13 secondes, 4 rafraîchissements) : 11 à 12 rendus de carte au total avec `React.memo`, contre 20 sans (chaque carte rend à chaque rafraîchissement). C'est un bon point de jonction entre le jour 2 et le jour 3 : la mémoization n'est pas une optimisation isolée, elle reste utile quand les données viennent d'une API.

### Q12. Après l'envoi d'un indice, pourquoi invalider `["rooms"]` et non `["rooms", roomId]` ?

**Rappel de théorie.** L'invalidation fonctionne par préfixe de clé (§2.5) : `["rooms"]` couvre la liste et tous les détails, `["rooms", roomId]` ne couvre qu'un détail.

**Réponse courte.** L'événement ajouté par l'indice est visible à deux endroits : le fil du détail et le compteur "événement(s)" de la carte dans la liste. Invalider `["rooms", roomId]` seul mettrait à jour le détail et laisserait la liste obsolète jusqu'au prochain rafraîchissement. En invalidant le préfixe `["rooms"]`, les deux sont rafraîchis.

### Q13. Le minuteur d'une salle reste bloqué à 0:00 après le chargement. Pourquoi ?

**Rappel de théorie.** `useCountdown(initialSeconds)` n'utilise sa valeur initiale qu'au premier rendu (jour 1, §3.1 et §3.5). Tant que la requête est en attente, `room` vaut `undefined` : si le hook est appelé avec `room?.durationSeconds ?? 0`, son state démarre à 0 et n'est jamais réinitialisé quand la donnée arrive (§2.10).

**Réponse courte.** Séparer le chargement de l'affichage : un composant gère `isPending`/`isError` puis rend un second composant qui reçoit la salle en props, et c'est ce second composant qui appelle `useCountdown`. On ne peut pas contourner par un `return` anticipé placé avant le hook, car les hooks doivent être appelés dans le même ordre à chaque rendu.

### Q14. Comment vérifier concrètement que le retour arrière d'une mise à jour optimiste fonctionne ?

**Rappel de théorie.** Le retour arrière (`onError` qui restaure l'état sauvegardé par `onMutate`) ne se déclenche que si la mutation échoue réellement, ce qui n'arrive pas avec un serveur local qui répond toujours (§2.7).

**Réponse courte.** Le starter permet de forcer l'échec : ouvrir `/api/_chaos?rate=1` dans le navigateur fait échouer toutes les écritures, puis marquer une énigme comme résolue. L'énigme doit apparaître résolue une fraction de seconde (mise à jour optimiste), puis revenir à "non résolue" avec un message d'erreur. `/api/_reset` remet tout en ordre. Un test Playwright (`e2e/tp8.spec.ts`) automatise ce scénario.

### Q15. Où créer le `QueryClient` ? Peut-on le déclarer dans le composant `App` ?

**Rappel de théorie.** Le `QueryClient` détient tout le cache (§2.1). Le recréer détruit ce cache.

**Réponse courte.** Le créer **hors** de tout composant (au niveau du module, comme dans `main.tsx`), ou dans un `useState(() => new QueryClient())` pour qu'il ne soit créé qu'une fois. Déclaré directement dans le corps d'un composant, il serait recréé à chaque rendu et le cache serait perdu à chaque fois : les données se rechargeraient en boucle.
