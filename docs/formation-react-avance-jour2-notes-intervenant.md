# Formation React Avancé : Jour 2
## Notes d'intervenant (présentation `formation-react-avance-jour2.pptx`, 37 slides)

Document réservé au formateur. Il accompagne la présentation du jour 2 slide par slide, et couvre aussi les TP, les pauses et les transitions, pour tenir le minutage de la grille horaire.

**Comment l'utiliser.** Chaque slide a un budget de temps. Les textes **À dire** sont rédigés à l'oral, au "vous", à paraphraser. Les autres rubriques sont des consignes pour toi : **Montrer** (démo en direct), **Demander** (question au groupe, avec la réponse attendue), **Pièges** (avec renvoi à la FAQ formateur du jour 2, notée FAQ J2 Qn), **Si retard / Si avance**.

Les budgets de temps incluent les questions et les démos : compter environ 90 à 110 mots dits par minute.

**Philosophie du jour 2** : on ne fait jamais une optimisation sans mesure avant et après. La phrase à répéter : "une optimisation sans mesure est une opinion, pas un résultat". Le jour s'enchaîne en quatre blocs : diagnostiquer (TP4), corriger (TP5), découper (TP6), garantir (TP7).

---

## Le groupe et le fil de la journée

| Stagiaire | Ce qu'il vient chercher | Où le jour 2 le sert |
|---|---|---|
| Julien | Faire des choix fondés sur des certitudes, challenger les propositions des LLM, crédibilité face aux équipes React séniors | Le diagnostic chiffré (TP4), la compréhension du compiler (savoir ce qu'il fait et ne fait pas) |
| Jordan | Montée en compétence sur le testing (Vitest, React Testing Library) | L'après-midi : TP7. Lui laisser prendre le clavier en démonstration Playwright |
| Antoine | Optimiser le state dans les composants complexes, mémoïsation | Toute la matinée : TP4 et TP5. C'est son jour. Le débat "mémoïser ou rapprocher le state" (slide 20) est pour lui |

Julien a indiqué que les tests l'intéressent le moins : lui proposer d'être relecteur critique des tests des autres (est-ce qu'un test casse si on refactore sans changer le comportement ?), c'est un rôle qui lui parle.

---

## Repères de minutage

| Horaire | Durée | Contenu | Slides | Repère |
|---|---|---|---|---|
| 8h15-9h00 | | Préparation | | Voir ci-dessous |
| 9h00-9h15 | 15 min | Rappel jour 1, objectifs du jour | 1 à 2 | Slide 3 à 9h15 |
| 9h15-9h45 | 30 min | Théorie : réconciliation, Virtual DOM, outils de mesure | 3 à 10 | Slide 11 à 9h45 |
| 9h45-11h00 | 1h15 | **TP4** : diagnostiquer | 11 | |
| 11h00-11h15 | 15 min | Pause | | |
| 11h15-11h45 | 30 min | Théorie : compiler, `memo`, `useMemo`, `useCallback` | 12 à 20 | Slide 21 à 11h45 |
| 11h45-12h30 | 45 min | **TP5** : corriger par la mémoization | 21 | |
| 12h30-13h30 | 1 h | Déjeuner | | |
| 13h30-14h00 | 30 min | Théorie : code splitting | 22 à 26 | Slide 27 à 14h00 |
| 14h00-15h00 | 1 h | **TP6** : code splitting | 27 | |
| 15h00-15h15 | 15 min | Pause | | |
| 15h15-15h45 | 30 min | Théorie : tests (Vitest, RTL, mocking) | 28 à 34 | Slide 36 à 15h45 |
| 15h45-16h45 | 1 h | **TP7** : tester un composant et un hook | 36 | |
| 16h45-17h00 | 15 min | Playwright en démonstration, synthèse | 35 puis 37 | |

**Attention à l'ordre des slides** : la slide 35 (Playwright) n'est **pas** présentée dans le bloc théorie de l'après-midi. Elle est présentée à 16h45, en démonstration, avant la synthèse (slide 37). Elle sert de pont avec le jour 3.

**Règle d'or du jour** : la matinée est dense, le TP5 est le plus serré (45 min). Si la théorie de 11h15 déborde, couper dans les slides 14 et 17, jamais dans les pièges des slides 18 et 19, qui sont le cœur du TP.

---

## Avant 9h00 : check-list

- [ ] Starter jour 2 (`argus-starter-jour2-tp4.zip`) prêt à être partagé. Testé sur ta machine : `npm install`, `npm run dev`, `http://localhost:5173/?rooms=20` affiche 20 salles.
- [ ] Toi, tu as réalisé le TP4 une fois avec le Profiler de **ta** version de l'extension, pour connaître l'apparence exacte de l'interface et les libellés réels de "Why did this render?".
- [ ] `npx playwright install chromium` lancé sur ta machine (environ 150 Mo). Plan B si le réseau de la salle le bloque : `channel: "chrome"` dans le bloc `use` de `playwright.config.ts` (FAQ J2 Q27), ou démonstration sur ton poste.
- [ ] React Developer Tools installé chez chaque stagiaire. Sur un poste verrouillé, TP4 en binôme.
- [ ] La solution complète (`argus-solution-complete-formateur.zip`) décompressée dans un autre dossier, non partagée. Un build de production prêt : `npm run build && npm run preview` pour montrer des chiffres propres.
- [ ] Chrome : un profil propre sans extensions qui fausseraient la mesure, ou au minimum la fenêtre de démonstration préparée.
- [ ] Tableau blanc ou feuille : prévoir un schéma "Rendu, Comparaison, Commit".

---

## 9h00 à 9h15 : Rappel du jour 1 (15 min)

### Slide 1, Couverture (1 min)

**À dire.** "Bonjour, on continue. Hier on a posé le modèle mental : un composant est une fonction rappelée à chaque rendu. Aujourd'hui on va s'en servir pour mesurer, corriger, découper et tester la console Argus."

### Rappel de la veille (8 min)

**Demander** (dans cet ordre, 1 à 2 minutes chacune, laisser répondre à tour de rôle) :

1. "Qu'est-ce que React compare quand il décide de re-rendre ?" (Les références, `Object.is`.)
2. "Pourquoi un hook ne peut pas être dans un `if` ?" (L'ordre d'appel.)
3. "Qu'est-ce qui s'est passé dans votre contexte hier ?" (Chacun résume son TP2 : le Provider, le hook, ce qui reste dans le Provider.)
4. "Quelque chose qui vous a surpris ou que vous avez retrouvé en revenant ce matin ?"

**Pourquoi.** Ancrer la comparaison par référence et la closure, deux idées qui font tout le travail aujourd'hui. Si un stagiaire n'est pas au clair, le noter : il aura besoin de plus de suivi en TP5.

### Slide 2, Au programme aujourd'hui (4 min)

**À dire.** "Aujourd'hui, trois temps. Diagnostiquer : comprendre ce que fait React quand il re-rend, et le mesurer avec des outils. C'est le TP4, dans lequel on ne corrige rien, on prouve. Corriger : le React Compiler, qui mémoïse automatiquement, puis `memo`, `useMemo`, `useCallback`, qui sont le mécanisme sous-jacent. C'est le TP5. Puis le code splitting avec `lazy` et `Suspense`, TP6. L'après-midi se termine par les tests : Vitest, React Testing Library, TP7, et un aperçu de Playwright. Règle de la journée : on mesure avant d'optimiser, et on mesure encore après."

**Montrer.** Lancer le starter du jour 2 sur ton poste. Pointer : plusieurs salles à gauche, un simulateur de capteurs qui ajoute un événement à une salle choisie au hasard toutes les 1,5 seconde. "Le projet marche. Il est juste lent à un endroit, et il rend beaucoup plus qu'il ne devrait. Votre mission du matin : le prouver."

**Faire.** Distribuer le zip : `unzip argus-starter-jour2-tp4.zip`, `npm install`, `npm run dev`. `npx playwright install chromium` en tâche de fond, **dès maintenant** : les tests du TP6 (14h00) en ont besoin, pas seulement le TP7. Vérifier que chacun voit les salles sur `localhost:5173`.

**Si retard.** Raccourcir le rappel à 2 questions.

---

## 9h15 à 9h45 : Réconciliation et mesure (30 min)

### Slide 3, Section 1 (1 min)

**À dire.** "30 minutes, huit slides. L'objectif : que vous sachiez ce qui déclenche un rendu, ce qu'il coûte, et avec quels outils le mesurer."

### Slide 4, Du rendu au DOM : le travail de React (4 min)

**Intention.** Poser les trois temps : rendu, comparaison, commit. Casser l'idée que "rendre = mettre à jour le DOM".

**À dire.** "Quand l'état change, React fait trois choses. Un : le rendu. Il rappelle vos composants et obtient un arbre d'éléments, qu'on appelle parfois le Virtual DOM. Ce n'est pas un second navigateur, c'est un arbre d'objets JavaScript. Deux : la comparaison. Il compare le nouvel arbre à l'ancien, c'est la réconciliation. Trois : le commit. Il applique au vrai DOM uniquement les différences. Un point qu'on oublie souvent : un composant peut rendre sans que le DOM change du tout. Rendre un composant est peu coûteux. Ce qui coûte, c'est de le faire inutilement et en cascade."

**Montrer.** Au tableau, trois cases : `Rendu → Comparaison → Commit`, avec l'étiquette "JavaScript pur" sous les deux premières, "DOM réel" sous la troisième.

**Demander.** "Le Virtual DOM rend-il React plus rapide que le DOM natif ?" (Non, c'est un compromis qui rend l'approche déclarative acceptable. FAQ J2 Q1.)

**Pièges.** Ne pas partir sur Fiber, ni sur le scheduler concurrent : "ça existe, on n'en a pas besoin pour diagnostiquer".

### Slide 5, Le diffing : par type et par position (4 min)

**À dire.** "Comparer deux arbres quelconques de façon optimale est un problème coûteux. React ne le fait pas : il applique deux heuristiques pragmatiques, qui rendent l'algorithme linéaire. Première : si deux éléments sont de types différents, par exemple un `div` qui devient une `section`, React jette l'ancien sous-arbre et reconstruit le nouveau. Tout le state des composants dessous est perdu. Deuxième : si deux éléments sont du même type à la même position, React les garde et met à jour seulement les props qui ont changé. Le state du composant est préservé. Pour les listes, il suit les positions, ou les clés si on en fournit."

**Demander.** "Je change `<div>` en `<section>` autour de `RoomDetail`. Que perd-on ?" (Tout le state de `RoomDetail` : minuteur, énigmes. Il est démonté puis remonté.) FAQ J2 Q2.

**Pièges.** Ne pas parler d'"algorithme optimal en O(n³)" sauf si quelqu'un le demande.

**Si retard.** Se contenter d'un exemple unique : le changement de type.

### Slide 6, La clé (`key`) dans les listes (4 min)

**À dire.** "Sans clé stable, React compare les enfants par position. Si j'insère une salle en tête de liste, tous les `RoomCard` glissent d'un cran, et React croit que chacun a changé de contenu, alors qu'aucun n'a changé, ils ont juste changé de place. Résultat : re-rendu de toutes les cartes, perte d'état local éventuel, animations qui repartent. Avec une clé stable, l'identifiant de la salle, React apparie chaque élément à sa clé précédente : seule la salle ajoutée est nouvelle. Piège classique : utiliser l'index. Quand l'ordre peut changer, l'index se comporte exactement comme l'absence de clé."

**Demander.** "Quelqu'un m'a déjà dit 'j'ai toujours utilisé l'index et je n'ai jamais eu de bug'. Quand ça marche, et quand ça casse ?" (Ça marche si la liste est statique et sans état local. Ça casse dès qu'on insère, trie ou supprime avec des composants qui ont un état ou un champ de saisie. FAQ J2 Q3.)

**Montrer (facultatif, 1 min).** Au tableau : liste de trois lignes `[A, B, C]`, chacune avec un champ texte rempli. On insère `D` en tête : avec `key={index}`, les champs gardent leur texte mais sont associés à la mauvaise ligne.

**À dire (pont).** "La clé sert aussi à *forcer* la réinitialisation d'un composant : dans le starter, `RoomDetail` a `key={selectedRoom.id}`. Changer de salle change la clé, donc React démonte et remonte le composant : le minuteur et les énigmes repartent de zéro."

### Slide 7, Ce qui déclenche un nouveau rendu (4 min)

**Intention.** Le point le plus contre-intuitif du jour. Le laisser digérer.

**À dire.** "Trois déclencheurs. Un : le state du composant change, avec une valeur différente comparée par référence. Deux : le composant parent a rendu. Par défaut, tous les enfants rendent avec lui, même si leurs props sont identiques. Trois : un contexte consommé change de valeur. Le deuxième point est le plus mal compris : ce n'est pas le changement des props qui déclenche le rendu d'un enfant, c'est le rendu du parent. Les props ne servent que si on mémoïse. C'est le comportement par défaut de React, et ce n'est pas un bug."

**Demander.** "Dans Argus, une seule salle reçoit un événement. Combien de `RoomCard` vont rendre à votre avis ?" (Toutes. Faire parier 2 minutes avant le TP : les paris sont un excellent ancrage.) FAQ J2 Q4.

**Pièges.** Dire "un enfant qui re-rend pour rien n'est pas systématiquement un problème : le rendu est peu coûteux, c'est un problème quand c'est répété ou coûteux". Sinon les stagiaires vont vouloir tout mémoïser.

### Slide 8, Profiler avant d'optimiser : la méthode (3 min)

**À dire.** "La réconciliation elle-même est rarement le goulot d'étranglement. Les vrais problèmes viennent d'un sous-arbre coûteux qui re-rend en boucle, ou d'un calcul lourd dans le corps d'un composant. D'où une méthode en quatre temps : mesurer, diagnostiquer, corriger, remesurer. Un changement à la fois, le plus simple d'abord. Une optimisation sans mesure avant et après est une opinion, pas un résultat. Une mémoization mal ciblée ajoute de la complexité sans gain, voire dégrade la performance, parce que comparer les dépendances a lui-même un coût."

**Montrer.** Le tableau de diagnostic du TP4 : "Chaque ligne s'appuie sur une mesure."

### Slide 9, Trois outils pour mesurer (5 min)

**Intention.** Le seul moment de la journée où on montre trois outils en direct. Préparer les trois onglets avant.

**À dire.** "Du plus rapide au plus précis. Un : `console.count`. Une ligne dans le corps du composant suspect, et la console vous donne le nombre cumulé de rendus. Trente secondes. Deux : le Profiler de React DevTools. Il enregistre des commits, et dit combien de temps chaque composant a pris et pourquoi il a rendu. Trois : l'onglet Performance de Chrome. Il répond à une autre question : l'utilisateur le ressent-il ? Il montre ce que fait le navigateur au complet. Les trois se combinent : le premier confirme un soupçon, le deuxième explique pourquoi, le troisième dit combien de temps la page est bloquée."

**Montrer (3 min, en live).**

1. Dans `RoomCard.tsx` (starter), pointer la ligne `console.count`. Ouvrir la console : voir les compteurs s'incrémenter après quelques secondes.
2. React DevTools, onglet Profiler : ouvrir les réglages (engrenage), **cocher "Record why each component rendered while profiling"**. Sans cette case, le Profiler dit qu'un composant a rendu, pas pourquoi. Enregistrer 5 secondes, arrêter.
3. Chrome DevTools, onglet Performance : régler **CPU : 4x slowdown** dans les réglages de capture, expliquer en une phrase pourquoi (le téléphone d'un utilisateur n'est pas votre poste de développeur).

**À dire (avertissement sur StrictMode).** "En développement, StrictMode exécute volontairement chaque rendu deux fois pour détecter les effets de bord : les compteurs sont doublés par rapport à un build de production. Seule la comparaison compte : une carte qui compte autant que les autres alors qu'elle n'a rien reçu." (FAQ J2 Q6, Q5 si le Profiler est vide, Q7 pour choisir l'outil.)

**Pièges.** "Profiling not supported" : l'extension ne voit pas React, vérifier qu'on est sur `localhost:5173` en dev (FAQ J2 Q5). Un stagiaire qui passe 10 minutes à installer une extension : binôme immédiat.

### Slide 10, Lire le Profiler : pourquoi ce rendu ? (5 min)

**À dire.** "Deux vues. **Ranked** classe les composants d'un commit du plus lent au plus rapide : en trois secondes vous voyez qui coûte. **Flamegraph** montre l'arbre : une barre grise n'a pas rendu pendant ce commit, une barre colorée a rendu, du bleu pour rapide au jaune pour lent. Le panneau de droite donne la raison du rendu, grâce à la case qu'on a cochée : 'The parent component rendered', 'Props changed', 'Hooks changed', 'Context changed'. Ces raisons sont le cœur du diagnostic. Une carte qui a rendu avec 'The parent component rendered' alors que ses props n'ont pas changé : c'est exactement le cas que `React.memo` corrige. Une carte qui rend à cause de 'Context changed' alors que la valeur du contexte n'a pas vraiment changé : c'est le signe d'une `value` recréée à chaque rendu du Provider."

**Montrer.** Reprendre l'enregistrement de la slide 9. Cliquer sur une carte qui n'a pas reçu d'événement : lire la raison. Puis activer, dans l'onglet Components, **"Highlight updates when components render"** : toute la colonne de gauche clignote à chaque événement alors qu'une seule salle est concernée. C'est la meilleure démonstration visuelle.

**Attention.** Le libellé exact varie selon la version de l'extension. Ne pas chercher une phrase précise : l'important est que ce n'est **pas** "Props changed" pour une salle qui n'a rien reçu.

**Mesurer dans de bonnes conditions** (3 phrases à dire avant le TP) : amplifier le problème avec `?rooms=20` ; comparer des avant/après dans les mêmes conditions (dev ou production, jamais l'un contre l'autre) ; un scénario, une mesure.

**Transition vers le TP.** "Vous avez les trois outils. Vous ne corrigez rien : vous remplissez un tableau avec au moins trois problèmes, chacun adossé à une mesure."

---

## 9h45 à 11h00 : TP4, diagnostiquer (1h15)

### Slide 11, Consigne

**Lancement (3 min).** "Ouvrez `localhost:5173/?rooms=20` avec la console ouverte. Quatre parties : A, observer avec `console.count`, 12 minutes ; B, Profiler React, 28 minutes ; C, Chrome Performance, 14 minutes ; D, diagnostic, 13 minutes. Le livrable est un tableau à quatre colonnes : problème, preuve (outil et valeur), cause, piste de correction. Au moins trois lignes, chacune adossée à une mesure. Je ne veux pas voir de code modifié : le TP5 corrige, aujourd'hui on prouve."

**Déroulé et repères.**

| Repère | Étape | Ce qu'on doit voir | Action formateur |
|---|---|---|---|
| 9h48 | Lancement | Consigne comprise | Montrer le tableau vide à remplir |
| 10h00 | Fin de la partie A | Compteurs observés : 5 compteurs `Render RoomCard` bougent à chaque tick alors qu'une seule salle reçoit un événement | Poser la question : "combien de rendus nécessaires ?" |
| 10h28 | Fin de la partie B | Raison de rendu relevée, cartes grises/colorées comprises | Repérer qui n'a pas coché "Record why" |
| 10h42 | Fin de la partie C | Long task repérée, `estimateCompletion` en tête de Bottom-Up | Si en retard : faire C en démonstration |
| 10h55 | Fin de la partie D | Tableau rempli, au moins 3 lignes | Passer voir chaque tableau |
| 10h55-11h00 | Débrief | | Voir ci-dessous |

**Posture.** Circuler de poste en poste. Les trois questions de relance : "Qu'est-ce que tu as mesuré ?", "Quel outil te le dit ?", "Est-ce que ce chiffre prouve la cause, ou juste la symptôme ?"

**Ce que le groupe doit trouver** (mesures relevées sur build de production, 5 salles, 8 secondes, environ 5 ticks) :

| Problème | Preuve | Cause | Correction (TP5) |
|---|---|---|---|
| **P1. Cascade de rendus dans la liste** | Les 5 `Render RoomCard` passent à 6 chacun, alors qu'une seule salle sur 5 reçoit un événement à chaque tick : 30 rendus au lieu de 10 nécessaires | `RoomCard` non mémoïsé, son parent re-rend avec un nouveau tableau `rooms` | `React.memo` sur un composant pur |
| **P2. Valeur de Context instable** | Dans le Profiler, la raison de rendu des cartes sans événement mentionne le contexte. Même après `React.memo`, les compteurs ne bougent pas | La `value` de `GameSessionProvider` est un littéral recréé à chaque rendu d'`App` | `useMemo` sur la valeur, `useCallback` sur `selectRoom` |
| **P3. Calcul coûteux répété** | `?rooms=20`, CPU 4x : environ 8 tâches longues sur 10 s, 1,5 s de blocage cumulé, tâche max d'environ 240 ms. `estimateCompletion` domine Bottom-Up | `estimateCompletion(room.puzzles)` recalculé à chaque rendu de chaque carte | `useMemo(..., [room.puzzles])` |
| **P4. Panneau de détail re-rendu chaque seconde** | Une salle ouverte : `Render EventFeed` passe de 1 à 9 en 5 secondes | `useCountdown` met à jour le state de `RoomDetail` chaque seconde, donc tous les enfants rendent | `React.memo` sur les enfants, `useCallback` sur les fonctions, ou déplacer le minuteur dans `RoomHeader` |

Les groupes trouvent presque toujours P1 et P3. **P2 et P4 sont les plus riches** : P2 (contexte instable) est contre-intuitif, P4 ouvre le débat "mémoïser ou rapprocher le state". Ne pas les révéler : poser la question "pourquoi la carte rend-elle alors que sa salle n'a rien reçu ?".

**Erreurs attendues.** Corriger avant de diagnostiquer (demander de rétablir). Oublier "Record why each component rendered". Mesurer avec 5 salles et conclure "pas de problème". Confondre compteurs doublés et bug. Rester sur Flamegraph au lieu de Ranked.

**Si le groupe est lent.** La partie C se fait en démonstration collective (5 minutes) : projeter ton enregistrement de la slide 10, montrer les long tasks (coin rouge), cliquer, ouvrir Bottom-Up.

**Débrief (5 min, 10h55).** Chaque stagiaire lit **une** ligne de son tableau, avec la preuve. Écrire P1 à P4 au tableau. Poser la question qui sert de pont au TP5 : "Si je ne peux en corriger qu'un, lequel gagne le plus ?" (P1 et P3 sont rapides à corriger, P2 est le piège caché.) Annoncer que P2 sera découvert dans le TP5, pas expliqué avant.

---

## 11h00 à 11h15 : Pause

Pendant la pause : vérifier que chacun a conservé le tableau de diagnostic (il sert au TP5). Préparer le terminal avec un build de production (`npm run build && npm run preview`) pour les mesures propres de la slide 13.

---

## 11h15 à 11h45 : Mémoization (30 min)

### Slide 12, Section 2 (1 min)

**À dire.** "Vous avez maintenant des mesures. Voyons comment corriger. React propose un compilateur qui fait une partie du travail à votre place, et un mécanisme manuel. On va voir les deux, mais on pratique le manuel d'abord, pour que chaque mécanisme soit observable."

### Slide 13, Le React Compiler : mémoization automatique (5 min)

**À dire.** "Le React Compiler est stable depuis octobre 2025. C'est un plugin de build qui insère la mémoization à votre place, sans changer votre code source. Concrètement, il mémoïse les valeurs calculées dans le corps d'un composant, c'est l'équivalent de `useMemo`. Il mémoïse les fonctions, l'équivalent de `useCallback`. Il stabilise la `value` d'un Provider. Et il mémoïse les éléments JSX d'un composant dont les entrées n'ont pas changé : un enfant écrit directement dans ce JSX n'est pas re-rendu. Voici sa configuration avec Vite 8 : on ajoute un preset Babel avec `@rolldown/plugin-babel`. Une limite importante, mesurée sur Argus : le compiler ne met **pas** de frontière `React.memo` autour des composants rendus dans une boucle `.map`. Chaque élément de liste est créé à chaque rendu du parent et le composant d'élément se ré-exécute. Donc `React.memo` sur l'item de liste reste utile, même avec le compiler actif. C'est ce que vous allez constater dans le TP5."

**Montrer.** Le bloc de configuration `vite.config.ts` de la slide. Ne rien activer maintenant : "dans le starter, le compiler est désactivé exprès".

**Demander.** "Si le compiler fait tout, pourquoi apprend-on le manuel ?" (La slide suivante.) FAQ J2 Q8, Q11 (peut-il se tromper ?), Q12 (activer sur un vrai projet), Q13.

**Pièges.** Ne pas survendre : "le compiler ne remplace pas la compréhension, il la suppose". Si un stagiaire dit "alors je n'aurai plus jamais à écrire `useMemo`", répondre : "dans la majorité des cas oui, sauf trois situations : lib tierce qui exige une référence stable, code que le compiler ne peut pas analyser, réglage fin après mesure".

### Slide 14, Pourquoi le mécanisme manuel reste à connaître (2 min)

**À dire.** "Deux raisons concrètes. Diagnostiquer : comprendre `memo`, `useMemo`, `useCallback` est le seul moyen de lire ce que le compiler a inséré, de repérer ce qu'il ne couvre pas, et de justifier une directive `use no memo` plutôt qu'un contournement de confort. Maintenir l'existant : une grande partie du code React en production n'a pas encore le compiler. Pour le lire et le modifier sans casser, il faut maîtriser la mémoization manuelle. C'est pourquoi le TP5 se fait compiler désactivé, et vous le réactiverez à la fin pour comparer."

**Si retard.** Cette slide peut se dire en 1 minute.

### Slide 15, `React.memo` : sauter un rendu inutile (4 min)

**À dire.** "`React.memo` enveloppe un composant : il ne re-rend que si ses props ont changé. La comparaison est superficielle : prop par prop, par référence, comme on l'a vu hier. Il est utile pour un composant pur dans une liste dont le parent rend souvent. Il est inutile si une prop change à chaque rendu, par exemple un objet ou une fonction recréée. Un composant pur, c'est un composant dont le rendu ne dépend que de ses props : pas de contexte, pas de valeur externe cachée. Si `RoomCard` consomme un contexte à l'intérieur, `memo` ne le protège pas : un changement de contexte déclenche le rendu quand même."

**Demander.** "Pourquoi `memo` compare-t-il en surface et pas en profondeur ?" (Une comparaison profonde coûterait plus que le rendu qu'elle évite, FAQ J2 Q9.)

**À dire (annonce du TP5).** "Dans le TP5, vous allez rendre `RoomCard` pur : c'est `RoomList` qui lit le contexte et qui passe `isSelected` et `onSelect`."

### Slide 16, `useMemo` : ne pas refaire un calcul coûteux (3 min)

**À dire.** "`useMemo` mémoïse la valeur retournée par une fonction : elle n'est recalculée que si un élément du tableau de dépendances a changé de référence. Le choix de la dépendance est décisif. Ici `[room.puzzles]` et pas `[room]`. Pourquoi ? Parce que `room` est un nouvel objet à chaque événement capteur, alors que `room.puzzles` ne change presque jamais. Avec `[room]`, le calcul serait refait à chaque événement et la mémoization ne servirait à rien. Dans Argus, `estimateCompletion` est volontairement lent : en TP4 vous l'avez vu dominer les tâches longues."

**Chiffre à donner.** Avec `useMemo` sur `[room.puzzles]` : 5 appels en 8 secondes au lieu de 30 (FAQ J2 Q16).

**Pièges.** `useMemo` sur une valeur triviale (un `filter().length` de trois éléments) coûte plus qu'il ne rapporte.

### Slide 17, `useCallback` : stabiliser une fonction (3 min)

**À dire.** "`useCallback` garde la même référence de fonction entre deux rendus. Il n'a d'intérêt que si la fonction est passée à un composant mémoïsé ou à une dépendance d'un autre hook. Seul, il ne sert à rien : il ne produit un gain qu'associé à `React.memo` côté enfant. Autre point : les setters de `useState` ont déjà une référence stable, vous n'avez pas besoin de les envelopper."

**Si retard.** 2 minutes. Cette slide est largement redite à la slide 18.

### Slide 18, Piège : `memo` et callback non stabilisé (4 min)

**Intention.** C'est l'erreur la plus fréquente du TP5. La faire vivre.

**À dire.** "À gauche, ce qui ne marche pas. `RoomCard` est mémoïsé, mais on lui passe `onSelect={(id) => select(id)}`. Cette fonction fléchée est recréée à chaque rendu du parent : sa référence change systématiquement, donc la mémoization ne sert jamais. À droite, la correction : on stabilise la fonction avec `useCallback`. La règle : `memo` compare les props. Une fonction recréée à chaque rendu est une prop différente à chaque rendu."

**Chiffres du TP5 à garder en tête** (compteurs `Render RoomCard`, 5 salles, 8 secondes, production) :

| Palier | Compteurs |
|---|---|
| Starter | 6, 6, 6, 6, 6 |
| `React.memo` seul | 6, 6, 6, 6, 6 (aucun effet) |
| `memo` + contexte stable | par exemple 2, 2, 1, 4, 1 |
| Carte pure avec callback inline | 6, 6, 6, 6, 6 (piège de cette slide) |
| Carte pure avec callback stable | par exemple 1, 1, 3, 3, 2 (somme 10) |

**Demander.** "Comment repérer ce piège dans une code review ?" (Chercher un `memo` sur un composant dont un parent passe une fonction fléchée ou un objet littéral en prop. FAQ J2 Q10, Q14.)

### Slide 19, Piège : la valeur d'un Context recréée (5 min)

**À dire.** "On y est : c'est P2 du TP4. `value={{ ... }}` crée un nouvel objet à chaque rendu du Provider. Tous les consommateurs rendent, même avec un `memo` autour. Pourquoi ? Parce que `memo` ne protège que d'un changement de props, pas d'un changement de contexte. Le correctif : `useMemo` sur la valeur. Les fonctions qu'elle contient doivent être stables elles aussi : ici `selectRoom` est directement le setter `setSelectedRoomId`, déjà stable, donc rien de plus à faire. `useCallback` ne sert que pour une fonction qui fait autre chose qu'appeler un setter. Le signe dans le Profiler : la raison de rendu mentionne le contexte alors que rien n'a changé. Et une approche souvent plus simple : ne pas faire consommer le contexte par chaque élément d'une liste. Le parent de la liste le lit une seule fois et passe des props simples, `isSelected` et `onSelect`. L'élément devient un composant pur, facile à mémoïser."

**Montrer.** Le code de la slide : `value` mémoïsée, `<Ctx value={value}>`.

**Attention, écart avec la slide.** Le code de la slide enveloppe `setSelectedRoomId` dans un `useCallback`, ce qui contredit la slide 17 (« les setters sont déjà stables »). Le dire avant qu'un stagiaire le relève : « ce `useCallback` est superflu ici, on peut passer le setter directement ». Le cours complet (§2.8) est à jour.

**Demander.** "Que se passe-t-il si j'ajoute `theme` à `value` et que `theme` change toutes les secondes ?" (Tous les consommateurs rendent toutes les secondes : c'est la raison pour laquelle on découpe les contextes par fréquence de changement.)

### Slide 20, Composants purs et limites de la mémoization (3 min)

**À dire.** "Trois idées. Un composant pur : même props, même rendu, aucun effet de bord pendant le rendu. C'est ce que `memo` suppose. Un coût réel : comparer des props, garder des valeurs en mémoire, du code plus difficile à lire. Et une alternative : rapprocher le state de son usage. Exemple dans Argus : le minuteur met à jour le state de `RoomDetail` chaque seconde, donc ses quatre enfants rendent chaque seconde. Je peux mémoïser les quatre enfants, ou déplacer le minuteur dans `RoomHeader`, qui est le seul à l'afficher. Dans le second cas, plus rien d'autre ne rend. Mémoïser, c'est compenser un state placé trop haut."

**Demander.** "Entre mémoïser quatre enfants et déplacer un hook, lequel choisissez-vous et pourquoi ?" (FAQ J2 Q15.) Laisser le débat 1 minute : Antoine sera concerné.

**Transition vers le TP.** "Vous avez le tableau de diagnostic. Vous avez les outils. Trois paliers : la liste de salles, le calcul et le panneau de détail, et si vous avez le temps, le compiler."

---

## 11h45 à 12h30 : TP5, corriger par la mémoization (45 min)

### Slide 21, Consigne

**Lancement (3 min).** "Le compiler est désactivé dans votre starter, c'est voulu. Palier 1, le plus important : `React.memo` sur `RoomCard`, relancez et comparez les compteurs avec ceux du TP4. Vous allez avoir une surprise. Utilisez le Profiler pour comprendre pourquoi. Puis corrigez dans le fichier du contexte (`GameSessionContext.tsx` dans le starter), puis rendez `RoomCard` pur. Palier 2 : `useMemo` sur le calcul, `useCallback` sur les handlers du panneau de détail. Palier 3 : activer le compiler et comparer. Aide : fiche de cours jour 2, §2.1 à §2.8."

**Déroulé et repères.** Le palier 1 prend 25 à 30 minutes car il contient deux pièges.

| Repère | Étape | Ce qu'on doit voir | Action formateur |
|---|---|---|---|
| 11h50 | Palier 1, étape 1 | `React.memo` posé, **compteurs inchangés** (6, 6, 6, 6, 6) | Laisser la surprise. Ne rien dire |
| 12h00 | Palier 1, étape 2 | Contexte stabilisé (`useMemo` sur la `value` ; le setter est déjà stable), compteurs qui baissent | Si bloqué : "Que te dit le Profiler comme raison de rendu ?" |
| 12h10 | Palier 1, étape 3 | `RoomCard` pur, callback stable (pas inline). **Vérifier en cliquant sur une autre salle : seules 2 cartes rendent** (avant l'étape 3, les 5 rendaient) | Piège du callback inline : 6, 6, 6, 6, 6 |
| 12h18 | Palier 2 | `useMemo` sur `[room.puzzles]`, `useCallback` dans `RoomDetail` | Vérifier le compteur `estimateCompletion` (5 au lieu de 30) |
| 12h25 | Palier 3 | Compiler activé, mesures comparées | Si le groupe est en retard : démonstration |
| 12h25-12h30 | Débrief | | Voir ci-dessous |

**Posture.** Les deux pièges du palier 1 sont le cœur de la matinée : (1) `memo` seul ne fait rien parce que le contexte instable force le rendu ; (2) la carte pure avec une fonction fléchée inline dans le parent annule le gain. Laisser chacun les découvrir, ne pas les donner. Le seul indice autorisé : la raison de rendu du Profiler.

**Erreurs attendues.** `onSelect={() => selectRoom(room.id)}` dans `RoomList` avec `onSelect: () => void` côté carte (retour à 6, 6, 6, 6, 6, la bonne solution passe l'identifiant à la fonction : `onSelect(room.id)`) ; dépendance `[room]` au lieu de `[room.puzzles]` ; `useMemo` sur une valeur triviale ; retirer les `console.count` avant d'avoir comparé ; mesurer en `dev` puis comparer à un `preview` (non comparables).

**Mesure attendue en fin de palier 2.** Une salle ouverte pendant 5 secondes : `Render EventFeed` passe de 9 à 1, `Render PuzzleList` de 9 à 1, `RoomHeader` continue de rendre chaque seconde (c'est normal).

**Questions venues du groupe (15 décembre), avec les réponses mesurées.**

- *« J'ai le même résultat avec `useCallback((puzzles) => estimateCompletion(puzzles), [])` ».* Le compteur `Render RoomCard` est identique, car c'est `React.memo` qui le fait baisser. Mais `useCallback` mémorise la fonction, pas son résultat : le calcul est refait à chaque rendu de la carte. Mesuré (production, 20 salles, 9 s) : 25 appels à `estimateCompletion` contre 20 avec `useMemo`. Avec le compiler activé, les deux donnent 20.
- *« Et si j'enlève la dépendance du `useMemo` ? »* Dans le starter, rien ne change, parce que `room.puzzles` ne change jamais côté liste. Sur la solution du TP8, une énigme résolue laisse « Fin estimée » à 24 min au lieu de 16 : une dépendance manquante coûte en exactitude, pas en performance. `react/exhaustive-deps` le signale : la règle n'est pas dans `.oxlintrc.json`, mais oxlint l'active par défaut en avertissement, que `npm run lint` affiche et que tout le monde laisse passer. À passer en erreur.
- *« Le TP5 marche-t-il en dev ? »* Oui. StrictMode double chaque rendu, donc tous les compteurs doublent ; une carte sautée par `memo` reste à 0. On compare toujours dev avec dev, production avec production.

**À dire à l'oral (palier 2).** « Fin estimée » et « Énigmes résolues » ne bougent jamais dans le starter : les événements du simulateur n'avancent pas les énigmes, et une énigme résolue à la main reste dans le state local de `usePuzzles`. Ce n'est pas un bug de leur code, seuls les compteurs de rendu comptent.

**Défi bonus (si un stagiaire finit tôt).** Déplacer `useCountdown` dans `RoomHeader` et retirer les `memo` des enfants : mesurer. Même résultat avec moins de code.

**Palier 3 : le compiler.** **À la fin du palier 3, faire remettre le projet en état** : compiler désactivé (`plugins: [react()]`), `memo`, `useMemo` et `useCallback` manuels remis. Le jour 3 repart de cet état. Si le temps le permet, laisser les stagiaires l'activer eux-mêmes (le plugin est déjà installé). Sinon, démonstration de 5 minutes sur ton poste, en suivant les quatre expériences ci-dessous. Vérifier que le compiler est actif : `npm run build`, puis `grep -c memo_cache_sentinel dist/assets/index-*.js` doit renvoyer un nombre supérieur à 0. Dans le Profiler, les composants compilés portent le badge "Memo ✨".

| Expérience | `Render RoomCard` | `estimateCompletion` | Panneau de détail |
|---|---|---|---|
| Compiler sur le starter brut | 6, 6, 6, 6, 6 | 5 appels | stable |
| Compiler + `React.memo` sur `RoomCard`, sans `useMemo`/`useCallback` | somme 10 | 5 appels | stable |
| Corrigé complet sans `useMemo`/`useCallback`, compiler actif | somme 10 | 5 appels | stable |
| La même chose, compiler inactif | 6, 6, 6, 6, 6 | 30 appels | `PuzzleList` re-rendu chaque seconde |

**Les trois choses à retenir en débrief (5 min).**

1. Le compiler remplace `useMemo`, `useCallback` et la stabilisation de la valeur du contexte.
2. Le compiler ne met pas de `memo` autour des items d'une boucle `.map` : `React.memo` reste utile sur `RoomCard`.
3. Comprendre le manuel reste nécessaire pour lire du code sans compiler.

**Si le TP déborde.** Empiéter sur la pause du matin n'est plus possible (déjà passée) : utiliser les 5 premières minutes du déjeuner, jamais le TP6. Le palier 3 est le premier à sacrifier.

---

## 12h30 à 13h30 : Déjeuner

Pendant la pause : ouvrir le projet solution, vérifier que `npm run build` affiche la taille du fichier principal avant découpage (environ 616 kB depuis la mise à jour de Vite du 15 décembre). Préparer l'onglet Network.

---

## 13h30 à 14h00 : Code splitting (30 min)

### Slide 22, Section 3 (1 min)

**À dire.** "Après la fréquence de rendu, la taille de ce qu'on envoie. Code splitting : ne charger que le code dont l'écran a besoin."

### Slide 23, Le problème : un bundle monolithique (5 min)

**À dire.** "Sans découpage, tout le code de l'application est envoyé au navigateur en un seul fichier, y compris les fonctionnalités que l'utilisateur n'ouvrira peut-être pas pendant sa session. Plus le fichier est gros, plus le temps avant que la page devienne interactive augmente. Sur Argus, une vue Statistiques embarque `recharts`, qui pèse à elle seule plus lourd que tout le reste de l'application. Les chiffres : le fichier principal fait environ 616 kB avant découpage, 202 kB après. Une réduction d'environ deux tiers."

**Montrer.** Lancer `npm run build` sur le starter : repérer la taille du fichier principal et l'avertissement `chunks larger than 500 kB`. Dire : "retenez ce chiffre, vous le comparerez dans le TP".

**À dire (précision de méthode).** "On mesure avec le build de production. En développement, Vite sert les modules séparément : la taille d'un bundle n'a aucun sens en `npm run dev`."

### Slide 24, `React.lazy` et `Suspense` (9 min)

**À dire.** "`lazy` prend une fonction qui fait un import dynamique et retourne un composant chargé à la demande. Tant que le composant n'a jamais été affiché, aucun octet de son code n'est téléchargé. `Suspense` définit ce qui s'affiche pendant le chargement : un repli, ici 'Chargement'. Trois règles. Un : on déclare `lazy` au niveau du module, jamais dans un composant. Si je le déclare dans le corps, chaque rendu crée un nouveau composant lazy, React considère que c'est un autre composant, démonte, remonte, perd le state et fait clignoter le fallback. C'est l'erreur la plus fréquente du TP. Deux : le composant doit avoir un export par défaut. Pour un export nommé, on adapte avec un `.then` qui retourne `{ default: m.StatsView }`. Trois : tout `lazy` doit être sous un `Suspense`, sinon React lève une erreur explicite."

**Montrer (3 min, en live).** Dans le starter, convertir à la main `StatsView` en lazy : écrire la déclaration, entourer de `Suspense`. Lancer `npm run dev`, cliquer sur l'onglet Statistiques, ouvrir Network : un nouveau fichier est demandé au premier clic. Puis ajouter volontairement le `lazy` dans le corps du composant et montrer le clignotement du fallback. Annuler. (Ne montrer qu'une seule vue : l'autre est l'objet du TP.)

**Demander.** "Le `fallback` s'affiche-t-il à chaque changement d'onglet ?" (Non, seulement au premier chargement : ensuite le module est en cache. FAQ J2 Q18.) "`lazy` fonctionne-t-il avec un export nommé ?" (Pas directement : FAQ J2 Q17.)

**Pièges.** Erreur "Element type is invalid" : import nommé.

### Slide 25, Où découper ? (6 min)

**À dire.** "Deux familles. Par route : chaque page principale est un point de `lazy`. C'est le plus courant, le plus simple à mettre en place avec un routeur, et évident pour l'utilisateur. Par fonctionnalité : à l'intérieur d'une même page, une fonctionnalité secondaire, lourde et pas toujours utilisée devient son propre point de `lazy` : un éditeur riche, un graphique, un panneau de debug. Argus n'a qu'une seule page, les onglets Supervision, Statistiques et Debug capteurs vivent sur le même écran, mais un seul est visible à la fois. On découpe donc par fonctionnalité. Et `recharts` fait de la vue Statistiques un candidat naturel."

**Demander.** "Sur vos projets, quel serait le premier candidat au découpage ?" Laisser 1 minute de discussion : Julien (architecture) et Antoine (CMS custom, back-office) auront des exemples. Poser aussi : "Où est la limite ? Trop de petits morceaux, ça coûte aussi : des requêtes supplémentaires, des spinners en cascade."

**Pièges.** Ne pas dériver sur la configuration de Rolldown/Rollup (`manualChunks`) sauf demande.

### Slide 26, Fallback et gestion d'erreur (9 min)

**À dire.** "Un chargement peut échouer : réseau coupé, fichier introuvable après un déploiement. `Suspense` gère l'état de chargement, pas l'échec. Sans garde, une erreur de chargement plante tout l'arbre React au-dessus. La solution : une `ErrorBoundary`, avec la librairie `react-error-boundary`, qui enveloppe le `Suspense`. Dans cet ordre : boundary à l'extérieur, `Suspense` à l'intérieur. Et un détail qui piège tout le monde : `key={view}` sur la boundary. Sans cette clé, une fois la boundary passée en état d'erreur sur la vue Statistiques, elle y reste même quand on change d'onglet. La clé la remet à zéro à chaque changement de vue."

**Montrer (4 min, en live).**

1. Chrome DevTools, onglet Network, clic droit sur le fichier de la vue Statistiques, **Block request URL**.
2. Cliquer sur l'onglet : le message de repli s'affiche, l'onglet Supervision continue de fonctionner.
3. Retirer le `key={view}` de la boundary, refaire : le message d'erreur reste quand on change d'onglet.
4. Passer en **Slow 4G** pour voir le fallback "Chargement" plusieurs secondes.

**Demander.** "Pourquoi `ErrorBoundary` est-il à l'extérieur et non à l'intérieur du `Suspense` ?" (L'erreur est levée pendant la tentative de rendu du composant lazy, donc elle remonte vers la boundary la plus proche au-dessus : FAQ J2 Q19.)

**Transition.** "Dans le TP, vous aurez les deux vues, Statistiques et Debug, à découper et à protéger. Vous mesurerez avant et après avec `npm run build`, vous bloquerez la requête à la main, et les deux tests Playwright fournis doivent passer au vert."

---

## 14h00 à 15h00 : TP6, code splitting (1 h)

### Slide 27, Consigne

**Lancement (3 min).** "Notez le chiffre du build avant de commencer. Convertissez `StatsView` et `DebugView` en `lazy`, entourez de `Suspense`, ajoutez l'`ErrorBoundary`. Rebuild : comparez. Vérifiez dans Network. Bloquez la requête. Validez avec `npm run e2e` : deux tests sont rouges au départ, ils doivent passer au vert."

**Déroulé et repères.** Le `lazy` s'écrit en 10 minutes, les vérifications prennent le reste.

| Repère | Étape | Ce qu'on doit voir |
|---|---|---|
| 14h05 | Chiffre initial noté | environ 616 kB et avertissement de taille (la slide indique 617) |
| 14h15 | `lazy` et `Suspense` en place | Un fichier distinct apparaît au premier clic |
| 14h30 | `ErrorBoundary` avec `key` | Message d'erreur propre, les autres vues fonctionnent |
| 14h40 | Build après | Fichier principal à 202 kB, 2 fichiers en plus (`StatsView` 417 kB, `DebugView` 0,8 kB) |
| 14h50 | `npm run e2e` | Les deux tests de `code-splitting.spec.ts` sont verts |
| 14h55-15h00 | Débrief | |

**Posture.** TP en autonomie. Utiliser le temps pour revenir sur le TP5 de chaque stagiaire : relire son code, vérifier qu'il sait expliquer pourquoi `memo` seul ne servait à rien.

**Erreurs attendues.** Export nommé ; `lazy` déclaré dans le composant (très fréquent, clignotement du fallback) ; pas de `Suspense` au-dessus d'un composant lazy ; `ErrorBoundary` à l'intérieur de `Suspense` ; oublier la `key` sur la boundary ; conclure d'après `npm run dev`.

**Piège pour les plus avancés (Julien).** Un bouton « Réessayer » qui se contente de réinitialiser l'`ErrorBoundary` ne relance aucune requête : `lazy` garde en mémoire un import qui a échoué. Vérifié sur Argus en production : une seule requête, l'erreur revient. La solution crée un nouveau composant `lazy` à chaque tentative (`useMemo(() => lazy(loadStats), [attempt])`, `onReset` qui incrémente `attempt`) : deux requêtes, la vue s'affiche sans recharger la page. C'est le défi D6.1, et le cours complet §3.4.

**Bonus (pour les plus rapides).** Précharger la vue Statistiques au survol de l'onglet : `onMouseEnter={() => import("../views/StatsView")}`. Le module est alors déjà en cache au clic.

**Débrief (5 min).** Comparer les chiffres : fichier principal environ 67 % plus léger. Question : "Qu'est-ce qui coûte plus cher à l'utilisateur : 400 kB chargés une fois au premier clic sur l'onglet, ou 400 kB chargés à chaque visite ?" Conclure : "Le code splitting déplace un coût, il ne le supprime pas. Il le déplace là où il est rarement payé."

---

## 15h00 à 15h15 : Pause

Pendant la pause : vérifier que `npx playwright install chromium` est terminé chez chacun. Préparer le terminal avec `npm run test:run` (ou `npm test` pour la démonstration en mode watch).

---

## 15h15 à 15h45 : Tests (30 min)

### Slide 28, Section 4 (1 min)

**À dire.** "Vous avez corrigé des performances. Comment s'assurer que ça ne se dégrade pas, et que le comportement reste correct ? Les tests. 30 minutes de théorie, puis 1 heure de pratique."

### Slide 29, État de l'art : qui fait quoi (5 min)

**À dire.** "Vitest est le lanceur de tests enseigné ici, aligné avec Vite. React Testing Library est le choix par défaut pour les tests de composants : sa philosophie est de tester ce que voit et fait un utilisateur, pas les détails d'implémentation. jest-dom ajoute des matchers lisibles : `toBeVisible`, `toBeDisabled`. Playwright pilote un vrai navigateur pour les tests de bout en bout. La forme de la pyramide ne change pas : beaucoup de tests unitaires et de composants, rapides et ciblés, une couche plus fine d'intégration, et un nombre volontairement restreint de tests de bout en bout sur les parcours critiques."

**Repères historiques à dire en une phrase chacun.** `enzyme` n'a plus été publié depuis 2019 et n'a pas d'adaptateur officiel pour React 19 : un projet qui l'utilise est à migrer. `Jest` est largement présent sur l'existant et en React Native : son API est quasi identique à Vitest, donc ce qu'on apprend est transférable. `Cypress` reste rencontré, avec des concepts communs à Playwright.

**Demander.** "Quel outil de test utilisez-vous aujourd'hui sur vos projets ?" Jordan a le testing comme attente principale, Antoine ne pratique pas : prendre 1 minute. FAQ J2 Q23 (Jest vers Vitest), Q24 (pourquoi peu de tests E2E).

### Slide 30, Vitest : structure, matchers, mocks (5 min)

**À dire.** "`describe` regroupe des tests liés, `it` décrit un comportement. `expect(...).toBe` ou `toEqual` ou `toHaveBeenCalledWith` : une bibliothèque de matchers compatible avec celle de Jest. `vi.fn()` crée une fonction espion : elle enregistre ses appels, et vous pouvez ensuite vérifier qu'elle a été appelée avec tel argument. Un test décrit un comportement observable, pas l'implémentation interne. Dans l'exemple : on rend `HintForm`, on soumet un message, on vérifie que `onSubmit` a reçu ce message. On ne regarde pas son state interne."

**Montrer.** Écrire en direct un test minuscule sur `formatRemainingTime(90)` renvoie `"1:30"`, dans un fichier à côté de la fonction. Lancer `npm test` : Vitest relance à chaque sauvegarde. Dire : "les fonctions de test sont importées explicitement depuis `vitest`".

### Slide 31, Tester comme l'utilisateur (5 min)

**À dire.** "Trois principes. Un : interroger par rôle. `getByRole('button', { name: 'Envoyer' })` est proche de ce que perçoit l'utilisateur, et des lecteurs d'écran. Deux : interagir avec `userEvent` : saisie, clic, tabulation, des événements réalistes, pas des appels internes. Trois : vérifier ce qui est visible, `expect(screen.getByText(...))`, jamais le state. Ordre de préférence des requêtes : rôle, label, texte, et en dernier recours l'identifiant de test. Si un test casse quand on refactore sans changer le comportement, il testait l'implémentation."

**Demander.** "Pourquoi RTL décourage-t-il de tester l'état interne d'un composant ?" (Un test qui dépend de l'état interne casse au premier refactor, FAQ J2 Q20.)

**Pièges.** "Unable to find role" alors que l'élément est visible : le nom accessible ne correspond pas, ou l'élément est caché (FAQ J2 Q21). Le dire d'avance.

### Slide 32, Tester un hook avec des faux timers (6 min)

**Intention.** La slide la plus technique de l'après-midi. Elle contient le piège que les stagiaires rencontreront dans 20 minutes.

**À dire.** "`renderHook` exécute un hook dans un composant hôte minimal et expose son résultat dans `result.current`. `vi.useFakeTimers()` remplace les timers réels par des timers contrôlés manuellement : on avance le temps avec `vi.advanceTimersByTime`, sans attendre réellement. `act` garantit que les mises à jour de state déclenchées sont traitées avant l'assertion suivante. Et voici le piège, constaté en exécutant la solution : `useCountdown` arme son timer suivant *après* chaque re-rendu. Si j'avance de deux secondes dans un seul `act`, le compteur ne descend que d'une seconde : le deuxième timer n'existait pas encore pendant le bloc. Il faut avancer une seconde à la fois, chacune dans son `act`. Dernier réflexe : `vi.useRealTimers()` dans un `afterEach`, pour ne pas polluer les autres tests."

**Demander.** "À quoi sert `act`, au-delà de 'sinon j'ai un warning' ?" (Il force React à appliquer les mises à jour et les effets avant que le test continue : FAQ J2 Q22 et Q25.)

**À dire (annonce).** "C'est exactement le test que vous allez écrire pour le hook que vous avez extrait hier."

**Si retard.** Garder le piège et la règle "une seconde par `act`".

### Slide 33, Configurer Vitest et Testing Library (4 min)

**À dire.** "Vitest réutilise la configuration de Vite : on ajoute un bloc `test` dans `vite.config.ts`. L'environnement est `jsdom`, qui simule un navigateur dans Node. Un fichier de setup charge les matchers de jest-dom, et nettoie le DOM entre deux tests avec `cleanup`. Un détail qui bloque 1 stagiaire sur 3 : `defineConfig` doit être importé depuis `vitest/config`, pas depuis `vite`, sinon TypeScript ne connaît pas la clé `test`. `npm test` lance Vitest en mode watch : il rejoue les tests concernés à chaque sauvegarde. `npm run test:run` fait une exécution unique, utile en intégration continue."

**Montrer.** Le bloc de la slide. Préciser que les tests se placent à côté du code (`HintForm.test.tsx` à côté de `HintForm.tsx`).

### Slide 34, Isoler une dépendance avec `vi.mock` (4 min)

**À dire.** "`vi.mock` remplace un module entier par une version contrôlée, pour la durée du fichier de test. C'est l'outil quand le composant dépend de quelque chose de lent, aléatoire ou externe : un calcul coûteux, un appel réseau, une horloge. Dans Argus : `estimateCompletion` est volontairement lent. Je le remplace par une fonction qui retourne 42, et mon test devient rapide et déterministe. L'appel est automatiquement remonté en tête de fichier : c'est pourquoi on ne peut pas référencer une variable locale dans la fabrique. Règle d'or : ne mocker que ce qui est lent, aléatoire ou externe. Trop de mocks vident un test de son sens."

**Demander.** "Pourquoi `vi.mock` fonctionne-t-il même s'il est écrit après les `import` ?" (Hoisting, FAQ J2 Q26.)

**Transition vers le TP.** "Vous êtes équipés. Trois étapes : la configuration, `HintForm`, puis `useCountdown`. Si vous avez du temps, `RoomCard` avec `vi.mock`. Et une dernière chose très importante : vous allez casser volontairement votre code pour vérifier que vos tests servent à quelque chose."

---

## 15h45 à 16h45 : TP7, tester un composant et un hook (1 h)

### Slide 36, Consigne

**Lancement (3 min).** "Vitest, React Testing Library, jest-dom et jsdom sont installés mais pas configurés. Étape 0, configuration : dix minutes. Étape 1, `HintForm`, trois cas : envoi et champ vidé, message vide ou d'espaces, focus au montage. Étape 2, `useCountdown` avec timers simulés, trois cas. Étape 3, si le temps le permet, `RoomCard` avec `vi.mock`. À la fin, cassez le code testé pour vérifier qu'un test échoue."

**Déroulé et repères.** La configuration est souvent sous-estimée.

| Repère | Étape | Ce qu'on doit voir | Action formateur |
|---|---|---|---|
| 15h55 | Étape 0 | `npm run test:run` : aucun test, **Vitest peut sortir en erreur « No test files found »**, c'est normal. Avec `npm test` il attend simplement. Le setup est chargé | Prévenir avant : le message disparaît au premier test. Dépanner : `defineConfig` depuis `vitest/config`, chemin du setup, `include` oublié (erreur sur `e2e/code-splitting.spec.ts`) |
| 16h15 | Étape 1 | `HintForm.test.tsx` vert (3 cas) | Faire remarquer `userEvent.setup()` avant le rendu et `await` sur chaque interaction |
| 16h35 | Étape 2 | `useCountdown.test.ts` vert (3 cas) | Piège : un seul `act` de 2000 ms. Renvoyer à la slide 32 |
| 16h40 | Étape 3 (facultative) | `RoomCard.test.tsx` | Si manque de temps : le sacrifier, pas l'étape 2 |
| 16h40-16h45 | Casser et restaurer | Au moins un test échoue quand on décrémente de 2 | Étape 5 de la fiche |

**Posture.** Jordan est le plus concerné par ce TP : être près de lui. Antoine découvre le testing : lui expliquer la logique plutôt que la syntaxe ("pourquoi ce test existe"). Julien, qui s'intéresse moins aux tests, peut jouer le rôle d'attaquant : "écris un changement qui casse le code sans casser les tests" (c'est un excellent exercice de qualité de test).

**Erreurs attendues.** `defineConfig` importé depuis `vite` ; `userEvent` sans `await` ; chercher par classe CSS ; test du hook sans `vi.useRealTimers()` ; faux timers + `advanceTimersByTime(2000)` dans un seul `act` (le piège attendu) ; oublier le test "espaces seulement" : un cas limite classique.

**Troisième test du hook** (`onExpire` change entre deux rendus, c'est le dernier qui est appelé) : il vérifie le comportement de `useEffectEvent` vu hier. Si un stagiaire le trouve difficile, lui rappeler la slide 19 du jour 1.

**Défi bonus.** Pour Julien ou Antoine s'ils ont fini : écrire un test d'intégration sur `RoomList` qui vérifie que cliquer sur une carte met à jour la sélection dans le contexte (en enveloppant le composant dans le Provider).

---

## 16h45 à 17h00 : Playwright en démonstration et synthèse (15 min)

### Slide 35, Playwright : un parcours de bout en bout (8 min)

**Intention.** Une introduction guidée, **en live coding**, pas un TP. Demander à Jordan de prendre le clavier, avec toi à côté.

**À dire.** "Playwright pilote un vrai navigateur, comme un utilisateur. Il attend automatiquement que les éléments soient prêts : plus de délais fixes. Il cible par rôle accessible, comme Testing Library. L'installation se fait une fois : `npx playwright install chromium`. Un test de bout en bout valide un parcours entier, et on en garde peu, sur les parcours critiques : ils sont plus lents et plus coûteux à maintenir."

**Faire (live coding, 6 min).**

1. `npm run e2e` : observer le rapport.
2. Ouvrir `e2e/code-splitting.spec.ts` : lire le test de la slide (cliquer sur l'onglet Statistiques, vérifier le titre "Statistiques de session").
3. Écrire un nouveau test avec Jordan : aller sur `/`, cliquer sur le bouton de la salle *Le Tombeau Maudit*, vérifier que le titre de niveau 2 apparaît, cliquer sur un bouton "Marquer résolue", vérifier que la barre de progression passe à 33 %. (C'est le test du fichier `console.spec.ts` de la solution.)
4. Si le temps le permet : `npx playwright test --ui` pour le mode interactif.

**Pièges.** Téléchargement bloqué : plan B `channel: "chrome"` dans `playwright.config.ts` (FAQ J2 Q27). Le serveur de développement doit pouvoir démarrer : `playwright.config.ts` lance `npm run dev` tout seul, vérifier que le port 5173 n'est pas déjà pris.

**Dire en conclusion.** "Les specs d'acceptation fournies dans le starter décrivent le résultat attendu de chaque TP. Demain, vous aurez quatre tests Playwright qui décrivent ce que doit faire le TP8."

### Slide 37, Synthèse du jour 2 (7 min)

**À dire.** "Trois mots. Mesurer : compteurs, Profiler, Performance, un diagnostic chiffré, pas une intuition. Corriger : `memo`, `useMemo`, `useCallback`, un contexte stable, le code splitting. Garantir : des tests qui décrivent le comportement et qui protègent vos corrections. Si je ne retiens qu'une phrase : une optimisation sans mesure est une opinion. Et un fait à ne pas oublier : le compiler a fait en une ligne de configuration une grosse partie de ce que vous avez fait à la main, et ce que vous avez compris en le faisant à la main est ce qui vous permet de juger ce qu'il a fait."

**Demander.** Tour de table : "Un chiffre que vous retenez de la journée ?" (Exemple attendu : 6, 6, 6, 6, 6, ou 616 vers 202.) "Une question à traiter demain ?" Noter.

**Annonce de demain (2 min).** "Demain : gestion de l'état et TanStack Query. On va remplacer les données locales d'Argus et le simulateur de capteurs par une vraie API, avec chargement, erreurs, mutations, mise à jour optimiste, polling. Et l'après-midi, un créneau que vous choisissez : Tailwind, state global avec Zustand ou Jotai, formulaires, ou autre. Pensez ce soir à ce que vous aimeriez qu'on traite : on vote demain à 9h15."

**À faire pour toi après la journée (10 min).** Noter l'avancement de chacun, les points récurrents (souvent : contexte instable, `lazy` dans le corps, `act`). Vérifier que `npm run e2e` passe chez chacun avant demain (le starter du jour 3 est un autre projet, mais le contrôle de Playwright évite de perdre 10 minutes demain matin).

---

## Annexe : réponses éclair aux questions fréquentes du jour 2

| Question | Réponse en une phrase | Renvoi |
|---|---|---|
| Le Virtual DOM est-il plus rapide que le DOM ? | Non, c'est un compromis qui rend le déclaratif acceptable | FAQ J2 Q1 |
| `key={index}`, vraiment grave ? | Seulement si la liste peut changer d'ordre ou si les items ont un état | FAQ J2 Q3 |
| Un enfant qui rend pour rien, c'est un bug ? | Non, c'est le défaut, on corrige quand on a mesuré un coût | FAQ J2 Q4 |
| Pourquoi mes compteurs sont doublés ? | StrictMode en développement | FAQ J2 Q6 |
| Profiler ou Performance ? | Profiler pour "qui et pourquoi", Performance pour "est-ce ressenti" | FAQ J2 Q7 |
| Pourquoi apprendre le manuel avec le compiler ? | Pour lire, diagnostiquer et maintenir | FAQ J2 Q8 |
| `memo` sans effet ? | Chercher la prop instable (fonction inline, objet littéral) ou le contexte | FAQ J2 Q10, Q14 |
| Le compiler peut-il se tromper ? | Il est conservateur, il s'abstient plutôt que de risquer, `use no memo` existe | FAQ J2 Q11 |
| Comment l'activer ailleurs ? | Preset Babel avec `@rolldown/plugin-babel` sur Vite 8 | FAQ J2 Q12 |
| `memo` + compiler ? | Oui sur l'item de liste | FAQ J2 Q13 |
| Mémoïser ou déplacer le state ? | Déplacer d'abord, mémoïser si ce n'est pas possible | FAQ J2 Q15 |
| `lazy` et export nommé ? | `.then((m) => ({ default: m.X }))` | FAQ J2 Q17 |
| Pourquoi `Suspense` ne gère pas l'erreur ? | Il gère l'attente, `ErrorBoundary` gère l'échec | FAQ J2 Q19 |
| `getByRole` introuvable ? | Nom accessible différent ou élément caché | FAQ J2 Q21 |
| Pourquoi `act` ? | Appliquer les mises à jour avant l'assertion | FAQ J2 Q22 |
| Peu de tests E2E, pourquoi ? | Lents et coûteux à maintenir, réservés aux parcours critiques | FAQ J2 Q24 |
| Faux timers qui n'avancent pas ? | Une seconde par `act`, le timer suivant est armé après le re-rendu | FAQ J2 Q25 |
| `vi.mock` après les `import` ? | Hoisting automatique en tête de fichier | FAQ J2 Q26 |
| Playwright ne s'installe pas ? | `channel: "chrome"` ou démonstration sur le poste formateur | FAQ J2 Q27 |
