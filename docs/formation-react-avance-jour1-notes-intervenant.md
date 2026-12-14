# Formation React Avancé : Jour 1
## Notes d'intervenant (présentation `formation-react-avance-jour1.pptx`, 31 slides)

Document réservé au formateur. Il accompagne la présentation du jour 1 slide par slide et couvre aussi les TP, les pauses et les transitions, pour tenir le minutage de la grille horaire sans improviser.

**Comment l'utiliser.** Chaque slide a un budget de temps. Les textes marqués **À dire** sont rédigés à l'oral, au "vous", prêts à être paraphrasés (pas lus). Les autres rubriques sont des consignes pour toi :

- **Montrer** : démonstration ou fichier à ouvrir en direct.
- **Demander** : question à poser au groupe, avec la réponse attendue.
- **Pièges** : ce qui fait déraper le temps ou la compréhension, avec renvoi à la FAQ formateur (FAQ J1 Qn).
- **Si retard / Si avance** : ce qu'on coupe, ce qu'on ajoute.

Les budgets de temps incluent les questions et les démos : compter environ 90 à 110 mots dits par minute, le reste est de l'interaction.

---

## Le groupe : 3 stagiaires

D'après les questionnaires de préformation (à relire en 2 minutes avant 9h) :

| Stagiaire | Profil | Attentes | Conséquence pour le jour 1 |
|---|---|---|---|
| Julien | Software architect orienté backend. React + TypeScript, TanStack Query, zod, Tailwind + shadcn au quotidien | Faire des choix fondés sur des certitudes plutôt que des intuitions, pouvoir challenger ce que proposent les LLM, gagner en crédibilité face aux équipes React séniors, concevoir des architectures plus larges qu'une page | Solide en TS. Lui donner les "pourquoi" (modèle mental, règles des hooks), c'est ce qu'il vient chercher. Pousser les défis bonus des TP. |
| Jordan | Développeur front, 8 ans de React et Next.js, TypeScript "un peu", Zustand en production | Veille, remise à niveau sur l'écosystème, montée en compétence sur le testing (Vitest, RTL) et les librairies de gestion d'état | Le typage du TP1a est son point de progression. Insister sur les types d'événements. |
| Antoine | Directeur artistique et développeur front à mi-temps, full stack indépendant (PHP, Symfony, React, Zustand), 26 ans de métier | Optimiser la gestion du state dans des composants complexes, mémoïsation. Pas de pratique du testing | Très à l'aise sur les bases, moins sur les concepts internes. Le jour 2 l'intéressera le plus. |

**Fil conducteur à répéter pendant la journée** : un chiffre, un modèle mental, une règle. On ne cherche pas la liste exhaustive des API, on construit les raisons qui permettent de juger du code (y compris du code généré par une IA).

Les trois utilisent des outils d'IA au quotidien. Quand un stagiaire propose du code généré, la question à poser est toujours la même : "qu'est-ce qui rend ce code correct, et qu'est-ce qui le casserait ?"

---

## Repères de minutage

| Horaire | Durée | Contenu | Slides | Repère |
|---|---|---|---|---|
| 8h15-9h00 | | Avant l'arrivée : préparation | | Voir ci-dessous |
| 9h00-9h15 | 15 min | Accueil, tour de table, attentes | 1 à 2 | Slide 3 à 9h15 |
| 9h15-9h50 | 35 min | Théorie : environnement, ES6 avancé, TypeScript | 3 à 10 | Slide 11 à 9h50 |
| 9h50-10h35 | 45 min | **TP1a** | 11 | |
| 10h35-10h50 | 15 min | Pause | | |
| 10h50-11h35 | 45 min | Théorie : React, hooks, modèle mental | 12 à 19 | Slide 20 à 11h35 |
| 11h35-12h30 | 55 min | **TP1b** | 20 | |
| 12h30-13h30 | 1 h | Déjeuner | | |
| 13h30-13h50 | 20 min | Théorie : contextes | 21 à 24 | Slide 25 à 13h50 |
| 13h50-14h50 | 1 h | **TP2** | 25 | |
| 14h50-15h05 | 15 min | Pause | | |
| 15h05-15h20 | 15 min | Théorie : refs | 26 à 29 | Slide 30 à 15h20 |
| 15h20-16h15 | 55 min | **TP3** | 30 | |
| 16h15-16h45 | 30 min | Atelier libre, code reviews croisées | | |
| 16h45-17h00 | 15 min | Synthèse, questions, transition jour 2 | 31 | |

**Règle d'or du jour** : si une séquence de théorie déborde de plus de 3 minutes, couper dans les slides marquées "Si retard" plutôt que de rogner le TP. Le TP est 70 % de la valeur de la journée, et le groupe de 3 permet de rattraper en TP (suivi individuel).

---

## Avant 9h00 : check-list (45 min avant)

- [ ] Wifi, vidéoprojecteur ou partage d'écran, police de l'éditeur à 18 pt ou plus, zoom navigateur à 125 %.
- [ ] Deck jour 1 ouvert en mode présentateur, notes de ce document sur un second écran ou imprimées.
- [ ] Les zips sont prêts à être partagés : `argus-starter-jour1-tp1.zip` (remis au début du TP1a, pas avant, pour ne pas disperser l'attention).
- [ ] Test à blanc sur ta machine : `unzip`, `npm install`, `npm run dev`, ouvrir *Le Tombeau Maudit* (minuteur 45:00). `npm run type-check` doit afficher **5 erreurs** (voulu).
- [ ] `node -v` affiche 22 ou plus. Demander à chaque stagiaire de le vérifier à l'arrivée si ce n'est pas confirmé par mail.
- [ ] Solution du jour 1 (`argus-solution-jour1-formateur.zip`) décompressée dans un autre dossier, **non partagée**, prête à être ouverte pour les débriefs.
- [ ] Extension React Developer Tools installée sur leur Chrome si possible (utile dès aujourd'hui pour inspecter les composants, indispensable demain).

---

## 9h00 à 9h15 : Accueil (15 min)

### Slide 1, Couverture (2 min)

**À dire.** "Bienvenue. Je suis Romain Haye, développeur full stack depuis huit ans, TypeScript et React au quotidien, et je forme régulièrement sur ces sujets. Pendant trois jours on va travailler sur un seul projet, qui s'appelle Argus. Ce sera notre fil rouge. Le principe de la formation : un tiers de théorie, deux tiers de pratique. Je ne vais pas vous lire des slides : chaque séquence théorique est courte et immédiatement suivie d'un TP sur le projet."

**Faire.** Donner le cadre pratique : horaires, pauses (milieu de matinée, déjeuner, milieu d'après-midi), où trouver les toilettes, la machine à café, comment poser une question (n'importe quand, on coupe sans problème).

### Tour de table (9 à 10 min, 3 x 3 min)

**Demander.** À chacun : poste actuel, ce que vous faites de React au quotidien, une chose que vous aimeriez pouvoir expliquer à la fin de la formation que vous ne pouvez pas expliquer aujourd'hui.

**Écouter pour ajuster.** Les attentes déjà connues sont dans le tableau du groupe plus haut. Les reformuler à voix haute prouve qu'on les a lues et cadre la journée : "Julien, vous voulez pouvoir justifier des choix, Jordan, vous voulez consolider le testing et l'écosystème, Antoine, vous voulez optimiser le state. Le programme y répond : les concepts aujourd'hui, la performance et les tests demain, l'état serveur après-demain."

**Noter** sur un coin de feuille : tout sujet bonus proposé pour le créneau modulable du jour 3 (Tailwind, Zustand, formulaires, architecture, testing avancé). Le vote se fera jeudi matin.

### Slide 2, Au programme aujourd'hui (3 min)

**À dire.** "Voici la journée en trois temps. D'abord des rappels : environnement, ES6, TypeScript, pour que tout le monde parte avec le même vocabulaire. Puis les hooks avancés : on ne retiendra pas une liste d'API, on va comprendre ce que React fait réellement quand il appelle un composant, parce que ce modèle mental explique toutes les règles et tous les bugs. Enfin les contextes et les références. Entre chaque séquence, un TP sur Argus : typage, extraction de hooks, suppression du prop drilling, pilotage du DOM."

**Montrer.** Lancer le starter une fois sur ton poste et cliquer sur *Le Tombeau Maudit* : minuteur, énigmes, fil d'événements, formulaire d'indice. Présenter Argus en une phrase : "une console de maître du jeu d'escape game, qui supervise plusieurs salles".

**À retenir pour toi.** Le ratio 1/3 théorie, 2/3 pratique est un engagement : le rappeler si on dérape.

**Transition.** "Commençons par les rappels. Pas de panique, c'est rapide, mais je vous demande une attention particulière à deux idées : la comparaison par référence et les closures. Elles reviennent à chaque slide ensuite."

---

## 9h15 à 9h50 : Rappels, environnement et ES6 (35 min)

### Slide 3, Section 1 (1 min)

**À dire.** "35 minutes, six slides courtes, puis TP1a. Je vous demande juste de me dire si un point est déjà acquis : je saute volontiers."

### Slide 4, npm, yarn, npx, Node, V8 (4 min)

**Intention.** Rappel rapide, sans s'éterniser. Vérifier que tout le monde sait ce que fait chaque outil et qu'on a le même Node.

**À dire.** "Node.js, c'est un environnement qui exécute du JavaScript en dehors du navigateur. Il s'appuie sur V8, le moteur de Chrome, qui compile et exécute le JS. Node ajoute autour les API qu'un navigateur n'expose pas : fichiers, réseau, processus. npm est à la fois le registre des paquets et le client en ligne de commande qui installe les dépendances. Yarn est une alternative née pour corriger deux défauts historiques de npm : le déterminisme des installations, avec le lockfile, et la vitesse. Aujourd'hui, ils sont équivalents pour 95 % des usages, pnpm est le troisième acteur qu'on croise beaucoup. npx, lui, exécute le binaire d'un paquet sans l'installer globalement : c'est ce qu'on utilise pour lancer un outil ponctuel."

**Demander.** "Quelqu'un utilise yarn ou pnpm en ce moment ? Pourquoi ?" (2 réponses suffisent, Antoine utilise pnpm : une bonne occasion de dire que ce choix est un choix d'équipe, pas un choix technique universel, FAQ J1 Q1.)

**Montrer.** Dans un terminal : `node -v`, `npm -v`. Puis dire que dans le starter, c'est `npm install` qui lit `package.json` et le lockfile.

**À retenir.** Le lockfile garantit que tout le groupe a exactement les mêmes versions. C'est la raison pour laquelle personne ne doit supprimer `package-lock.json` pendant la formation (FAQ J1 Q2).

**Pièges.** Un stagiaire sans Node récent : ne pas perdre 10 minutes maintenant, le prendre en binôme au TP1a et régler après la pause.

**Si retard.** Ne parler que du lockfile et de `node -v`.

### Slide 5, Primitives et références (5 min)

**Intention.** C'est LE prérequis du jour 2. Il faut que la phrase "`{n:1} === {n:1}` est faux" soit acquise et ressentie.

**À dire.** "En JavaScript, il y a deux familles de valeurs. Les primitives : chaînes, nombres, booléens, null, undefined, symboles, bigint. Elles se comparent par valeur : trois égale trois, 'salle' égale 'salle'. Les objets, les tableaux et les fonctions se comparent par référence. Deux objets qui ont exactement le même contenu mais qui ont été créés séparément ne sont jamais égaux avec `===`. Par contre, si `z` pointe vers le même objet que `x`, alors `x === z` est vrai. Pourquoi je vous raconte ça dans une formation React ? Parce que React compare tout par référence : les props, les dépendances d'un `useEffect`, les valeurs d'un contexte. Un objet recréé à chaque rendu est, pour React, un changement, même s'il contient exactement les mêmes valeurs. Gardez cette phrase en tête, on s'en sert demain pendant toute la journée."

**Demander.** "Que vaut `[1, 2] === [1, 2]` ?" (faux). "Et `const a = []; const b = a; a === b` ?" (vrai). "Et si je fais `b.push(3)`, que contient `a` ?" (`[3]`, c'est le même objet : introduire le mot mutation).

**Pièges.** `Object.is` et `NaN`, `-0` : ne pas dériver, renvoyer à FAQ J1 Q4 si un stagiaire creuse. Dire que React utilise `Object.is` en interne pour comparer.

**Si retard.** Garder la question `[1,2] === [1,2]` et la phrase sur React.

### Slide 6, Closures (5 min)

**Intention.** Poser la notion de "valeur périmée" (stale closure) qui sert tout le reste de la journée.

**À dire.** "Une closure, c'est une fonction qui se souvient des variables de l'endroit où elle a été créée. Dans l'exemple, `makeCounter` crée une variable `count`, et retourne une fonction qui l'incrémente. `count` n'a pas disparu quand `makeCounter` a fini : la fonction retournée la garde en vie. Chaque appel à `next()` incrémente la même variable. Là où ça devient important pour React : chaque rendu d'un composant est un appel de fonction, qui crée de nouvelles variables et de nouvelles fonctions, donc de nouvelles closures. Un handler ou un `setTimeout` créé pendant un rendu voit les valeurs de CE rendu, pas celles des rendus suivants."

**Montrer (optionnel, 1 min).** Au tableau ou dans l'éditeur :

```tsx
function Counter() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => console.log(count), 1000);
    return () => clearInterval(id);
  }, []); // volontairement vide
}
```

"Qu'est-ce qui s'affiche après trois clics sur le bouton qui incrémente ?" Réponse : toujours 0. L'intervalle a été créé au premier rendu, sa closure voit `count` à 0. On y reviendra avec `useEffectEvent`.

**Demander.** "Vous avez déjà eu un bug de valeur qui ne se met pas à jour dans un `setTimeout` ou un handler ?" (Presque tout le monde a la main levée, c'est le bon moment pour dire que ce n'est pas un bug de React.)

**Pièges.** Ne pas parler de fuite mémoire (FAQ J1 Q3) sauf question.

### Slide 7, Mémoization : le concept (4 min)

**Intention.** Concept pur, indépendant de React. Les hooks de mémoization seront traités demain.

**À dire.** "Mémoïser, c'est garder le résultat d'un calcul pour ne pas le refaire quand les entrées sont identiques. Dans l'exemple, on a un cache indexé par l'argument, et on ne calcule que si l'argument n'est pas dans le cache. React reprend cette idée avec `memo`, `useMemo` et `useCallback`, qu'on verra demain. Mais gardez un réflexe : mémoïser a un coût, en mémoire et en comparaison. Ce n'est utile que si le calcul est cher, ou si la référence compte, ce qui nous ramène à la slide précédente."

**Demander.** "Pourquoi ce `memoize` ne marcherait pas avec un objet comme argument ?" (Map compare par référence : un nouvel objet de même contenu est un cache miss. Excellent pont avec la slide 5.)

**Pièges.** Ne pas entrer dans `React.memo` aujourd'hui (FAQ J1 Q5 pour la comparaison avec un cache HTTP).

**Si retard.** 2 minutes, juste la définition et le coût.

### Slide 8, Promesses et async/await (4 min)

**Intention.** Un point du programme officiel qui était absent. Rappel express, avec trois idées qui reviennent dans React.

**À dire.** "Une promesse est le résultat futur d'une opération asynchrone : un appel réseau, un timer. Elle est dans un de trois états : en attente, résolue ou rejetée, et une fois réglée elle ne change plus jamais. `async`/`await` est une écriture plus lisible de la même chose : une fonction `async` retourne toujours une promesse, `await` met la fonction en pause jusqu'à ce que la promesse soit réglée, et les erreurs se gèrent avec `try/catch`. `Promise.all` lance plusieurs opérations en parallèle et attend la plus lente. Trois points reviennent dans React. Un : `fetch` ne rejette que sur une panne réseau, pas sur une réponse 404 ou 500. Si vous ne testez pas `res.ok`, votre code croit que tout va bien. C'est l'erreur la plus fréquente du TP de jeudi. Deux : le callback d'un `useEffect` ne peut pas être `async`, parce qu'il retournerait une promesse alors que React attend une fonction de nettoyage ou rien. Trois : si l'identifiant change pendant qu'une requête est en vol, la réponse tardive peut écraser la bonne, on appelle ça une race condition. Ce sont des problèmes que TanStack Query traite pour vous, et c'est pour ça qu'on le verra jeudi."

**Demander.** Quiz éclair : `console.log(1); Promise.resolve().then(() => console.log(2)); console.log(3);` "Dans quel ordre ?" Réponse : 1, 3, 2. Les callbacks de promesses passent par la file de microtâches, après le code synchrone en cours. À ne creuser que si le groupe accroche.

**Pièges.** `await` dans un `useEffect` (FAQ J1 Q5 bis). Ne pas détailler la file d'événements.

**Si retard.** Sauter le quiz et `Promise.all`, garder les trois points React.

### Slide 9, TypeScript : typer les props (7 min)

**Intention.** Préparer le TP1a. Julien est à l'aise, Jordan beaucoup moins : s'adresser à lui.

**À dire.** "Cette formation est en TypeScript de bout en bout. Pour typer les props d'un composant, on déclare une `interface` ou un `type`, et on annote le paramètre de la fonction, pas le composant. Pas besoin de `React.FC` : TypeScript infère le type de retour, et `React.FC` apporte plus de verbosité que de valeur. Les props optionnelles se déclarent avec un point d'interrogation, et une prop de type fonction se décrit avec sa signature complète : ici `onExpire?: () => void`. Pour les enfants, le type est `React.ReactNode`. Sur `interface` ou `type` : convention d'équipe, pas de guerre de religion. Mon critère : `interface` pour une forme d'objet simple, `type` dès que j'ai besoin d'unions ou d'intersections."

**Montrer.** Ouvrir `RoomHeader.tsx` dans le starter : "voilà un composant sans aucun type". Survoler les paramètres pour voir `any` implicite. Ne rien corriger : c'est le TP.

**Demander.** "Qu'est-ce que TypeScript vous dit quand une prop optionnelle n'est pas passée et que vous l'utilisez comme si elle l'était ?" (`possibly undefined`, l'erreur est un cadeau.)

**Pièges.** Vouloir typer le retour de chaque fonction (FAQ J1 Q13). `React.FC` : si un stagiaire l'utilise par habitude, lui dire que ce n'est plus dangereux depuis les types React 18 (plus de `children` implicite), simplement moins utile (FAQ J1 Q12).

**Si retard.** Montrer seulement l'interface et la signature.

### Slide 10, TypeScript : typer les événements (5 min)

**À dire.** "Chaque événement DOM a un type générique qui dépend de l'élément. Pour un champ de saisie, c'est `React.ChangeEvent<HTMLInputElement>`, pour la soumission d'un formulaire `React.SubmitEvent<HTMLFormElement>` (`React.FormEvent` est déprécié depuis `@types/react` 19.2, l'éditeur le barre). Si vous confondez les deux, TypeScript refuse `e.target.value` : et c'est une bonne chose, ça vous dit que ce que vous croyez manipuler n'est pas ce que vous manipulez. Astuce : quand le handler est écrit directement dans le JSX, TypeScript infère le type tout seul. Survolez `e` dans `onChange={(e) => ...}` pour voir le type, puis copiez-le pour typer une fonction extraite. Dernier point, qui n'est pas du typage : oubliez `e.preventDefault()` dans `handleSubmit` et la page se recharge à chaque envoi du formulaire."

**Montrer.** Dans l'éditeur, écrire `<input onChange={(e) => ...} />`, survoler `e`. Puis extraire le handler en fonction nommée et laisser TypeScript râler : c'est l'exacte erreur du TP1a (FAQ J1 Q11).

**Transition vers le TP.** "Vous avez tout ce qu'il faut. Le starter, c'est un projet qui marche mais qui ne type-check pas. Votre objectif : faire passer `npm run type-check` de 5 erreurs à 0, sans changer le comportement visible."

---

## 9h50 à 10h35 : TP1a, prise en main et typage (45 min)

### Slide 11, Consigne

**Lancement (5 min).** Partager le zip. Montrer à l'écran les trois commandes : `unzip`, `npm install`, `npm run dev`. Préciser, avant qu'ils lancent `build`, que `npm run type-check` et `npm run build` **échouent au départ**, c'est voulu : ne pas chercher un problème d'installation.

**Consigne à voix haute.** "Un : lancez le starter, cliquez sur la salle du Tombeau Maudit, parcourez l'arborescence dans l'éditeur. Deux : typez `RoomHeader` avec une interface. Trois : typez `HintForm` : ses props, le handler de soumission et l'événement de changement du champ. Quatre : `npm run type-check` à zéro erreur, `npm run build` qui passe. Besoin d'aide : la fiche de cours du jour 1, paragraphe 2.4."

**Déroulé et points de contrôle.**

| Repère | Où ils doivent en être | Si ce n'est pas le cas |
|---|---|---|
| 9h55 | Tous ont `npm run dev` qui tourne | Dépanner les installs (Node, proxy) avant tout |
| 10h10 | `RoomHeader` typé, début de `HintForm` | Renvoyer à la fiche §2.4 plutôt que d'expliquer |
| 10h25 | `HintForm` typé, `type-check` à 0 | Montrer le survol de `e` dans un handler inline |
| 10h30 | Tous terminés | Débrief |

**Posture.** Circuler en commençant par Jordan (typage), puis Antoine, puis Julien. Ne jamais taper à leur place. Questions à poser plutôt que des solutions : "Qu'est-ce que TypeScript te dit exactement ?", "Sur quelle ligne ?", "Quel est le type de `e` quand tu survoles le handler inline ?"

**Erreurs attendues** (corrigé J1) : `React.FC<HintFormProps>` par réflexe, oubli de `e.preventDefault()`, `React.FormEvent` (déprécié, texte barré) à la place de `React.SubmitEvent`, ou au lieu de `React.ChangeEvent<HTMLInputElement>`.

**Défi bonus** pour qui termine tôt (Julien en général) : ajouter `onExpire?: () => void` à `RoomHeader` et faire en sorte que TypeScript refuse un appel avec un mauvais type ; ou taper `GameEvent` en union discriminée. Autre option : relire le fichier `types.ts` et repérer ce qu'on pourrait rendre plus strict.

**Débrief (5 min, 10h30).** Ouvrir la solution à l'écran : `RoomHeader` puis `HintForm`. Demander : "Quelle erreur de TypeScript vous a le plus appris ?" Conclure : "Un `any` implicite est une dette silencieuse : le compilateur vous aide à ne pas la contracter."

---

## 10h35 à 10h50 : Pause

Pendant la pause : préparer la slide 12, ouvrir `RoomDetail.tsx` dans l'éditeur pour le TP1b. Demander à Jordan si son typage est bien terminé.

---

## 10h50 à 11h35 : Hooks et fonctionnement interne (45 min)

### Slide 12, Section 2 (1 min)

**À dire.** "On passe aux hooks. Là, je vais vous demander de ne pas retenir de liste d'API, mais un modèle mental. Si vous le comprenez, vous retrouvez toutes les règles par vous-mêmes, et vous pouvez juger du code qu'on vous soumet, y compris celui d'une IA."

### Slide 13, React fondamentaux : trois idées (6 min)

**Intention.** Rappel rapide, mais avec des petits pièges qui ancrent le "state = photo".

**À dire.** "Trois idées. Un : JSX, c'est du JavaScript déguisé. Les accolades acceptent des expressions, pas des instructions : pas de `if` ni de `for` dedans. Les listes ont besoin d'une `key` stable, on en reparle demain. Deux : les props sont en lecture seule. Les données descendent du parent vers l'enfant, un composant ne modifie jamais ses props. Trois, la plus importante : le state est une photo. À chaque rendu, vous avez la valeur du state à cet instant. `setState` ne modifie pas la variable que vous avez sous les yeux, il programme le rendu suivant."

**Demander (le classique).** "Si j'écris `setCount(count + 1)` trois fois de suite dans un handler, de combien `count` augmente-t-il ?" Réponse : de 1. Les trois appels lisent la même photo. "Et avec `setCount(c => c + 1)` trois fois ?" De 3 : chaque appel reçoit la valeur la plus récente (FAQ J1 Q9).

**À dire (règle d'or).** "Ne stockez pas dans un state ce que vous pouvez calculer à partir d'un autre state ou des props. Ce point sera illustré en TP1b avec `solvedCount`, qui est dérivé de `puzzles`."

**Pièges.** Ne pas dériver sur le batching automatique : une phrase suffit. JSX n'est pas du HTML (FAQ J1 Q6), pas besoin de plus.

### Slide 14, useEffect : dépendances et nettoyage (6 min)

**À dire.** "`useEffect` s'exécute après le rendu, quand une de ses dépendances a changé. La règle : tout ce que l'effet lit doit figurer dans le tableau de dépendances. Ce n'est pas une suggestion du linter, c'est une garantie : l'effet n'a de sens que s'il voit les valeurs du rendu où il a été déclenché. La fonction retournée est le nettoyage : elle s'exécute avant la prochaine exécution de l'effet et au démontage. Dans l'exemple du minuteur, sans le `clearTimeout`, un changement de salle laisse tourner l'ancien minuteur. Et ce minuteur continue de modifier un state qui n'existe plus."

**Montrer.** Dans le starter, ouvrir `RoomDetail.tsx` : le `useEffect` actuel avec `setTimeout`. Supprimer le `clearTimeout`, changer de salle plusieurs fois, ouvrir la console : si on a laissé un `console.log` dans l'effet, plusieurs lignes s'empilent. Remettre le cleanup. (1 min maximum.)

**Demander.** "Pourquoi `setSecondsLeft((s) => s - 1)` plutôt que `setSecondsLeft(secondsLeft - 1)` ?" (La forme fonctionnelle évite de dépendre de la valeur capturée.)

**Pièges.** `StrictMode` monte, démonte, remonte chaque composant en développement : un effet sans cleanup se voit immédiatement, c'est volontaire. À mentionner en une phrase.

**Si retard.** Rester sur "dépendances" et "cleanup", sans la démo.

### Slide 15, Le modèle mental d'un hook (7 min)

**Intention.** Le cœur de la journée. Dessiner au tableau, ne pas lire.

**À dire.** "Voici ce que fait React à chaque rendu, en quatre temps. Un : il appelle votre fonction composant, du début à la fin. Deux : chaque `useState`, chaque `useEffect` lit ou écrit une case dans une liste, associée à ce composant, à la position qui correspond à l'ordre d'appel. Pas au nom de la variable, à l'ordre. Trois : le corps de la fonction crée de nouvelles closures qui capturent les props et le state de CE rendu. Quatre : React met à jour le DOM, puis exécute les effets. Retenez cette image : un composant, c'est une liste de cases ordonnées, et une fonction qui est rappelée à chaque rendu."

**Faire.** Dessiner au tableau : `[state0: 0] [state1: "abc"] [effect0: deps]`. Faire un rendu, puis un second après un `setState`, en recopiant les valeurs. "L'ordre est tout."

**Demander.** "Qu'est-ce qui se passerait si, au deuxième rendu, un des `useState` était sauté ?" (Les cases se décalent, React associe le mauvais state à la mauvaise case. C'est la slide suivante.)

**Pièges.** Ne pas descendre au niveau des fibers ni de l'implémentation. Si Julien pousse la question : "c'est une liste chaînée de hooks attachée à la fiber du composant, mais le modèle mental suffit pour raisonner juste".

### Slide 16, Les règles des hooks : le pourquoi (6 min)

**À dire.** "Deux règles. Pas de hook dans une condition, une boucle ou une fonction imbriquée. Et pas de hook après un `return` anticipé. Vous connaissez la règle, maintenant vous connaissez la raison : React identifie un hook par sa position d'appel. Si un rendu saute un hook, tous ceux d'après sont décalés, et React donne à un `useState` la case d'un autre. Il y a une exception documentée, introduite par React 19 : `use()` peut être appelé conditionnellement, parce qu'il ne repose pas sur le même mécanisme d'ordre d'appel. Il n'y a aucune autre exception."

**Demander.** "Je veux un hook seulement pour les salles de plus de 10 énigmes, comment je fais ?" Réponse : j'appelle toujours le hook, et je mets la condition à l'intérieur, ou je sépare en deux composants (c'est exactement la structure du TP8 jeudi). FAQ J1 Q14 et Q15.

**Pièges.** Mentionner que le linter (règle `react-hooks`) attrape ces erreurs : ne pas se contenter de s'y fier sans comprendre.

### Slide 17, useReducer (5 min)

**À dire.** "`useReducer` est une alternative à `useState` quand la logique de mise à jour devient riche. Le reducer est une fonction pure : il prend l'état et une action, et retourne le nouvel état. Les actions se typent avec une union discriminée, ici `solve` ou `skip`, et TypeScript vérifie que vous avez traité tous les cas. Pour la plupart des composants, un seul `useState` suffit. `useReducer` devient utile quand plusieurs valeurs évoluent ensemble, quand les transitions sont nombreuses, ou quand vous voulez tester la logique de transition isolément, sans composant."

**Montrer.** Au tableau, `dispatch({ type: "solve", id })`. Ne pas pousser plus loin, c'est un aperçu (FAQ J1 Q16).

**Demander.** "Dans Argus, où verriez-vous un reducer ?" (La progression des énigmes avec plusieurs états `locked`, `solved`, `skipped`, ou la file d'indices d'une salle.)

**Si retard.** 3 minutes, sans montrer le code.

### Slide 18, useMemo et useCallback : un aperçu (4 min)

**À dire.** "Teaser pour demain. `useMemo` mémoïse la valeur retournée par une fonction : elle n'est recalculée que si les dépendances changent. `useCallback` mémoïse la référence d'une fonction. Les deux reposent sur la comparaison par référence de la slide 5. Sans eux, un objet, un tableau ou une fonction est recréé à chaque rendu, avec une nouvelle référence à chaque fois. On ne s'y attarde pas aujourd'hui : demain on mesurera, on corrigera, et on verra le compilateur qui fait ce travail à notre place."

**Pièges.** Ne pas entrer dans `React.memo`. Si un stagiaire dit "je mets `useCallback` partout", répondre : "demain, on mesure si ça sert à quelque chose".

### Slide 19, Hook personnalisé : useCountdown (10 min)

**Intention.** C'est la solution attendue du TP1b, présentée comme exemple travaillé. Prendre le temps, c'est la slide pivot.

**À dire.** "Un hook personnalisé, c'est une fonction dont le nom commence par `use` et qui appelle d'autres hooks. Elle permet d'extraire une logique avec du state, sans changer la hiérarchie des composants : pas de composant wrapper, pas de render props. Voici `useCountdown`. Il prend un nombre de secondes initial et un callback `onExpire` optionnel. Il garde les secondes restantes dans un state, et il programme un `setTimeout` d'une seconde, avec un cleanup. Quand on arrive à zéro, il appelle `onExpire`. Là où c'est subtil : `onExpire` est une fonction passée par le parent, recréée à chaque rendu du parent. Si je la mets dans les dépendances de l'effet, l'effet se redéclenche à chaque rendu du parent. Si je ne la mets pas, je lis une version périmée, c'est exactement le problème de closure de la slide 6. React 19.2 apporte `useEffectEvent`, qui lit toujours la dernière version du callback sans faire partie des dépendances de l'effet."

**Montrer.** Parcourir le code dans l'ordre : le state, `useEffectEvent`, l'effet avec sa branche `left <= 0`, le cleanup, le `return`.

**Règles à dire explicitement sur `useEffectEvent`.** On ne l'appelle que depuis un effet (ou un autre Effect Event). On ne le passe pas en prop et on ne le met pas dans les dépendances. Il n'est pas là pour contourner les dépendances à la légère : il sert quand une valeur doit être lue "au moment où l'événement se produit", pas "re-synchronisée" quand elle change (FAQ J1 Q17 et Q18).

**À dire (note historique).** "Avant React 19.2, on stockait `onExpire` dans un `useRef` et on le réassignait à chaque rendu. Ce pattern reste correct, vous le verrez encore beaucoup dans le code existant, mais pour du code neuf, c'est `useEffectEvent`."

**Demander.** "Pourquoi le hook ne retourne que `secondsLeft` et pas `setSecondsLeft` ?" (Encapsulation : le composant n'a besoin que de lire.) "Pourquoi `[left]` comme dépendance et pas `[]` ?" (L'effet doit se réarmer à chaque seconde.)

**Pièges.** Si le groupe se disperse sur `useEffectEvent`, recentrer : "l'essentiel aujourd'hui, c'est d'extraire une logique avec state dans une fonction `use...`".

**Transition vers le TP.** "Dans `RoomDetail`, le minuteur est écrit en dur dans un `useEffect`. Vous allez l'extraire. Et vous allez aussi extraire la progression des énigmes dans un deuxième hook, `usePuzzles`, que je ne vous montre pas : c'est à vous."

---

## 11h35 à 12h30 : TP1b, extraire des hooks (55 min)

### Slide 20, Consigne

**Lancement (5 min).** Ouvrir `RoomDetail.tsx` à l'écran. Le montrer : le minuteur, `puzzles`, `solvedCount`, `events`. "Ça marche, mais tout est mélangé. Vous allez le rendre lisible, réutilisable et testable."

**Consigne à voix haute.** "Un : extraire `useCountdown(initialSeconds, onExpire)`. Deux : extraire `usePuzzles(initialPuzzles)`, qui retourne la liste, une fonction pour résoudre une énigme et le taux de progression. Posez-vous la question : `solvedCount` doit-il vraiment rester un state ? Trois : réintégrer les deux hooks dans `RoomDetail`. Quatre : vérifier que le comportement est identique : décompte, résolution, barre de progression. Aide : fiche de cours §3.1 et §3.5."

**Déroulé et points de contrôle.**

| Repère | Où ils doivent en être | Si ce n'est pas le cas |
|---|---|---|
| 11h50 | `useCountdown` extrait et fonctionnel | Renvoyer à la slide 19 plutôt que de réexpliquer |
| 12h10 | `usePuzzles` écrit | Poser la question "solvedCount : pourquoi deux states ?" |
| 12h20 | `RoomDetail` allégé, comportement vérifié | Vérifier le changement de salle (minuteur réinitialisé grâce à `key`) |
| 12h25 | Tous terminés | Débrief |

**Posture.** `useCountdown` va vite si l'exemple a été assimilé. `usePuzzles` est le vrai sujet : c'est là que se pose la question de la valeur dérivée. Ne pas donner la réponse, guider : "Si `solvedCount` et `puzzles` divergent, lequel croit-on ?"

**Erreurs attendues** : oublier le cleanup ; muter `puzzles[i].status = "solved"` au lieu de `.map` (aucun rendu car la référence du tableau ne change pas, pont avec la slide 5) ; mettre `onExpire` dans les dépendances au lieu d'utiliser `useEffectEvent` ; changer de salle et voir un minuteur qui continue (cela vient de `key={selectedRoom.id}` sur `RoomDetail`, présent dans le starter : un changement de `key` démonte et remonte le composant, donc réinitialise tout son state, point à reprendre demain slide 6 du jour 2).

**Défi bonus** : écrire un test papier de `useCountdown` (que testeriez-vous ?) : on le fera vraiment au TP7. Ou : faire de `useCountdown` un hook qui accepte aussi une fonction `pause`.

**Débrief (5 min, 12h25).** Ouvrir la solution. Insister sur : (1) `RoomDetail` ne contient plus de logique de minuteur, (2) `solvedCount` a disparu, la progression est calculée à chaque rendu, (3) les hooks sont typés. Question : "Qu'est-ce qui rend `usePuzzles` testable sans composant ?" (C'est une fonction, on peut l'appeler avec `renderHook`, FAQ J1 Q19.)

---

## 12h30 à 13h30 : Déjeuner

Pendant la pause : relire les slides 21 à 24, ouvrir `Dashboard.tsx`, `Sidebar.tsx`, `RoomList.tsx`, `RoomCard.tsx` côte à côte pour montrer la chaîne de props.

---

## 13h30 à 13h50 : Contextes React (20 min)

### Slide 21, Section 3 (1 min)

**À dire.** "Après-midi : comment partager une donnée sans la faire passer par tous les niveaux. 20 minutes de théorie, puis TP2."

### Slide 22, Le problème : le prop drilling (5 min)

**À dire.** "Dans Argus, `App` possède la salle sélectionnée. Pour qu'une `RoomCard` sache si elle est sélectionnée, la valeur traverse `Dashboard`, `Sidebar`, `RoomList`, jusqu'à `RoomCard`. `Dashboard`, `Sidebar` et `RoomList` ne l'utilisent pas, ils la transmettent. Conséquence : chaque composant intermédiaire dépend d'une donnée qui ne le concerne pas. Si je change cette donnée, par exemple pour passer d'un identifiant à un objet complet, je dois modifier toute la chaîne. C'est ce qu'on appelle le prop drilling."

**Montrer.** Ouvrir les quatre fichiers du starter et suivre `selectedRoomId` à la souris, du state dans `App` jusqu'à `RoomCard`. 1 minute.

**Demander.** "Quels sont les trois remèdes que vous connaissez ?" (Composition, avec `children` ou des slots ; Context ; state manager externe. Noter les réponses, elles servent à la slide 24 et au jour 3.)

**Pièges.** Le prop drilling n'est pas toujours un problème : passer une prop à deux niveaux est parfaitement acceptable. La composition (passer un composant en `children`) résout une partie des cas sans Context.

### Slide 23, createContext, Provider, useContext (8 min)

**À dire.** "Un contexte se fait en trois pièces. `createContext` crée le canal, avec une valeur par défaut, ici `null`. Le Provider fournit la valeur à tous ses descendants. `useContext` la lit n'importe où dessous. Deux points de style. Un : en React 19, on écrit directement `<GameSessionContext value={...}>`, sans `.Provider`. L'ancienne syntaxe fonctionne encore et sera dépréciée plus tard. Deux : on n'expose jamais `useContext(Ctx)` directement. On écrit un hook, `useGameSession`, qui vérifie que le Provider est bien présent, et lève une erreur claire sinon. Sans ça, vous obtenez 'Cannot read properties of null', très loin de la cause."

**Montrer.** Parcourir le code de haut en bas : le type `GameSession | null`, la valeur du Provider, le hook gardien. Préciser que `children` est typé `ReactNode` : c'est le détail qui évite un `any` implicite.

**Demander.** "Pourquoi la valeur par défaut est `null` et pas un objet avec des valeurs factices ?" (Pour forcer l'erreur explicite quand le Provider est oublié.) "Quelle différence entre `use(Context)` et `useContext(Context)` ?" (`use` peut être appelé conditionnellement, FAQ J1 Q23.)

**Pièges.** Un stagiaire qui écrit `.Provider` par habitude : ne pas corriger sèchement, dire que ça marche et ce que la nouvelle syntaxe change (FAQ J1 Q22).

**Si retard.** 6 minutes : montrer le code d'un trait, sans questions.

### Slide 24, Bonnes pratiques et pièges (6 min)

**À dire.** "Trois pièges. Un : tout composant qui consomme un contexte se re-rend quand la valeur change, même s'il n'en utilise qu'une partie. Un gros contexte fourre-tout provoque des re-rendus en cascade. Deux : on découpe les contextes par fréquence de changement. Un contexte de session, qui change rarement, séparé d'un contexte d'événements temps réel, qui change souvent. Trois : l'objet `value` doit être stable en référence. Si je l'écris en littéral dans le corps du Provider, c'est un nouvel objet à chaque rendu du Provider, donc tous les consommateurs se re-rendent pour rien. Ce piège, on va le mesurer demain, et on le corrigera avec `useMemo`. Et une dernière phrase : le Context sert à partager une valeur, pas à gérer tous les états de l'application. Demain et après-demain on verra comment mesurer et choisir."

**Demander.** "À quel moment feriez-vous passer un contexte à un state manager externe comme Zustand ?" (Quand la donnée change souvent, que beaucoup de composants disparates la lisent, et qu'ils ont besoin de sélecteurs pour ne se re-rendre que sur ce qui les concerne. FAQ J1 Q20 et Q21.) Jordan et Antoine utilisent Zustand : leur laisser la parole 1 minute, puis relier à la séquence du jour 3.

**Transition vers le TP.** "Dans le starter, exactement cette chaîne. Votre mission : créer le contexte, le Provider et le hook, puis supprimer le prop drilling. Au final, plus aucun composant ne doit recevoir de prop de session s'il ne l'utilise pas."

---

## 13h50 à 14h50 : TP2, contexte de session (1 h)

### Slide 25, Consigne

**Lancement (5 min).** Rappeler la chaîne `App → Dashboard → Sidebar → RoomList → RoomCard`. Décrire le résultat attendu en une phrase : "Sidebar et RoomList ne reçoivent plus rien au sujet de la session".

**Consigne à voix haute.** "Créez `GameSessionContext` typé, avec au minimum : la salle sélectionnée, une fonction pour la changer, et un thème 'dark' par défaut. Créez le Provider et le hook `useGameSession` qui vérifie la présence du Provider. Remplacez le prop drilling par la consommation directe du contexte dans les composants qui en ont réellement besoin. Aide : fiche de cours §4.1 à §4.3."

**Déroulé et points de contrôle.**

| Repère | Où ils doivent en être | Si ce n'est pas le cas |
|---|---|---|
| 14h05 | Contexte, Provider et hook créés, `App` enveloppé | Montrer la slide 23 et laisser faire |
| 14h25 | `Dashboard` utilise le hook ; `Sidebar` et `RoomList` ne reçoivent plus que `rooms` | Chercher avec eux les props restantes en recherchant `selectedRoomId` dans le projet |
| 14h40 | `RoomCard` consomme le contexte ; l'app fonctionne comme avant | Vérifier la sélection d'une salle dans le navigateur |
| 14h45 | Tous terminés | Débrief |

**Posture.** Le contexte lui-même est rapide, le temps se joue sur la suppression effective du prop drilling dans tous les composants. Technique de contrôle : demander de faire une recherche globale sur `selectedRoomId` et `onSelectRoom` : il ne doit plus rester que le Provider et les consommateurs réels.

**Erreurs attendues** : `<Ctx.Provider>` par habitude (fonctionne) ; oublier la garde `if (!ctx) throw` ; mettre trop de choses dans le contexte (le thème, le son, les capteurs) : c'est le moment de reparler du découpage (slide 24) ; recréer `value` sans mémoïsation (rien d'inquiétant à ce stade, mais si un stagiaire pose la question, répondre "demain, on le mesurera et on le corrigera").

**Défi bonus** : séparer deux contextes (session et thème) avec chacun son hook, ou faire en sorte que `useGameSession` retourne aussi la salle complète (et pas seulement l'identifiant) sans casser le typage. Autre piste pour Julien : écrire un `GameSessionProvider` qui accepte une valeur initiale, utile pour les tests de demain.

**Débrief (5 min, 14h45).** Ouvrir la solution et le tableau avant/après de `corrections-tp` (App, Dashboard, Sidebar/RoomList, RoomCard). Demander : "Quel composant a le plus gagné en simplicité ?" Puis annoncer : "Demain, on mesure ce que ce contexte coûte, et on corrige ce qu'il faut."

---

## 14h50 à 15h05 : Pause

Pendant la pause : ouvrir `EventFeed.tsx` et `HintForm.tsx` dans l'éditeur, et lancer un envoi d'indice dans le navigateur pour vérifier que la liste du *Tombeau Maudit* contient bien 12 événements et dépasse la zone visible.

---

## 15h05 à 15h20 : Références (15 min)

### Slide 26, Section 4 (1 min)

**À dire.** "Dernière notion du jour : les références. Deux usages. Garder une valeur qui ne doit pas déclencher de rendu, et piloter un élément du DOM."

### Slide 27, useRef ou useState ? (5 min)

**À dire.** "`useRef` retourne un objet mutable, `{ current: ... }`, qui persiste entre les rendus sans en provoquer. À l'inverse de `useState`, dont chaque mise à jour déclenche un rendu. La règle simple : si ça s'affiche, c'est du state. Sinon, éventuellement une ref : un identifiant de timer, un élément DOM, une valeur précédente, un drapeau interne. Attention : modifier `ref.current` ne met jamais l'écran à jour. Et on ne lit ni n'écrit `ref.current` pendant le rendu : seulement dans des handlers ou des effets."

**Demander.** "Je veux compter le nombre de rendus d'un composant. State ou ref ?" (Ref : un state provoquerait un rendu à chaque incrément, donc une boucle infinie.) "Je veux afficher un compteur de clics ?" (State.) FAQ J1 Q24 et Q27.

### Slide 28, Accès au DOM : scroll et focus (7 min)

**À dire.** "Quand on passe une ref à un élément avec `ref={...}`, React y met le nœud DOM réel dans `ref.current`, une fois le composant monté. C'est un des rares points d'échappement volontaires en dehors du modèle déclaratif. Deux cas typiques, qui sont exactement vos TP. Un : le défilement automatique d'un fil d'événements. On place une sentinelle, un `div` vide après le dernier événement, et à chaque nouvel événement on appelle `scrollIntoView` sur elle. Deux : le focus au montage, avec un `useEffect` à dépendances vides qui appelle `focus()` sur le champ. Autres usages : mesurer un élément avec `getBoundingClientRect`, intégrer une librairie impérative qui a besoin d'un nœud concret, un graphe ou un éditeur."

**Montrer.** Le code d'`EventFeed` : la sentinelle en bas de la liste. Expliquer pourquoi la dépendance est `[events.length]` plutôt que `[events]` : pas de redéclenchement si le parent recrée le tableau avec le même nombre d'éléments.

**Pièges.** Erreur fréquente : mettre la ref sur le conteneur au lieu de la sentinelle (le scroll va vers le haut de la liste). Si la ref est `null`, c'est que l'élément n'est pas encore monté : d'où l'accès dans `useEffect`.

### Slide 29, Nouveautés React 19 côté refs (2 min)

**À dire.** "Deux nouveautés à connaître, qu'on n'utilise pas en TP. Un : `ref` est devenue une prop ordinaire des composants fonction, on n'a plus besoin de `forwardRef`. L'ancien code continue de fonctionner, rien à réécrire en urgence. Deux : un callback de ref peut maintenant retourner une fonction de nettoyage, sur le même principe que `useEffect`. Elles servent surtout à lire du code récent. Détails dans la fiche de cours, paragraphe 5.4." (FAQ J1 Q25 et Q26.)

**Si retard.** Cette slide peut être expédiée en 1 minute, ou vue à la synthèse.

**Transition vers le TP.** "Votre dernier TP du jour est le plus court : deux petites modifications qui se voient immédiatement à l'écran."

---

## 15h20 à 16h15 : TP3, refs et accès DOM (55 min)

### Slide 30, Consigne

**Lancement (3 min).** Montrer le comportement actuel : envoyer un indice dans la salle du *Tombeau Maudit* : la liste ne défile pas. Ouvrir le panneau d'indices : le champ n'a pas le focus.

**Consigne à voix haute.** "Dans `EventFeed`, ajoutez une ref sur une sentinelle placée après le dernier événement, et appelez `scrollIntoView` à chaque nouvel événement. Dans `HintForm`, ajoutez une ref sur le champ et donnez-lui le focus au montage. Aide : fiche de cours §5.1 à §5.3."

**Déroulé et points de contrôle.**

| Repère | Où ils doivent en être | Si ce n'est pas le cas |
|---|---|---|
| 15h35 | `EventFeed` défile | Vérifier où est la ref (sentinelle, pas conteneur) |
| 15h50 | `HintForm` a le focus | Vérifier le tableau de dépendances vide |
| 16h00 | Les deux fonctionnent, `type-check` et `build` passent | Lancer `npm run type-check`, `npm run lint`, `npm run build` |
| 16h10 | Tous terminés | Débrief rapide |

**Posture.** TP rapide en général. Profiter des minutes gagnées pour relancer chaque stagiaire sur son code des TP précédents.

**Défi bonus.** Ne faire défiler que si l'utilisateur est déjà proche du bas de la liste (lire `scrollTop`, `scrollHeight` et `clientHeight` via une ref sur le conteneur) : c'est le comportement réel d'une console de supervision, où on ne veut pas être arraché d'une lecture en cours. Autre option : ref callback avec cleanup pour tester la nouveauté React 19.

**Erreurs attendues** : `[events]` au lieu de `[events.length]` ; ref sur le conteneur ; focus placé dans un handler de clic.

**Débrief (3 min).** Montrer la solution. Question : "Pourquoi a-t-on besoin d'un `useEffect` pour le focus et pas juste d'appeler `focus()` dans le corps du composant ?" (Au moment du rendu, le DOM n'existe pas encore : `ref.current` est `null`.)

---

## 16h15 à 16h45 : Atelier libre, code reviews croisées (30 min)

**Pourquoi.** À trois, la rotation est simple : A relit B, B relit C, C relit A. Chacun passe 7 minutes comme relecteur, 7 minutes comme relu, avec un débrief collectif de 8 minutes.

**Consigne.** "Vous allez relire le code d'un collègue, sans le modifier. Posez des questions, notez trois remarques : une qui concerne les types, une qui concerne les hooks, une qui concerne la lisibilité."

**Grille de relecture du jour 1** (à afficher ou à lire) :

1. Types : y a-t-il un `any`, un `as`, un type trop large ?
2. Hooks : un hook dans une condition ? Un effet sans cleanup ? Une dépendance manquante ?
3. State dérivé : une valeur stockée qui pourrait être calculée ?
4. Context : est-il consommé uniquement par les composants qui en ont besoin ?
5. Refs : une ref lue ou écrite pendant le rendu ?
6. Lisibilité : un composant fait-il plusieurs choses ?

**Rotation suggérée.** Julien relit Jordan (pour confronter un regard rigoureux à un code encore en consolidation), Jordan relit Antoine, Antoine relit Julien (pour le confronter à un code très propre et le voir comment il l'aborde). Ajuster selon la dynamique du groupe.

**Débrief collectif (8 min).** Chacun partage une remarque reçue qui l'a fait réfléchir. Toi : relever 1 ou 2 points récurrents pour la synthèse.

**Si le groupe est en retard sur les TP.** Utiliser ce créneau pour terminer le TP en cours, et basculer la code review en partage d'écran sur la solution.

---

## 16h45 à 17h00 : Synthèse et transition (15 min)

### Slide 31, Synthèse du jour 1 (8 min)

**À dire.** "Trois choses à retenir. Le typage : des props et des événements bien typés, un `any` implicite à bannir. Les hooks : des cases ordonnées, des closures créées à chaque rendu, des hooks personnalisés pour extraire la logique. Et le Context et les refs : partager sans prop drilling, piloter le DOM sans déclencher de rendu. Si je devais garder une seule phrase : un composant est une fonction rappelée à chaque rendu, et tout ce que vous écrivez dedans se recrée à chaque rendu."

**Demander.** Tour de table, 1 minute chacun : "Qu'est-ce qui vous a le plus surpris aujourd'hui ?" et "Y a-t-il une question que vous aimeriez qu'on traite demain en priorité ?" Noter les réponses.

**Questions ouvertes (4 min).** Reprendre les questions notées pendant la journée. La FAQ formateur du jour 1 en recense les plus fréquentes.

### Logistique pour demain (3 min)

- Jour 2 : performance et tests. Le starter du jour 2 sera remis en début de journée, avec un projet multi-salles et un simulateur de capteurs.
- **À faire ce soir** : installer React Developer Tools sur Chrome si ce n'est pas fait. Facultatif : `npx playwright install chromium` dans le dossier du projet du jour 2, qui télécharge un navigateur de test d'environ 200 Mo.
- Teaser : "Demain, on va mesurer. Le contexte que vous avez écrit aujourd'hui a un défaut qu'on va retrouver avec le Profiler."

**Après la journée (10 min pour toi).** Noter dans un coin : avancement réel de chaque stagiaire, les deux points qui ont coincé, ce que tu raccourcirais demain. Relire le début des notes du jour 2.

---

## Annexe : réponses éclair aux questions fréquentes du jour 1

| Question | Réponse en une phrase | Renvoi |
|---|---|---|
| npm ou yarn ? | Choix d'équipe, le lockfile et la reproductibilité comptent plus que l'outil | FAQ J1 Q1, Q2 |
| Une closure fuit-elle ? | Elle garde en vie ce qu'elle capture, pas plus : une fuite vient d'une référence jamais libérée (listener, timer sans cleanup) | FAQ J1 Q3 |
| Pourquoi `{} !== {}` ? | Deux objets créés séparément sont deux références distinctes | FAQ J1 Q4 |
| `setState` est-il asynchrone ? | Il programme un rendu, la variable en cours garde sa valeur : le state est une photo | FAQ J1 Q9 |
| `interface` ou `type` ? | Convention d'équipe, `type` pour les unions et intersections | FAQ J1 Q10 |
| `React.FC` ? | Plus de `children` implicite depuis les types React 18, juste moins pratique | FAQ J1 Q12 |
| Que casse un hook dans un `if` ? | L'ordre des cases : React associe le mauvais state | FAQ J1 Q14 |
| `use()` casse-t-il la règle ? | C'est l'exception documentée de React 19, pas un autre hook | FAQ J1 Q15 |
| `useReducer` vs `useState` ? | Reducer quand plusieurs valeurs évoluent ensemble ou que les transitions comptent | FAQ J1 Q16 |
| Stale closure ? | Un effet ou un handler lit la valeur du rendu où il a été créé | FAQ J1 Q17 |
| `useRef` ou `useEffectEvent` ? | `useEffectEvent` pour du code neuf, `useRef` reste valide pour l'existant | FAQ J1 Q18 |
| Context ou Zustand ? | Context pour une valeur qui change rarement, state manager avec sélecteurs sinon | FAQ J1 Q20, Q21 |
| `forwardRef` est-il mort ? | Plus nécessaire en React 19, mais encore supporté | FAQ J1 Q25 |
