# Formation React Avancé : Jour 1
## FAQ formateur : questions fréquentes et rappels détaillés

Document réservé au formateur. Chaque question probable est accompagnée d'un rappel de théorie plus complet que dans la fiche de cours, pour pouvoir répondre avec assurance même sur les à-côtés du programme. Organisé selon le même découpage que la fiche de cours complet (§1 à §5).

---

## Chapitre 1 : Environnement & ES6

### Q1. npm vs yarn en 2026, faut-il encore trancher ?

**Rappel de théorie.** npm et yarn résolvent le même problème (installer, verrouiller, exécuter des dépendances) avec des implémentations différentes. La différence historique venait du déterminisme : jusqu'à npm 5 (2017), il n'y avait pas de lockfile fiable, donc deux installations à des moments différents pouvaient donner des versions de dépendances transitives différentes. Yarn a introduit `yarn.lock` pour corriger ça avant que npm ne rattrape avec `package-lock.json`.

**Réponse courte.** Aujourd'hui les deux ont un lockfile fiable, une résolution déterministe et des performances comparables. Le choix est surtout une question de convention d'équipe/projet plutôt qu'une différence technique fondamentale. pnpm existe aussi comme troisième option, avec un mécanisme de stockage par liens durs qui économise l'espace disque sur plusieurs projets, pertinent à mentionner si un stagiaire le connaît déjà.

### Q2. Pourquoi un lockfile est-il si important, concrètement ?

**Rappel de théorie.** Le `package.json` déclare des plages de versions (`^18.2.0` signifie "n'importe quelle version 18.x.x ≥ 18.2.0"). Sans lockfile, deux `npm install` à des dates différentes peuvent résoudre des versions différentes des dépendances transitives (les dépendances des dépendances), car ces plages sont réinterprétées à chaque installation contre l'état du registre à cet instant.

**Réponse courte.** Le lockfile fige l'arbre de résolution exact (chaque paquet, chaque version, chaque sous-dépendance) au moment où il a été généré. Il doit être committé dans le dépôt : c'est ce qui garantit que toute l'équipe (et la CI) installe exactement les mêmes versions.

### Q3. Une closure, concrètement, ça "fuit" de la mémoire ?

**Rappel de théorie.** Une closure garde une référence vivante vers son environnement lexical tant qu'elle-même est référencée quelque part (variable, callback enregistré, etc.). Le garbage collector ne peut pas libérer une variable capturée tant que la fonction qui la capture est encore accessible.

**Réponse courte.** Une closure ne fuit pas "en soi" : elle retient de la mémoire tant qu'elle est utilisée, ce qui est le comportement attendu. Le vrai risque de fuite vient d'une closure qu'on **oublie de libérer** : un event listener jamais retiré (`addEventListener` sans `removeEventListener`), un `setInterval` jamais nettoyé. En React, c'est exactement le rôle du cleanup de `useEffect` : couper la référence à temps.

### Q4. Deux objets au contenu strictement identique : pourquoi jamais égaux ? `Object.is` change quelque chose ?

**Rappel de théorie.** `===` et `Object.is` comparent des objets par référence (l'adresse mémoire du bloc alloué), pas par contenu. `Object.is` ne diffère de `===` que sur deux cas particuliers : `Object.is(NaN, NaN)` vaut `true` (alors que `NaN === NaN` vaut `false`), et `Object.is(-0, +0)` vaut `false` (alors que `-0 === +0` vaut `true`). Sur les objets, le comportement est identique à `===`.

**Réponse courte.** Non, `Object.is` ne résout pas le problème de comparaison de contenu. Pour comparer deux objets par contenu, il faut soit une comparaison profonde manuelle/librairie (`lodash.isEqual`), soit, c'est le choix de React, éviter le problème en gardant la même référence tant que le contenu ne change pas (immutabilité contrôlée), ce qui est tout l'enjeu de la mémoization (jour 2).

### Q5. Mémoization générique vs `useMemo`/cache HTTP : c'est la même idée ?

**Rappel de théorie.** La mémoization générique (§1.4 de la fiche de cours) associe une clé (dérivée des arguments) à un résultat en cache. Un cache HTTP fait la même chose à un autre niveau (clé = URL/headers, valeur = réponse serveur, avec une politique d'expiration). `useMemo` applique le même principe au niveau d'un rendu de composant : clé = tableau de dépendances, valeur = résultat du calcul.

**Réponse courte.** Oui, c'est fondamentalement le même principe appliqué à trois échelles différentes (calcul pur, requête réseau, rendu de composant). Utile de le dire explicitement aux stagiaires : ça démystifie `useMemo`, qui n'est pas une API magique propre à React mais une instance d'un patron déjà connu.

### Q5 bis. Pourquoi `await` dans un `useEffect` ne fonctionne pas directement, et quel est le bon pattern ?

**Rappel de théorie.** Une fonction `async` retourne toujours une promesse (fiche de cours §1.5). Or React attend du callback d'un `useEffect` soit rien, soit une fonction de nettoyage : une promesse n'est ni l'un ni l'autre, React ne peut donc plus nettoyer l'effet.

**Réponse courte.** Ne pas marquer le callback `async`. Appeler une fonction asynchrone à l'intérieur (`fetchRoom(id).then(...)` ou une fonction interne `async function load()`), et neutraliser les réponses tardives avec un drapeau `ignore` positionné dans le cleanup. C'est exactement le genre de plomberie que TanStack Query supprime au jour 3, ce qui sert de transition.

---

## Chapitre 2 : Rappels React fondamentaux

### Q6. Pourquoi JSX n'est pas du HTML, en pratique ça change quoi ?

**Rappel de théorie.** JSX est transpilé (par Babel, SWC, ou le compilateur intégré à Vite) en appels de fonction (`React.createElement` historiquement, `jsx()`/`jsxs()` avec le nouveau transform depuis React 17). C'est donc du JavaScript, avec les contraintes du JavaScript, habillé d'une syntaxe proche du HTML pour la lisibilité.

**Réponse courte.** Conséquences concrètes : `class` devient `className` (`class` est un mot réservé JS), les attributs `style` prennent un objet JS et pas une chaîne CSS, les balises auto-fermantes doivent l'être explicitement (`<img />`, jamais `<img>`), les commentaires s'écrivent `{/* ... */}` et non `<!-- ... -->`, et toute expression JS s'insère entre accolades (`{variable}`, `{condition && <X/>}`).

### Q7. Pourquoi ne peut-on pas retourner deux éléments frères sans les envelopper ?

**Rappel de théorie.** `React.createElement` (donc JSX compilé) attend un seul arbre d'éléments en retour de fonction composant, pas un tableau implicite de deux racines. C'est une contrainte du modèle de retour de fonction JS classique : une fonction retourne une seule valeur.

**Réponse courte.** D'où l'utilité du Fragment (`<>...</>` ou `<React.Fragment>...</React.Fragment>`) : il enveloppe plusieurs éléments dans un seul nœud logique, sans ajouter de `<div>` superflu dans le DOM final (contrairement à un vrai conteneur).

### Q8. Un stagiaire mute une prop directement (`props.value = ...`) : pourquoi c'est un problème, et pas juste une convention ?

**Rappel de théorie.** Les props sont l'objet passé par le parent lors de l'appel de `createElement`. Si un enfant mute cet objet directement, il modifie une référence potentiellement partagée (le parent garde parfois la même référence pour un rendu ultérieur), sans passer par le mécanisme de state qui déclenche un nouveau rendu. Résultat : soit rien ne se met à jour visuellement (React ne sait pas qu'il doit re-rendre), soit un état incohérent apparaît au rendu suivant du parent qui écrase la mutation.

**Réponse courte.** Ce n'est pas qu'une question de style : muter une prop casse le flux de données unidirectionnel dont dépend tout le modèle de rendu de React. La donnée doit remonter au composant qui la possède (via un callback passé en prop) pour que la mise à jour transite par un state et déclenche un rendu prévisible.

### Q9. Pourquoi `setState` (et `useState`) semblent parfois asynchrones, parfois pas ?

**Rappel de théorie.** Depuis React 18, les mises à jour de state sont **batchées** (regroupées en un seul rendu) automatiquement, y compris dans les callbacks async, les timeouts et les handlers d'événements natifs, alors qu'avant React 18, seul le batching dans les handlers d'événements React était garanti.

**Réponse courte.** Plusieurs appels à `setState` dans le même tick sont fusionnés en un seul rendu pour des raisons de performance ; la valeur lue juste après un `setState` dans le même bloc de code n'est donc pas encore mise à jour (elle ne le sera qu'au rendu suivant). C'est pour ça que la forme fonctionnelle `setValue(v => v + 1)` est recommandée dès qu'une mise à jour dépend de la valeur précédente.

### Q10. `interface` vs `type` pour des props : un stagiaire demande laquelle utiliser "pour de vrai" ?

**Rappel de théorie.** Les deux décrivent la même notion sous-jacente (un typage structurel : une forme d'objet). `interface` supporte la fusion de déclarations (deux déclarations du même nom s'additionnent automatiquement) et donne généralement des messages d'erreur plus lisibles sur de gros types. `type` peut exprimer directement des unions, intersections et types conditionnels, ce qu'`interface` ne sait pas faire.

**Réponse courte.** Aucune règle imposée par le langage. Convention pragmatique : `interface` pour des props qui ne sont qu'une forme d'objet (le cas le plus fréquent), `type` dès qu'il faut composer plusieurs formes ou exprimer une union. La cohérence au sein d'une même équipe compte plus que le choix lui-même.

### Q11. Pourquoi TypeScript infère-t-il le type d'un event handler inline, mais pas une fois extrait ?

**Rappel de théorie.** C'est le "contextual typing" de TypeScript : il déduit le type d'un paramètre depuis l'endroit où la fonction est utilisée, pas depuis la fonction en elle-même. Une fonction fléchée écrite directement dans `onChange={...}` hérite du type attendu par cette prop JSX (`React.ChangeEventHandler<HTMLInputElement>` sur un `<input>`, par exemple).

**Réponse courte.** Une fois la fonction sortie de ce contexte (déclarée à part, puis passée par référence), il n'y a plus rien à partir de quoi inférer le type de son paramètre : TypeScript retombe sur `any` implicite (ou une erreur, selon la configuration `strict`) sans annotation explicite du type de l'événement.

### Q12. `React.FC` : pourquoi le déconseiller si "ça marche très bien" pour un stagiaire qui l'utilise depuis des années ?

**Rappel de théorie.** Jusqu'aux types React 17, `React.FC<Props>` ajoutait implicitement `children?: React.ReactNode`, ce qui était son principal défaut. Depuis les types React 18 (`@types/react`), ce n'est plus le cas : `children` doit être déclaré comme n'importe quelle autre prop. Un stagiaire qui a appris `React.FC` avant 2022 garde parfois cette crainte en tête, ou au contraire s'étonne que `children` ne passe plus.

**Réponse courte.** Honnêtement, `React.FC` n'est plus dangereux, il est simplement moins utile : plus verbeux, il gère mal les composants génériques, et n'apporte rien que l'inférence ne fasse déjà. Le support de `defaultProps` sur les composants fonction a de plus disparu en React 19, ce qui retire son dernier argument. Typer les props directement en paramètre de la fonction (voir §2.4 de la fiche de cours) est plus simple et plus homogène avec le reste du code. Ne pas en faire un sujet de dispute dans une base de code existante : on ne réécrit pas tout pour ça.

### Q13. Faut-il tout typer explicitement, y compris la valeur de retour de chaque fonction ?

**Rappel de théorie.** L'inférence de TypeScript est fiable dans l'immense majorité des cas pour un corps de fonction simple. L'annotation explicite du retour a surtout un intérêt à une frontière publique (une fonction ou un hook exporté), où elle fige un contrat de type qui ne doit pas changer silencieusement si l'implémentation interne évolue.

**Réponse courte.** Non, annoter systématiquement ajoute du bruit sans bénéfice réel. L'annotation explicite vaut la peine sur les hooks personnalisés exportés (le retour de `useCountdown`, par exemple) plutôt que sur chaque fonction interne au composant.

---

## Chapitre 3 : Hooks avancés et fonctionnement interne

### Q14. Concrètement, qu'est-ce qui casse si on met un hook dans un `if` ?

**Rappel de théorie.** React associe chaque hook à une position dans une liste chaînée interne au composant (la "fiber"), déterminée par l'**ordre d'appel**, pas par un nom ou un identifiant. Au rendu N, le 3ᵉ hook appelé lit/écrit la 3ᵉ case ; au rendu N+1, si un hook conditionnel a été sauté, le 3ᵉ hook appelé devient un hook différent, qui lit alors la case laissée par l'ancien 3ᵉ hook.

**Réponse courte.** Le state se retrouve associé au mauvais hook silencieusement (pas toujours d'erreur immédiate), ce qui produit des bugs difficiles à diagnostiquer : un composant qui affiche la valeur d'un autre état, un effet qui se déclenche avec les mauvaises dépendances. Le linter `eslint-plugin-react-hooks` détecte ce genre de cas à la compilation, mais comprendre le mécanisme sous-jacent évite de contourner la règle "à la main" par erreur.

### Q15. `use()` ne casse-t-il pas la règle qu'on vient d'expliquer ?

**Rappel de théorie.** `use()` (React 19) lit une valeur de contexte ou résout une promesse, et peut être appelé conditionnellement ou dans une boucle. Il ne repose pas sur le mécanisme de liste ordonnée du §3.1 : il lit une valeur "à la demande" (le contexte le plus proche dans l'arbre, ou l'état d'une promesse) plutôt que de gérer un state persistant associé à une position d'appel.

**Réponse courte.** `use()` est une exception documentée et volontaire, pas une brèche dans la règle. C'est la seule exception à ce jour ; ça ne s'étend à aucun autre hook.

### Q16. `useReducer` vs `useState` : un stagiaire demande "quand c'est vraiment utile, pas juste en théorie" ?

**Rappel de théorie.** `useReducer` centralise la logique de transition d'état dans une fonction pure (`(state, action) => newState`), testable indépendamment du composant, avec des transitions explicitement nommées.

**Réponse courte.** Basculer vers `useReducer` quand : plusieurs sous-valeurs du state changent ensemble de façon cohérente (éviter des `setState` séparés qui pourraient désynchroniser l'état le temps d'un rendu intermédiaire), la logique de mise à jour devient un `if`/`switch` complexe qui pollue le composant, ou qu'on veut pouvoir tester cette logique sans monter de composant. En dessous de ce seuil de complexité, `useState` reste plus direct et plus lisible, ce n'est pas systématiquement "le choix avancé donc supérieur".

### Q17. Qu'est-ce qu'un "stale closure" exactement, et pourquoi ça arrive précisément avec `useEffect` ?

**Rappel de théorie.** Chaque rendu crée une nouvelle closure (§1.3, §3.1) qui capture les props/state de **ce rendu-là**. La fonction passée à `useEffect` est créée à chaque rendu, mais React ne ré-exécute l'effet que si une valeur du tableau de dépendances a changé (comparaison par référence, §1.2). Si l'effet ne se redéclenche pas, il continue de s'exécuter avec la closure, donc les valeurs, du rendu où il a été créé pour la dernière fois.

**Réponse courte.** Un "stale closure" est une closure qui référence une valeur devenue obsolète parce que l'effet qui la contient n'a pas été redéclenché depuis. Trois solutions existent, dans l'ordre historique : mettre la valeur dans les dépendances (mais ça redéclenche l'effet, pas toujours souhaité), la stocker dans un `useRef` réassigné à chaque rendu (pattern historique, voir Q18), ou utiliser `useEffectEvent` (React 19.2, solution actuelle recommandée, voir §3.5 de la fiche de cours).

### Q18. Le pattern `useRef` pour éviter un stale closure : encore valable après `useEffectEvent` ?

**Rappel de théorie.** Le pattern consiste à stocker la fonction/valeur dans un `useRef`, la réassigner à chaque rendu (`ref.current = value`, hors effet), puis la lire via `ref.current` à l'intérieur de l'effet, la lecture d'une ref ne participant pas au tableau de dépendances puisque `ref` lui-même (l'objet `{ current }`) est stable en référence.

**Réponse courte.** Toujours correct techniquement, et on le croisera très probablement dans du code écrit avant octobre 2025 (stabilisation de `useEffectEvent`) ou sur des projets encore en React 18. Mais pour du code neuf sur cette formation (React 19.2), `useEffectEvent` est préférable : plus lisible, plus explicite sur l'intention ("ceci est un événement, pas une dépendance réactive"), et supporté nativement par le linter des hooks sans configuration supplémentaire.

### Q19. Pourquoi extraire un hook personnalisé plutôt qu'une simple fonction utilitaire ?

**Rappel de théorie.** Une fonction utilitaire classique ne peut pas appeler `useState`, `useEffect`, etc. : ces hooks ont besoin d'être rattachés à l'instance d'un composant (la fiber) pour fonctionner. Un hook personnalisé, en respectant la convention de nommage `use...`, obtient ce rattachement en étant appelé depuis le corps d'un composant (ou d'un autre hook), et peut donc gérer du state et des effets.

**Réponse courte.** Dès qu'une logique a besoin de state ou d'effets (et pas seulement de calculs purs sur des données déjà là), elle doit devenir un hook et non une fonction utilitaire. Une fonction utilitaire classique reste le bon choix pour de la pure logique sans state (formatage, calculs, validations).

---

## Chapitre 4 : Contextes React

### Q20. Pourquoi tous les consommateurs d'un contexte se re-rendent-ils même s'ils n'utilisent qu'un bout de la valeur ?

**Rappel de théorie.** `useContext` (et `use()` pour un contexte) s'abonne à **l'objet `value` entier** passé au provider, pas à une propriété individuelle de cet objet. React compare uniquement la référence de `value` d'un rendu à l'autre : si elle change, tous les composants abonnés à ce contexte se re-rendent, indépendamment de la propriété qu'ils lisent réellement à l'intérieur.

**Réponse courte.** C'est une conséquence directe du modèle de comparaison par référence (§1.2) appliqué à un objet composite. La parade n'est pas un réglage caché du Context : c'est le découpage en plusieurs contextes plus petits (§4.3), chacun ne portant qu'une valeur qui change à la même fréquence.

### Q21. Contexte React vs state manager externe (Redux, Zustand...) : critère de bascule ?

**Rappel de théorie.** Context est un mécanisme de **propagation** de valeur dans l'arbre de composants, pas un système de gestion d'état à proprement parler (pas de sélecteurs fins, pas de middleware, pas d'outils de debug dédiés par défaut). Les state managers externes ajoutent des sélecteurs qui permettent à un composant de ne se re-rendre que si la portion précise de state qu'il lit a changé, indépendamment du reste.

**Réponse courte.** Context convient bien pour de l'état peu fréquemment modifié et consommé par beaucoup de composants disparates (thème, session, langue). Dès que l'état change très fréquemment et que beaucoup de composants ne doivent réagir qu'à une sous-partie précise (cas typique d'un flux d'événements temps réel), un state manager avec sélecteurs devient pertinent pour éviter les re-renders en cascade décrits en Q20.

### Q22. Faut-il migrer immédiatement tout le code existant vers `<Context value={...}>` ?

**Rappel de théorie.** Les deux syntaxes (`<Context.Provider value={...}>` et `<Context value={...}>`) sont strictement équivalentes fonctionnellement en React 19 ; seule la seconde est privilégiée pour du code neuf.

**Réponse courte.** Non : `.Provider` continue de fonctionner sans avertissement bloquant, et un codemod officiel est annoncé pour migrer automatiquement le code existant le moment venu. Pas d'urgence à réécrire du code qui fonctionne ; utiliser la nouvelle syntaxe pour tout code écrit pendant la formation.

### Q23. `use(Context)` vs `useContext(Context)` : une vraie différence ?

**Rappel de théorie.** `useContext` est un hook classique, soumis aux règles du §3.2 (appel inconditionnel, niveau supérieur). `use()` peut lire un contexte de façon conditionnelle.

**Réponse courte.** Pour la lecture de contexte à proprement parler, le résultat est identique ; la différence est uniquement la possibilité d'appel conditionnel avec `use()`. `useContext` reste parfaitement valide et largement utilisé ; ce n'est pas un hook "dépassé".

---

## Chapitre 5 : Références (refs)

### Q24. Pourquoi modifier `ref.current` ne déclenche jamais de rendu ?

**Rappel de théorie.** `useState` déclenche un rendu parce que sa fonction de mise à jour appelle en interne le mécanisme de planification de rendu de React (marquer la fiber comme "à re-render"). `useRef` retourne un objet JS ordinaire (`{ current: ... }`) que React se contente de faire persister entre les rendus, sans y attacher aucune logique de planification.

**Réponse courte.** Modifier `ref.current` est une mutation JS ordinaire, invisible pour React : c'est précisément pour ça qu'on l'utilise pour des valeurs qu'on ne veut pas voir déclencher de rendu (un id de timer, une valeur "précédente" de comparaison).

### Q25. `forwardRef` est-il "mort" avec React 19 ?

**Rappel de théorie.** Avant React 19, `ref` n'était pas une prop transmise automatiquement aux composants fonction (contrairement aux autres props) ; `forwardRef` était le mécanisme explicite pour l'exposer. Depuis React 19, `ref` est traité comme une prop ordinaire et n'a plus besoin de `forwardRef` pour être reçue par un composant fonction.

**Réponse courte.** Pas mort, mais destiné à disparaître à terme (documenté comme voué à une dépréciation future, sans date annoncée ni suppression actuelle). Du code existant qui l'utilise continue de fonctionner sans modification. Pour du code neuf, il n'est simplement plus nécessaire.

### Q26. À quoi sert la fonction de nettoyage d'un callback de ref (nouveauté React 19) ?

**Rappel de théorie.** Un callback de ref (`ref={(node) => {...}}`) est appelé avec le nœud DOM au montage. Avant React 19, il était rappelé avec `null` au démontage pour signaler le nettoyage, à charge pour le développeur de gérer ce cas dans la même fonction.

**Réponse courte.** Depuis React 19, le callback peut retourner une fonction de nettoyage (même principe que `useEffect`), appelée automatiquement au démontage à la place du rappel avec `null`. Ça permet de garder la logique de setup et de nettoyage regroupée au même endroit, plutôt que dispersée dans des branches conditionnelles du même callback.

### Q27. Peut-on stocker autre chose que du DOM dans une ref ?

**Rappel de théorie.** `useRef` est une API générique de persistance de valeur mutable entre rendus ; l'usage "accès au DOM" (`ref={domRef}`) n'est qu'un cas particulier où React remplit automatiquement `current` avec le nœud DOM monté.

**Réponse courte.** Oui, une ref peut contenir n'importe quelle valeur JS : un id de timer (§3.5), une instance de classe tierce (un player vidéo, un graphe), un compteur de rendus à des fins de debug, la valeur précédente d'une prop pour comparaison. Le point commun est toujours le même : une donnée qui doit survivre entre les rendus sans jamais déclencher elle-même un rendu.
