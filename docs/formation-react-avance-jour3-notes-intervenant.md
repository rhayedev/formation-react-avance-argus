# Formation React Avancé : Jour 3
## Notes d'intervenant (présentation `formation-react-avance-jour3.pptx`, 48 slides)

Document réservé au formateur. Il accompagne la présentation du jour 3 slide par slide et couvre aussi le TP8, le créneau à la carte, la finalisation du fil rouge et le bilan, pour tenir le minutage de la grille horaire.

**Comment l'utiliser.** Chaque slide a un budget de temps. Les textes **À dire** sont rédigés à l'oral, au "vous", à paraphraser. Les autres rubriques sont des consignes pour toi : **Montrer** (démo en direct), **Demander** (question au groupe, avec la réponse attendue), **Pièges** (avec renvoi à la FAQ formateur du jour 3, notée FAQ J3 Qn), **Si retard / Si avance**.

Les budgets incluent questions et démos : compter environ 90 à 110 mots dits par minute.

**Particularité du jour 3.** Seulement 1 heure de théorie sur 7 h 45 de présence. Le jour est presque entièrement pratique : TP8 (2 h), puis un après-midi expert de 2 h 45 sur les quatre sujets choisis par le groupe (formulaires, i18n, hooks et conventions, IA), avec des défis vérifiés par des tests. Cours à distance : pas de relecture croisée, les débriefs se font en partage d'écran.

---

## Le groupe et ce que le jour 3 leur apporte

| Stagiaire | Situation vis-à-vis du jour 3 | Comment l'utiliser |
|---|---|---|
| Julien | Utilise déjà TanStack Query au quotidien. Il va aller vite sur le TP8 | Lui donner le rôle de challenger : `queryOptions`, `select`, stratégie de `staleTime`, "pourquoi invalider plutôt que `setQueryData`" (FAQ J3 Q7). Lui demander de justifier chaque choix en une phrase. Défis bonus du TP8 pour lui en priorité |
| Jordan | Utilise Zustand en production, s'intéresse moins à TanStack Query | Faire le lien avec ce qu'il connaît : slides 4 à 7 (state client vs serveur). Sa question probable : "pourquoi pas Zustand pour les données de l'API ?" (FAQ J3 Q3). Lui montrer ce que TanStack Query évite de réécrire : cache, dédoublonnage, revalidation, retry |
| Antoine | Zustand aussi, souhaite optimiser le state et la mémoïsation | Le point qui lui parle : le partage structurel et le lien avec `React.memo` (slide 17, mesures). Il fera le lien jour 2 vers jour 3 de lui-même |

**Pour le créneau à la carte**, le groupe a choisi : formulaires (react-hook-form, TanStack Form), internationalisation, IA appliquée à React, conventions et bonnes pratiques. Voir la section dédiée plus bas et le guide formateur du créneau.

---

## Repères de minutage

| Horaire | Durée | Contenu | Slides | Repère |
|---|---|---|---|---|
| 8h15-9h00 | | Préparation | | Voir ci-dessous |
| 9h00-9h15 | 15 min | Objectifs du jour, annonce du créneau à la carte | 1 à 2 | Slide 3 à 9h15 |
| 9h15-9h45 | 30 min | Théorie : gestion d'état, état de l'art | 3 à 7 | Slide 8 à 9h45 |
| 9h45-10h15 | 30 min | Théorie : TanStack Query | 8 à 19 | Slide 20 à 10h15 |
| 10h15-10h30 | 15 min | Pause | | |
| 10h30-12h30 | 2 h | **TP8** | 20 | |
| 12h30-13h30 | 1 h | Déjeuner | | |
| 13h30-14h55 | 1 h 25 | **Après-midi expert** : formulaires (TP9, défi 1), i18n (TP10, défi 2) | 21 à 37 | Slide 31 à 14h15 |
| 14h55-15h10 | 15 min | Pause | | |
| 15h10-16h30 | 1 h 20 | **Après-midi expert** : hooks (défi 3), IA (défi 4) | 38 à 47 | Slide 44 à 15h50 |
| 16h30-17h00 | 30 min | Synthèse, bilan, certificat | 48 | |

**Règle d'or du jour** : la théorie de 9h45 est la plus dense (12 slides en 30 minutes). Si elle déborde, couper dans les slides 11, 12 et 18, jamais dans les slides 10 (`res.ok`), 15 et 16 (mise à jour optimiste) et 19 (hooks et données absentes), qui sont les pièges directs du TP.

---

## Avant 9h00 : check-list

- [ ] Starter du jour 3 prêt : `unzip argus-starter-jour3-tp8.zip`, `npm install`, `npm run dev`, puis `http://localhost:5173/` affiche la console avec les salles **locales** (celles du jour 2). `http://localhost:5173/api/rooms` répond en JSON après 300 à 700 ms.
- [ ] `npm run e2e -- e2e/tp8.spec.ts` donne **3 tests rouges et 1 vert** sur le starter. C'est l'état attendu.
- [ ] Tu sais réinitialiser l'API : `http://localhost:5173/api/_reset` (données et taux d'échec remis à zéro). Premier réflexe quand un stagiaire dit "ça ne marche plus".
- [ ] Solution complète dans un dossier à part, `npm install` fait, `npm run dev` fonctionnel. Pour les démos des slides 15 à 17, tu veux pouvoir montrer le résultat sans écrire le code en direct.
- [ ] `npx playwright install chromium` fait chez chacun (normalement depuis le jour 2).
- [ ] TanStack Query Devtools : non installé dans le starter. Ne pas le promettre. Si tu veux le montrer, `npm i @tanstack/react-query-devtools` sur ta machine seulement, hors du temps de formation.
- [ ] Les zips et les liens de l'après-midi prêts à coller dans le chat de la visio.
- [ ] Les quatre pages animées du créneau ouvertes dans des onglets, et `argus-starter-jour3-modules.zip` prêt à partager.

---

## 9h00 à 9h15 : Objectifs du jour (15 min)

### Slide 1, Couverture (1 min)

**À dire.** "Dernier jour. Hier, on a rendu la console rapide, légère et testée. Aujourd'hui elle va parler à une vraie API : les salles ne seront plus générées sur place, elles viendront d'un serveur. C'est là que la gestion de l'état devient un vrai sujet."

### Rappel et état des lieux (6 min)

**Demander** (tour de table, une réponse chacun) :

1. "Qu'est-ce que vous avez retenu d'hier qui change votre façon de coder ?" (Réponses attendues : mesurer avant d'optimiser, `memo` ne sert à rien avec un callback inline, `lazy` au niveau du module, une seconde par `act`.)
2. "Quelque chose qui n'est pas clair et qu'on pourrait reprendre en passant ?" Noter, y revenir pendant un débrief de l'après-midi.

**Vérification technique (3 min).** Chacun lance son starter du jour 3 et ouvre `/api/rooms` dans un onglet. Si quelqu'un ne voit pas de JSON, le problème est quasi toujours un `npm run dev` lancé dans le mauvais dossier ou un port déjà occupé.

### Slide 2, Au programme aujourd'hui (4 min)

**À dire.** "Trois temps. Choisir : on fait le tour des outils de gestion d'état, et on pose une distinction qui va servir toute la journée, le state client et le state serveur. TanStack Query : lire, modifier, synchroniser les données qui vivent sur un serveur. C'est le TP8, deux heures, le gros morceau. Et l'après-midi, les quatre sujets que vous avez choisis : formulaires, internationalisation, IA appliquée à React, conventions. Puis la finalisation du projet et le bilan. Le fil conducteur : remplacer les données locales d'Argus par une vraie API, sans perdre ce que vous avez gagné hier avec la mémoization."

**Faire : annoncer l'après-midi (2 min).** Montrer la slide 22 (programme du créneau) en avance si un stagiaire demande comment se répartit l'après-midi.


---

## 9h15 à 9h45 : Gestion d'état, état de l'art (30 min)

### Slide 3, Section 1 (1 min)

**À dire.** "Trente minutes, quatre slides. Un seul message à retenir : le bon outil est celui qui correspond à la portée réelle du problème."

### Slide 4, Le spectre des solutions (7 min)

**Intention.** Éviter le réflexe "on installe une librairie". Montrer que chaque niveau résout un problème du précédent et ajoute sa propre complexité.

**À dire.** "Quatre niveaux. Le state local : une donnée qu'un seul composant utilise, `useState` ou `useReducer`. C'est le niveau par défaut. Remonter le state : deux composants frères ont besoin de la même donnée, on la place au plus proche ancêtre commun. Context : une valeur qui descend de plusieurs niveaux et qui change rarement, thème, utilisateur connecté, et dans Argus la salle sélectionnée. Et le state manager externe, Zustand, Jotai, Redux Toolkit : un état global modifié souvent par beaucoup de composants éloignés. Ce n'est pas une hiérarchie où on monte quand on est ambitieux. C'est une échelle où on monte seulement quand le niveau en dessous fait mal."

**Demander.** "Quel signal vous dit qu'un Context ne suffit plus ?" (Un contexte qui change souvent fait re-rendre tous ses consommateurs, quelle que soit la portion qu'ils lisent : FAQ J3 Q1 et FAQ J1 Q20, Q21. Un state manager avec sélecteurs permet de ne re-rendre que si la portion lue change.)

**Pour Jordan et Antoine.** Ils utilisent Zustand : leur demander ce qui les a conduits à l'adopter et sur quel critère. Ça donne des exemples concrets au groupe. Julien, lui, peut répondre sur Redux Toolkit ou les approches backend de gestion d'état si son expérience en a.

**Pièges.** Ne pas partir dans un comparatif de syntaxe Zustand, Jotai, Redux. Zustand et Jotai ne sont pas au programme : les citer, sans les détailler.

**Si retard.** 5 minutes.

### Slide 5, State client et state serveur (7 min)

**Intention.** La distinction qui structure la journée. Ne pas la brusquer.

**À dire.** "Deux natures de données. Le state client : l'interface est la source de vérité. Le texte dans un champ de saisie, une modale ouverte, l'onglet actif. Dans Argus : la salle sélectionnée. Le state serveur : la donnée vit ailleurs, dans une base de données, derrière une API. Le front n'en détient qu'une copie, et cette copie devient obsolète dès que quelqu'un d'autre modifie la donnée. Dans Argus : les salles, les énigmes, les indices. Ces deux natures se gèrent différemment : l'une demande un stockage, l'autre un cache avec de la revalidation. Mélanger les deux dans un seul `useState` est la source de la plupart des bugs de données."

**Demander.** "Un filtre de recherche appliqué à une liste qui vient de l'API : state client ou serveur ?" (Le texte tapé est du state client. Le résultat filtré est du state serveur, et le filtre entre dans la clé de requête : FAQ J3 Q2.)

**Montrer.** Au tableau, deux colonnes. Placer dans chacune : "salle sélectionnée", "liste des salles", "texte d'un indice en cours de saisie", "énigmes résolues", "onglet Statistiques actif". Laisser les stagiaires répartir. Le piège sympathique : "énigmes résolues" est du state serveur (ce n'est plus un `useState` en fin de TP8).

**À dire (annonce).** "Dans le TP, `GameSessionContext` reste un Context. La salle sélectionnée est du state client. Tout le reste va passer à TanStack Query."

### Slide 6, Le state serveur n'est pas un state de plus (8 min)

**Intention.** Faire sentir les limites de l'approche naïve, sans la caricaturer.

**À dire.** "Voici le code que tout le monde a écrit. Un `useState` pour les données, un `useState` pour le chargement, un `useEffect` avec un `fetch`. Ça marche pour un cas isolé. Regardons ce qui manque. Un : deux composants qui montent cette requête la déclenchent deux fois, rien ne partage. Deux : rien ne revalide une donnée devenue obsolète. Trois : chargement, erreur, nouvelles tentatives, annulation, tout est à réécrire à chaque appel. Et il y a un défaut dont on a parlé au jour 1 : sans gestion d'erreur, une réponse 500 est silencieusement traitée comme si elle était réussie. Ce code ne gère ni l'erreur, ni l'annulation, ni le partage."

**Montrer.** Le code de la slide. Pointer deux défauts précis : pas de `catch`, pas de test `res.ok`. Renvoyer au §1.5 du jour 1 (promesses, `res.ok`, effet qui ne peut pas être `async`). C'est le moment où la section ajoutée aujourd'hui sur les promesses prend son sens.

**Demander.** "Qu'est-ce qui se passe si le composant se démonte avant la fin de la requête ?" (Mise à jour d'un state sur un composant démonté, ou plus subtilement, une réponse tardive qui écrase une plus récente : la race condition du jour 1. TanStack Query la résout.)

**Pièges.** Ne pas dénigrer `useEffect` + `fetch`. Il reste valable pour une requête unique et isolée. L'objectif est de montrer ce qu'il faudrait réécrire, pas de l'interdire.

### Slide 7, Où se situe TanStack Query (7 min)

**À dire.** "TanStack Query est une bibliothèque spécialisée dans le state serveur : cache, synchronisation, revalidation. Ce n'est pas un concurrent de Context ou de Zustand, qui eux gèrent le state client. Une application réelle combine les deux : TanStack Query pour tout ce qui vient d'une API, state local ou Context pour l'interface. Dans Argus : TanStack Query pour les salles, Context pour la salle sélectionnée. La version du TP est la v5."

**Demander.** "Peut-on remplacer Zustand par TanStack Query ?" (Non, outils complémentaires. Utiliser TanStack Query comme state manager généraliste détourne son cache. Inversement, réimplémenter cache et revalidation dans Zustand reviendrait à reconstruire la librairie : FAQ J3 Q3.)

**Pour Jordan.** C'est ici que son attention doit être captée : "Qu'est-ce que tu devrais écrire à la main dans un store Zustand pour reproduire le cache, le dédoublonnage et la revalidation ?" Laisser-le énumérer, ça vaut mieux que tout argument.

**Pour Julien.** "Tu l'utilises déjà. Quel point t'a surpris à l'usage ?" Une réponse d'expérience vaut mieux que du contenu de slide. Si elle mène à des sujets avancés (SSR, hydratation), les noter pour le débrief du défi 4.

**Transition.** "Voyons comment ça se branche."

---

## 9h45 à 10h15 : TanStack Query (30 min)

**Gestion du temps de ce bloc.** 12 slides en 30 minutes, c'est un rythme de démonstration. Le TP8 reprend chaque point : inutile de tout fixer maintenant. Chaque slide dit **une** chose.

### Slide 8, Section 2 (1 min)

**À dire.** "Trente minutes pour couvrir l'essentiel : installer, lire, modifier, invalider, rafraîchir. Le détail se fixe dans le TP."

### Slide 9, Installer : QueryClient et Provider (2 min)

**À dire.** "Le `QueryClient` contient tout le cache de l'application. On le crée une seule fois, hors de tout composant, au niveau du module. `QueryClientProvider` le rend disponible dans l'arbre. Un `QueryClient` créé dans le corps d'un composant serait recréé à chaque rendu : le cache serait perdu en boucle."

**Montrer.** Le bloc `main.tsx` de la slide. C'est exactement l'étape 0 du TP.

**Pièges.** FAQ J3 Q15. Si un stagiaire demande "et dans Next.js ?" : c'est un cas particulier (un client par requête côté serveur), hors du programme de cette session.

### Slide 10, `useQuery` : lire des données (3 min)

**Intention.** C'est le piège numéro un du TP. Y consacrer le temps nécessaire.

**À dire.** "`queryKey` identifie la donnée dans le cache. `queryFn` retourne une promesse qui résout ou rejette. Et voici l'erreur la plus fréquente du TP8, la première fois que vous la voyez vous allez perdre vingt minutes : `fetch` ne rejette pas sur une réponse 4xx ou 5xx. Il ne rejette que sur une erreur réseau. Si vous ne testez pas `res.ok`, TanStack Query croit que tout s'est bien passé, il stocke le corps de l'erreur comme s'il s'agissait de vos salles, et l'interface casse plus loin sans jamais afficher d'erreur. Le test est trois lignes : `if (!res.ok) throw new Error(...)`. On le met dans une fonction `request` partagée."

**Montrer.** Le bloc `request<T>` de la slide. Dire à voix haute : "c'est le morceau à copier en premier dans `src/api/rooms.ts`".

**Demander.** "Si je ne teste pas `res.ok`, qu'est-ce qui ne marchera plus dans la mise à jour optimiste ?" (Le retour arrière : `onError` n'est jamais appelé, donc l'état faux reste affiché. Vous le verrez à l'étape 5.) FAQ J3 Q10.

**À dire (nuance).** "Autre point : par défaut, TanStack Query réessaie trois fois avec un délai croissant avant de passer en erreur. Quand vous testerez l'état d'erreur, il peut mettre quelques secondes à s'afficher. C'est normal. Pour accélérer vos essais, `retry: false` dans le `QueryClient`, le temps de vos tests."

### Slide 11, Les états d'une requête (2 min)

**À dire.** "Quatre états à connaître. `isPending` : aucune donnée disponible pour cette clé, c'est le premier chargement. `isError` et `error` : le `queryFn` a levé une exception. `isFetching` : une requête réseau est en cours, y compris en arrière-plan. `isLoading` : `isPending` et `isFetching` à la fois, le tout premier chargement uniquement. La règle d'affichage : montrer le chargement sur `isPending`, pas sur `isFetching`. Sinon l'interface clignote à chaque rafraîchissement en arrière-plan."

**Pièges.** FAQ J3 Q4 : un stagiaire qui vient de la v4 sera troublé par `isLoading`. Une phrase suffit : "`isPending` dit 'pas de données', `isFetching` dit 'ça tourne en réseau'".

**Si retard.** Cette slide peut se faire en 1 minute : les deux états du TP sont `isPending` et `isError`.

### Slide 12, Le cache : `queryKey`, `staleTime`, `gcTime` (3 min)

**À dire.** "Trois notions. La `queryKey` indexe le cache : même clé, même entrée, une seule requête, même si dix composants la demandent. `staleTime` : combien de temps la donnée est considérée comme fraîche. Par défaut zéro : la donnée est immédiatement obsolète et sera revalidée à la prochaine occasion. `gcTime` : combien de temps on garde une entrée que plus personne n'observe. Par défaut cinq minutes. La confusion classique : `staleTime` ne dit **pas** combien de temps la donnée reste en cache, c'est le rôle de `gcTime`. Une donnée peut être périmée et rester en mémoire."

**Image à donner** (FAQ J3 Q6). "`staleTime`, c'est une date de péremption : jusqu'à quand je fais confiance sans revérifier. `gcTime`, c'est la durée de stockage sur l'étagère, même si plus personne n'en veut."

**Demander.** "Pourquoi la clé est-elle un tableau et pas une chaîne ?" (Pour invalider à différents niveaux de granularité par préfixe : FAQ J3 Q5. C'est la slide suivante.)

**Si retard.** 2 minutes, centrées sur la confusion `staleTime` vs `gcTime`. Le bonus du TP8 (`staleTime`) y revient.

### Slide 13, Invalider le cache après une mutation (3 min)

**À dire.** "`invalidateQueries` marque des entrées comme obsolètes et relance leur requête si un composant les observe. L'invalidation fonctionne par préfixe de clé. Invalider `['rooms']` invalide la liste et tous les détails, parce que leurs clés commencent par `rooms`. Invalider `['rooms', roomId]` n'invalide qu'un seul détail. C'est pour ça qu'on construit les clés de la plus générale à la plus précise. Et pourquoi invalider plutôt qu'insérer la réponse reçue ? Une seule source de vérité : le serveur. On évite de dupliquer une logique de transformation entre deux réponses qui pourraient diverger."

**Demander.** "Je viens d'envoyer un indice. Il apparaît dans le fil du détail et dans le compteur d'événements de la carte. Quelle clé j'invalide ?" (`["rooms"]` : FAQ J3 Q12. Invalider seulement le détail laisserait le compteur de la carte obsolète jusqu'au prochain polling.) Ne pas répondre à leur place : c'est la question 13 du TP, ils l'auront déjà entendue.

**Pièges.** FAQ J3 Q7 si on demande pourquoi pas `setQueryData` dans `onSuccess` : c'est possible et plus rapide, mais réservé aux cas où la forme des deux réponses est garantie identique.

### Slide 14, `useMutation` : modifier des données (3 min)

**À dire.** "`mutationFn` envoie l'écriture, `mutate` la déclenche. `onSuccess` invalide les requêtes concernées. Un détail utile : retourner la promesse d'invalidation garde la mutation en état 'en cours' jusqu'à ce que le rafraîchissement soit terminé. La mutation reste donc en état `isPending` tant que l'écran n'est pas à jour. Le starter fournit une API mock : `POST /api/rooms/:id/hints`."

**Montrer.** Le hook `useSendHintMutation` de la slide. Insister sur `return queryClient.invalidateQueries(...)` : c'est volontaire.

### Slide 15, Mise à jour optimiste : les quatre temps (3 min)

**Intention.** Le schéma doit être compris avant le code de la slide suivante.

**À dire.** "Quatre temps. Un : `onMutate`. On annule les requêtes en cours pour éviter qu'un rafraîchissement n'écrase notre mise à jour, on sauvegarde l'état précédent, et on modifie le cache tout de suite. L'écran est à jour immédiatement. Deux : `mutationFn`, la requête part au serveur pendant que l'utilisateur voit déjà le résultat. Trois : `onError`, si ça échoue, on restaure la sauvegarde. Quatre : `onSettled`, dans tous les cas, succès ou échec, on invalide pour se resynchroniser avec la vérité du serveur."

**Montrer.** Dessiner une flèche de gauche à droite sur le tableau avec les quatre étiquettes. Placer "sauvegarde" sous `onMutate` et "restauration" sous `onError`. La sauvegarde est le fil qui relie les deux : c'est le `context`.

**Demander.** "Quand ne faut-il pas utiliser la mise à jour optimiste ?" (Opérations dont l'échec est fréquent ou dont les effets externes sont difficiles à annuler : paiement, envoi d'un message. FAQ J3 Q8. Ici, marquer une énigme comme résolue réussit presque toujours et s'annule trivialement.)

**À dire (annonce du test).** "Le test Playwright retarde la réponse de deux secondes et exige que la progression change en moins de 500 millisecondes. Seule une vraie mise à jour optimiste le satisfait."

### Slide 16, Mise à jour optimiste : le code (3 min)

**À dire.** "Trois points à lire dans ce code. Un : `cancelQueries`, on évite qu'une requête de rafraîchissement déjà en vol n'écrase notre mise à jour quand elle revient. Deux : on produit un nouvel objet avec le spread, on ne modifie jamais le cache en place. `old.puzzles.find(...).status = 'solved'` ne marcherait pas : la référence ne change pas, React ne voit rien. Trois : ce que retourne `onMutate` devient le `context` d'`onError`, c'est comme ça qu'on récupère la sauvegarde. La version complète avec `onSettled` est dans le corrigé."

**Montrer.** Le bloc de code de la slide. Souligner `{ ...old, puzzles: old.puzzles.map(...) }` avec le curseur.

**Pour Julien.** C'est le moment de le solliciter : "Que se passe-t-il si deux mutations optimistes se chevauchent sur la même clé ?" (Risque de désynchronisation : la seconde sauvegarde un état déjà modifié. Les remèdes : `mutationKey` et `scope`, ou invalider seulement quand la dernière mutation se termine. Hors programme, mais ça fait de lui un bon relecteur.) FAQ J3 Q8.

**Montrer en démo (facultatif, 1 minute).** Si tu as le projet solution ouvert : ouvrir `http://localhost:5173/api/_chaos?rate=1`, résoudre une énigme, regarder la barre passer à 33 % puis revenir à 0 %. Puis `/api/_reset`. Les stagiaires feront la même chose à l'étape 5, la démonstration est seulement un aperçu.

### Slide 17, Rafraîchir automatiquement : le polling (3 min)

**Intention.** Le lien jour 2 vers jour 3. C'est la slide préférée d'Antoine, lui laisser la parole.

**À dire.** "`refetchInterval` interroge le serveur à intervalle régulier, sans `setInterval` à écrire. Mais le serveur renvoie à chaque fois un **nouveau** tableau. Est-ce que toutes les cartes vont re-rendre ? TanStack Query applique un partage structurel : il compare la nouvelle réponse à la précédente et conserve la même référence pour tout ce qui est identique. Les salles qui n'ont pas changé gardent la même référence, et si `RoomCard` est mémoïsé, elles ne re-rendent pas. Mesuré sur Argus, 5 salles, build de production, 13 secondes : 11 à 12 rendus de cartes au total avec `React.memo`, contre 20 sans. Ce que vous avez fait hier n'est pas une optimisation isolée, c'est ce qui rend le polling acceptable."

**Demander.** "Si je retire `React.memo` de `RoomCard`, combien de rendus ?" (20 : 4 rafraîchissements, 5 cartes, chacune re-rend à chaque rafraîchissement. FAQ J3 Q11.) Poser la question avant de montrer le chiffre.

**Pièges.** En `npm run dev`, StrictMode double les compteurs : attendre à peu près le double. Les chiffres de la slide sont ceux du build de production.

**Pour Antoine.** "Si le serveur renvoyait un objet complètement différent à chaque fois, même pour un contenu identique, qu'est-ce qui se passerait ?" (Le partage structurel compare la valeur, pas l'identité des objets reçus : il rend la même référence quand le contenu est identique. Si le contenu change vraiment, la carte concernée re-rend, c'est normal.)

### Slide 18, `queryOptions` : définir une requête une fois (2 min)

**À dire.** "`queryOptions` regroupe la clé et la fonction de lecture dans un seul objet. Il se réutilise partout : `useQuery`, `prefetchQuery`, `getQueryData`. TypeScript infère le type de `data` dans tous ces endroits. Le risque que ça supprime : une clé écrite à la main à trois endroits. Une faute de frappe désynchronise le cache sans aucune erreur. C'est une bonne pratique qu'on adopte dès la mise en place de l'étape 2 du TP."

**Montrer.** Le couple `roomQueryOptions(roomId)` et `useRoomQuery(roomId)`. "Bonus du TP : `prefetchQuery` au survol d'une carte, avec ces mêmes options."

**Si retard.** À réduire à 1 minute, ou à sauter oralement : l'étape 7 du TP l'imposera de toute façon et la fiche de cours §2.9 la couvre.

### Slide 19, Hooks et données pas encore là (2 min)

**Intention.** Le deuxième piège du TP, celui où les groupes perdent le plus de temps (étape 3). Le préparer ici.

**À dire.** "Le piège : `RoomDetail` charge sa salle, donc la salle n'existe pas au premier rendu. Si j'écris `useCountdown(room?.durationSeconds ?? 0)`, le minuteur démarre à zéro, et il y reste, parce que `useCountdown` n'utilise sa valeur initiale qu'au premier rendu. Vous l'avez vu au jour 1. Et si j'essaie de contourner avec un `return` avant le hook, je casse l'ordre des hooks : React vous le dira avec 'Rendered more hooks than during the previous render'. La solution est une structure : `RoomDetail` gère le chargement et l'erreur, puis rend `RoomPanel` avec une salle garantie. Les hooks de `RoomPanel` s'exécutent avec la donnée."

**Demander.** "Pourquoi ne peut-on pas simplement mettre un `if (!room) return null` avant le hook ?" (L'ordre des hooks doit être identique à chaque rendu : jour 1, règles des hooks. FAQ J3 Q13.)

**À dire (transition vers le TP).** "Vous avez tout ce qu'il faut. Le TP est en cinq étapes. Je vous demande une seule chose avant de commencer : après chaque étape, lancez `npm run e2e -- e2e/tp8.spec.ts`. Vous devez voir un test passer au vert à chaque palier."

---

## 10h15 à 10h30 : Pause

**Pendant la pause** (5 minutes de ton temps) :

1. Vérifier que le starter du créneau (`argus-starter-jour3-modules.zip`) est prêt à partager.
2. Vérifier que chaque poste affiche bien `/api/rooms` et que les tests e2e du TP8 sont à 3 rouges, 1 vert.
3. Préparer pour toi la zone de démonstration : `http://localhost:5173/api/_chaos?rate=1` dans un onglet, `/api/_reset` dans un autre.

---

## 10h30 à 12h30 : TP8, TanStack Query sur Argus (2 h)

### Slide 20, Consigne

**Lancement (3 min).** "L'état local et le simulateur laissent la place à l'API : lecture, polling, détail, indice, mise à jour optimiste. Cinq étapes. Étape 0, brancher le client, dix minutes. Étape 1, la liste des salles avec chargement et erreur. Étape 2, le polling. Étape 3, le détail d'une salle, c'est l'étape piège avec les hooks. Étape 4, envoyer un indice. Étape 5, la mise à jour optimiste, avec le mode chaos pour tester le retour arrière. Le critère d'acceptation, c'est `npm run e2e -- e2e/tp8.spec.ts` : au départ trois tests rouges, un vert. À la fin, quatre verts. Le test vert est trompeur, je vous expliquerai pourquoi à l'étape 5. Aide : la fiche de cours, §2.1 à §2.10."

**Déroulé et repères.** Le total des étapes est de 115 minutes. Le débrief se prend sur la marge.

| Repère | Étape | Ce qu'on doit voir | Action formateur |
|---|---|---|---|
| 10h40 | Étape 0 terminée | `QueryClientProvider` en place, application qui démarre | Poser la question : "où est créé le client et pourquoi ?" |
| 11h05 | Étape 1 terminée | "Chargement des salles…" visible puis la console. Test de chargement vert | Vérifier le test de `res.ok` (voir ci-dessous). Faire tester l'état d'erreur |
| 11h15 | Étape 2 terminée | Polling toutes les 3 s, `queryOptions`, simulateur supprimé | Faire observer les compteurs `Render RoomCard` |
| 11h40 | Étape 3 terminée | Détail chargé par `roomId`, minuteur correct, `usePuzzles` supprimé | Étape où le temps file : être près de chacun |
| 12h00 | Étape 4 terminée | Indice dans le fil et compteur de carte à jour. Test d'indice vert | Vérifier la clé invalidée |
| 12h25 | Étape 5 terminée | Progression instantanée, retour arrière en mode chaos, 4 tests verts | Faire tester `_chaos` puis `_reset` |
| 12h25-12h30 | Débrief court | | Voir ci-dessous |

**Posture.** Avec trois stagiaires, tu peux suivre chaque poste. Alterner : ne pas rester plus de 5 minutes sur le même. Les questions de relance : "qu'est-ce qui te dit que ça marche ?", "que se passe-t-il si le serveur répond 500 ?", "lequel de tes composants dépend de cette donnée ?".

### Ce qu'il faut surveiller, étape par étape

**Étape 0 (10 min).** Rien de difficile. Vérifier que le `QueryClient` est au niveau du module dans `main.tsx` (FAQ J3 Q15).

**Étape 1 (25 min). Le piège : `res.ok`.**

- Le symptôme d'un `request` sans `res.ok` : l'état d'erreur ne s'affiche jamais, et si on change l'URL en `/api/rooms/inconnu` (404 en JSON), l'interface casse plus loin sans état d'erreur.
- Faire **vérifier** : changer temporairement l'URL, constater avec le test de `res.ok` que le message d'erreur et le bouton "Réessayer" s'affichent. Les stagiaires attendent quelques secondes : c'est le retry par défaut (3 tentatives).
- À dire au passage : `retry: false` dans le `QueryClient`, le temps des tests.
- `App.tsx` : `role="status"` pour le chargement, `role="alert"` pour l'erreur. Le test e2e les cherche par rôle.
- Suppression de `useSensorSimulator` : certains stagiaires hésitent à la supprimer. "Il est remplacé par le serveur : le faux capteur a été déplacé côté API."

**Étape 2 (10 min).**

- `refetchInterval: 3000` dans `queryOptions`. Surveiller ceux qui tentent un `setInterval` : le renvoyer à la slide 17.
- `queryOptions` : vérifier que la clé n'est écrite qu'à un endroit.
- **Question 8 du TP** (compteurs `Render RoomCard`) : laisser chacun la traiter, puis la reprendre au débrief. Attendu : 11 à 12 rendus avec `React.memo`, 20 sans, en production. En développement, environ le double.

**Étape 3 (25 min). Le piège : la structure des composants.**

- `Console` ne reçoit plus un `selectedRoom` mais l'identifiant. `RoomDetail` reçoit `roomId` et charge lui-même.
- Les stagiaires qui écrivent `useCountdown(room?.durationSeconds ?? 0)` voient le minuteur bloqué à 0:00. C'est **le** bug de l'étape. Ne pas donner la solution : "qu'est-ce que le hook fait de sa valeur initiale ?" (renvoyer au jour 1 : une seule fois, au premier rendu).
- Ceux qui placent un `return` avant le hook : erreur "Rendered more hooks than during the previous render". Poser la question : "pourquoi React a-t-il besoin du même ordre à chaque rendu ?".
- **La structure attendue** : `RoomDetail` (chargement, erreur) puis `RoomPanel` (tous les hooks). C'est le schéma de la slide 19.
- `key={selectedRoomId}` sur `RoomDetail` : conservé du jour 1, pour réinitialiser le composant à chaque changement de salle.
- Supprimer `usePuzzles` et son test : certains stagiaires conservent le hook et le synchronisent avec un `useEffect` qui copie les données de la requête dans un state. C'est précisément l'anti-pattern du cours §1.3 : deux sources de vérité. Leur faire supprimer le hook. Les tests Vitest passent de 10 à 8.
- `progress` est une valeur dérivée : ne pas la stocker dans un state. Le test `puzzles.length === 0 ? 0 : ...` évite un `NaN`.

**Étape 4 (20 min).**

- La clé invalidée est `["rooms"]`, pas `["rooms", roomId]`. L'erreur classique : n'invalider que le détail, le compteur de la carte attend alors jusqu'à 3 secondes. Pour le faire voir : faire invalider `["rooms", roomId]` seul, observer, puis corriger.
- `return queryClient.invalidateQueries(...)` dans `onSuccess` pour que la mutation reste en attente jusqu'au rafraîchissement.
- Message d'erreur "L'indice n'a pas pu être envoyé." sur `sendHint.isError`.
- Le mode chaos peut être resté actif d'un test précédent : réflexe `/api/_reset`.

**Étape 5 (25 min). Le piège : le test vert trompeur.**

- Le test de mise à jour optimiste est **déjà vert** au départ parce que l'état local est instantané. À la fin du TP, après avoir remplacé l'état local par l'API, il doit **rester** vert. Si un stagiaire a une mutation sans mise à jour optimiste, ce test devient rouge : bonne nouvelle, c'est le filet de sécurité.
- Les quatre temps : `onMutate` (annuler, sauvegarder, modifier), `onError` (restaurer), `onSettled` (invalider). `onSuccess` n'est pas nécessaire.
- Pièges fréquents : oublier `cancelQueries` (la progression clignote de temps en temps), muter le cache en place au lieu de produire un nouvel objet, oublier le `res.ok` (alors `onError` n'est jamais appelé).
- Vérification avec le mode chaos :
  1. Ouvrir `http://localhost:5173/api/_chaos?rate=1`.
  2. Résoudre une énigme : la progression passe à 33 % tout de suite, puis revient à 0 % environ 300 à 700 ms plus tard, avec le message "la modification a été annulée".
  3. Ouvrir `/api/_reset`.

**Bruit à connaître.** En exécutant Playwright, le terminal peut afficher `[argus-mock-api] Error: aborted ... ECONNRESET` : c'est le navigateur qui ferme des requêtes en cours à la fin d'un test. Sans conséquence, ne pas laisser un stagiaire y passer du temps.

### Défis pour ceux qui finissent tôt

- **Julien** : écrire `select` pour dériver `solvedCount` sans re-rendre quand autre chose change ; ou expliquer par écrit pourquoi `onSettled` invalide plutôt que `onSuccess` (un paragraphe, à relire en review).
- **Jordan** : écrire un test Vitest pour `useSendHintMutation` avec un `QueryClientProvider` de test (client dédié, `retry: false`). C'est utile pour son objectif testing, Non préparé : à tenter en autonomie.
- **Antoine** : bonus 18 et 19 de la fiche (`staleTime` pour que le passage d'une salle à l'autre ne recharge pas, `prefetchQuery` au survol). Comparer avec `staleTime: 0` et `staleTime: 30_000` : repasser sur une salle déjà ouverte ne déclenche plus d'état de chargement.

### Débrief (5 à 10 min selon l'avance, 12h20 ou 12h25)

Poser ces quatre questions, une à la fois :

1. "Qu'est-ce qui a **disparu** de votre code ?" (Le simulateur, le `useState` des salles, `usePuzzles`, les `console.log`.) Compter ensemble les lignes supprimées contre les lignes ajoutées : la plupart du temps, il y en a moins qu'avant.
2. "Qu'est-ce que TanStack Query **ne** remplace **pas** ?" (`GameSessionContext` : la salle sélectionnée est du state client.)
3. "Quand n'utiliseriez-vous **pas** la mise à jour optimiste ?" (Échec fréquent, effet externe irréversible : paiement, envoi d'un message.)
4. "Quel chiffre retenez-vous ?" (11 à 12 rendus contre 20, ou les 4 tests verts.)

Si le temps manque, garder uniquement les questions 2 et 3, qui sont les deux idées structurantes. Les deux autres peuvent se poser pendant un débrief de l'après-midi.

**Annonce.** "Cet après-midi, 13h30, on traite le créneau choisi. Pendant le déjeuner, si l'un de vous veut que je prépare un point précis, dites-le moi."

---

## 12h30 à 13h30 : Déjeuner

**Pendant la pause** : décompresser `argus-starter-jour3-expert.zip`, `npm install`, `npm run test:run` (8 verts) puis `npm run test:defis -- --run` (10 rouges : normal). Préparer dans un fichier texte les liens des pages animées et les zips à coller dans le chat de la visio (liste dans la section de 13h30).

---

## 13h30 à 16h30 : Après-midi expert (refondu le 16 décembre)

**Pourquoi.** Les cours sont à distance et les stagiaires n'ont pas de dépôt partagé : la relecture croisée de 15h30 n'est pas possible. Tout l'après-midi sert à pousser les quatre sujets choisis au niveau expert.

**Principe : vous parlez peu.** Les slides sont courtes, les pages animées se parcourent seules (envoyez le lien dans le chat de la visio), les défis sont **vérifiés par des tests fournis** (rouges au départ, verts quand c'est fini), et chaque débrief commence par « qui partage son écran ? ». Les phrases « À dire » ci-dessous sont le minimum : deux ou trois phrases par slide.

**Fichiers et liens à envoyer dans le chat.**

| Heure | À envoyer |
|---|---|
| 13h30 | `argus-starter-jour3-expert.zip`, la fiche des défis experts, la fiche TP du créneau |
| 13h35 | lien « Formulaires pas à pas » |
| 14h15 | lien « I18n pas à pas » |
| 14h35 | `argus-defi-i18n.zip` |
| 15h10 | lien « Hooks pas à pas » (et « Conventions pas à pas », à lire après la formation) |
| 15h50 | lien « L'IA dans la boucle » |

Les corrigés (`argus-corrige-defis-experts.zip`, `argus-corrige-defi-i18n.zip`) restent pour vous : vous pouvez projeter un corrigé au débrief si personne n'a fini.

**Minutage.**

| Heure | À l'écran | Durée |
|---|---|---|
| 13h30 | Slides 21 et 22 | 5 min |
| 13h35 | Page « Formulaires pas à pas » (chacun seul), puis slide 27 | 5 min |
| 13h40 | Slide 28, **TP9** (slides 24 à 26 en antisèche) | 15 min |
| 13h55 | Slides 29 et 30, **défi 1** | 15 min |
| 14h10 | Débrief formulaires (TP9 et défi 1) | 5 min |
| 14h15 | Slide 31, page « I18n pas à pas » | 5 min |
| 14h20 | Slide 35, **TP10** (slides 32 à 34 en antisèche) | 15 min |
| 14h35 | Slides 36 et 37, **défi 2** | 15 min |
| 14h50 | Débrief i18n | 5 min |
| 14h55 | Pause | 15 min |
| 15h10 | Page « Hooks pas à pas » (chacun seul), puis slides 38 à 42 | 10 min |
| 15h20 | Slide 43, **défi 3** | 20 min |
| 15h40 | Débrief hooks | 10 min |
| 15h50 | Slides 44 à 46 | 5 min |
| 15h55 | Slide 47, **défi 4** | 25 min |
| 16h20 | Débrief IA : chacun partage son tableau | 10 min |
| 16h30 | Slide 48, bilan | |

**Si vous êtes fatigué.** Pour les slides de contenu, envoyez le lien de la page animée et laissez 5 minutes de lecture : vous ne présentez que les slides de défi. Pour un débrief, faites projeter un corrigé et posez seulement la première question.

**Si le temps manque.** Les « pour aller plus loin » de la fiche passent en travail après la formation. Le défi 2 peut se limiter à la partie 1 (l'anglais à la demande).

### Slide 21, l'après-midi (20 s)

**À dire.** "Cet après-midi : les quatre sujets que vous avez choisis, poussés jusqu'au niveau expert. Peu de théorie, beaucoup de pratique, et des défis vérifiés par des tests."

### Slide 22, Le programme de l'après-midi (2 min)

**À dire.** "Chaque bloc suit le même rythme : une page animée ou quelques slides, un TP ou un défi, puis un débrief où l'un de vous partage son écran. Les défis sont dans `src/expert`, avec leurs tests : rouges au départ, verts quand c'est fini. La commande : `npm run test:defis`."

**Faire.** Envoyer le starter expert et la fiche des défis. Faire lancer `npm install`, puis `npm run test:run` : 8 tests verts.

### 13h35, page « Formulaires pas à pas » (5 min, chacun seul)

**Faire.** Envoyer le lien. Les étapes 0 à 9 se parcourent en 4 minutes. Rien à dire : répondre aux questions.

### Slides 23 à 26 (antisèche, pas de présentation)

À laisser affichées pendant le TP9 selon la bibliothèque choisie : 24 (schéma), 25 (react-hook-form), 26 (TanStack Form). Une phrase si quelqu'un bloque :

- Slide 23 : "Contrôlé, un rendu par frappe ; non contrôlé, la valeur reste dans le DOM."
- Slide 24 : "`.trim()` transforme la valeur, et `path` range l'erreur sous le bon champ."
- Slide 25 : "`mutateAsync`, pas `mutate` : sinon le formulaire se vide même si le serveur refuse."
- Slide 26 : "TanStack Form valide sans transformer : on reparse dans `onSubmit`."

### Slide 27, react-hook-form ou TanStack Form (1 min)

**À dire.** "Choisissez votre bibliothèque. Le schéma est le même, les tests aussi. Il me faut au moins une personne sur chacune." Proposer TanStack Form à Julien.

### Slide 28, TP9 (13h40, 15 min)

**À dire.** "Quinze minutes : le schéma, le formulaire, l'erreur serveur. Le débrief croisé se fera avec celui du défi."

**Piège à surveiller.** `mutate` au lieu de `mutateAsync` dans `RoomDetail`.

### Slide 29, Un tableau de champs (1 min, 13h55)

**À dire.** "Le défi : jusqu'à trois indices programmés. La difficulté : une règle entre deux lignes. Elle va sur le tableau, avec `superRefine`, et `path` range l'erreur sous la bonne ligne."

### Slide 30, Défi 1 (15 min)

**À dire.** "Les tests disent ce qui est attendu : lisez-les d'abord. Les indices sont dans la fiche, dans l'ordre."

### 14h10, débrief formulaires (5 min)

**Demander.** "Qui partage son écran ?" Puis, au choix :

- "Que reçoit `onSubmit` avec react-hook-form ? Et avec TanStack Form ?" (La sortie du schéma ; les valeurs brutes, à reparser.)
- "Pourquoi la règle des délais va-t-elle sur le tableau ?" (Une ligne ne connaît pas sa voisine.)
- "Sans `valueAsNumber` ?" (Le délai arrive en chaîne, zod le refuse.)

**Réponse à connaître.** Avec react-hook-form, le test de suppression passe même avec `key={index}` : la bibliothèque resynchronise ses champs (vérifié). `field.id` reste ce que demande la documentation, et devient indispensable dès qu'une ligne a un state local.

### Slide 31, Internationaliser sans framework (1 min, 14h15)

**À dire.** "i18next n'a rien à voir avec Next.js : c'est une bibliothèque indépendante. On traduit l'interface, pas les données du serveur. Je vous envoie la page animée : cinq minutes chacun."

### Slides 32 à 34 (antisèche pendant le TP10)

- Slide 32 : "La configuration doit aussi être importée dans le setup des tests."
- Slide 33 : "En français, 0 est au singulier : « 0 événement »."
- Slide 34 : "Une phrase entière par clé, jamais deux traductions collées."

### Slide 35, TP10 (14h20, 15 min)

**À dire.** "Quinze minutes : configuration, composants traduits, pluriels. Un test va casser : c'est prévu."

### Slide 36, Charger une langue à la demande (1 min, 14h35)

**À dire.** "Le défi : ne charger l'anglais que quand on en a besoin. Un `import()` dynamique devient un fichier séparé au build. Et une date relative, « il y a 2 minutes », sans clé de traduction : `Intl` le fait."

**Faire.** Envoyer `argus-defi-i18n.zip` (le corrigé du TP10 avec les tests du défi) à ceux qui préfèrent repartir de là.

### Slide 37, Défi 2 (15 min)

**À dire.** "Quatre tests rouges, deux verts qui vérifient que la bascule marche toujours. Deux tests du TP10 vont casser : adaptez-les."

### 14h50, débrief i18n (5 min)

**Demander.** "Qui partage son build ?" Faire voir le fichier `en-….js` (1 kB dans le corrigé ; le bundle principal passe de 296 à 295 kB).

**Question.** "Le gain vaut-il la complexité ici ?" (Pas pour 1 kB. Il compte avec de nombreuses langues ou de gros fichiers de traduction.)

### 14h55, pause (15 min)

### 15h10, page « Hooks pas à pas » (5 min, chacun seul)

**Faire.** Envoyer le lien. La page montre, pour chacun des cinq hooks mal choisis du défi 3, le symptôme à l'écran puis la correction. Le défi devient faisable en 20 minutes après cette lecture.

### Slides 38 et 39, conventions (1 min en tout)

**À dire.** "Ce qu'un outil peut vérifier, on le lui confie. Attention à `exhaustive-deps` : oxlint l'active par défaut, mais en avertissement, et un avertissement, personne ne le lit. Les six défauts de la slide 39 sont détaillés dans la page « Conventions pas à pas », à lire après la formation."

### Slide 40, Quel hook pour quel besoin ? (2 min)

**À dire.** "On part du besoin, pas du hook. Lisez de haut en bas : la première ligne qui correspond donne le hook. `useEffect` est en dernier : c'est le dernier recours."

### Slide 41, Trois confusions fréquentes (1 min)

**À dire.** "Trois questions que vous m'avez posées pendant ces trois jours. La plus utile : on mémoïse ce qu'on transmet."

**Pour Julien.** Sa variante `useCallback` du jour 2 est le problème 5 du défi.

### Slide 42, Organiser, concevoir, durcir (20 s)

**À dire.** "Le reste est dans les fiches 72 à 78."

### Slide 43, Défi 3 (15h20, 20 min)

**À dire.** "Un test à la fois. Lisez son nom, trouvez la ligne, corrigez, passez au suivant."

### 15h40, débrief hooks (10 min)

**Demander.** "Qui partage son écran ?" Faire passer les cinq corrections, une par une.

**Questions.**

- "Lesquels se voient à l'écran ?" (Le titre de l'onglet, le nom, le compteur. Le commit en trop et les calculs en trop ne se voient qu'en mesurant.)
- "Lesquels un outil aurait-il trouvés ?" (Un seul : la dépendance oubliée, en avertissement. Vérifié avec oxlint.)

**Transition.** "Vous connaissez maintenant les cinq réponses. Dans le dernier défi, c'est vous qui notez une IA."

### Slides 44 à 46, IA (5 min, 15h50)

- Slide 44 : "Trois réflexes : dire à l'assistant ce qu'il ne voit pas, lui donner une vérification, lui demander des preuves."
- Slide 45 : "Une consigne, il peut la juger non applicable. Un hook ou une règle `deny`, il ne peut pas les contourner."
- Slide 46 : "Histoire vraie : notre propre corrigé, écrit avec l'aide d'une IA, testait `isError` avant la donnée. Tous les tests étaient verts. Dix secondes de panne réseau effaçaient l'écran de la salle. C'est un test de panne qui l'a trouvé."

### Slide 47, Défi 4 (15h55, 25 min)

**À dire.** "Vous connaissez les cinq problèmes de ce fichier : notez un relecteur IA, comme on évalue un modèle. Trois versions, un tableau : vrais problèmes trouvés, fausses alertes, remarques de style."

**Répartition.** Julien (qui veut challenger les LLM) fait la version 3 avec Claude Code s'il y a accès. Sans Claude Code, la version 3 se fait par allers-retours à la main.

**Ne pas annoncer de score attendu** : il dépend de l'assistant et de la consigne. Ce qui compte, c'est l'écart entre les versions.

### 16h20, débrief IA (10 min)

**Demander.** Chacun partage son tableau, une minute chacun.

**Questions.**

- "La version qui trouve le plus de problèmes est-elle celle qui fait le moins de fausses alertes ?"
- "Qu'est-ce qui a le plus changé le résultat : la consigne, ou la vérification automatique ?"

**Conclure.** "L'outil propose, la vérification décide. Et celui qui fusionne reste responsable du code."

---

## 16h30 à 17h00 : Synthèse, bilan, certificat (30 min)

### Slide 48, Bilan des trois jours (10 min)

**À dire.** "Trois jours, trois niveaux. Les concepts : hooks, Context, refs, réconciliation. Le modèle mental de React. Les pratiques : mesurer, mémoïser avec discernement, découper le code, tester. Et l'écosystème : séparer le state client du state serveur, TanStack Query pour le second. Argus est maintenant mesuré, testé, découpé et branché à une API : le fil rouge complet. La phrase à retenir de la formation : on ne devine pas, on mesure. Et quand on lit un code généré par une IA, on pose toujours la même question : qu'est-ce qui rend ce code correct, et qu'est-ce qui le casserait ?"

**Demander.** Tour de table, deux questions :

1. "Le chiffre ou la règle que vous retenez des trois jours ?" (Attendus : 6, 6, 6, 6, 6 puis 10 ; 617 vers 202 ; 11 à 12 contre 20 ; "memo ne sert à rien avec un callback inline".)
2. "Une chose que vous allez changer dans votre code demain ?" Noter les réponses : elles servent de preuve de transfert pour le bilan.

### Questions et retours (10 min)

Reprendre les questions notées pendant les trois jours (le jour 1 les a collectées, le jour 2 aussi). Dans l'ordre : questions qui concernent tout le groupe d'abord, cas particuliers ensuite.

**Pour Julien.** "Qu'est-ce qui te permet maintenant de challenger du code généré ?" Le laisser formuler les critères : références stables, dépendances, `res.ok`, ordre des hooks. C'est le bon moment pour lui donner de l'assurance.

### Évaluation et certificat (7 min)

- Évaluation à chaud : faire remplir le formulaire de ta structure (Human Coders) selon ta procédure habituelle. Laisser 5 minutes, en silence.
- Certificat de réussite : à remettre selon ta procédure habituelle. Les trois stagiaires ont passé le critère d'acceptation (tests e2e et vérifications) si leurs `npm run e2e` sont verts : c'est une trace objective du TP8.
- Fournir la suite : le dépôt du projet, les fiches de cours, les ressources de référence. Donner un chemin concret pour continuer : reprendre chez eux un sujet du créneau à la carte qu'ils n'ont pas eu le temps de finir, ou implémenter une fonctionnalité d'Argus de leur choix en appliquant la grille de relecture.

### Clôture (3 min)

**À dire.** "Merci à tous les trois. Vous avez fait une chose rare : vous avez mesuré avant de corriger, trois jours de suite. C'est ce qui sépare une intuition d'une compétence. Je reste disponible pour vos questions, mes coordonnées sont sur la fiche. Bonne continuation."

**Après le départ (15 min pour toi).** Noter : ce qui a bien marché, ce qui a pris trop de temps, les questions auxquelles tu n'as pas su répondre (à ajouter à la FAQ), le déroulé du créneau à la carte et ce qu'il faudrait ajuster.

---

## Annexe : réponses éclair aux questions fréquentes du jour 3

| Question | Réponse en une phrase | Renvoi |
|---|---|---|
| Pourquoi pas un seul Context global ? | Tout consommateur re-rend quand la `value` change, quelle que soit la portion lue | FAQ J3 Q1 |
| Filtre de recherche sur une liste d'API : client ou serveur ? | Le texte est client, le résultat est serveur, le filtre entre dans la clé | FAQ J3 Q2 |
| TanStack Query remplace-t-il Zustand ? | Non, ce sont deux outils complémentaires | FAQ J3 Q3 |
| `isPending` ou `isLoading` ? | `isPending` : pas de données. `isLoading` : `isPending` et `isFetching` | FAQ J3 Q4 |
| Pourquoi un tableau pour la clé ? | Pour invalider par préfixe, à différents niveaux | FAQ J3 Q5 |
| `staleTime` vs `gcTime` ? | Date de péremption contre durée de stockage | FAQ J3 Q6 |
| Invalider ou insérer la réponse ? | Invalider : une seule source de vérité, le serveur | FAQ J3 Q7 |
| L'optimiste, pour toutes les mutations ? | Non, seulement quand l'échec est rare et l'annulation triviale | FAQ J3 Q8 |
| Marche-t-il avec une API mock ? | Oui, il ne voit que la promesse | FAQ J3 Q9 |
| `isError` reste faux sur une erreur 500 ? | `fetch` ne rejette pas : tester `res.ok` | FAQ J3 Q10 |
| Le polling re-rend tout ? | Non : partage structurel, et `React.memo` fait le reste | FAQ J3 Q11 |
| Quelle clé invalider après un indice ? | `["rooms"]` : liste et détails | FAQ J3 Q12 |
| Minuteur bloqué à 0:00 ? | Séparer chargement et affichage en deux composants | FAQ J3 Q13 |
| Comment vérifier le retour arrière ? | `/api/_chaos?rate=1`, puis `/api/_reset` | FAQ J3 Q14 |
| Où créer le `QueryClient` ? | Hors de tout composant, ou dans `useState(() => new QueryClient())` | FAQ J3 Q15 |
| "Ça ne marche plus" après un test ? | `/api/_reset`, le mode chaos est peut-être resté actif | Corrections TP8 |
