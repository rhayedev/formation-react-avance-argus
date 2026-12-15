const L = require("./lib");
(async () => {
  const ctx = L.create("React Avancé : Jour 2", "Performance et tests");
  L.cover(ctx, { kicker: "FORMATION REACT AVANCÉ  ·  JOUR 2", title: "Performance et tests", sub: "Mesurer, corriger, découper, tester : la console Argus sous la loupe", meta: "Romain Haye  ·  Human Coders" });

  L.cards(ctx, { title: "Au programme aujourd'hui", items: [
    { h: "Diagnostiquer", t: "Réconciliation, rendus inutiles, mesure avec les DevTools (TP4)." },
    { h: "Corriger", t: "React Compiler, `memo`, `useMemo`, `useCallback` (TP5). Code splitting avec `lazy` et `Suspense` (TP6)." },
    { h: "Tester", t: "Vitest, React Testing Library, un aperçu de Playwright (TP7)." },
  ], tip: "Règle de la journée : on mesure avant d'optimiser, et on mesure encore après.",
    notes: "Rappel rapide du jour 1 : hooks, Context, refs. Le starter du jour 2 contient un simulateur de capteurs qui provoque des problèmes de rendu mesurables." });

  // ---- Section 1
  L.section(ctx, { num: 1, title: "Réconciliation et Virtual DOM", sub: "Comment React décide ce qu'il doit réellement mettre à jour", time: "30 min, suivies du TP4" });

  L.flow(ctx, { title: "Du rendu au DOM : le travail de React", steps: [
    { h: "Rendu", t: "React appelle vos composants et obtient un arbre d'éléments (le Virtual DOM)." },
    { h: "Comparaison", t: "Il compare le nouvel arbre à l'ancien : c'est la réconciliation." },
    { h: "Commit", t: "Il applique au vrai DOM uniquement les différences." },
  ], tip: "Rendre un composant est peu coûteux. Ce qui coûte, c'est de le faire inutilement et en cascade.",
    notes: "Insister : un rendu n'est pas une modification du DOM. Un composant peut rendre sans que le DOM change." });

  L.compare(ctx, { title: "Le diffing : par type et par position",
    left: { h: "Même type, même position", items: ["L'élément est conservé", "Seules les props qui changent sont mises à jour", "Le state du composant est préservé"] },
    right: { h: "Type différent", items: ["L'ancien sous-arbre est démonté", "Le nouveau est monté de zéro", "Le state est perdu"] },
    tip: "Deux heuristiques rendent l'algorithme linéaire : on ne compare que des éléments de même type, et on suit les positions (ou les clés).",
    notes: "Exemple : passer de <div> à <section> remonte tout le sous-arbre." });

  L.compare(ctx, { title: "La clé (key) dans les listes",
    left: { h: "Clé stable : l'identifiant", code: "{rooms.map((room) => (\n  <RoomCard\n    key={room.id}\n    room={room}\n  />\n))}" },
    right: { h: "À éviter : l'index", code: "{rooms.map((room, i) => (\n  <RoomCard\n    key={i}\n    room={room}\n  />\n))}" },
    tip: "Avec l'index, insérer ou supprimer un élément décale les clés : React associe le mauvais state au mauvais composant.",
    notes: "Changer la clé est aussi la méthode pour forcer la réinitialisation d'un composant (key={selectedRoomId} sur RoomDetail)." });

  L.cards(ctx, { title: "Ce qui déclenche un nouveau rendu", items: [
    { h: "Son propre state", t: "Un `setState` avec une valeur différente (comparée par référence)." },
    { h: "Le rendu de son parent", t: "Par défaut, tous les enfants rendent, même si leurs props sont identiques." },
    { h: "Un Context consommé", t: "Quand la `value` du Provider change de référence." },
  ], tip: "Ce n'est pas le changement de props qui déclenche : c'est le rendu du parent. Les props ne servent que si l'on mémoïse.",
    notes: "C'est le point le plus contre-intuitif. Le TP4 le fait constater : les cartes sans événement rendent à chaque tick." });

  L.flow(ctx, { title: "Profiler avant d'optimiser : la méthode", steps: [
    { h: "1. Mesurer", t: "Compteurs, Profiler, durées de tâches." },
    { h: "2. Diagnostiquer", t: "Quel composant, pourquoi, combien de fois ?" },
    { h: "3. Corriger", t: "Un changement à la fois, le plus simple d'abord." },
    { h: "4. Remesurer", t: "Les chiffres confirment-ils le gain ?" },
  ], tip: "Une optimisation sans mesure avant et après est une opinion, pas un résultat.",
    notes: "Chaque ligne du tableau de diagnostic du TP4 doit s'appuyer sur une mesure." });

  L.table(ctx, { title: "Trois outils pour mesurer", header: ["Outil", "Ce qu'il apporte"], colW: [3.4, 8.5], rows: [
    ["console.count", "Compte les rendus d'un composant, immédiat et sans installation"],
    ["Profiler de React DevTools", "Durée de chaque commit et raison du rendu de chaque composant"],
    ["Onglet Performance de Chrome", "Tâches longues, temps passé par fonction (Bottom-Up), ralentissement CPU"],
  ], tip: "En développement, StrictMode double les rendus : les compteurs affichent environ le double d'un build de production. Seule la comparaison compte.",
    notes: "Activer 'Record why each component rendered while profiling' dans le Profiler. Ralentissement CPU 4x pour reproduire une machine modeste." });

  L.bulletsSlide(ctx, { title: "Lire le Profiler : pourquoi ce rendu ?", bullets: [
    "Vue Ranked : les composants triés par durée de rendu dans un commit.",
    "Raison du rendu : props modifiées, state, hooks, contexte, ou rendu du parent.",
    "Une carte sans nouvel événement affiche 'parent rendered', pas 'props changed'.",
    "Highlight updates : voir clignoter les composants qui rendent.",
  ], side: { big: "4x", label: "ralentissement CPU recommandé pour rendre les tâches longues visibles", size: 60 },
    notes: "Le libellé exact de la raison varie selon la version de l'extension. L'important : ce n'est pas 'Props changed'." });

  L.tp(ctx, { name: "TP4 : diagnostiquer la performance", duration: "1 h 15", goal: "Un tableau de diagnostic dont chaque ligne s'appuie sur une mesure. On ne corrige rien.",
    steps: ["Observer avec console.count (?rooms=20)", "Profiler React : raison de chaque rendu", "Chrome Performance : tâches longues, Bottom-Up", "Aide : fiche de cours jour 2, §1.4 à §1.6"] });

  // ---- Section 2
  L.section(ctx, { num: 2, title: "Mémoization : du compiler au manuel", sub: "React Compiler, React.memo, useMemo, useCallback", time: "30 min, suivies du TP5" });

  L.codeSlide(ctx, { title: "Le React Compiler : mémoization automatique", bullets: [
    "Un plugin de build qui insère la mémoization à votre place, sans changer le code source.",
    "Mesuré sur Argus : valeurs calculées, callbacks, `value` du Provider et enfants JSX uniques sont mémoïsés.",
    "Les éléments rendus dans un `.map()` ne le sont pas : `React.memo` sur l'item reste utile.",
  ], label: "vite.config.ts", code: "import react, {\n  reactCompilerPreset,\n} from \"@vitejs/plugin-react\";\nimport babel from \"@rolldown/plugin-babel\";\n\nexport default defineConfig({\n  plugins: [\n    react(),\n    babel({ presets: [reactCompilerPreset()] }),\n  ],\n});", codeH: 4.1,
    tip: "Le compiler remplace une partie du travail manuel, pas tout. D'où l'intérêt de comprendre le mécanisme.",
    notes: "Compiler 1.0, activé avec Vite 8 et plugin-react 6 via @rolldown/plugin-babel. Les stagiaires le réactivent au palier 3 du TP5." });

  L.bulletsSlide(ctx, { title: "Pourquoi le mécanisme manuel reste à connaître", bullets: [
    "Du code existant l'utilise partout : le lire et le maintenir exige de le comprendre.",
    "Le compiler a des limites (listes, code qui ne respecte pas les règles de React).",
    "Un composant ou un hook mal conçu ne sera pas sauvé par un outil.",
    "Comprendre les références (jour 1) évite d'introduire des pièges que le compiler ne corrige pas.",
  ], tip: "On apprend d'abord le manuel, avec le compiler désactivé dans le starter, pour que chaque mécanisme soit observable.",
    notes: "Message : le compiler ne remplace pas la compréhension, il la suppose." });

  L.codeSlide(ctx, { title: "React.memo : sauter un rendu inutile", bullets: [
    "Enveloppe un composant : il ne rend que si ses props ont changé (comparaison superficielle).",
    "Utile pour un composant pur dans une liste dont le parent rend souvent.",
    "Inutile si une prop change à chaque rendu (objet ou fonction recréé).",
  ], label: "RoomCard.tsx", code: "export const RoomCard = memo(\n  function RoomCard(\n    { room, isSelected, onSelect }: Props\n  ) {\n    // rend seulement si une prop change\n  },\n);", tip: "Un composant pur reçoit tout par props : pas de Context à l'intérieur, sinon il rendra quand même.",
    notes: "Dans le TP5, RoomCard cesse de consommer le Context : c'est RoomList qui le lit et passe isSelected et onSelect." });

  L.codeSlide(ctx, { title: "useMemo : ne pas refaire un calcul coûteux", bullets: [
    "Mémoïse la valeur retournée tant que les dépendances ne changent pas.",
    "Le choix de la dépendance est décisif : la plus précise possible.",
    "Ici `[room.puzzles]` et non `[room]` : `room` change à chaque événement, pas les énigmes.",
  ], label: "RoomCard.tsx", code: "const estimatedMinutes = useMemo(\n  () => estimateCompletion(room.puzzles),\n  [room.puzzles],\n);", codeH: 2.6, tip: "Avec `[room]`, le calcul serait refait à chaque événement capteur et la mémoization ne servirait à rien.",
    notes: "Mesuré en TP4 : estimateCompletion domine les tâches longues avec ?rooms=20." });

  L.codeSlide(ctx, { title: "useCallback : stabiliser une fonction", bullets: [
    "Garde la même référence de fonction entre deux rendus.",
    "N'a d'intérêt que si la fonction est passée à un composant mémoïsé ou à une dépendance.",
    "Les setters de `useState` ont déjà une référence stable.",
  ], label: "RoomDetail.tsx", code: "const handleHintSubmit = useCallback(\n  (message: string) => {\n    console.log(\"Indice\", message);\n  },\n  [],\n);\n\n<HintForm onSubmit={handleHintSubmit} />", tip: "useCallback seul ne sert à rien : il ne produit un gain qu'associé à `React.memo` côté enfant.",
    notes: "Reprendre la comparaison par référence du jour 1 : une fonction est un objet." });

  L.compare(ctx, { title: "Piège : memo et callback non stabilisé",
    left: { h: "Aucun gain", code: "<RoomCard\n  room={room}\n  onSelect={(id) => select(id)}\n/>\n// nouvelle fonction à chaque rendu" },
    right: { h: "Gain réel", code: "const onSelect = useCallback(\n  (id) => select(id), [select],\n);\n<RoomCard room={room}\n  onSelect={onSelect} />" },
    tip: "memo compare les props : une fonction recréée à chaque rendu est une prop différente à chaque rendu.",
    notes: "Erreur fréquente en TP5 : memo posé mais le compteur ne bouge pas. Chercher la prop instable." });

  L.codeSlide(ctx, { title: "Piège : la valeur d'un Context recréée", bullets: [
    "`value={{ ... }}` crée un nouvel objet à chaque rendu du Provider.",
    "Tous les consommateurs rendent, même avec `memo` autour.",
    "Corriger avec `useMemo` sur la valeur et `useCallback` sur les fonctions.",
  ], label: "GameSessionContext.tsx", code: "const selectRoom = useCallback(\n  (id: string) => setSelectedRoomId(id), [],\n);\n\nconst value = useMemo(\n  () => ({ selectedRoomId, selectRoom, theme }),\n  [selectedRoomId, selectRoom, theme],\n);\n\nreturn <Ctx value={value}>{children}</Ctx>;", codeH: 3.9,
    tip: "Dans le Profiler, la raison de rendu mentionne le contexte alors que rien n'a changé : c'est le signe.",
    notes: "C'est le problème P2 du TP4, corrigé en TP5. Contre-intuitif : 'le contexte change alors que rien n'a changé'." });

  L.cards(ctx, { title: "Composants purs et limites de la mémoization", items: [
    { h: "Un composant pur", t: "Même props, même rendu, aucun effet de bord pendant le rendu." },
    { h: "Un coût réel", t: "Comparaison des props, mémoire, code plus difficile à lire." },
    { h: "Alternative", t: "Rapprocher le state de son usage plutôt que mémoïser (state colocation)." },
  ], tip: "Mémoïser n'est pas gratuit. Mesurer d'abord, mémoïser ensuite, et préférer parfois déplacer le state.",
    notes: "Ex. : déplacer le minuteur dans RoomHeader au lieu de mémoïser tous les enfants de RoomDetail." });

  L.tp(ctx, { name: "TP5 : corriger par la mémoization", duration: "45 min", goal: "Seules les cartes concernées rendent, le calcul n'est plus refait, le panneau de détail ne rend plus chaque seconde.",
    steps: ["Palier 1 : React.memo, valeur de Context stable, RoomCard pur", "Palier 2 : useMemo sur le calcul, useCallback sur les handlers", "Palier 3 (si le temps le permet) : activer le React Compiler et comparer", "Aide : fiche de cours jour 2, §2.1 à §2.8"],
    notes: "Le temps est serré : faire le palier 3 en démonstration si le groupe est en retard." });

  // ---- Section 3
  L.section(ctx, { num: 3, title: "Code splitting", sub: "Ne charger que le code dont l'écran a besoin", time: "30 min, suivies du TP6" });

  L.bulletsSlide(ctx, { title: "Le problème : un bundle monolithique", bullets: [
    "Tout le code de l'application est téléchargé avant le premier affichage.",
    "Une vue rarement ouverte (statistiques, debug) coûte autant que la vue principale.",
    "Les bibliothèques lourdes (graphiques) pèsent sur tous les utilisateurs.",
  ], side: { big: "617 → 202 kB", label: "bundle Argus avant et après code splitting des vues Statistiques et Debug", size: 40 },
    tip: "Le gain se vérifie : onglet Network du navigateur, ou `npm run build` qui liste les fichiers produits.",
    notes: "Chiffres relevés sur le projet fil rouge (recharts dans la vue Statistiques)." });

  L.codeSlide(ctx, { title: "React.lazy et Suspense", bullets: [
    "`lazy` prend un import dynamique et retourne un composant chargé à la demande.",
    "Déclarer le `lazy` au niveau du module, jamais dans un composant.",
    "Le composant doit avoir un export par défaut.",
    "Suspense affiche un repli pendant le chargement.",
  ], label: "Console.tsx", code: "const StatsView = lazy(\n  () => import(\"../views/StatsView\"),\n);\n\n<Suspense fallback={<p>Chargement…</p>}>\n  <StatsView rooms={rooms} />\n</Suspense>", codeH: 3.3, tip: "Dans un `lazy` déclaré dans le composant, un nouveau composant serait créé à chaque rendu : l'état serait perdu.",
    notes: "Erreur fréquente : import nommé au lieu de default. Vérifier dans l'onglet Network qu'un fichier distinct est chargé au premier clic." });

  L.compare(ctx, { title: "Où découper ?", left: { h: "Par route", items: ["Une page = un morceau", "Le découpage le plus courant", "Évident pour l'utilisateur"] },
    right: { h: "Par fonctionnalité", items: ["Onglets, modales, éditeurs", "Bibliothèques lourdes (graphiques)", "Chargées au premier usage"] },
    tip: "Argus a une seule page : on découpe par fonctionnalité, avec les onglets Statistiques et Debug.",
    notes: "Ne pas tout découper : trop de petits morceaux dégradent aussi l'expérience." });

  L.codeSlide(ctx, { title: "Fallback et gestion d'erreur", bullets: [
    "Un chargement peut échouer (réseau). Sans garde, l'application plante.",
    "Placer `Suspense` DANS une `ErrorBoundary`.",
    "`key={view}` réinitialise la boundary quand on change d'onglet.",
  ], label: "Console.tsx", code: "<ErrorBoundary\n  key={view}\n  fallback={<p role=\"alert\">Vue indisponible.</p>}\n>\n  <Suspense fallback={<p>Chargement…</p>}>\n    {view === \"stats\"\n      ? <StatsView rooms={rooms} />\n      : <DebugView rooms={rooms} />}\n  </Suspense>\n</ErrorBoundary>", codeH: 4.1,
    tip: "Sans `key`, après une erreur, la boundary reste en échec même si l'on change d'onglet.",
    notes: "Bibliothèque react-error-boundary. Test e2e : on bloque la requête et on vérifie le message de repli." });

  L.tp(ctx, { name: "TP6 : code splitting", duration: "1 h", goal: "Les vues Statistiques et Debug ne sont téléchargées qu'au premier affichage, avec un repli en cas d'échec.",
    steps: ["Convertir les imports en lazy, ajouter Suspense", "Ajouter une ErrorBoundary et vérifier le cas d'échec", "Contrôler : npm run build, onglet Network, e2e/code-splitting.spec.ts", "Aide : fiche de cours jour 2, §3.2 à §3.4"] });

  // ---- Section 4
  L.section(ctx, { num: 4, title: "Tests : stratégie et outillage", sub: "Vitest, React Testing Library, Playwright", time: "30 min, suivies du TP7" });

  L.table(ctx, { title: "État de l'art : qui fait quoi", header: ["Outil", "Rôle"], colW: [3.4, 8.5], rows: [
    ["Vitest", "Lanceur de tests unitaires, rapide, compatible avec la configuration Vite"],
    ["React Testing Library", "Rend un composant et interroge l'écran comme le ferait un utilisateur"],
    ["jest-dom", "Matchers lisibles : `toBeVisible`, `toHaveTextContent`, `toBeDisabled`"],
    ["Playwright", "Tests de bout en bout dans un vrai navigateur"],
  ], tip: "Beaucoup de tests unitaires rapides, quelques tests de bout en bout sur les parcours critiques.",
    notes: "La pyramide des tests, rapidement. Playwright sera juste introduit en fin de journée." });

  L.codeSlide(ctx, { title: "Vitest : structure, matchers, mocks", bullets: [
    "`describe` regroupe, `it` décrit un comportement.",
    "`expect(...).toBe`, `toEqual`, `toHaveBeenCalledWith`.",
    "`vi.fn()` crée une fonction espion.",
  ], label: "exemple.test.ts", code: "describe(\"HintForm\", () => {\n  it(\"appelle onSubmit avec le message\", async () => {\n    const onSubmit = vi.fn();\n    render(<HintForm onSubmit={onSubmit} />);\n    // ...\n    expect(onSubmit).toHaveBeenCalledWith(\"Indice\");\n  });\n});", codeH: 3.6, tip: "Un test décrit un comportement observable, pas l'implémentation interne.",
    notes: "Importer describe, it, expect, vi depuis vitest." });

  L.cards(ctx, { title: "Tester comme l'utilisateur", items: [
    { h: "Interroger par rôle", t: "`getByRole('button', { name: 'Envoyer' })` : proche de ce que perçoit l'utilisateur et des lecteurs d'écran." },
    { h: "Interagir avec `userEvent`", t: "Saisie, clic, tabulation : des événements réalistes, pas des appels internes." },
    { h: "Vérifier le visible", t: "`expect(screen.getByText(...))` : ce qui s'affiche, pas le state." },
  ], tip: "Si un test casse quand on refactore sans changer le comportement, il testait l'implémentation.",
    notes: "Ordre de préférence des requêtes : role, label, text, puis test id en dernier recours." });

  L.codeSlide(ctx, { title: "Tester un hook avec des faux timers", bullets: [
    "`renderHook` exécute le hook et expose `result.current`.",
    "`vi.useFakeTimers()` contrôle le temps.",
    "Avancer d'une seconde par `act` : un seul `act` de 2 s ne laisse pas React re-rendre entre les deux ticks.",
  ], label: "useCountdown.test.ts", code: "vi.useFakeTimers();\nconst { result } = renderHook(\n  () => useCountdown(2, onExpire),\n);\n\nact(() => { vi.advanceTimersByTime(1000); });\nexpect(result.current).toBe(1);\n\nact(() => { vi.advanceTimersByTime(1000); });\nexpect(result.current).toBe(0);", codeH: 4.1,
    tip: "Penser à `vi.useRealTimers()` dans `afterEach` pour ne pas polluer les autres tests.",
    notes: "Piège constaté en exécutant la solution : le test échoue si l'on avance de 2000 ms en un seul act." });

  L.codeSlide(ctx, { title: "Configurer Vitest et Testing Library", bullets: [
    "Un bloc `test` dans la configuration Vite : environnement `jsdom`.",
    "Un fichier de setup charge `jest-dom` et nettoie le DOM entre les tests.",
    "`npm test` lance en mode watch, `npm run test:run` une seule fois.",
  ], label: "vite.config.ts  +  src/test/setup.ts", code: "test: {\n  environment: \"jsdom\",\n  setupFiles: [\"./src/test/setup.ts\"],\n  include: [\"src/**/*.test.{ts,tsx}\"],\n}\n\n// setup.ts\nimport \"@testing-library/jest-dom/vitest\";\nafterEach(() => cleanup());", codeH: 3.9,
    notes: "Importer defineConfig depuis vitest/config pour que le bloc test soit typé." });

  L.codeSlide(ctx, { title: "Isoler une dépendance avec vi.mock", bullets: [
    "Remplace un module par une version contrôlée, par exemple un calcul lent.",
    "`vi.mock` est remonté en tête de fichier : il s'applique avant les imports.",
    "Le test devient rapide et déterministe.",
  ], label: "RoomCard.test.tsx", code: "vi.mock(\"../lib/estimateCompletion\", () => ({\n  estimateCompletion: () => 42,\n}));\n\nrender(<RoomCard room={room} {...props} />);\nexpect(screen.getByText(/42 min/))\n  .toBeInTheDocument();", codeH: 3.4,
    tip: "Ne mocker que ce qui est lent, aléatoire ou externe. Trop de mocks vident un test de son sens.",
    notes: "Le hoisting explique pourquoi on ne peut pas référencer une variable locale dans la factory." });

  L.codeSlide(ctx, { title: "Playwright : un parcours de bout en bout", bullets: [
    "Pilote un vrai navigateur, comme un utilisateur.",
    "Attend automatiquement que les éléments soient prêts.",
    "Installation une seule fois : `npx playwright install chromium`.",
  ], label: "e2e/code-splitting.spec.ts", code: "test(\"Statistiques à la demande\", async ({ page }) => {\n  await page.goto(\"/\");\n  await page.getByRole(\"tab\",\n    { name: \"Statistiques\" }).click();\n  await expect(page.getByRole(\"heading\",\n    { name: \"Statistiques de session\" }))\n    .toBeVisible();\n});", codeH: 3.8,
    tip: "Les spec d'acceptation fournies dans le starter décrivent le résultat attendu de chaque TP.",
    notes: "Juste une introduction. Plan B si le réseau bloque le téléchargement : channel: 'chrome' dans playwright.config.ts." });

  L.tp(ctx, { name: "TP7 : tester un composant et un hook", duration: "1 h", goal: "Vitest et Testing Library configurés, HintForm et useCountdown testés, RoomCard isolé avec vi.mock.",
    steps: ["Configurer Vitest, jsdom et le fichier de setup", "Tester HintForm : soumission, champ vide, focus", "Tester useCountdown avec des timers simulés", "Aide : fiche de cours jour 2, §4.2 à §4.8"] });

  L.cards(ctx, { title: "Synthèse du jour 2", items: [
    { h: "Mesurer", t: "Compteurs, Profiler, Performance : un diagnostic chiffré." },
    { h: "Corriger", t: "`memo`, `useMemo`, `useCallback`, Context stable, code splitting." },
    { h: "Garantir", t: "Des tests qui décrivent le comportement et protègent les corrections." },
  ], tip: "Demain : le state serveur. Remplacer les données locales d'Argus par une vraie API avec TanStack Query.",
    notes: "Transition jour 3. La FAQ formateur du jour 2 recense les questions habituelles." });

  await L.save(ctx, "/mnt/user-data/outputs/formation-react-avance-jour2.pptx");
  console.log("ok");
})();
