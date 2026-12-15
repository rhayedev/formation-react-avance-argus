# Formation React Avancé : Jour 2
## FAQ formateur : questions fréquentes et rappels détaillés

Document réservé au formateur. Organisé selon le même découpage que la fiche de cours complet (§1 à §4).

---

## Chapitre 1 : Réconciliation et Virtual DOM

### Q1. Le Virtual DOM rend-il React "plus rapide que le DOM natif" ?

**Rappel de théorie.** Le Virtual DOM n'est pas intrinsèquement plus rapide qu'une manipulation DOM ciblée et bien écrite à la main : un développeur expert qui sait exactement quels nœuds changer peut toujours faire aussi bien, voire mieux, en JS natif. Ce que le Virtual DOM apporte, c'est un modèle de programmation déclaratif ("voici à quoi l'UI doit ressembler pour cet état") qui reste performant sans que le développeur ait à calculer lui-même le delta minimal à chaque changement.

**Réponse courte.** Non, formulé ainsi c'est un raccourci trompeur qui circule beaucoup. Le bénéfice réel est la combinaison déclaratif + performant par défaut, pas une supériorité brute sur le DOM natif. Utile de désamorcer ce mythe si un stagiaire le ressort tel quel.

### Q2. Pourquoi l'algorithme de réconciliation ne fait pas un diff "optimal" ?

**Rappel de théorie.** Le problème du diff minimal entre deux arbres quelconques est de complexité O(n³) dans le cas général (algorithmes classiques de distance d'édition d'arbres). Pour un DOM avec des milliers de nœuds, ce coût serait rédhibitoire à chaque rendu.

**Réponse courte.** React fait le choix pragmatique d'heuristiques en O(n) : comparaison par type à chaque niveau, et par clé pour les listes (§1.3). Ces heuristiques donnent un résultat suffisamment bon dans l'immense majorité des cas d'usage réels d'une UI, au prix de cas limites où le résultat n'est pas le diff minimal théorique, un compromis largement gagnant en pratique.

### Q3. Utiliser l'index comme clé, c'est vraiment si grave ? Un stagiaire objecte qu'"il n'a jamais eu de bug avec ça".

**Rappel de théorie.** L'index comme clé fonctionne correctement tant que la liste ne change jamais d'ordre et que rien n'est jamais inséré/supprimé en cours de route, uniquement des mises à jour en place ou des ajouts en fin de liste.

**Réponse courte.** C'est plausible sur une liste qui ne fait que grandir en fin de tableau. Le risque, c'est que ça devient une habitude qui casse silencieusement le jour où la liste gagne un tri, un filtre, ou une suppression. La règle "identifiant stable, jamais l'index" évite d'avoir à se souvenir, pour chaque liste, si elle est concernée ou non.

### Q4. Un enfant re-rend "pour rien" si le parent re-rend : c'est vraiment un problème à corriger systématiquement ?

**Rappel de théorie.** Un re-render déclenche un nouveau calcul du Virtual DOM et une comparaison (§1.2), mais ne touche le DOM réel que sur les différences trouvées. Le coût d'un re-render "inutile" est donc le calcul du diff, pas une manipulation DOM réelle si rien n'a changé visuellement.

**Réponse courte.** Non, systématiquement non. Ce coût est généralement négligeable pour un sous-arbre simple. Il devient significatif uniquement pour des sous-arbres avec beaucoup de nœuds, des calculs coûteux dans le corps du composant, ou une fréquence de re-render très élevée (le cas d'Argus avec son flux d'événements capteurs). D'où l'insistance du §1.5 : profiler pour identifier les cas qui comptent réellement.

### Q5. Le Profiler de React DevTools affiche "Profiling not supported" ou reste vide, que faire ?

**Rappel de théorie.** L'extension React DevTools se branche sur le moteur de React. En développement (`npm run dev`) tout est exposé. Sur un build de production standard, la collecte de données de profiling est désactivée pour ne pas ralentir l'application, et l'extension peut aussi ne pas détecter React si la page n'a pas été rechargée après son installation.

**Réponse courte.** Vérifier dans l'ordre : l'extension est installée et activée pour le site, la page a été rechargée, l'application tourne bien en mode développement. Pour profiler un build de production, il faut un build "profiling" de React, hors du cadre du TP. En salle, le plus simple est de travailler en `npm run dev` et de comparer des mesures relatives avant/après.

### Q6. Pourquoi les compteurs `console.count` affichent-ils le double de ce qu'on attend ?

**Rappel de théorie.** En développement, `StrictMode` exécute volontairement chaque rendu deux fois pour faire remonter les effets de bord accidentels dans le corps des composants (§1.6).

**Réponse courte.** C'est normal et sans conséquence en production. Dans le starter, une salle qui n'a reçu aucun événement affiche donc 2, 4, 6... au fil des ticks en développement, contre 1, 2, 3... sur un build de production. Seule la comparaison entre composants compte : une carte qui compte autant que les autres alors qu'elle n'a rien reçu est un rendu inutile.

### Q7. Quand utiliser le Profiler de React plutôt que l'onglet Performance de Chrome ?

**Rappel de théorie.** Le Profiler React voit l'arbre de composants : qui a rendu, pourquoi, pendant combien de temps. L'onglet Performance voit le navigateur entier : JavaScript, mise en page, peinture, requêtes, sans connaissance des composants.

**Réponse courte.** Le Profiler React pour comprendre la cascade de rendus d'un composant précis. L'onglet Performance pour savoir si l'utilisateur ressent réellement un problème (tâches longues, page qui gèle) et trouver une fonction applicative coûteuse (Bottom-Up) qui n'a rien à voir avec React, par exemple un calcul lourd ou un traitement de données. Les deux se complètent, comme dans le TP4.

---

## Chapitre 2 : Mémoization

### Q8. Si le React Compiler fait le travail automatiquement, pourquoi le TP se fait-il à la main ?

**Rappel de théorie.** Le compiler agit au moment de la compilation : une fois activé sur un projet, la mémoization qu'il insère n'est pas visible dans le code source ni facile à observer en train de se produire, seulement dans le résultat (moins de re-renders mesurés). Pédagogiquement, ça ne laisse rien à pratiquer ni à évaluer sur le mécanisme lui-même.

**Réponse courte.** Le starter Argus est utilisé avec le compiler désactivé pour ce TP précis : ça rend le problème de re-render visible dans le Profiler, et la correction manuelle (§2.3 à §2.5) observable et évaluable pas à pas. Réactiver le compiler ensuite sur le même code permet de montrer concrètement ce qu'il aurait fait à la place : un bon moment pour boucler la boucle en fin de TP. Mesuré sur le starter : le calcul coûteux est mémoïsé automatiquement et le panneau de détail ne re-rend plus chaque seconde, mais les cartes de la liste continuent de se re-rendre tant que `RoomCard` n'est pas enveloppé de `React.memo` (voir Q13).

### Q9. Pourquoi `React.memo` compare-t-il les props "superficiellement" et pas en profondeur ?

**Rappel de théorie.** Une comparaison profonde (deep equal) doit parcourir récursivement toute la structure d'un objet ou tableau, ce qui a un coût proportionnel à sa taille, potentiellement aussi coûteux que le rendu qu'on cherche à éviter.

**Réponse courte.** React choisit une comparaison par référence (`===` prop par prop, jour 1 §1.2), à coût constant, plutôt qu'une comparaison de contenu à coût variable et potentiellement élevé. C'est ce choix qui rend la stabilité de référence (§2.4, §2.5) nécessaire : sans elle, la comparaison superficielle échoue systématiquement même quand le contenu n'a pas changé.

### Q10. Le piège "memo + callback inline" (§2.7) : comment le repérer rapidement dans une code review ?

**Rappel de théorie.** Le symptôme concret : un composant enveloppé de `React.memo` continue de re-render à chaque rendu du parent malgré la mémoization, visible dans le Profiler React DevTools (surlignage de rendu actif sur ce composant à chaque frame).

**Réponse courte.** Le signal à chercher dans le code : une fonction fléchée ou un objet littéral créé directement dans le JSX passé en prop à un composant mémoïsé. Ces deux patterns recréent une nouvelle référence à chaque rendu, quel que soit le contenu. La correction est systématique : sortir la fonction dans un `useCallback`, sortir l'objet dans un `useMemo` ou une constante au niveau module si elle est statique. Sur un projet avec le compiler activé (§2.1), ce genre de piège n'a en principe plus lieu d'être, le compiler stabilise les références automatiquement.

### Q11. React Compiler peut-il "se tromper" et casser une app qui marchait avant ?

**Rappel de théorie.** Le compiler analyse le code à la compilation pour déterminer si une mémoization est "sûre" (le résultat mémoïsé restera cohérent avec ce qu'aurait produit un rendu sans mémoization). Certains patterns de code (mutation directe d'un objet reçu en props, code dans un `try/catch`, dépendance à une variable externe mutable non déclarée) empêchent cette analyse d'être fiable.

**Réponse courte.** Le compiler est conçu pour être conservateur : quand il ne peut pas garantir la sécurité de l'optimisation sur un composant donné, il s'abstient de le mémoiser plutôt que de risquer un résultat incorrect. Une directive explicite (`"use no memo"`) permet aussi d'exclure volontairement un composant si son optimisation automatique pose problème avec une librairie tierce qui dépend d'une référence instable pour fonctionner.

### Q12. Comment activer le React Compiler concrètement, si un stagiaire demande à le faire sur son propre projet après la formation ?

**Rappel de théorie.** Le compiler est un plugin de transformation (Babel) qui s'insère dans la chaîne de build et réécrit le code des composants et des hooks au moment de la compilation. Il n'ajoute rien à l'exécution hormis un petit runtime de cache.

**Réponse courte.** Sur un projet Vite avec `@vitejs/plugin-react` en version 6, qui n'embarque plus Babel, il faut `babel-plugin-react-compiler` et `@rolldown/plugin-babel`, puis déclarer le preset fourni par le plugin React. Ces dépendances sont déjà installées dans le starter, seul `vite.config.ts` change :

```ts
import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
});
```

Pour vérifier que le compiler est actif : le bundle de production contient des appels au cache de mémoization (cherchez `memo_cache_sentinel` dans les fichiers de `dist/`), et le Profiler React affiche un badge "Memo ✨" à côté des composants compilés. Sur un projet existant, mieux vaut migrer progressivement et mesurer sur le Profiler plutôt que tout activer d'un coup. Le plugin ESLint associé aide à repérer les patterns que le compiler ne peut pas optimiser.

### Q13. Avec le compiler activé, faut-il encore mettre `React.memo` sur un composant d'élément de liste ?

**Rappel de théorie.** Le compiler mémoïse les valeurs, les fonctions et les éléments JSX écrits directement dans le corps d'un composant. Il ne peut pas mettre en cache les éléments créés à l'intérieur d'une boucle `.map(...)`, puisque leur nombre et leurs props changent d'un rendu à l'autre (§2.1).

**Réponse courte.** Oui, dans ce cas précis. Mesure sur le starter Argus (5 salles, 8 secondes) : sans aucune mémoization manuelle mais avec le compiler, chaque `RoomCard` se re-rend toujours à chaque événement (6 rendus par carte en build de production), alors que le calcul coûteux interne n'est plus refait (5 appels au lieu de 30). Avec `React.memo` sur `RoomCard` et le compiler, seules les cartes concernées re-rendent (10 rendus au total au lieu de 30). La règle à retenir : le compiler remplace `useMemo` et `useCallback` dans la grande majorité des cas, mais `React.memo` sur les éléments de liste reste un levier manuel pertinent.

### Q14. J'ai mis `React.memo` sur `RoomCard` et le compteur n'a pas bougé : pourquoi ?

**Rappel de théorie.** `React.memo` n'évalue que les **props**. Un composant qui consomme un contexte re-rend dès que la `value` du Provider change de référence, quelle que soit la mémoization (§2.8).

**Réponse courte.** C'est le piège central du TP5, et il est volontairement présent dans le starter : la `value` de `GameSessionProvider` est un objet littéral recréé à chaque rendu d'`App`, c'est-à-dire à chaque événement capteur. Mesuré : avec `memo` seul, 6 rendus par carte en 8 secondes, exactement comme sans `memo`. Après `useMemo` sur la valeur du contexte, seules les cartes qui ont reçu un événement re-rendent. Le Profiler le montre clairement : la raison affichée est "Context changed", pas "Props changed".

### Q15. Quelle est la meilleure optimisation : mémoïser les enfants ou déplacer le state ?

**Rappel de théorie.** Dans le starter, `RoomDetail` porte le minuteur (`useCountdown`). Son state change chaque seconde, donc `RoomDetail` et tous ses enfants re-rendent chaque seconde : `EventFeed`, `PuzzleList`, `ProgressBar`, `HintForm` (visible avec les compteurs `Render EventFeed` et `Render PuzzleList`).

**Réponse courte.** Deux familles de corrections. Mémoïser chaque enfant (`React.memo` plus `useCallback` pour les fonctions passées en props), c'est ce que fait le corrigé du TP5, et c'est ce qui illustre le mécanisme. Mais la correction la plus économique est souvent de **rapprocher le state de son seul consommateur** : si seul `RoomHeader` affiche le temps restant, le minuteur peut vivre dans `RoomHeader` et les autres enfants ne re-rendent plus chaque seconde. Il reste les rendus venus du simulateur : un seul `memo` sur `RoomDetail` les arrête, sauf quand la salle ouverte reçoit un événement. C'est une bonne discussion de fin de TP5 : la mémoization compense un state placé trop haut, elle ne remplace pas une bonne structure de composants.

### Q16. À quoi sert `useMemo` sur `estimateCompletion` alors que le composant re-rend de toute façon à chaque événement ?

**Rappel de théorie.** `useMemo` ne saute pas le rendu, il saute le **calcul** tant que ses dépendances n'ont pas changé par référence (§2.4).

**Réponse courte.** Quand une salle reçoit un événement, son objet `room` change, donc `RoomCard` re-rend. Mais `room.puzzles` garde la même référence, puisque la mise à jour immutable ne remplace que le tableau `events`. Avec `useMemo(..., [room.puzzles])`, le calcul coûteux n'est pas refait : il passe de un appel par rendu à un appel par changement réel d'énigme (5 appels au montage puis aucun, mesuré). Si on avait écrit `[room]` comme dépendance, le calcul serait refait à chaque événement et le `useMemo` ne servirait à rien : le choix de la dépendance est le vrai sujet.

---

## Chapitre 3 : Code splitting

### Q17. `React.lazy` fonctionne-t-il avec un export nommé, ou seulement un export par défaut ?

**Rappel de théorie.** `lazy(fn)` attend que `fn()` retourne une promesse qui résout vers un objet avec une propriété `default`, c'est exactement la forme que retourne `import(...)` sur un module avec export par défaut.

**Réponse courte.** Directement, seulement l'export par défaut. Pour un export nommé, il faut adapter la promesse manuellement : `lazy(() => import("./StatsView").then(m => ({ default: m.StatsView })))`.

### Q18. Le `fallback` de `Suspense` s'affiche-t-il à chaque changement d'onglet, ou seulement au premier chargement ?

**Rappel de théorie.** Une fois le module chargé (le code téléchargé et exécuté une première fois), React le garde en mémoire pour la session : `lazy()` ne redéclenche pas de chargement réseau aux affichages suivants du même composant.

**Réponse courte.** Seulement au premier affichage de chaque vue. Revenir sur un onglet déjà visité ne re-déclenche pas le fallback, puisque le code est déjà chargé et mis en cache par le module bundler.

### Q19. Pourquoi `Suspense` seul ne suffit-il pas à gérer une erreur de chargement ?

**Rappel de théorie.** `Suspense` répond à une promesse en attente (le module en cours de téléchargement) mais ne définit pas de comportement pour une promesse rejetée (échec réseau, 404 sur le chunk). Une erreur non gérée dans le rendu React se propage normalement, elle fait planter tout l'arbre au-dessus, comme n'importe quelle exception non interceptée pendant un rendu.

**Réponse courte.** `ErrorBoundary` est le mécanisme React dédié à intercepter une exception de rendu (dont un échec de `lazy()`) et afficher un état de secours local, plutôt que de laisser l'erreur remonter et casser toute l'application. Les deux sont complémentaires et quasi systématiquement utilisés ensemble autour d'un `lazy()`.

---

## Chapitre 4 : Tests

### Q20. Pourquoi RTL décourage-t-il de tester l'état interne d'un composant directement ?

**Rappel de théorie.** RTL part du principe qu'un test doit rester valide tant que le comportement observable par l'utilisateur ne change pas, même si l'implémentation interne change. Un test qui inspecte l'état interne (comme le faisait enzyme avec `.state()`, voir §4.1) casse à chaque refactor interne, même quand rien ne change pour l'utilisateur, ce qui décourage justement de refactorer.

**Réponse courte.** Un test qui vérifie ce qu'un utilisateur peut voir ou faire (texte affiché, élément désactivé, focus) reste vrai indépendamment de la façon dont c'est implémenté en interne. C'est ce qui rend une suite de tests RTL plus robuste dans le temps.

### Q21. `getByRole` renvoie une erreur "Unable to find role" alors que l'élément est visible à l'écran : pourquoi ?

**Rappel de théorie.** `getByRole` cherche un rôle ARIA, implicite (un `<button>` a le rôle `button` sans attribut supplémentaire) ou explicite (`role="..."`). Un élément stylé pour ressembler à un bouton mais construit avec un `<div onClick={...}>` n'a par défaut aucun rôle accessible.

**Réponse courte.** C'est en général le signe d'un problème d'accessibilité réel dans le composant testé, pas juste un problème de test : un lecteur d'écran ne le reconnaîtrait pas non plus comme un bouton. La correction (utiliser un vrai `<button>`, ou ajouter `role="button"` et la gestion clavier associée) résout le test et améliore l'accessibilité en même temps.

### Q22. `act()` : un stagiaire demande "à quoi ça sert exactement", au-delà de "sinon j'ai un warning" ?

**Rappel de théorie.** React regroupe les mises à jour de state en un rendu (batching, voir jour 1 sur `setState`). Dans un environnement de test qui simule le temps (timers avancés manuellement) ou déclenche des mises à jour hors du flux normal d'événements, React a besoin d'un signal explicite pour savoir quand "flush" ces mises à jour avant que l'assertion suivante ne s'exécute.

**Réponse courte.** `act(...)` dit à React "regroupe et applique toutes les mises à jour de state déclenchées dans ce bloc avant de continuer". Sans lui, une assertion peut s'exécuter avant que le state mis à jour par un timer avancé manuellement (§4.5) ait été effectivement appliqué au rendu, produisant un test flaky plutôt qu'une erreur claire.

### Q23. Un stagiaire arrive d'un projet en Jest et demande si tout ce qu'il sait est transférable à Vitest.

**Rappel de théorie.** Vitest a délibérément conçu son API pour être compatible avec celle de Jest (`describe`, `it`, `expect`, la plupart des matchers), la différence se situe dans le moteur d'exécution (Vitest réutilise la chaîne de transformation de Vite, Jest la sienne), pas dans l'API de test elle-même.

**Réponse courte.** Oui, quasiment tout est transférable directement. Les différences concrètes à connaître : l'import explicite des fonctions de test depuis `"vitest"` (Vitest n'a pas de globals par défaut, contrairement à Jest), et `vi.fn()`/`vi.mock()`/`vi.useFakeTimers()` à la place de leurs équivalents `jest.*`. Pour un projet Jest existant, la migration reste largement un renommage d'imports.

### Q24. Pourquoi limiter le nombre de tests E2E plutôt que de tout tester à ce niveau, "pour être vraiment sûr" ?

**Rappel de théorie.** Un test E2E pilote un navigateur réel de bout en bout : son temps d'exécution se compte en secondes par test, contre des millisecondes pour un test de composant isolé (§4.3-4.5). Sa surface de dépendance est aussi plus large (état de la base de données de test, disponibilité des services, timing réseau), donc plus sujette à des échecs intermittents sans rapport avec un vrai bug.

**Réponse courte.** Une suite E2E volumineuse devient lente à exécuter et plus fragile. La pyramide de tests (§4.1) recommande de réserver l'E2E aux parcours critiques que rien d'autre ne peut valider, et de couvrir le reste avec des tests plus rapides et plus stables.

### Q25. Mon test de hook avec `vi.useFakeTimers()` reste bloqué : après `advanceTimersByTime(2000)`, le compteur n'a baissé que d'une seconde. Pourquoi ?

**Rappel de théorie.** `useCountdown` arme un nouveau `setTimeout` une fois le rendu fait, quand `secondsLeft` a changé. Dans un seul `act(...)`, les mises à jour de state ne sont appliquées qu'à la sortie du bloc : le deuxième timer n'existe donc pas encore quand `advanceTimersByTime` consomme les 2 secondes.

**Réponse courte.** Avancer une seconde à la fois, chaque avance dans son propre `act(...)`. C'est l'erreur la plus fréquente sur ce test, rencontrée en préparant le corrigé. Autre oubli classique : ne pas restaurer les vrais timers (`vi.useRealTimers()` dans un `afterEach`) et contaminer les tests suivants.

### Q26. Pourquoi `vi.mock` fonctionne-t-il même s'il est écrit après les `import` ?

**Rappel de théorie.** Vitest remonte automatiquement les appels `vi.mock(...)` en tête du fichier avant les imports (hoisting). Le composant testé importe donc déjà la version remplacée du module.

**Réponse courte.** C'est une transformation faite par Vitest, pas un comportement standard de JavaScript. Conséquence pratique : quand la fabrique passée à `vi.mock` s'exécute, aucune variable du fichier n'est encore initialisée, même déclarée au-dessus. Pour partager une valeur, utiliser `vi.hoisted(...)`.

### Q27. `npx playwright install chromium` échoue ou est trop lent dans la salle de formation, que faire ?

**Rappel de théorie.** Playwright télécharge son propre Chromium (environ 150 Mo par navigateur) depuis un CDN externe. Un réseau d'entreprise avec proxy ou filtrage peut le bloquer.

**Réponse courte.** À anticiper : faire installer le navigateur le matin du jour 2, pendant les temps de pause, sur tous les postes. En cas de blocage réseau, deux solutions de repli : utiliser le Chrome déjà installé en ajoutant `channel: "chrome"` dans le bloc `use` de `playwright.config.ts`, ou faire de la partie Playwright une démonstration sur le poste du formateur (elle ne dure que 15 minutes dans la grille).
