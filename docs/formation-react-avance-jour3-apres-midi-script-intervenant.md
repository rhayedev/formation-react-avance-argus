# React Avancé, jour 3 après-midi : script de l'intervenant

Texte à lire tel quel, slide par slide. Chaque bloc « Script » dure une à deux minutes à l'oral. Les blocs « Si on vous demande » donnent la réponse complète, pour ne pas improviser. Les démonstrations proposées se font en moins d'une minute, sans coder. Tous les chiffres ont été vérifiés sur les corrigés.

---

## Bloc 2 : internationalisation (14h15 à 14h55)

### Slide 31, Internationaliser sans framework (14h15, 2 min)

**Script.**

"On passe à l'internationalisation. Premier point, parce que la question revient à chaque fois : i18next n'a rien à voir avec Next.js. Le nom prête à confusion, mais c'est une bibliothèque JavaScript indépendante, qui existe depuis bien avant Next. Elle fonctionne dans n'importe quel environnement JavaScript : une application Vite comme Argus, un serveur Node, une application mobile. react-i18next est la couche React par-dessus : elle fournit un hook, `useTranslation`, qui vous donne deux choses. `t`, pour lire une traduction à partir d'une clé. Et `i18n`, pour connaître ou changer la langue.

Deuxième point : on traduit l'interface, pas les données. Les libellés des boutons, les titres, les messages d'erreur, oui. Le nom des salles, le libellé des énigmes, les messages des capteurs, non : ils viennent du serveur, et c'est au serveur de décider dans quelle langue il les envoie.

Troisième point : la langue par défaut est explicite. On démarre en français, pas dans la langue du navigateur. Ce n'est pas un détail : nos tests Playwright tournent dans un navigateur configuré en anglais, et ils attendent du français. Si l'application détectait la langue du navigateur, tous les tests e2e casseraient.

Je vous envoie une page animée : quatre minutes chacun, jusqu'à l'étape 7. La 8 sert pour le défi, la 9 est un bac à sable où vous pouvez jouer avec les pluriels."

**Faire.** Envoyer le lien « I18n pas à pas ».

**Si on vous demande « pourquoi pas react-intl ? ».** "react-intl, de FormatJS, est l'autre grande option. Il utilise le format ICU, plus puissant pour les phrases complexes, avec des pluriels et des genres imbriqués dans le même message, mais plus verbeux. i18next est plus simple à démarrer et plus répandu. Lingui est une troisième option, qui extrait les textes du code automatiquement. Et pour une très petite application, `Intl` seul peut suffire. Pour Argus, i18next est le choix le plus courant."

**Si on vous demande « et la détection automatique de la langue ? ».** "Elle existe, c'est un plugin, `i18next-browser-languagedetector`. On ne l'a pas mis pour la raison des tests, mais en production c'est un bon choix pour la première visite, à condition de mémoriser ensuite le choix de l'utilisateur, ce que fait le corrigé avec `localStorage`."

### Slide 32, Configurer, puis typer les clés (antisèche pendant le TP10, 2 min si vous la présentez)

**Script.**

"La configuration tient en quelques lignes. On donne les ressources, une par langue. On fixe la langue de départ et la langue de repli : si une clé manque en anglais, on affiche le français plutôt qu'une clé brute. Et `escapeValue: false` : i18next échappe le HTML par défaut, mais React le fait déjà. Si on laisse les deux, une apostrophe s'affiche en `&#39;`.

La partie intéressante, c'est le typage, et c'est là que TypeScript nous rend un vrai service. Le fichier français est la référence : on en tire un type, `Translation`. Le fichier anglais se termine par `satisfies Translation`. Résultat : si vous oubliez une clé en anglais, ou si vous en ajoutez une qui n'existe pas en français, ça ne compile pas. Et avec la déclaration `CustomTypeOptions` en bas de la slide, chaque appel à `t` est vérifié : une faute de frappe dans une clé est une erreur de compilation, et l'éditeur vous propose les clés existantes. On a vérifié les deux en cassant exprès.

Un piège que vous allez rencontrer : la configuration doit être importée dans `main.tsx`, mais aussi dans le setup des tests. Sinon, dans les tests, `t` ne connaît aucune ressource et renvoie la clé elle-même, et tous vos tests qui cherchent un texte cassent."

**Si on vous demande « pourquoi `satisfies` et pas `: Translation` ? ».** "Avec `: Translation`, on annoncerait le type, et TypeScript vérifierait la compatibilité, mais il oublierait les valeurs littérales précises. `satisfies` vérifie que l'objet respecte le type, tout en gardant le type exact de l'objet. Ici les deux marchent pour détecter une clé manquante, mais `satisfies` est l'outil fait pour ça depuis TypeScript 4.9."

**Si on vous demande « et en équipe, avec des traducteurs ? ».** "Les traducteurs travaillent rarement dans des fichiers TypeScript. On garde alors du JSON, souvent géré par une plateforme de traduction. On perd le `satisfies` gratuit, et la vérification des clés passe par un test : celui du corrigé compare les clés des deux langues et échoue s'il en manque une."

### Slide 33, Les pluriels viennent d'Intl (antisèche, ou 2 min avec la démo)

**Script.**

"Les pluriels sont le premier vrai piège de l'internationalisation. La solution paresseuse, c'est « 3 énigme(s) ». Ça se lit, mais ce n'est pas du français, et surtout ça ne se traduit pas : chaque langue a ses propres règles.

i18next ne connaît pas ces règles. Il les demande au navigateur, à `Intl.PluralRules`. Vous écrivez deux clés, `events_one` et `events_other`, vous appelez `t` avec un `count`, et i18next demande au navigateur à quelle catégorie appartient ce nombre dans la langue active.

Et voici la surprise : en français, zéro est au singulier. On écrit « 0 événement », pas « 0 événements ». `Intl.PluralRules` en français range 0 dans la catégorie `one`, comme 1. En anglais, 0 est dans `other` : « 0 events ». Personne n'a eu à coder cette règle, elle vient du navigateur, pour chaque langue."

**Démonstration (30 s).** Ouvrir la console du navigateur et taper :

```js
new Intl.PluralRules("fr").select(0)   // "one"
new Intl.PluralRules("en").select(0)   // "other"
```

**Si on vous demande « et les langues compliquées ? ».** "Certaines langues ont jusqu'à six catégories : zero, one, two, few, many, other. L'arabe les utilise toutes, le polonais en a quatre. Le code ne change pas : on ajoute simplement les clés correspondantes dans les ressources de cette langue, et `Intl` choisit la bonne."

### Slide 34, Les pièges de l'internationalisation (antisèche, ou 2 min en fin de TP)

**Script.**

"Quatre pièges, et le premier, on l'a commis nous-mêmes en écrivant le corrigé. Pour l'en-tête, on avait collé deux traductions avec deux-points au milieu : « Poste de supervision », deux-points, « 5 salles en cours ». En français, c'est correct. En anglais, ça donnait « Supervision desk : 5 rooms running », avec l'espace avant les deux-points, qui est une règle typographique française. La règle : une phrase entière par clé, ponctuation comprise. L'ordre des mots et la typographie appartiennent à chaque langue.

Deuxième piège, celui qu'on vient de voir : « énigme(s) ». Troisième : `toLocaleTimeString()` sans argument. Il formate l'heure dans la langue du navigateur, pas dans celle de votre interface. Interface en anglais sur un navigateur français, l'heure resterait en français. On passe explicitement la langue active à `Intl.DateTimeFormat`.

Quatrième : traduire les données du serveur. Faites l'essai dans le corrigé : interface en anglais, envoyez un indice. Le fil affiche « Indice : Look under the rug ». Le mot « Indice » est ajouté par le serveur. La bonne architecture : le serveur envoie un code, par exemple `type: "hint"`, et c'est le client qui le traduit."

### Slide 35, TP10 (14h20, 15 min)

**Script de lancement.**

"Quinze minutes pour le TP10. Trois étapes. D'abord la configuration : les fichiers `fr.ts` et `en.ts`, l'initialisation, le typage. Ensuite, traduire les composants : l'en-tête, les onglets, les cartes, le fil d'événements, le formulaire. Enfin les pluriels, l'heure localisée, et le sélecteur de langue.

En route, un test va casser : celui de la carte, qui cherchait « 2 énigme(s) ». C'est prévu. Mettez-le à jour. Si vous n'avez pas tout fini à 14h35, ce n'est pas grave : le défi repart du corrigé."

**Faire vers 14h27.** Écrire dans le chat : "Pensez à importer `./i18n` dans `src/test/setup.ts`."

**Pour Jordan, quand le test casse.** "Ce test avait-il tort ?" La réponse attendue : non. Il testait un texte visible, c'est un bon test. Le texte a changé, on le met à jour. Pour qu'il ne dépende pas de la langue choisie par l'utilisateur, on fixe la langue dans le setup des tests.

### Slide 36, Charger une langue à la demande (14h35, 2 min)

**Script.**

"On passe au défi. Regardons ce qu'on vient de construire : au démarrage, l'application charge le français et l'anglais, dans le même fichier JavaScript. Un utilisateur français télécharge donc toutes les traductions anglaises, qu'il ne lira jamais. Avec deux langues et quelques dizaines de clés, c'est négligeable. Avec dix langues et des milliers de clés, ça pèse.

Le mécanisme pour l'éviter, vous le connaissez depuis le jour 2 : c'est le même que pour `lazy` et la vue Statistiques. Un `import()` dynamique, avec des parenthèses, au lieu d'un `import` en haut du fichier. Vite le voit, et fait de `en.ts` un fichier séparé au build. Ce fichier n'est téléchargé qu'au moment où l'on appelle `import()`.

Concrètement, sur la slide : une fonction `changeLanguage`. Si la langue n'est pas encore chargée, on la charge avec `import()`, on l'ajoute à i18next avec `addResourceBundle`, puis on bascule. Le sélecteur de langue doit passer par cette fonction.

Deuxième partie du défi : afficher « il y a 2 minutes ». La tentation, c'est d'écrire une clé de traduction « il y a {{n}} minutes ». Mauvaise idée : en anglais, l'ordre des mots change, « 2 minutes ago », et il faudrait gérer les pluriels, « maintenant », « hier ». `Intl.RelativeTimeFormat` sait déjà tout ça, pour chaque langue."

**Faire.** Envoyer `argus-defi-i18n.zip`.

### Slide 37, Défi 2 (14h37 à 14h50)

**Script de lancement.**

"Le projet du défi, c'est le corrigé du TP10, avec six tests dans `src/expert/i18n`. Quatre sont rouges : à vous de les faire passer. Deux sont verts : ils vérifient que la bascule de langue fonctionne toujours, ils doivent le rester. La commande : `npm run test:defis`.

Attention, deux tests du TP10 vont casser pendant le défi. C'est normal : ils supposaient que l'anglais était chargé dès le départ. Les adapter fait partie du défi.

Quand vous avez fini : `npm run build`, et cherchez dans la sortie un fichier qui commence par `en-`."

**Les blocages, avec la phrase à dire.**

- **Le test 2 reste rouge alors que tout marche.** "Ce test lit le fichier `src/i18n/index.ts` et refuse tout `import { en } from "./en"` en haut du fichier. S'il en reste un, l'anglais est encore dans le bundle principal. Un `import type` est accepté : il disparaît à la compilation."
- **Le test 4 (le sélecteur) échoue.** "Votre sélecteur appelle encore `i18n.changeLanguage` directement. Avec le chargement à la demande, il doit appeler votre fonction `changeLanguage`, sinon l'anglais n'est jamais chargé."
- **« dans 2 minutes » au lieu de « il y a 2 minutes ».** "Pour le passé, la valeur doit être négative : on calcule `timestamp - now`."
- **« dans 0 seconde » au lieu de « maintenant ».** "Il manque l'option `numeric: "auto"`."
- **Les deux tests du TP10.** "Passez par `changeLanguage` au lieu de `i18n.changeLanguage`, et pour le test des clés, importez directement `fr` et `en` pour les comparer."

**Pour celui qui a fini.** "Mettez l'anglais dans le sélecteur, puis rechargez la page : pendant un instant, l'interface s'affiche en français avant de basculer. Comment l'éviter ?" Réponse : exporter une promesse depuis `src/i18n`, qui charge la langue enregistrée, et l'attendre dans `main.tsx` avant le premier rendu. C'est ce que fait le corrigé, vérifié dans Chromium.

### 14h50, débrief i18n (5 min)

**Script.**

"Qui partage son écran, avec la sortie de `npm run build` ?"

Laisser montrer, puis :

"Vous voyez le fichier `en-…js` : dans le corrigé, il pèse 1 kilo-octet. Et le bundle principal passe de 296 à 295 kilo-octets. Première question : est-ce que ça valait la peine ?"

Attendre une réponse, puis compléter : "Honnêtement, pour 1 kilo-octet, non. Le mécanisme compte quand vous avez beaucoup de langues ou de gros fichiers de traduction. Ce qu'il faut retenir, c'est le principe : tout ce qu'un utilisateur ne verra pas forcément n'a pas à être dans le bundle principal. Vous l'avez fait au jour 2 avec les graphiques, vous le faites ici avec les langues.

Deuxième question : que voit l'utilisateur pendant que l'anglais se charge ?"

Réponse attendue : un instant de français, si on ne fait rien. D'où la promesse attendue avant le premier rendu.

"Dernière question : pourquoi `Intl.RelativeTimeFormat` plutôt qu'une clé de traduction ?"

Réponse attendue : la grammaire de chaque langue est déjà dans le navigateur.

**Transition.** "Pause jusqu'à 15h10. Après la pause : les hooks, avec un défi où vous allez corriger un composant qui a l'air juste."

---

## Bloc 3 : hooks et conventions (15h10 à 15h50)

### 15h10, page « Hooks pas à pas » (5 min, chacun seul)

**Script.**

"On reprend avec les hooks. Je vous envoie une page animée. Elle montre un composant, `RoomInsights`, qui affiche l'analyse d'une salle. À l'écran, tout a l'air juste. Il contient pourtant cinq hooks mal choisis. Pour chacun, la page montre le symptôme, puis la correction. Prenez cinq minutes, étapes 0 à 8. C'est exactement le composant du défi qui suit : après cette lecture, le défi se fait en vingt minutes."

**Faire.** Envoyer le lien « Hooks pas à pas ». Pendant la lecture, ouvrir la slide 38.

### Slide 38, Conventions de code : qui vérifie ? (1 min 30)

**Script.**

"Avant les hooks, une idée qui sert pour tout le reste : une convention qu'un outil peut vérifier, on la confie à l'outil. Dans ce tableau, quatre conventions sur six sont vérifiables automatiquement : le nommage des hooks, l'absence de `any`, les dépendances des effets, l'accessibilité de base. Les deux dernières, le nommage des gestionnaires et l'absence de state dérivé, aucun outil ne les voit : c'est la relecture. La relecture humaine doit garder ce qu'aucun outil ne voit, c'est-à-dire la conception.

Une précision sur la ligne des dépendances, parce que je vous ai dit quelque chose d'inexact plus tôt : la règle `exhaustive-deps` n'est pas écrite dans le fichier de configuration d'Argus, mais oxlint l'active par défaut, en avertissement. Si vous oubliez une dépendance, `npm run lint` vous le dit déjà. Le problème, c'est que c'est un avertissement, et un avertissement, personne ne le lit. Le bon réflexe, c'est de la passer en erreur dans `.oxlintrc.json`. Elle bloque alors le lint, et donc la CI."

**Si on vous demande « pourquoi pas ESLint ? ».** "Oxlint reprend l'essentiel des règles d'ESLint, dont celles de React, en beaucoup plus rapide, parce qu'il est écrit en Rust. ESLint reste plus riche en plugins. Pour un projet neuf, oxlint suffit souvent ; sur un projet avec beaucoup de règles maison, on garde ESLint, parfois les deux."

### Slide 39, Six défauts cachés dans du code qui marche (1 min)

**Script.**

"Six défauts qu'on trouve dans du code qui fonctionne. Je ne les détaille pas tous, ils sont dans la page « Conventions pas à pas », à lire après la formation. J'en retiens deux, parce que ce ne sont pas des problèmes de performance, ce sont des bugs.

Un composant défini à l'intérieur d'un autre composant : à chaque rendu du parent, c'est une nouvelle fonction, donc pour React un nouveau type de composant. Il le démonte et le remonte, et son state repart à zéro. On l'a reproduit par un test : un compteur interne revient à 0.

Une clé d'index dans une liste : le state est attaché à la position, pas à l'élément. Supprimez la première ligne, et la note qu'on avait saisie dessus passe sur la ligne suivante. Également reproduit par un test.

Et le dernier, la clé secrète en `VITE_` : tout ce qui commence par `VITE_` est écrit en clair dans le JavaScript envoyé au navigateur. Aucun lint ne le voit, c'est le rôle d'un scanner de secrets."

**Demander.** "Lequel avez-vous déjà vu en production ?" Laisser une ou deux réponses. Souvent : la clé d'index et le contexte reconstruit à chaque rendu.

### Slide 40, Quel hook pour quel besoin ? (2 min)

**Script.**

"Voici la question que vous m'avez posée depuis le premier jour, sous différentes formes : useEffect, useMemo, useState, lequel, quand ? La réponse tient en une méthode : on part du besoin, pas du hook. Lisez ce tableau de haut en bas, et arrêtez-vous à la première ligne qui correspond.

La donnée vient du serveur ? `useQuery`, c'est ce qu'on a fait ce matin, ne la mettez pas dans un state.

Elle se calcule à partir des props ou du state ? Alors aucun hook : une simple constante dans le corps du composant, recalculée à chaque rendu. On n'ajoute `useMemo` que si le calcul est coûteux, mesuré au Profiler, comme l'estimation de fin dans Argus.

Elle change quand l'utilisateur clique ou tape, et l'écran doit suivre ? `useState`. Si plusieurs valeurs changent toujours ensemble, `useReducer`.

Elle doit survivre d'un rendu à l'autre sans s'afficher, un identifiant de minuteur, un élément du DOM pour lui donner le focus ? `useRef`.

Et seulement si rien de tout ça ne convient, parce qu'il faut se synchroniser avec quelque chose d'extérieur à React, un minuteur, un abonnement, une API du navigateur : `useEffect`, avec sa fonction de nettoyage. `useEffect` est le dernier recours, pas le premier réflexe.

Chaque exemple de la colonne de droite existe dans le starter : vous pouvez les ouvrir."

**Si on vous demande les hooks absents.** "Ils sont dans la fiche 78. En deux mots : `useId` pour relier un label à un champ sans collision d'identifiants. `useTransition` et `useDeferredValue` pour garder la saisie fluide pendant un rendu lourd : ils ne rendent pas le calcul plus rapide, ils le rendent interruptible. `useSyncExternalStore` pour s'abonner à une source extérieure, comme l'état en ligne du navigateur. Et `use`, en React 19, pour lire une promesse ou un contexte : c'est le seul hook qu'on peut appeler dans une condition."

### Slide 41, Trois confusions fréquentes (2 min)

**Script.**

"Trois confusions, que j'ai entendues pendant ces trois jours.

Première : `useEffect` ou `useMemo` pour une valeur calculée ? Toujours `useMemo`, ou rien. Un effet s'exécute après l'affichage. Donc React affiche d'abord la valeur initiale, puis l'effet appelle le setter, et React refait un rendu. On l'a vérifié par un test : avec l'effet, deux rendus, et le premier affiche une valeur fausse ; sans effet, un seul rendu, avec la bonne valeur.

Deuxième : `useMemo` ou `useCallback` ? `useCallback` d'une fonction, c'est exactement `useMemo` qui renvoie cette fonction. La règle : on mémoïse ce qu'on transmet. Si vous passez une fonction à un enfant mémoïsé, mémoïsez la fonction : `useCallback`. Si vous appelez une fonction pendant le rendu pour obtenir une valeur, c'est la valeur qu'il faut mémoïser : `useMemo`. Julien, c'était ta variante au jour 2 : `useCallback` autour de l'estimation, appelée dans le JSX. Résultat mesuré : 25 calculs au lieu de 20, parce que la fonction était mémoïsée, mais pas son résultat.

Troisième : `useRef` ou `useState` ? Une seule question : est-ce que l'écran doit changer quand la valeur change ? Si oui, `useState`. Si non, `useRef`. Modifier une ref ne provoque aucun rendu.

Et l'encadré du bas : la dépendance oubliée. Elle ne se voit pas, elle fige une valeur. Sur la solution du TP8, « Fin estimée » reste à 24 minutes au lieu de passer à 16 quand on résout une énigme."

**Pour Antoine.** "Avec le React Compiler, laquelle de ces trois confusions disparaît ?" Réponse : la deuxième, le compilateur mémoïse lui-même, les deux variantes font 20 calculs. Les deux autres restent : ce sont des questions de justesse, pas de performance, et le compilateur ne change pas le comportement de votre code.

### Slide 42, Organiser, concevoir, durcir (20 s)

**Script.** "Le reste des bonnes pratiques est dans les fiches 72 à 78, avec des exemples qui compilent : l'organisation des dossiers, la conception des composants, TypeScript, la robustesse. Gardez la fiche 78 ouverte pour le défi."

### Slide 43, Défi 3 : cinq hooks mal choisis (15h20, 20 min)

**Script de lancement.**

"Le défi. Le fichier : `src/expert/hooks/RoomInsights.tsx`, dans le starter expert. La commande : `npm run test:defis -- hooks`. Cinq tests, tous rouges au départ.

La méthode : un test à la fois. Lisez son nom, il vous dit ce qui est attendu. Trouvez la ligne en cause, corrigez, relancez, passez au suivant. Ne modifiez pas les tests : ils sont la définition de « fini ». Vous avez vingt minutes."

**Pendant le défi : les cinq corrections et l'indice à donner d'abord.**

| Test | Ce qui ne va pas | Correction | Indice à donner d'abord |
|---|---|---|---|
| 1. un seul commit au montage | `useState` + `useEffect` pour le nombre d'énigmes résolues | un calcul dans le corps du composant | "Cette valeur se calcule-t-elle à partir des props ?" |
| 2. le titre de l'onglet suit la salle | `useEffect(…, [])` | `[room.name]` | "Que lit cet effet ? Est-ce dans son tableau ?" |
| 3. le nom suit la prop | `useState(room.name)` | lire `room.name` directement | "Quand `useState` lit-il sa valeur initiale ?" |
| 4. le compteur s'affiche | `useRef` + `sentRef.current += 1` | `useState` | "L'écran doit-il changer quand la valeur change ?" |
| 5. un seul calcul d'estimation | `useCallback` appelé dans le JSX | `useMemo(() => …, [room.puzzles])` | "Vous avez besoin de la fonction, ou de son résultat ?" |

**Ce que vous allez voir passer (vérifié), et quoi dire.**
- **`useMemo(…, [])` pour le test 5** : la première partie du test passe, la seconde échoue, car l'estimation ne suit plus quand une énigme est résolue. "C'est la dépendance oubliée de tout à l'heure, en direct : ajoutez `room.puzzles`."
- **Un effet sans tableau de dépendances pour le test 2** : le test passe. "Ça marche, mais l'effet tourne maintenant à chaque rendu. Pour écrire le titre, c'est sans conséquence ; pour un abonnement, ce serait un abonnement à chaque rendu. On en reparle au débrief."
- **`useMemo` pour le test 1** : le test passe. "Correct, mais un `filter` sur trois énigmes ne mérite pas de mémoïsation."

**Si on vous demande comment les tests mesurent.** "Le test 1 compte les commits avec le composant `Profiler` de React : il appelle une fonction à chaque rendu validé. Le test 5 espionne `estimateCompletion` avec `vi.mock` et l'option `spy: true` : la vraie fonction tourne, mais on compte ses appels. C'est la fiche 81."

**Pour celui qui a fini.** "Lancez `npx oxlint` sur la version d'origine, le fichier `src/expert/ia/RoomInsights.a-relire.tsx`. Combien des cinq problèmes l'outil voit-il ?" Réponse : un seul, la dépendance oubliée, en avertissement.

### 15h40, débrief hooks (10 min)

**Script.**

"Qui partage son écran ? On passe les cinq corrections, une par une, et pour chacune, dites-nous en une phrase pourquoi."

Laisser dérouler les cinq. Puis :

"Première question : lesquels de ces cinq problèmes se voyaient à l'écran ?"

Réponse attendue : trois. Le titre de l'onglet qui ne suit pas, le nom qui ne suit pas, le compteur qui reste à 0. "Les deux autres, le rendu en trop et le calcul en trop, ne se voient pas. Ils ne se mesurent qu'au Profiler, ou par un test."

"Deuxième question : lesquels un outil aurait-il trouvés seul ?"

Réponse attendue : un seul, la dépendance oubliée, et seulement en avertissement. "Quatre problèmes sur cinq sont du code parfaitement valide pour un linter. C'est pour ça que la relecture et les tests restent indispensables."

"Troisième question, si quelqu'un a supprimé le tableau de dépendances : est-ce une bonne correction ?"

Réponse : le test passe, mais l'effet tourne à chaque rendu. "Correct pour une écriture aussi légère que le titre. Pour un abonnement ou un appel réseau, c'est un bug. La bonne correction, c'est le tableau complet."

**Transition.** "Vous connaissez maintenant les cinq réponses de ce fichier. Dans le dernier bloc, c'est vous qui allez noter une IA sur ce même fichier."

---

## Bloc 4 : l'IA appliquée à React (15h50 à 16h30)

### Slide 44, L'IA appliquée à React : trois réflexes (15h50, 2 min)

**Script.**

"Dernier sujet : l'IA appliquée à React. Je ne vais pas vous apprendre à vous servir d'un assistant de code, vous le faites tous. Je vais parler de la seule question qui compte : comment savez-vous que ce qu'il a produit est juste ?

Trois réflexes, tirés de la documentation officielle de Claude Code, la page « Best practices ». Ils valent pour n'importe quel assistant.

Un : lui dire ce qu'il ne peut pas voir. Le symptôme exact, les fichiers concernés, ce que « fini » veut dire pour vous, la commande pour lancer les tests. Pas la structure du projet : ça, il la lit lui-même. Ce qui revient à chaque session va dans un fichier `CLAUDE.md` court : les commandes, les décisions d'équipe, les pièges du dépôt.

Deux : lui donner une vérification. Une commande qui répond oui ou non : un test, un type-check, un build. Sans elle, son seul critère pour s'arrêter, c'est que le code a l'air fini. Et c'est vous qui découvrez le problème plus tard : vous êtes devenu sa suite de tests.

Trois : lui demander des preuves. Pas « tous les tests passent », mais la commande qu'il a lancée et sa sortie. C'est plus rapide à lire qu'à relancer, et c'est la seule trace d'une session que vous n'avez pas suivie."

**Faire.** Envoyer le lien « L'IA dans la boucle ». "L'étape 8 prépare le défi : lisez-la avant de commencer."

### Slide 45, Suggéré ou imposé (1 min 30)

**Script.**

"Une distinction utile. Tout ce que vous écrivez dans un prompt, dans un `CLAUDE.md` ou dans une skill, c'est une suggestion. L'assistant la suit presque toujours, mais c'est lui qui décide si elle s'applique à la situation. Pour les conventions et les préférences, c'est parfait.

Pour ce qui n'a aucune exception, on ne suggère pas, on impose par l'outillage. Un hook, par exemple un hook `Stop` : une commande qui s'exécute quand l'assistant veut s'arrêter. Si elle échoue avec le code de sortie 2, il est renvoyé au travail avec le message d'erreur. Une règle `deny` : il n'a tout simplement pas le droit de lire ou de modifier certains fichiers. Et la CI, qui ne fait confiance à personne.

La règle pratique, toujours tirée de la documentation : si une ligne de votre `CLAUDE.md` est oubliée malgré l'emphase, les majuscules, le « TOUJOURS », elle doit devenir un hook. Et à l'inverse, un hook pour une simple préférence de style, c'est trop.

Dans le défi, la version 3 utilise les deux : un hook qui lance les tests et renvoie l'assistant au travail tant qu'ils sont rouges, et une règle qui lui interdit de modifier les tests pour les faire passer."

**Pour Julien.** "Dans ton équipe, qu'est-ce qui devrait passer de la consigne à l'outillage ?"

### Slide 46, Juger le code produit (1 min 30)

**Script.**

"Une histoire vraie, pour finir sur ce que les tests ne voient pas. Le corrigé du jour 3 de cette formation a été écrit avec l'aide d'une IA. Tous les tests étaient verts. Le composant de détail d'une salle testait `isError` avant de tester la donnée.

Le problème : quand un rafraîchissement automatique échoue, TanStack Query passe `isError` à vrai, mais garde la donnée précédente. Donc après environ dix secondes de panne réseau, le temps des trois nouvelles tentatives, l'écran de la salle, formulaire compris, était remplacé par un message d'erreur, alors qu'on avait toutes les données pour l'afficher.

Aucun test ne simulait une panne. C'est en ajoutant ce scénario après coup, en bloquant la requête dans les outils de développement, qu'on l'a trouvé. Le starter de cet après-midi contient le correctif : on teste d'abord si la donnée manque.

D'où trois habitudes. Faire relire par une session qui n'a pas écrit le code, avec une consigne cadrée : pas de style, un scénario concret par problème. Tester les pannes. Et appliquer des mutants : casser le code exprès et vérifier qu'un test échoue. Et une règle qui ne change pas avec l'IA : celui qui fusionne reste responsable du code."

### Slide 47, Défi 4 : mesurer un relecteur IA (15h55, 25 min)

**Script de lancement.**

"Le dernier défi, et c'est le plus proche de votre quotidien. Vous connaissez maintenant les cinq problèmes de `RoomInsights`. Vous êtes donc en position de faire quelque chose de rare : noter un relecteur IA, comme on évalue un modèle, avec une vérité terrain.

Le fichier à faire relire : `src/expert/ia/RoomInsights.a-relire.tsx`. C'est la version d'origine, sans les commentaires qui annonçaient les problèmes.

Trois versions, et à chaque fois vous remplissez une ligne du tableau de la fiche.

Version 1, cinq minutes : la consigne naïve, « relis ce composant et liste ses problèmes ».

Version 2, dix minutes : vous écrivez une meilleure consigne. Une grille, la fiche 78 peut servir. « Pas de style. » « Un scénario concret et reproductible par problème, sinon ne le signale pas. » « Si tu ne trouves rien, dis-le. »

Version 3, dix minutes : l'outillage. Avec Claude Code, un sous-agent, un hook qui lance les tests, une règle qui protège les tests, et vous lui demandez de corriger le composant. Sans Claude Code, vous donnez le composant et les tests à l'assistant, vous lancez les tests vous-mêmes et vous lui renvoyez les échecs, en comptant les allers-retours.

Dans le tableau, quatre colonnes : combien de vrais problèmes sur cinq, combien de fausses alertes, c'est-à-dire de problèmes qui n'en sont pas ou qu'on ne peut pas reproduire, combien de remarques de style, et s'il a fourni un scénario."

**Répartition.** Julien prend la version 3 avec Claude Code s'il y a accès ; c'est le défi qui répond à son envie de challenger les choix des LLM.

**Rappels à donner si besoin.**
- Pour la version 3 avec Claude Code : remettre d'abord `src/expert/hooks/RoomInsights.tsx` dans son état d'origine, en copiant le fichier `a-relire`, sinon il n'y a plus rien à corriger.
- La commande du hook, vérifiée : `npm run test:defis --silent -- --run hooks 1>&2 || exit 2`.
- La règle : `"deny": ["Edit(./src/expert/**/*.test.tsx)"]`.
- Un exemple complet de sous-agent et de `settings.json` est dans la fiche 82 (et dans le dossier `.claude` du corrigé).

**Ne pas annoncer de score attendu.** Il dépend de l'assistant et de la consigne. Le seul point de comparaison sûr : oxlint, 1 sur 5.

### 16h20, débrief IA (10 min)

**Script.**

"Chacun partage son tableau. Une minute chacun : votre meilleure version, et ce qui a fait la différence."

Après les trois tableaux :

"Première question : la version qui a trouvé le plus de vrais problèmes, est-ce aussi celle qui a fait le moins de fausses alertes ?"

Laisser répondre, puis nommer les deux notions : "Ce sont deux qualités différentes. Trouver tout, on appelle ça le rappel. Ne signaler que du vrai, c'est la précision. Regardez vos tableaux : qu'est-ce que la consigne avec scénario obligatoire a changé, sur les fausses alertes ? L'idée derrière : un relecteur qui doit prouver ce qu'il avance a moins de place pour inventer." Partez de leurs chiffres, n'annoncez pas de résultat général.

"Deuxième question : qu'est-ce qui a le plus changé le résultat, la consigne mieux écrite, ou la vérification automatique ?"

Laisser répondre. Le message à faire passer : une consigne améliore la relecture ; une vérification automatique change la nature du travail, parce que l'assistant ne s'arrête plus quand c'est plausible, mais quand c'est prouvé.

"Dernière question : qu'est-ce que vous mettriez demain dans un `CLAUDE.md`, un sous-agent ou un hook de votre équipe ?"

**Conclusion à dire.** "L'outil propose, la vérification décide. Et celui qui fusionne reste responsable du code."

**Transition.** "C'était le dernier défi. On termine par le bilan des trois jours."
