const L = require("./lib");
(async () => {
  const ctx = L.create("React Avancé : Jour 1", "Rappels et concepts avancés");
  L.cover(ctx, { kicker: "FORMATION REACT AVANCÉ  ·  JOUR 1", title: "Rappels et concepts avancés", sub: "Hooks, contextes, références, avec le projet fil rouge Argus", meta: "Romain Haye  ·  Human Coders" });

  L.cards(ctx, { title: "Au programme aujourd'hui", items: [
    { h: "Rappels", t: "Environnement, ES6 avancé (closures, promesses, mémoization), bases de TypeScript. Puis TP1a : typage du projet." },
    { h: "Hooks avancés", t: "Modèle mental, règles, useReducer, hooks personnalisés. Puis TP1b : extraire `useCountdown` et `usePuzzles`." },
    { h: "Contextes et refs", t: "Supprimer le prop drilling (TP2), piloter le DOM sans le state (TP3)." },
  ], tip: "Ratio visé : un tiers de théorie, deux tiers de pratique sur Argus, la console d'un maître du jeu d'escape game.",
    notes: "Tour de table et recueil des attentes avant cette slide. Présenter le fil rouge : une console qui supervise plusieurs salles, avec minuteurs, énigmes, indices." });

  // ---- Section 1
  L.section(ctx, { num: 1, title: "Rappels : environnement et ES6", sub: "Ce qu'il faut avoir en tête avant de parler de hooks", time: "35 min, suivies du TP1a" });

  L.table(ctx, { title: "npm, yarn, npx, Node, V8 : qui fait quoi", header: ["Outil", "Rôle"], colW: [2.6, 9.3], rows: [
    ["Node.js", "Environnement d'exécution JavaScript hors navigateur"],
    ["V8", "Moteur JavaScript de Chrome et de Node : compile et exécute le code"],
    ["npm / yarn", "Gestionnaires de paquets : installent et versionnent les dépendances"],
    ["npx", "Exécute un binaire d'un paquet sans l'installer globalement"],
    ["Vite", "Serveur de développement et outil de build du projet Argus"],
  ], tip: "`npm install` lit package.json et le lockfile. Le lockfile garantit que tout le groupe a les mêmes versions.",
    notes: "Rappel rapide, ne pas s'attarder. Vérifier que tout le monde a Node récent installé." });

  L.compare(ctx, { title: "Valeurs primitives et valeurs par référence",
    left: { h: "Primitives : comparées par valeur", code: "const a = 3;\nconst b = 3;\na === b   // true\n\n\"salle\" === \"salle\" // true" },
    right: { h: "Objets et tableaux : par référence", code: "const x = { n: 1 };\nconst y = { n: 1 };\nx === y   // false\n\nconst z = x;  x === z // true" },
    tip: "React compare les props et les dépendances par référence : un nouvel objet à chaque rendu est un changement, même s'il contient les mêmes valeurs.",
    notes: "C'est LE prérequis du jour 2 (memo, useMemo, Context). Insister sur le fait que {n:1} === {n:1} est faux." });

  L.codeSlide(ctx, { title: "Closures : une fonction se souvient de son contexte", bullets: [
    "Une fonction capture les variables de la portée où elle est créée.",
    "Chaque rendu d'un composant crée de nouvelles fonctions, donc de nouvelles closures.",
    "Un `setTimeout` ou un handler peut donc lire une valeur périmée (stale closure).",
  ], label: "closure.ts", code: "function makeCounter() {\n  let count = 0;\n  return () => ++count;\n}\n\nconst next = makeCounter();\nnext(); // 1\nnext(); // 2", tip: "Dans un composant, une closure voit le state de SON rendu, pas du rendu suivant. On y revient avec les hooks.",
    notes: "Faire le lien tout de suite avec useEffect : un setInterval qui lit count voit toujours la valeur du rendu où il a été créé." });

  L.codeSlide(ctx, { title: "Mémoization : le concept", bullets: [
    "Garder le résultat d'un calcul pour ne pas le refaire si les entrées sont identiques.",
    "Le cache est indexé par les arguments, comparés par référence ou par valeur.",
    "React reprend l'idée avec `memo`, `useMemo`, `useCallback` (jour 2).",
  ], label: "memoize.ts", code: "function memoize<A, R>(fn: (a: A) => R) {\n  const cache = new Map<A, R>();\n  return (a: A) => {\n    if (!cache.has(a)) cache.set(a, fn(a));\n    return cache.get(a) as R;\n  };\n}", tip: "Mémoïser a un coût (mémoire, comparaison). Ce n'est utile que si le calcul est cher ou si la référence compte.",
    notes: "Concept seulement. Les hooks de mémoization sont traités demain." });

  L.codeSlide(ctx, { title: "Promesses et async/await", bullets: [
    "Une promesse est le résultat futur d'une opération asynchrone : en attente, résolue ou rejetée.",
    "`async`/`await` est une écriture plus lisible des promesses ; les erreurs se gèrent avec `try/catch`.",
    "`fetch` ne rejette PAS sur une réponse 404 ou 500 : tester `res.ok` et lever l'erreur soi-même.",
  ], label: "fetchRoom.ts", code: "async function fetchRoom(id: string) {\n  const res = await fetch(`/api/rooms/${id}`);\n  if (!res.ok) {\n    throw new Error(`Échec (${res.status})`);\n  }\n  return res.json() as Promise<Room>;\n}\n\nconst [a, b] = await Promise.all([\n  fetchRoom(\"1\"), fetchRoom(\"2\"),\n]);", tip: "Le callback d'un `useEffect` ne peut pas être `async`. On appelle une fonction asynchrone à l'intérieur. Jour 3 : TanStack Query s'en charge.",
    notes: "Rappel de 3 minutes. Insister sur res.ok : c'est l'erreur la plus fréquente du TP8. Mentionner la race condition (réponse tardive qui écrase la bonne) et le flag ignore dans le cleanup, détails dans la fiche de cours §1.5." });

  L.codeSlide(ctx, { title: "TypeScript : typer les props d'un composant", bullets: [
    "Une `interface` décrit les props ; on annote le paramètre, pas le composant.",
    "Pas besoin de `React.FC` : le type de retour est inféré.",
    "Props optionnelles avec `?`, fonctions avec leur signature complète.",
  ], label: "RoomHeader.tsx", code: "interface RoomHeaderProps {\n  name: string;\n  remainingSeconds: number;\n  onExpire?: () => void;\n}\n\nfunction RoomHeader(\n  { name, remainingSeconds }: RoomHeaderProps\n) { /* ... */ }", tip: "Un `any` implicite fait échouer `npm run type-check` : c'est exactement ce que le TP1a vous demande de corriger.",
    notes: "Interface vs type : convention d'équipe, pas de guerre de religion. Enfants : ReactNode." });

  L.codeSlide(ctx, { title: "TypeScript : typer les événements", bullets: [
    "Chaque événement DOM a un type générique selon l'élément.",
    "`ChangeEvent<HTMLInputElement>` pour un champ, `SubmitEvent<HTMLFormElement>` pour un formulaire.",
    "Confondre les deux donne une erreur sur `e.target.value`.",
  ], label: "HintForm.tsx", code: "function handleChange(\n  e: React.ChangeEvent<HTMLInputElement>\n) {\n  setMessage(e.target.value);\n}\n\nfunction handleSubmit(\n  e: React.SubmitEvent<HTMLFormElement>\n) {\n  e.preventDefault();\n}", tip: "Oublier `e.preventDefault()` recharge la page à l'envoi du formulaire.",
    notes: "Astuce : survoler le handler inline (onChange={e => ...}) dans l'éditeur pour voir le type inféré." });

  L.tp(ctx, { name: "TP1a : prise en main et typage", duration: "45 min", goal: "Faire passer npm run type-check de 5 erreurs à 0, sans régression visuelle.",
    steps: ["Lancer le starter, explorer l'arborescence", "Typer RoomHeader et HintForm (props et événements)", "Aide : fiche de cours jour 1, §2.4"] });

  // ---- Section 2
  L.section(ctx, { num: 2, title: "Hooks et fonctionnement interne", sub: "Un hook est une case mémoire associée au composant, dans l'ordre d'appel", time: "45 min, suivies du TP1b" });

  L.cards(ctx, { title: "React fondamentaux : trois idées à garder", items: [
    { h: "JSX = expressions", t: "Du JavaScript déguisé : `{}` accepte une expression, pas une instruction. Les listes ont une `key` stable." },
    { h: "Props en lecture seule", t: "Les données descendent du parent. Un composant ne modifie jamais ses props." },
    { h: "State = instantané", t: "Chaque rendu voit une photo du state. `setState` programme le rendu suivant, il ne change pas la variable en cours." },
  ], tip: "Ne stockez pas dans un state ce que vous pouvez calculer à partir d'un autre state ou des props.",
    notes: "Ce dernier point sera illustré dans le TP1b avec solvedCount, qui est dérivé de puzzles." });

  L.codeSlide(ctx, { title: "useEffect : dépendances et nettoyage", bullets: [
    "L'effet s'exécute après le rendu, quand une dépendance a changé.",
    "Tout ce que l'effet lit doit figurer dans le tableau de dépendances.",
    "La fonction retournée nettoie avant la prochaine exécution et au démontage.",
  ], label: "Minuteur", code: "useEffect(() => {\n  if (secondsLeft <= 0) return;\n  const id = setTimeout(\n    () => setSecondsLeft((s) => s - 1),\n    1000,\n  );\n  return () => clearTimeout(id);\n}, [secondsLeft]);", tip: "Pas de cleanup = minuteurs qui continuent de tourner après un changement de salle.",
    notes: "Montrer ce qui se passe si on oublie clearTimeout : plusieurs console.log s'accumulent." });

  L.flow(ctx, { title: "Le modèle mental d'un hook", steps: [
    { h: "1. Rendu", t: "React appelle la fonction composant, du début à la fin." },
    { h: "2. Cases", t: "Chaque `useState`, `useEffect` lit ou écrit une case de la liste, selon son ordre d'appel." },
    { h: "3. Closure", t: "Le corps crée une nouvelle closure qui capture props et state de CE rendu." },
    { h: "4. Commit", t: "React met à jour le DOM, puis exécute les effets." },
  ], tip: "C'est ce modèle qui explique les règles des hooks et les valeurs périmées dans les closures.",
    notes: "Dessiner la liste de cases au tableau : [state0, state1, effect0]. L'ordre est tout." });

  L.compare(ctx, { title: "Les règles des hooks : le pourquoi", left: { h: "Autorisé", items: ["Au niveau supérieur d'un composant", "Au niveau supérieur d'un autre hook", "Même ordre à chaque rendu"] },
    right: { h: "Interdit", items: ["Dans un `if`, une boucle, une fonction imbriquée", "Après un `return` anticipé", "Un hook sauté décale tous les suivants"] },
    tip: "Exception documentée de React 19 : `use()` peut être appelé conditionnellement. Aucun autre hook.",
    notes: "Poser la question : que se passe-t-il si useState est dans un if et que la condition change ? Réponse : mauvais state associé à la mauvaise case." });

  L.codeSlide(ctx, { title: "useReducer : transitions d'état explicites", bullets: [
    "Quand plusieurs valeurs évoluent ensemble ou que les transitions sont nombreuses.",
    "Le reducer est une fonction pure : (état, action) donne le nouvel état.",
    "Les actions se typent avec une union discriminée.",
  ], label: "puzzlesReducer.ts", code: "type Action =\n  | { type: \"solve\"; id: string }\n  | { type: \"skip\"; id: string };\n\nfunction reducer(s: State, a: Action) {\n  switch (a.type) {\n    case \"solve\":\n      return { ...s, [a.id]: \"solved\" };\n    case \"skip\":\n      return { ...s, [a.id]: \"skipped\" };\n  }\n}", tip: "Un seul `useState` suffit pour la plupart des cas. useReducer devient utile quand la logique grossit.",
    notes: "Ne pas pousser plus loin, c'est un aperçu. Montrer dispatch({ type: 'solve', id })." });

  L.compare(ctx, { title: "useMemo et useCallback : un aperçu", left: { h: "useMemo(fn, deps)", items: ["Mémoïse la VALEUR retournée", "Recalculée si `deps` change", "Calcul coûteux, objet stable"] },
    right: { h: "useCallback(fn, deps)", items: ["Mémoïse la RÉFÉRENCE de la fonction", "Recréée si `deps` change", "Handler passé à un enfant mémoïsé"] },
    tip: "Les deux reposent sur la comparaison par référence vue plus tôt. Détail et mesures demain, au jour 2.",
    notes: "Teaser uniquement. Ne pas entrer dans React.memo aujourd'hui." });

  L.codeSlide(ctx, { title: "Hook personnalisé : useCountdown", bullets: [
    "Une fonction dont le nom commence par `use` et qui appelle d'autres hooks.",
    "Extrait une logique avec state sans changer la hiérarchie de composants.",
    "`useEffectEvent` lit la dernière valeur de `onExpire` sans redéclencher l'effet.",
  ], label: "useCountdown.ts", code: "function useCountdown(\n  initialSeconds: number,\n  onExpire?: () => void,\n) {\n  const [left, setLeft] = useState(initialSeconds);\n  const onExpireEvent = useEffectEvent(() => {\n    onExpire?.();\n  });\n  useEffect(() => {\n    if (left <= 0) { onExpireEvent(); return; }\n    const id = setTimeout(\n      () => setLeft((s) => s - 1), 1000);\n    return () => clearTimeout(id);\n  }, [left]);\n  return left;\n}", codeH: 4.3, split: 4.6,
    tip: "Le hook ne retourne que ce dont le composant a besoin : le nombre de secondes restantes.",
    notes: "C'est la solution attendue du TP1b. Expliquer useEffectEvent : l'effet ne dépend plus de onExpire, donc pas de redéclenchement quand le parent recrée la fonction." });

  L.tp(ctx, { name: "TP1b : extraire des hooks", duration: "55 min", goal: "RoomDetail ne contient plus de logique de minuteur ni de progression : il consomme deux hooks.",
    steps: ["Extraire useCountdown(initialSeconds, onExpire)", "Extraire usePuzzles(initialPuzzles) : liste, solve, progression", "Se demander si solvedCount doit rester un state", "Aide : fiche de cours jour 1, §3.1 et §3.5"] });

  // ---- Section 3
  L.section(ctx, { num: 3, title: "Contextes React", sub: "Partager une donnée sans la faire passer par tous les niveaux", time: "20 min, suivies du TP2" });

  L.flow(ctx, { title: "Le problème : le prop drilling", steps: [
    { h: "App", t: "Possède `selectedRoomId`." },
    { h: "Dashboard", t: "Le transmet, ne l'utilise pas." },
    { h: "Sidebar", t: "Le transmet, ne l'utilise pas." },
    { h: "RoomList", t: "Le transmet, ne l'utilise pas." },
    { h: "RoomCard", t: "Le consomme enfin." },
  ], tip: "Chaque composant intermédiaire dépend d'une donnée qui ne le concerne pas : changer la donnée oblige à modifier toute la chaîne.",
    notes: "C'est exactement la structure du starter. Les stagiaires la reconnaîtront au TP2." });

  L.codeSlide(ctx, { title: "createContext, Provider, useContext", bullets: [
    "`createContext` définit le canal, le Provider fournit la valeur.",
    "React 19 : on écrit `<GameSessionContext value={...}>`, sans `.Provider`.",
    "Un hook `useGameSession` vérifie la présence du Provider et lève une erreur claire.",
  ], label: "GameSessionContext.tsx", code: "const Ctx = createContext<GameSession | null>(null);\n\nexport function GameSessionProvider(\n  { children }: { children: ReactNode }) {\n  const [selectedRoomId, select] =\n    useState<string | null>(null);\n  const value = { selectedRoomId,\n    selectRoom: select, theme: \"dark\" };\n  return <Ctx value={value}>{children}</Ctx>;\n}\n\nexport function useGameSession() {\n  const ctx = useContext(Ctx);\n  if (!ctx) throw new Error(\"Hors provider\");\n  return ctx;\n}", codeH: 4.3, split: 4.6,
    tip: "Seuls les composants qui en ont besoin appellent useGameSession : les intermédiaires ne reçoivent plus rien.",
    notes: "Syntaxe React 19 : <Ctx value>. L'ancienne <Ctx.Provider> fonctionne encore." });

  L.cards(ctx, { title: "Bonnes pratiques et pièges", items: [
    { h: "Tout consommateur re-rend", t: "Quand `value` change, TOUS les composants qui lisent le contexte re-rendent, même s'ils n'utilisent qu'une partie." },
    { h: "Découper par fréquence", t: "Un contexte de session (change rarement) séparé d'un contexte d'événements temps réel (change souvent)." },
    { h: "Valeur stable", t: "Un objet `value` recréé à chaque rendu déclenche tous les consommateurs. Corrigé avec `useMemo` au jour 2." },
  ], tip: "Le Context sert à partager, pas à gérer tous les états de l'application. Demain et après-demain : mesurer et choisir.",
    notes: "Annoncer que le piège de la valeur instable sera mesuré en TP4 et corrigé en TP5." });

  L.tp(ctx, { name: "TP2 : contexte de session", duration: "1 h", goal: "Plus aucune prop de session ne traverse un composant qui ne l'utilise pas.",
    steps: ["Créer GameSessionContext, son Provider et useGameSession", "Remplacer le prop drilling dans Dashboard, Sidebar, RoomList, RoomCard", "Aide : fiche de cours jour 1, §4.1 à §4.3"] });

  // ---- Section 4
  L.section(ctx, { num: 4, title: "Références (refs)", sub: "Piloter le DOM ou garder une valeur sans déclencher de rendu", time: "15 min, suivies du TP3" });

  L.compare(ctx, { title: "useRef ou useState ?", left: { h: "useState", items: ["Change : l'interface doit se mettre à jour", "Provoque un nouveau rendu", "Valeur affichée à l'écran"] },
    right: { h: "useRef", items: ["Change : rien à redessiner", "Ne provoque PAS de rendu", "Élément DOM, identifiant de minuteur, valeur précédente"] },
    tip: "Modifier `ref.current` ne met jamais l'écran à jour. Ne pas lire ni écrire `ref.current` pendant le rendu.",
    notes: "Règle simple : si ça s'affiche, c'est du state ; sinon, éventuellement une ref." });

  L.codeSlide(ctx, { title: "Accès au DOM : scroll et focus", bullets: [
    "`ref` sur un élément : `ref.current` pointe vers le nœud DOM après le montage.",
    "Défilement automatique : une sentinelle placée après le dernier événement.",
    "Focus au montage : un `useEffect` avec un tableau de dépendances vide.",
  ], label: "EventFeed.tsx", code: "const endRef = useRef<HTMLDivElement>(null);\n\nuseEffect(() => {\n  endRef.current?.scrollIntoView({\n    behavior: \"smooth\",\n  });\n}, [events.length]);\n\nreturn (\n  <div className=\"event-feed\">\n    {events.map(/* ... */)}\n    <div ref={endRef} />\n  </div>\n);", tip: "Dépendance `[events.length]` plutôt que `[events]` : pas de redéclenchement si le parent recrée le tableau.",
    notes: "Erreur fréquente : mettre la ref sur le conteneur. scrollIntoView doit viser la sentinelle." });

  L.cards(ctx, { title: "Nouveautés de React 19 côté refs", items: [
    { h: "ref est une prop", t: "On écrit `<MonComposant ref={r} />` sans `forwardRef`. L'ancien code continue de fonctionner." },
    { h: "Cleanup de callback ref", t: "Un callback de ref peut retourner une fonction de nettoyage, comme un effet." },
    { h: "Pas dans les TP", t: "Les TP utilisent des refs locales. Ces nouveautés servent surtout à lire le code récent." },
  ], notes: "Rapide : 2 minutes. Donner la source dans la fiche de cours, §5.4." });

  L.tp(ctx, { name: "TP3 : refs et accès DOM", duration: "55 min", goal: "Le fil d'événements défile seul vers le bas, le champ d'indice a le focus à l'ouverture.",
    steps: ["EventFeed : ref sur une sentinelle et scrollIntoView", "HintForm : ref sur le champ et focus au montage", "Aide : fiche de cours jour 1, §5.1 à §5.3"] });

  L.cards(ctx, { title: "Synthèse du jour 1", items: [
    { h: "Typage", t: "Props, événements, `any` implicite à bannir." },
    { h: "Hooks", t: "Cases ordonnées, closures par rendu, hooks personnalisés pour extraire la logique." },
    { h: "Context et refs", t: "Partager sans drilling ; piloter le DOM sans re-rendre." },
  ], tip: "Demain : mesurer les rendus d'Argus, corriger ce qui coûte, découper le code et tester.",
    notes: "Transition jour 2. Récolter les questions restantes. La FAQ formateur du jour 1 recense les questions habituelles." });

  await L.save(ctx, "/mnt/user-data/outputs/formation-react-avance-jour1.pptx");
  console.log("ok");
})();
