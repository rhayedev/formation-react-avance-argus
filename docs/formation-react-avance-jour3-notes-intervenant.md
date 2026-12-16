# Formation React Avancé : Jour 3
## Notes d'intervenant (présentation `formation-react-avance-jour3.pptx`, 44 slides)

Document réservé au formateur. Il accompagne la présentation du jour 3 slide par slide et couvre aussi le TP8, le créneau à la carte, la finalisation du fil rouge et le bilan, pour tenir le minutage de la grille horaire.

**Comment l'utiliser.** Chaque slide a un budget de temps. Les textes **À dire** sont rédigés à l'oral, au "vous", à paraphraser. Les autres rubriques sont des consignes pour toi : **Montrer** (démo en direct), **Demander** (question au groupe, avec la réponse attendue), **Pièges** (avec renvoi à la FAQ formateur du jour 3, notée FAQ J3 Qn), **Si retard / Si avance**.

Les budgets incluent questions et démos : compter environ 90 à 110 mots dits par minute.

**Particularité du jour 3.** Seulement 1 heure de théorie sur 7 h 45 de présence. Le jour est presque entièrement pratique : TP8 (2 h), créneau à la carte (1 h 45), finalisation et code reviews (1 h). Les sujets du créneau ont été choisis par le groupe la veille (formulaires, i18n, IA, conventions) et sont entièrement préparés : voir le guide formateur du créneau.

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
| 13h30-15h15 | 1 h 45 | **Créneau à la carte** : formulaires, i18n, IA, conventions | 21 à 43 | Slide 29 à 14h05, 34 à 14h35, 38 à 15h00 |
| 15h15-15h30 | 15 min | Pause | | |
| 15h30-16h30 | 1 h | Finalisation du fil rouge, code reviews croisées | | |
| 16h30-17h00 | 30 min | Synthèse, bilan, certificat | 41 | |

**Règle d'or du jour** : la théorie de 9h45 est la plus dense (12 slides en 30 minutes). Si elle déborde, couper dans les slides 11, 12 et 18, jamais dans les slides 10 (`res.ok`), 15 et 16 (mise à jour optimiste) et 19 (hooks et données absentes), qui sont les pièges directs du TP.

---

## Avant 9h00 : check-list

- [ ] Starter du jour 3 prêt : `unzip argus-starter-jour3-tp8.zip`, `npm install`, `npm run dev`, puis `http://localhost:5173/` affiche la console avec les salles **locales** (celles du jour 2). `http://localhost:5173/api/rooms` répond en JSON après 300 à 700 ms.
- [ ] `npm run e2e -- e2e/tp8.spec.ts` donne **3 tests rouges et 1 vert** sur le starter. C'est l'état attendu.
- [ ] Tu sais réinitialiser l'API : `http://localhost:5173/api/_reset` (données et taux d'échec remis à zéro). Premier réflexe quand un stagiaire dit "ça ne marche plus".
- [ ] Solution complète dans un dossier à part, `npm install` fait, `npm run dev` fonctionnel. Pour les démos des slides 15 à 17, tu veux pouvoir montrer le résultat sans écrire le code en direct.
- [ ] `npx playwright install chromium` fait chez chacun (normalement depuis le jour 2).
- [ ] TanStack Query Devtools : non installé dans le starter. Ne pas le promettre. Si tu veux le montrer, `npm i @tanstack/react-query-devtools` sur ta machine seulement, hors du temps de formation.
- [ ] Papier ou tableau blanc : rotation des code reviews, grille de relecture.
- [ ] Les quatre pages animées du créneau ouvertes dans des onglets, et `argus-starter-jour3-modules.zip` prêt à partager.

---

## 9h00 à 9h15 : Objectifs du jour (15 min)

### Slide 1, Couverture (1 min)

**À dire.** "Dernier jour. Hier, on a rendu la console rapide, légère et testée. Aujourd'hui elle va parler à une vraie API : les salles ne seront plus générées sur place, elles viendront d'un serveur. C'est là que la gestion de l'état devient un vrai sujet."

### Rappel et état des lieux (6 min)

**Demander** (tour de table, une réponse chacun) :

1. "Qu'est-ce que vous avez retenu d'hier qui change votre façon de coder ?" (Réponses attendues : mesurer avant d'optimiser, `memo` ne sert à rien avec un callback inline, `lazy` au niveau du module, une seconde par `act`.)
2. "Quelque chose qui n'est pas clair et qu'on pourrait reprendre en passant ?" Noter, y revenir pendant la finalisation de 15h30.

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

**Pour Julien.** "Tu l'utilises déjà. Quel point t'a surpris à l'usage ?" Une réponse d'expérience vaut mieux que du contenu de slide. Si elle mène à des sujets avancés (SSR, hydratation), les noter pour la finalisation de 15h30.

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

Si le temps manque, garder uniquement les questions 2 et 3, qui sont les deux idées structurantes. Les deux autres peuvent se poser pendant la revue de code de 15h30.

**Annonce.** "Cet après-midi, 13h30, on traite le créneau choisi. Pendant le déjeuner, si l'un de vous veut que je prépare un point précis, dites-le moi."

---

## 12h30 à 13h30 : Déjeuner

**Pendant la pause** : décompresser `argus-starter-jour3-modules.zip`, `npm install`, `npm run dev`, vérifier que tout démarre. Ouvrir les quatre pages animées dans des onglets (liens dans le guide formateur du créneau).

---

## 13h30 à 15h15 : Créneau à la carte (1 h 45)

Le groupe a choisi quatre sujets : formulaires, internationalisation, IA appliquée à React, conventions et bonnes pratiques. Le déroulé minuté, les corrigés et les chiffres vérifiés sont dans **`formation-react-avance-jour3-modules-guide-formateur.md`** ; la fiche stagiaires est `formation-react-avance-jour3-modules-fiches-tp.md`.

| Horaire | Sujet | Slides | Page animée à projeter d'abord |
|---|---|---|---|
| 13h30-13h33 | Annonce du créneau | 21 à 22 | |
| 13h33-14h05 | Formulaires, **TP9** (react-hook-form ou TanStack Form, au choix) | 23 à 28 | Formulaires pas à pas |
| 14h05-14h35 | Internationalisation, **TP10** | 29 à 33 | I18n pas à pas |
| 14h35-15h00 | IA appliquée à React, **TP11** | 34 à 37 | L'IA dans la boucle |
| 15h00-15h15 | Conventions et bonnes pratiques, quel hook pour quel besoin | 38 à 43 | Conventions pas à pas (deux parties) |

**Principe du créneau.** Chaque sujet suit le même rythme : la page animée explique (5 minutes), la slide de TP lance la pratique, et les slides de contenu restent affichées pendant le TP comme antisèche, puis servent au débrief. On ne les « présente » donc pas une à une : on les affiche quand la question arrive. Les notes ci-dessous disent, pour chacune, quand l'afficher et quoi en dire. Les slides de code reprennent le corrigé vérifié.

**Minutage détaillé.**

| Heure | Ce qui est à l'écran | Durée |
|---|---|---|
| 13h30 | Slides 21 et 22 | 3 min |
| 13h33 | Page « Formulaires pas à pas », étapes 0 à 9 | 5 min |
| 13h38 | Slide 27 : le choix de la bibliothèque | 2 min |
| 13h40 | Slide 28, **TP9** ; en fond pendant le TP : slide 24, puis 25 ou 26 | 22 min |
| 14h02 | Slide 27 : débrief croisé | 3 min |
| 14h05 | Slide 29, puis page « I18n pas à pas » | 5 min |
| 14h10 | Slide 33, **TP10** ; en fond : slide 30, puis 31 et 32 | 25 min |
| 14h35 | Slide 34, puis page « L'IA dans la boucle », étapes 0 à 4 | 5 min |
| 14h40 | Slide 35 (1 min), puis slide 37, **TP11**, exercices A et B | 15 min |
| 14h55 | Slide 36 : débrief de l'exercice B | 5 min |
| 15h00 | Page « Conventions pas à pas », partie 1, puis slide 38 | 4 min |
| 15h04 | Page, partie 2 ; slide 39 en récapitulatif rapide | 4 min |
| 15h08 | Slides 40 et 41 : quel hook pour quel besoin | 4 min |
| 15h12 | Slides 42 et 43 | 3 min |

**Avant 13h30.** Starter installé sur les trois postes (`npm install`, puis `npm run test:run` : 8 tests verts). Les quatre pages animées ouvertes dans des onglets. `/api/_chaos?rate=0` vérifié. Le deck ouvert sur la slide 21.

### Slide 21, Section 3 : créneau à la carte (30 s)

**À dire.** "Cet après-midi, c'est vous qui avez choisi le programme : formulaires, internationalisation, IA, conventions. Quatre sujets en 1 h 45, donc un rythme différent de ce matin : peu de slides, beaucoup de pratique, et une page animée pour ouvrir chaque sujet."

### Slide 22, Le programme du créneau (2 min 30)

**Faire.** Si le starter n'est pas installé, faire lancer `npm install` puis `npm run test:run` pendant que vous parlez.

**À dire.** "Un starter commun : la fin du TP8, avec deux différences. Les bibliothèques des quatre sujets sont déjà installées. Et `RoomDetail` teste `!room` au lieu de `isError` : on verra vers 14h55 pourquoi ce détail vaut une histoire. Les TP9 et TP10 sont indépendants : faites un commit entre les deux."

**Pièges.** Un stagiaire qui continue sur son propre projet : la commande d'installation est dans la fiche TP. Il n'a pas le correctif `!room`, sans effet sur le TP9.

### 13h33, page animée « Formulaires pas à pas » (5 min)

**Faire.** Avancer à la flèche droite et commenter l'animation, sans lire les textes. Étapes 1 et 2, les rendus : 1 min, c'est le TP5 qui revient. Étapes 3 à 7, le trajet d'une soumission : 2 min. Étapes 8 et 9, TanStack Form : 1 min 30. L'étape 10 (« À retenir ») attend le débrief.

**À dire (étape 2).** "Avec `register`, zéro rendu du formulaire pendant la frappe. Seul le compteur suit, parce qu'il est isolé dans un petit composant avec `useWatch`."

**À dire (étape 8).** "TanStack Form fait le choix inverse : des champs contrôlés. Et pourtant, mesuré sur le corrigé : 8 frappes, 0 rendu du formulaire, 8 rendus du seul champ. Chaque `form.Field` s'abonne à son propre champ."

**À dire (étape 9).** "Gardez cette étape en tête : c'est la question du débrief. TanStack Form valide, mais ne transforme pas."

### Slide 23, Formulaires : contrôlé ou non contrôlé

**Quand.** Pas en projection séparée : la page animée l'a déjà montré (étapes 1 et 2). À afficher si une question porte sur les rendus, ou pendant l'étape 2 du TP pour ceux qui sont sur react-hook-form.

**À dire.** "Contrôlé : la valeur dans un state, un rendu par frappe. Non contrôlé : la valeur dans le DOM, aucun rendu. Ce qui doit suivre la frappe, on l'isole dans un enfant."

**Pour Antoine.** "Pourquoi `watch("message")` dans `HintForm` ferait-il tout re-rendre ?" (`watch` abonne le composant qui l'appelle : tout le formulaire re-rend à chaque frappe. `useWatch` dans un enfant n'abonne que l'enfant. Même raisonnement que le palier 3 du TP5.)

**Pièges.** Contrôlé ne veut pas dire « mauvais » : pour un champ isolé, c'est le plus simple. TanStack Form est contrôlé et reste fin grâce aux abonnements par champ.

### Slide 24, Les règles dans un schéma zod

**Quand.** Affichée pendant l'étape 1 du TP (13h40-13h45) : c'est le corrigé de l'étape, avec des messages abrégés.

**À dire.** "Toutes les règles au même endroit, testables sans React. Deux détails. `.trim()` transforme la valeur : ce que contient le formulaire et ce qui part au serveur n'ont pas le même type, d'où `z.input` et `z.output`. Et `path` dit sous quel champ afficher la règle croisée."

**Demander.** "Sans `path`, où s'affiche l'erreur de la règle croisée ?" (À la racine du formulaire, sous aucun champ.)

**Pour Julien.** Il connaît zod : lui faire expliquer `z.input` contre `z.output` en une phrase au groupe.

### Slide 25, Un formulaire qui attend le serveur

**Quand.** Pendant l'étape 2 du TP, pour ceux qui sont sur react-hook-form.

**À dire.** "`handleSubmit` appelle votre fonction avec la sortie du schéma, déjà nettoyée. Votre fonction est `async` et attend `mutateAsync` : tant qu'elle n'a pas fini, `isSubmitting` est vrai. Si le serveur refuse, `setError("root.server")`, et le texte reste dans le champ."

**Pièges.**
1. `mutate` au lieu de `mutateAsync` : `mutate` ne renvoie rien, le formulaire croit avoir fini tout de suite et se vide même si le serveur refuse. C'est le blocage le plus fréquent.
2. `setFocus` passe par un `setTimeout` : le test du focus demande `waitFor`.
3. `useForm<HintFormValues>()` avec le resolver : enlever le générique, laisser TypeScript déduire.

### Slide 26, Le même formulaire avec TanStack Form

**Quand.** Pendant l'étape 2 du TP, pour ceux qui sont sur TanStack Form.

**À dire.** "Le même schéma, passé tel quel dans `validators` : zod implémente Standard Schema, pas besoin d'adaptateur. Chaque champ est un `form.Field`, avec sa valeur et son `handleChange`. Et la ligne à ne pas oublier : `hintSchema.parse(value)` dans `onSubmit`, sinon le message part avec ses espaces."

**Pièges.** Les blocages probables, tous dans la fiche avec leur solution : les erreurs sont des objets (`errors[0]?.message`) ; le bouton ne passe pas à « Envoi… » (`form.Subscribe` sur `isSubmitting`) ; rien ne se passe à l'envoi (appeler `form.handleSubmit()` après `e.preventDefault()`) ; l'erreur serveur n'a pas d'emplacement prévu (un `useState` local).

**Si on vous demande** « et avec Valibot ou ArkType ? » : ils implémentent aussi Standard Schema, `validators` les accepte de la même façon.

### Slide 27, react-hook-form ou TanStack Form (2 min, puis 3 min au débrief)

**Quand.** Deux fois : à 13h38 pour présenter le choix, à 14h02 pour le débrief croisé.

**À dire (13h38).** "À vous de choisir. Le schéma est le même, les tests aussi : ils passent par les rôles et les textes, donc ils ne savent pas quelle bibliothèque est dessous. Il me faut au moins une personne sur chacune." Proposer TanStack Form à Julien.

**À dire (14h02).** Faire répondre aux quatre questions de la fiche, avec une personne par bibliothèque. La ligne du tableau à faire trouver : « Valeurs reçues à l'envoi ». Puis le poids : "20 kB d'écart non compressé, 1 kB une fois compressé : ce n'est pas un critère de choix."

**Pour Julien.** "Tu as déjà TanStack Query : qu'est-ce que tu gagnerais à avoir aussi TanStack Form sur un vrai projet ?" Pas de bonne réponse attendue.

**Pièges.** Ne pas trancher pour le groupe. La réponse équilibrée : react-hook-form est plus répandu et plus compact ; TanStack Form est plus explicite et typé de bout en bout.

### Slide 28, TP9 : un vrai formulaire d'indice (lancement à 13h40, 25 min débrief compris)

**À dire.** "25 minutes. Repères : schéma fini à 13h45, formulaire branché à 13h57, tests à 14h02, puis trois minutes de débrief. Si vous finissez en avance : l'autre bibliothèque, et vérifier que les mêmes tests passent dessus."

**Faire.** Passer sur chaque poste vers 13h50 : vérifier `mutateAsync` dans `RoomDetail` et, côté TanStack Form, le `parse` dans `onSubmit`. Vers 13h58, faire ouvrir `/api/_chaos?rate=1`, envoyer un indice, puis revenir à `rate=0`.

**Si retard.** Les tests restent à finir après la formation ; le débrief se fait sur les deux corrigés projetés côte à côte (2 min).

### Slide 29, Internationaliser sans framework (1 min, à 14h05)

**À dire, en première phrase.** "i18next n'a rien à voir avec Next.js. C'est une bibliothèque JavaScript indépendante, qui fonctionne dans une application Vite comme la nôtre. react-i18next y ajoute un hook, `useTranslation`."

**À dire.** "On traduit l'interface, pas les données du serveur. Et la langue par défaut est explicite : le français, pas la langue du navigateur. Raison concrète : Playwright tourne dans un navigateur en anglais, et nos tests e2e attendent du français."

**Demander.** "Quelles alternatives connaissez-vous ?" (react-intl, Lingui, ou `Intl` seul pour une petite application.)

**Puis** la page « I18n pas à pas » (4 min). Insister sur les étapes 1 et 2 (une clé, un nombre ; 0 au singulier en français), 5 (une faute de frappe ne compile plus) et 6 (ne jamais coller deux traductions). Les autres étapes, une phrase chacune.

### Slide 30, Configurer, puis typer les clés

**Quand.** Affichée pendant l'étape 1 du TP10 (14h10-14h18).

**À dire.** "Deux vérifications offertes par le compilateur. `satisfies Translation` sur l'anglais : une clé oubliée ne compile pas. `CustomTypeOptions` : une faute de frappe dans `t()` ne compile pas. Les deux ont été vérifiées en cassant exprès."

**Pièges.**
1. La configuration doit aussi être importée dans le setup des tests. Sinon `t()` renvoie les clés et tous les tests qui cherchent un texte cassent.
2. `escapeValue: false` : React échappe déjà le texte.
3. Les équipes qui travaillent avec des traducteurs gardent souvent du JSON. La vérification des clés passe alors par un test : celui du corrigé compare les clés des deux langues.

### Slide 31, Les pluriels viennent d'Intl

**Quand.** Pendant l'étape 2 du TP10, au premier pluriel.

**À dire.** "i18next ne connaît pas les règles de pluriel : il les demande à `Intl.PluralRules`. La surprise : en français, 0 est au singulier, « 0 événement ». En anglais, « 0 events »."

**Montrer.** Dans la console du navigateur : `new Intl.PluralRules("fr").select(0)` renvoie `"one"`, `new Intl.PluralRules("en").select(0)` renvoie `"other"`.

**Si question.** Certaines langues ont jusqu'à six formes : seules les ressources s'allongent, le code ne change pas.

### Slide 32, Les pièges de l'internationalisation

**Quand.** Pendant l'étape 3 du TP10, ou en clôture vers 14h33 (2 min).

**À dire.** "Quatre pièges, dont un qu'on a commis nous-mêmes : la première version du corrigé collait deux traductions avec « : ». Résultat en anglais : « Supervision desk : 5 rooms », avec l'espace français avant les deux-points. Règle : une phrase entière par clé, ponctuation comprise."

**Demander.** "Interface en anglais, j'envoie un indice : le fil affiche « Indice : Look under the rug ». Qui doit traduire « Indice » ?" (Le préfixe est ajouté par le serveur. La bonne réponse : le serveur envoie un code d'événement, le client le traduit.)

### Slide 33, TP10 : Argus en français et en anglais (lancement à 14h10, 25 min)

**À dire.** "Repères : configuration finie à 14h18, composants traduits à 14h30. Un test va casser en route : c'est prévu, c'est une question du TP."

**Faire.** Vers 14h20, vérifier sur chaque poste que la configuration est importée dans `src/test/setup.ts`.

**Pour Jordan.** La question du test qui casse : "`RoomCard.test` cherchait « 2 énigme(s) ». Le test avait-il tort ?" (Non : il testait un comportement visible. On le met à jour, et on fixe la langue dans le setup pour que les tests ne dépendent pas de la langue choisie.)

**Si retard.** S'arrêter après l'étape 2 ; les pluriels et l'heure localisée se lisent dans le corrigé.

### Slide 34, L'IA appliquée à React : trois réflexes (1 min, à 14h35)

**À dire.** "Une seule idée pour ce sujet : l'outil propose, la vérification décide. Trois réflexes, tirés de la page « Best practices » de la documentation officielle de Claude Code, mais valables avec n'importe quel assistant."

**Puis** la page « L'IA dans la boucle », étapes 0 à 4 (4 min). Les étapes 5 à 7 reviennent avec les slides 35 et 36.

**Demander.** "Qui a déjà reçu un « tous les tests passent » d'un assistant, sans que ce soit vrai ?" Une ou deux anecdotes suffisent.

**Pièges.** Ne pas en faire un cours sur un outil précis : les réflexes valent avec Claude dans le navigateur, Claude Code ou un autre assistant.

### Slide 35, Suggéré ou imposé (1 min, juste avant le TP11)

**À dire.** "Ce qu'on écrit dans un prompt ou un CLAUDE.md, l'assistant le suit presque toujours, mais il peut le juger non applicable. Ce qui n'a aucune exception passe par l'outillage : un hook, une règle `deny`, la CI. Exemple dans le corrigé : un hook Stop lance le type-check ; s'il échoue, le code de sortie 2 renvoie l'assistant au travail."

**Montrer.** `solutions/jour3-tp11-ia/.claude/settings.json` : le hook Stop, et les règles `deny` sur `.env` et `server/`.

**Pour Julien.** C'est sa question : "Dans ton équipe, qu'est-ce qui devrait passer de la consigne à l'outillage ?"

### Slide 36, Juger le code produit (débrief à 14h55, 5 min)

**Quand.** Au débrief de l'exercice B, pas avant : la slide donne la réponse.

**Demander d'abord.** "Votre assistant a-t-il trouvé un vrai problème dans `RoomDetail.a-relire.tsx` ? Combien de « problèmes » sans scénario a-t-il proposés ?" Julien présente son contre-avis.

**À dire.** "Histoire vraie. Le corrigé du jour 3 de cette formation, écrit avec l'aide d'une IA, testait `isError` avant la donnée. Tous les tests étaient verts. Mais après un rafraîchissement raté, TanStack Query passe `isError` à vrai en gardant la donnée. Résultat : environ dix secondes de panne réseau, et l'écran de la salle était remplacé par une erreur, formulaire compris. C'est un test de panne qui l'a trouvé, pas la relecture. Le starter de cet après-midi contient le correctif : `!room` au lieu de `isError`."

**Conclure.** "Celui qui fusionne reste responsable du code. L'assistant ne change rien à ça."

### Slide 37, TP11 : faire produire, puis juger (lancement à 14h40, 15 min de pratique)

**À dire.** "Avec l'assistant de votre choix. Exercice A : faites écrire les tests de `useCountdown`, puis cassez le code exprès avec deux mutants : les tests doivent échouer. Exercice B : faites relire `RoomDetail.a-relire.tsx` avec la consigne « pas de style, un scénario concret par problème ». Livrable : trois lignes d'avis par exercice."

**Répartition.** Jordan commence par A (les tests), Julien par B (il présentera son contre-avis), Antoine au choix.

**Pièges.** Le mutant « sans `clearTimeout` » survit souvent : la suite de référence de la formation ne le détectait pas non plus. Le test qui le tue : `vi.getTimerCount()` vaut 1 avant `unmount()` et 0 après. Le mutant `=== 0` au lieu de `<= 0` ne change rien tant que la durée de départ est positive : bonne discussion sur les mutants équivalents.

**Si retard.** L'exercice C (CLAUDE.md) passe en démonstration : montrer le CLAUDE.md de référence du guide, et donner la règle : on n'y écrit que ce que l'outil ne trouve pas en lisant le dépôt.

### 15h00, page animée « Conventions pas à pas », partie 1 (3 min)

**Faire.** Étapes 0 à 7, à bon rythme : les écarts sont visibles, le groupe les trouve vite. À chaque étape, la même question au groupe : "un outil pourrait-il le vérifier à ma place ?"

### Slide 38, Conventions de code : qui vérifie ? (1 min)

**Quand.** Après l'étape 7 de la page (« Partie 1 relue »).

**À dire.** "Six conventions, quatre vérifiables par un outil. Sur le composant de la page : 10 erreurs oxlint sur l'original, 0 après correction. Ce qu'un outil peut vérifier, on le lui confie : la relecture humaine garde la conception."

**Faire le lien avec ce matin.** `react/exhaustive-deps` n'est pas activée dans la configuration oxlint d'Argus. C'est elle qui aurait signalé le `useMemo` avec `[]` (« Fin estimée » bloquée à 24 min au lieu de 16). On y revient à la slide 41 : une phrase suffit ici.

**Pour Julien.** "Où places-tu la frontière entre le lint, le CLAUDE.md et la relecture ?" Elle prolonge la slide 35.

### Page, partie 2, puis slide 39, Six défauts cachés dans du code qui marche (4 min en tout)

**Faire.** Étapes 8 à 15 de la page, puis la slide 39 en dix secondes, comme tableau récapitulatif. L'étape 16 (« À retenir ») est sautée : les slides 40 et 41 prennent le relais.

**À dire.** "Six défauts dans du code qui marche. Les deux premiers ne sont pas des soucis de performance : ce sont des bugs de state, reproduits par des tests. Un composant défini dans un composant est recréé à chaque rendu : son state repart à zéro. Une clé d'index attache le state à la position : supprimez la première ligne, sa note passe à la suivante."

**Demander.** "Lequel avez-vous déjà vu en production ?" (Souvent la clé d'index et le contexte instable.)

**Pièges.** Tout ce qui commence par `VITE_` est écrit dans le bundle public. Aucun lint ne le voit : c'est le rôle d'un scanner de secrets en CI.

### Slide 40, Quel hook pour quel besoin ? (2 min)

**Intention.** Répondre à la question qui revient depuis le jour 1 : useEffect, useMemo, useState, lequel quand ? Le tableau se lit de haut en bas : la première ligne qui correspond au besoin donne le hook.

**À dire.** "On part du besoin, pas du hook. La donnée vient du serveur ? `useQuery`, on l'a fait ce matin. Elle se calcule ? Aucun hook : une constante pendant le rendu, `useMemo` si c'est coûteux. Elle change sur un clic et l'écran doit suivre ? `useState`. Elle doit survivre aux rendus sans s'afficher, un id de minuteur, un élément du DOM ? `useRef`. Et seulement si rien de tout ça ne convient, parce qu'il faut parler à quelque chose d'extérieur à React : `useEffect`, avec son nettoyage."

**Montrer.** Chaque exemple de la colonne de droite existe dans le starter : les ouvrir si un stagiaire doute (`useCountdown` pour l'effet, `HintForm` et `EventFeed` pour les refs).

**Demander.** "Dans votre code de production, combien de `useEffect` passeraient ce tableau ?" Pas besoin de réponse chiffrée : la question suffit pour la code review.

**Si question** sur les hooks absents du tableau (`useId`, `useTransition`, `useSyncExternalStore`, `use`) : ils sont dans la fiche 78, avec leur cas d'usage et ce pour quoi ils ne servent pas.

### Slide 41, Trois confusions fréquentes (2 min)

**À dire.** "Trois questions que vous m'avez posées pendant ces trois jours. Un : `useEffect` ou `useMemo` pour une valeur calculée ? `useMemo`, ou rien. Vérifié par un test : avec l'effet, deux rendus, et le premier affiche 0 minute au lieu de 16. Deux : `useMemo` ou `useCallback` ? On mémoïse ce qu'on transmet. Une fonction passée à un enfant `memo` : `useCallback`. Une fonction qu'on appelle pendant le rendu : c'est son résultat qu'il faut mémoïser, donc `useMemo`. C'est la variante de Julien au jour 2 : 25 calculs contre 20. Trois : `useRef` ou `useState` ? L'écran doit-il changer quand la valeur change ?"

**Pour Julien.** Rappeler sa variante `useCallback` du jour 2 et le laisser expliquer pourquoi elle donnait le même affichage : le résultat était juste, seul le nombre de calculs changeait.

**Pour Antoine.** "Avec le React Compiler, laquelle de ces trois confusions disparaît ?" (La deuxième : le compilateur mémoïse lui-même, les deux variantes donnent 20. Les deux autres restent : ce sont des questions de justesse, pas de performance.)

**À dire (encadré).** "Et le piège qui ne se voit pas : une dépendance oubliée. `[]` au lieu de `[room.puzzles]`, et « Fin estimée » reste à 24 minutes au lieu de 16. La règle `react/exhaustive-deps` le signale, et elle n'est pas activée dans Argus : c'est une bonne première remarque pour la code review."

### Slide 42, Organiser, concevoir, durcir (30 s)

**À dire.** "Le reste est dans les fiches 72 à 78, avec des exemples qui compilent en TypeScript strict. Inutile de tout retenir : à 15h30, vous les aurez sous les yeux pour relire le code d'un autre."

**Si question sur `ref`.** En React 19, `ref` est une prop comme les autres : plus besoin de `forwardRef` pour un nouveau composant.

### Slide 43, La code review de 15h30 (2 min 30, réaffichée à 15h30)

**À dire.** "Après la pause, chacun relit le code d'un autre. Trois écarts, avec la ligne. Pour chacun : la correction en une phrase, et la question du jour, vérifiable par un outil ? Si oui, on en fait une règle de lint ou un test. Pour le formuler : « j'ai vu X, donc Y, as-tu pensé à Z ? »"

**Règle à annoncer.** Une remarque positive, au plus trois pistes.

**Transition.** "Pause jusqu'à 15h30."

**Démo à placer au débrief du TP8 ou à 15h00** : la dépendance manquante dans `useMemo`. Sur la solution complète, `[]` au lieu de `[room.puzzles]` laisse « Fin estimée » à 24 min après une énigme résolue (au lieu de 16). La règle `react/exhaustive-deps`, absente de la configuration oxlint d'Argus, l'aurait signalé.

## 15h15 à 15h30 : Pause

Pendant la pause : préparer le tableau de rotation des code reviews, ouvrir les trois projets sur le vidéoprojecteur ou le partage d'écran.

---

## 15h30 à 16h30 : Finalisation du fil rouge et code reviews croisées (1 h)

**Objectif.** Un fil rouge qui marche de bout en bout, relu par un pair, avec un diagnostic partagé de ce qui reste à améliorer. Pas de nouvelle fonctionnalité.

### Déroulé

| Durée | Contenu |
|---|---|
| 5 min | Consignes, rotation |
| 15 min | Vérifications : `npm run type-check`, `npm run lint`, `npm run test:run`, `npm run e2e`, `npm run build` |
| 25 min | Code review croisée (voir ci-dessous) |
| 10 min | Appliquer les retours reçus |
| 5 min | Retour collectif |

### Vérifications à faire passer (15 min)

Chaque stagiaire passe la liste sur son projet. Ce qui doit être vert :

- `npm run type-check` : aucune erreur.
- `npm run lint` : 0 erreur. Un avertissement connu et sans importance : `only-export-components` sur `GameSessionContext.tsx`.
- `npm run test:run` : 8 tests passants sur 3 fichiers (si `usePuzzles` a été supprimé).
- `npm run e2e` : 7 tests passants (3 du jour 2, 4 du TP8).
- `npm run build` : OK, avec le fichier principal autour de 202 kB si le code splitting du jour 2 est conservé.

**Si un test est rouge.** Poser la question avant de corriger : "c'est le test qui est faux ou le code ?". Cette distinction est le cœur de la finalisation.

### Rotation des code reviews

Trois stagiaires : une rotation en boucle, chacun relit le projet d'un autre.

| Relecteur | Relit le projet de |
|---|---|
| Julien | Jordan |
| Jordan | Antoine |
| Antoine | Julien |

Chaque relecteur ouvre le dépôt de l'autre (ou le partage d'écran, le projet restant sur le poste de l'auteur), avec **vingt-cinq minutes** pour rédiger une relecture. Si les projets ne sont pas sur un dépôt Git partagé, la revue se fait **à deux sur le même poste**, auteur et relecteur côte à côte : l'auteur ne défend rien, il répond aux questions.

### Grille de relecture

Fournir cette grille imprimée ou au tableau. Cinq questions, une phrase de réponse chacune, avec un fichier et une ligne en exemple :

1. **State** : une donnée serveur est-elle dans un `useState` ou un Context ? Y a-t-il deux sources de vérité (par exemple un state qui copie une donnée de requête) ?
2. **Requêtes** : les clés sont-elles cohérentes (définies une seule fois, avec `queryOptions`) ? Le test de `res.ok` est-il présent ? L'invalidation vise-t-elle le bon préfixe ?
3. **Mise à jour optimiste** : `cancelQueries`, sauvegarde, restauration, invalidation dans `onSettled` ? Le cache est-il muté en place quelque part ?
4. **Performances** : un `React.memo` ou un `useCallback` sans effet (callback inline en prop, par exemple) ? Un `useMemo` sur une valeur triviale ? Un composant qui rend sans raison ?
5. **Lisibilité et tests** : un nom qui ne dit pas ce que fait la fonction ? Un test qui vérifie l'implémentation plutôt que le comportement ?

**Règle d'or.** Une remarque s'écrit sous la forme "j'ai vu X, donc Y, as-tu pensé à Z ?". Pas de "c'est mal". Chaque relecteur donne **une** remarque positive et **au plus trois** pistes d'amélioration.

### Posture du formateur

- Circuler. Intervenir sur les remarques floues ("ça ne me plaît pas") pour les faire devenir concrètes.
- Pour Julien : l'encourager à formuler ses remarques comme des **arguments chiffrés ou mesurables** plutôt que comme des préférences. C'est son objectif de crédibilité face aux équipes React.
- Pour Jordan : cibler les remarques sur les tests et sur le typage (son point de progression du jour 1).
- Pour Antoine : cibler les remarques sur la mémoization, avec mesure.

### Retour collectif (5 min, 16h25)

Chacun partage **une** chose apprise en relisant le code d'un autre. Cette consigne produit souvent plus que la revue elle-même.

---

## 16h30 à 17h00 : Synthèse, bilan, certificat (30 min)

### Slide 44, Bilan des trois jours (10 min)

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
