const L = require("./lib");
(async () => {
  const ctx = L.create("React Avancé : Jour 3", "Gestion de l'état et écosystème");
  L.cover(ctx, { kicker: "FORMATION REACT AVANCÉ  ·  JOUR 3", title: "Gestion de l'état et écosystème", sub: "TanStack Query sur Argus : lire, modifier, synchroniser les données serveur", meta: "Romain Haye  ·  Human Coders" });

  L.cards(ctx, { title: "Au programme aujourd'hui", items: [
    { h: "Choisir", t: "Du state local au state manager : quel outil pour quel problème, et la différence entre state client et state serveur." },
    { h: "TanStack Query", t: "Requêtes, cache, mutations, mise à jour optimiste, rafraîchissement automatique (TP8)." },
    { h: "À la carte", t: "Formulaires, internationalisation, IA appliquée à React et conventions, puis la finalisation du projet et le bilan." },
  ], tip: "Fil conducteur : remplacer les données locales d'Argus par une vraie API, sans perdre les gains du jour 2.",
    notes: "Rappel jour 2 : mesurer avant d'optimiser. Aujourd'hui, la mémoization reste utile même avec des données qui viennent d'une API." });

  L.section(ctx, { num: 1, title: "Gestion d'état : l'état de l'art", sub: "Le bon outil est celui qui correspond à la portée réelle du problème", time: "30 min" });

  L.table(ctx, { title: "Le spectre des solutions", header: ["Solution", "Quand l'utiliser"], colW: [3.6, 8.3], rows: [
    ["State local", "Une donnée utilisée par un seul composant (`useState`, `useReducer`)"],
    ["Remonter le state", "Plusieurs composants la partagent : au plus proche ancêtre commun"],
    ["Context", "Éviter le prop drilling pour une valeur qui change rarement"],
    ["State manager externe", "State global modifié souvent par beaucoup de composants : Zustand, Jotai, Redux Toolkit"],
  ], tip: "Ce n'est pas une hiérarchie : chaque niveau résout un problème du précédent et ajoute sa complexité. Rester au plus simple.",
    notes: "Zustand et Jotai ne sont pas au programme du TP, mais sont une piste du créneau modulable." });

  L.compare(ctx, { title: "State client et state serveur",
    left: { h: "State client", items: ["L'interface est la source de vérité", "Champ de saisie, modale ouverte, onglet actif", "Dans Argus : la salle sélectionnée"] },
    right: { h: "State serveur", items: ["La donnée vit ailleurs : API, base de données", "Le front n'en détient qu'une copie, vite obsolète", "Dans Argus : salles, énigmes, indices"] },
    tip: "Les deux se gèrent différemment. Les mélanger dans un seul `useState` est la source de la plupart des bugs de données.",
    notes: "Le GameSessionContext reste un Context : la salle sélectionnée est du state client." });

  L.codeSlide(ctx, { title: "Le state serveur n'est pas un state de plus", bullets: [
    "Cette approche fonctionne pour un cas isolé, mais...",
    "Deux composants qui montent la requête la déclenchent deux fois.",
    "Rien ne revalide une donnée devenue obsolète.",
    "Chargement, erreur, nouvelles tentatives : à réécrire à chaque appel.",
  ], label: "RoomList.tsx (approche naïve)", code: "const [rooms, setRooms] = useState<Room[]>([]);\nconst [isLoading, setIsLoading] = useState(true);\n\nuseEffect(() => {\n  fetch(\"/api/rooms\")\n    .then((res) => res.json())\n    .then((data) => {\n      setRooms(data);\n      setIsLoading(false);\n    });\n}, []);", codeH: 4.2,
    notes: "Pas de gestion d'erreur, pas d'annulation, pas de partage. TanStack Query résout tout cela." });

  L.bulletsSlide(ctx, { title: "Où se situe TanStack Query", bullets: [
    "Une bibliothèque spécialisée dans le state serveur : cache, synchronisation, revalidation.",
    "Ce n'est pas un concurrent de Context ou de Zustand, qui gèrent le state client.",
    "Une application réelle combine les deux : TanStack Query pour tout ce qui vient d'une API, state local ou Context pour l'interface.",
  ], tip: "Dans Argus : TanStack Query pour les salles, Context pour la salle sélectionnée.",
    notes: "Version utilisée dans le TP : TanStack Query v5." });

  L.section(ctx, { num: 2, title: "TanStack Query", sub: "Requêtes, cache, mutations, mise à jour optimiste", time: "30 min, suivies du TP8" });

  L.codeSlide(ctx, { title: "Installer : QueryClient et Provider", bullets: [
    "Le `QueryClient` contient tout le cache de l'application.",
    "Le créer UNE fois, hors de tout composant (niveau du module).",
    "`QueryClientProvider` le rend disponible dans l'arbre.",
  ], label: "main.tsx", code: "const queryClient = new QueryClient();\n\ncreateRoot(document.getElementById(\"root\")!).render(\n  <StrictMode>\n    <QueryClientProvider client={queryClient}>\n      <App />\n    </QueryClientProvider>\n  </StrictMode>,\n);", codeH: 3.4,
    tip: "Un `QueryClient` créé dans le corps d'un composant serait recréé à chaque rendu : le cache serait perdu en boucle.",
    notes: "FAQ Q15 du jour 3." });

  L.codeSlide(ctx, { title: "useQuery : lire des données", bullets: [
    "`queryKey` identifie la donnée dans le cache.",
    "`queryFn` retourne une promesse qui résout ou REJETTE.",
    "`fetch` ne rejette pas sur une réponse 4xx ou 5xx : tester `res.ok` et lever une erreur.",
  ], label: "src/api/rooms.ts", code: "async function request<T>(url: string) {\n  const res = await fetch(url);\n  if (!res.ok) {\n    throw new Error(`Requête échouée (${res.status})`);\n  }\n  return res.json() as Promise<T>;\n}\n\nconst { data, isPending, isError } = useQuery({\n  queryKey: [\"rooms\"],\n  queryFn: () => request<Room[]>(\"/api/rooms\"),\n});", codeH: 4.3, split: 4.6,
    tip: "Sans le test de `res.ok`, l'état d'erreur ne s'affiche jamais et le retour arrière d'une mise à jour optimiste ne se déclenche pas.",
    notes: "C'est l'erreur la plus fréquente du TP8. Par défaut, TanStack Query réessaie 3 fois avant de passer en erreur." });

  L.table(ctx, { title: "Les états d'une requête", header: ["État", "Signification"], colW: [3.4, 8.5], rows: [
    ["isPending", "Aucune donnée disponible pour cette clé (premier chargement)"],
    ["isError / error", "Le `queryFn` a levé une exception"],
    ["isFetching", "Une requête réseau est en cours, y compris en arrière-plan"],
    ["isLoading", "`isPending` et `isFetching` : le tout premier chargement uniquement"],
  ], tip: "Afficher le chargement sur `isPending`, pas sur `isFetching`, sinon l'interface clignote à chaque rafraîchissement.",
    notes: "Rappel : isLoading n'est pas le même concept que isPending, d'où la question fréquente (FAQ Q4)." });

  L.table(ctx, { title: "Le cache : queryKey, staleTime, gcTime", header: ["Notion", "Rôle", "Défaut"], colW: [2.6, 7.2, 2.1], rows: [
    ["queryKey", "Indexe le cache ; même clé, même entrée, une seule requête", "tableau"],
    ["staleTime", "Durée pendant laquelle la donnée est considérée fraîche", "0"],
    ["gcTime", "Durée de conservation d'une entrée que plus personne n'observe", "5 min"],
  ], tip: "`staleTime` ne dit pas combien de temps la donnée reste en cache : c'est le rôle de `gcTime`.",
    notes: "La confusion la plus fréquente (FAQ Q6)." });

  L.codeSlide(ctx, { title: "Invalider le cache après une mutation", bullets: [
    "`invalidateQueries` marque des entrées comme obsolètes et relance leur requête.",
    "L'invalidation fonctionne par PRÉFIXE de clé.",
    "On construit donc les clés de la plus générale à la plus précise.",
  ], label: "invalidation", code: "// invalide la liste ET tous les détails\nqueryClient.invalidateQueries({\n  queryKey: [\"rooms\"],\n});\n\n// invalide un seul détail\nqueryClient.invalidateQueries({\n  queryKey: [\"rooms\", roomId],\n});", codeH: 3.6,
    tip: "Après l'envoi d'un indice, invalider `[\"rooms\"]` : le fil du détail et le compteur de la carte se mettent à jour.",
    notes: "Invalider plutôt qu'insérer la réponse : une seule source de vérité, le serveur." });

  L.codeSlide(ctx, { title: "useMutation : modifier des données", bullets: [
    "`mutationFn` envoie l'écriture ; `mutate` la déclenche.",
    "`onSuccess` invalide les requêtes concernées.",
    "Retourner la promesse d'invalidation garde la mutation en attente jusqu'au rafraîchissement.",
  ], label: "useSendHintMutation", code: "export function useSendHintMutation(roomId: string) {\n  const queryClient = useQueryClient();\n  return useMutation({\n    mutationFn: (message: string) =>\n      request(`/api/rooms/${roomId}/hints`, {\n        method: \"POST\",\n        body: JSON.stringify({ message }),\n      }),\n    onSuccess: () => queryClient\n      .invalidateQueries({ queryKey: [\"rooms\"] }),\n  });\n}", codeH: 4.4, split: 4.6,
    notes: "Le starter fournit une API mock : POST /api/rooms/:id/hints." });

  L.flow(ctx, { title: "Mise à jour optimiste : les quatre temps", steps: [
    { h: "onMutate", t: "Annuler les requêtes en cours, sauvegarder l'état, modifier le cache tout de suite." },
    { h: "mutationFn", t: "La requête part au serveur pendant que l'écran est déjà à jour." },
    { h: "onError", t: "En cas d'échec, restaurer la sauvegarde." },
    { h: "onSettled", t: "Dans tous les cas, invalider pour se resynchroniser avec le serveur." },
  ], tip: "À réserver aux actions qui réussissent presque toujours et qui sont faciles à annuler : pas un paiement.",
    notes: "Test e2e : la réponse est retardée de 2 s et la progression doit changer en moins de 500 ms." });

  L.codeSlide(ctx, { title: "Mise à jour optimiste : le code", bullets: [
    "`cancelQueries` évite qu'un rafraîchissement en cours écrase la mise à jour.",
    "Produire un NOUVEL objet : ne jamais modifier le cache en place.",
    "Le retour de `onMutate` devient le `context` de `onError`.",
  ], label: "useSolvePuzzleMutation", code: "// queryKey = [\"rooms\", roomId]\nonMutate: async (puzzleId) => {\n  await queryClient.cancelQueries({ queryKey });\n  const previousRoom = queryClient.getQueryData(queryKey);\n  queryClient.setQueryData(queryKey, (old) => ({\n    ...old,\n    puzzles: old.puzzles.map((p) =>\n      p.id === puzzleId ? { ...p, status: \"solved\" } : p),\n  }));\n  return { previousRoom };\n},\nonError: (_e, _id, ctx) =>\n  queryClient.setQueryData(\n    queryKey, ctx?.previousRoom),", codeH: 4.4, split: 4.6,
    notes: "Version complète dans le corrigé. Test du retour arrière : /api/_chaos?rate=1 fait échouer toutes les écritures." });

  L.codeSlide(ctx, { title: "Rafraîchir automatiquement : le polling", bullets: [
    "`refetchInterval` interroge le serveur à intervalle régulier, sans `setInterval`.",
    "Le partage structurel conserve la même référence pour les parties identiques.",
    "Les cartes dont la salle n'a pas changé ne rendent pas, si elles sont mémoïsées.",
  ], label: "src/api/rooms.ts", code: "export const roomsQueryOptions = queryOptions({\n  queryKey: [\"rooms\"],\n  queryFn: () => request<Room[]>(\"/api/rooms\"),\n  refetchInterval: 3000,\n});", codeH: 3.0,
    tip: "Mesuré sur Argus : 11 à 12 rendus de cartes en 13 secondes avec `React.memo`, contre 20 sans. La mémoization du jour 2 reste utile.",
    notes: "Lien entre jour 2 et jour 3. En développement, StrictMode double les compteurs." });

  L.codeSlide(ctx, { title: "queryOptions : définir une requête une fois", bullets: [
    "Un seul objet pour la clé et la fonction de lecture.",
    "Réutilisable par `useQuery`, `prefetchQuery`, `getQueryData`.",
    "TypeScript infère le type de `data` partout.",
  ], label: "src/api/rooms.ts", code: "export function roomQueryOptions(roomId: string) {\n  return queryOptions({\n    queryKey: [\"rooms\", roomId],\n    queryFn: () => request<Room>(`/api/rooms/${roomId}`),\n  });\n}\n\nexport const useRoomQuery = (roomId: string) =>\n  useQuery(roomQueryOptions(roomId));", codeH: 3.6,
    tip: "Une clé écrite à la main à trois endroits : une faute de frappe désynchronise le cache sans aucune erreur.",
    notes: "Bonus du TP8 : prefetchQuery au survol d'une carte, avec ces mêmes options." });

  L.compare(ctx, { title: "Hooks et données pas encore là",
    left: { h: "Piège", items: ["`useCountdown(room?.durationSeconds ?? 0)`", "Le minuteur démarre à 0 et y reste", "Un `return` avant un hook casse leur ordre"] },
    right: { h: "Solution", items: ["`RoomDetail` gère chargement et erreur", "Il rend `RoomPanel` avec une salle garantie", "Les hooks de `RoomPanel` s'exécutent avec la donnée"] },
    tip: "Séparer le chargement de l'affichage en deux composants : c'est la structure du TP8.",
    notes: "FAQ Q13. useCountdown n'utilise sa valeur initiale qu'au premier rendu." });

  L.tp(ctx, { name: "TP8 : TanStack Query sur Argus", duration: "2 h", goal: "L'état local et le simulateur laissent la place à l'API : lecture, polling, détail, indice, mise à jour optimiste.",
    steps: ["QueryClientProvider, liste des salles (chargement, erreur, polling)", "Détail d'une salle, mutation d'indice avec invalidation", "Mise à jour optimiste, testée avec /api/_chaos?rate=1", "Acceptation : npm run e2e -- e2e/tp8.spec.ts. Aide : fiche de cours jour 3, §2.1 à §2.10"],
    notes: "Au départ : 3 tests rouges et 1 vert. À la fin : 4 verts." });

  L.section(ctx, { num: 3, title: "Créneau à la carte", sub: "Formulaires, internationalisation, hooks et conventions, IA appliquée à React : jusqu'au niveau expert", time: "13h30 à 16h30" });

  L.table(ctx, { title: "Le programme de l'après-midi", header: ["Horaire", "Sujet", "Format"], colW: [2.0, 6.4, 3.5], rows: [
    ["13h35", "Formulaires : react-hook-form ou TanStack Form, avec zod", "TP9, puis défi 1"],
    ["14h15", "Internationalisation : react-i18next", "TP10, puis défi 2"],
    ["14h55", "Pause", ""],
    ["15h10", "Hooks et conventions", "défi 3"],
    ["15h50", "IA appliquée à React", "défi 4"],
  ], tip: "Chaque défi est vérifié par des tests fournis : rouges au départ, verts quand c'est fini. Débrief en partage d'écran.",
    notes: "Starter : argus-starter-jour3-expert.zip (le starter du créneau, plus les défis dans src/expert). Commandes : npm run test:run (8 verts), npm run test:defis (rouges au départ). Défi 2 : argus-defi-i18n.zip, à distribuer à 14h35. Consignes complètes : fiche des défis experts." });

  // ---------- Formulaires ----------
  L.compare(ctx, { title: "Formulaires : contrôlé ou non contrôlé",
    left: { h: "Champ contrôlé (useState)", items: ["La valeur vit dans un state React", "Chaque frappe : setState, puis un rendu du formulaire", "Simple et explicite pour un champ isolé"] },
    right: { h: "react-hook-form (register)", items: ["La valeur reste dans le DOM, branchée par une ref", "Aucun rendu du formulaire pendant la frappe", "useWatch dans un enfant pour ce qui doit suivre la frappe"] },
    tip: "Le compteur « 23/140 » isolé dans un petit composant avec `useWatch` : seul lui re-rend à chaque frappe. C'est le TP5 appliqué aux formulaires.",
    notes: "Page animée « Formulaires pas à pas », étapes 1 et 2. Question pour Antoine : pourquoi watch dans le parent ferait tout re-rendre ?" });

  L.codeSlide(ctx, { title: "Les règles dans un schéma zod", bullets: [
    "Une seule source de vérité, testable sans React.",
    "`refine` + `path` : une règle entre deux champs, affichée sous le bon champ.",
    "`z.input` pour le formulaire, `z.output` pour l'envoi : `.trim()` transforme la valeur.",
  ], label: "src/forms/hintSchema.ts", code: "export const hintSchema = z\n  .object({\n    message: z.string().trim()\n      .min(5, \"Au moins 5 caractères.\")\n      .max(140, \"140 caractères maximum.\"),\n    puzzleId: z.string(),\n    tone: z.enum([\"nudge\", \"direct\"]),\n  })\n  .refine(\n    (h) => h.tone !== \"direct\" || h.puzzleId !== \"\",\n    { path: [\"puzzleId\"],\n      message: \"Un indice direct vise une énigme.\" },\n  );", codeH: 4.9, split: 4.6,
    notes: "Messages abrégés sur la diapositive ; texte complet dans le corrigé. Sans path, l'erreur de la règle croisée remonte à la racine du formulaire." });

  L.codeSlide(ctx, { title: "Un formulaire qui attend le serveur", bullets: [
    "`handleSubmit` reçoit la sortie du schéma.",
    "`onSubmit` renvoie la promesse de `mutateAsync` : `isSubmitting` dure jusqu'à la réponse.",
    "Échec : `setError(\"root.server\")`, la saisie reste en place.",
  ], label: "src/components/HintForm.tsx", code: "const { register, handleSubmit, reset, setError,\n  formState: { errors, isSubmitting } } = useForm({\n  resolver: zodResolver(hintSchema),\n  defaultValues: emptyHint,\n});\n\nconst submit = handleSubmit(async (hint) => {\n  try {\n    await onSubmit(formatHint(hint, puzzles));\n    reset();\n  } catch {\n    setError(\"root.server\",\n      { message: \"L'indice n'a pas pu être envoyé.\" });\n  }\n});", codeH: 4.9, split: 4.6,
    notes: "Piège 1 : mutate au lieu de mutateAsync, le formulaire se vide même si le serveur refuse. Piège 2 : setFocus passe par un setTimeout, le test du focus demande waitFor." });

  L.codeSlide(ctx, { title: "Le même formulaire avec TanStack Form", bullets: [
    "`validators` accepte le schéma zod tel quel (Standard Schema).",
    "Champs contrôlés : `field.state.value` et `field.handleChange`, sans magie.",
    "Le validateur vérifie sans transformer : on reparse pour obtenir la valeur nettoyée.",
  ], label: "src/components/HintFormTanstack.tsx", code: "const form = useForm({\n  defaultValues: emptyHint,\n  validators: { onSubmit: hintSchema },\n  onSubmit: async ({ value, formApi }) => {\n    const hint = hintSchema.parse(value);\n    await onSubmit(formatHint(hint, puzzles));\n    formApi.reset();\n  },\n});\n\n<form.Field name=\"message\">\n  {(field) => (\n    <input value={field.state.value}\n    onChange={(e) => field.handleChange(e.target.value)}\n    onBlur={field.handleBlur} />\n  )}\n</form.Field>", codeH: 4.9, split: 4.6,
    notes: "Code repris du corrigé vérifié (HintFormTanstack.tsx). Erreur serveur : un useState local, faute d'équivalent direct de setError(\"root\"). État d'envoi : form.Subscribe sur state.isSubmitting, qui ne fait re-rendre que le bouton. La règle croisée (path: [\"puzzleId\"]) s'affiche bien sous le champ Énigme, vérifié par test." });

  L.table(ctx, { title: "react-hook-form ou TanStack Form", header: ["", "react-hook-form", "TanStack Form"], colW: [3.3, 4.3, 4.3], rows: [
    ["Champs", "non contrôlés (register)", "contrôlés (field.state.value)"],
    ["Schéma", "via @hookform/resolvers", "Standard Schema, sans adaptateur"],
    ["Valeurs reçues à l'envoi", "sortie du schéma", "valeurs brutes : reparser"],
    ["Erreur serveur", "setError(\"root.server\")", "un state local"],
    ["Écriture", "compacte", "plus explicite, abonnements fins"],
  ], tip: "Même schéma pour les deux : les règles ne dépendent pas de la bibliothèque. Bundle mesuré sur Argus : 236 kB au départ, 358 kB avec react-hook-form, 378 kB avec TanStack Form (111 et 112 kB gzip).",
    notes: "Au TP9, chacun choisit sa bibliothèque ; le débrief compare les deux versions côte à côte. Corrigé : HintForm.tsx (react-hook-form, 7 tests) et HintFormTanstack.tsx (TanStack Form, 4 tests). Les tests passent par les rôles et les textes : les mêmes scénarios valent pour les deux." });

  L.tp(ctx, { name: "TP9 : un vrai formulaire d'indice", duration: "15 min", goal: "Les règles dans un schéma, un envoi qui attend le serveur, une erreur qui ne fait rien perdre. Deux bibliothèques, un seul schéma.",
    steps: ["Schéma zod : 5 à 140 caractères, énigme visée, ton, règle croisée", "HintForm avec react-hook-form OU TanStack Form, au choix ; mutateAsync dans RoomDetail", "Erreur serveur avec /api/_chaos?rate=1, erreurs accessibles, au moins 3 tests", "Débrief croisé avec celui du défi 1. Aide : fiches 63 à 66"],
    notes: "Répartition conseillée : Julien (déjà sur TanStack Query) prend TanStack Form, Jordan et Antoine react-hook-form, ou l'inverse selon les envies. Il faut au moins une personne par bibliothèque pour le débrief. Corrigé vérifié : 16 tests verts, parcours rejoué dans Chromium, panne serveur comprise." });

  L.codeSlide(ctx, { title: "Un tableau de champs", bullets: [
    "Une règle entre deux lignes va sur le tableau : une ligne ne connaît pas sa voisine.",
    "path: [i, \"delayMinutes\"] range l'erreur sous la ligne fautive.",
    "react-hook-form : useFieldArray, key={field.id}. TanStack Form : form.Field mode=\"array\".",
  ], label: "src/expert/forms/hintPlanSchema.ts", code: "z.object({\n  hints: z.array(plannedHintSchema)\n    .min(1).max(3)\n    .superRefine((hints, ctx) => {\n      hints.forEach((hint, i) => {\n        const previous = hints[i - 1];\n        if (previous &&\n          hint.delayMinutes <= previous.delayMinutes) {\n          ctx.addIssue({\n            code: \"custom\",\n            path: [i, \"delayMinutes\"],\n            message: \"Chaque délai doit dépasser…\",\n          });\n        }\n      });\n    }),\n})", codeH: 4.9, split: 4.6,
    notes: "Corrigé vérifié avec les deux bibliothèques : les mêmes 5 tests passent. Un champ nombre vide vaut NaN : z.number({ error }) le refuse avec un message lisible. Avec react-hook-form, une clé d'index ne casse pas le test de suppression (la bibliothèque resynchronise ses champs) : field.id reste ce que demande la documentation." });

  L.tp(ctx, { name: "Défi 1 : programmer une série d'indices", duration: "15 min", goal: "Jusqu'à trois indices, chacun avec un délai croissant. Vérifié par 5 tests fournis.",
    steps: ["Fichier : src/expert/forms/HintPlanForm.tsx, avec la bibliothèque de votre choix", "npm run test:defis -- forms : passer les 5 tests au vert, sans les modifier", "Délais croissants, erreur sous la bonne ligne, plan nettoyé à l'envoi", "Indices et questions de débrief : fiche des défis, défi 1"],
    notes: "Débrief à 14h10 : un stagiaire partage son écran. Question clé : pourquoi la règle va sur le tableau et pas sur la ligne." });

  // ---------- i18n ----------
  L.bulletsSlide(ctx, { title: "Internationaliser sans framework", bullets: [
    "i18next n'a rien à voir avec Next.js : c'est une bibliothèque JavaScript indépendante.",
    "react-i18next fournit useTranslation : t() pour lire une clé, i18n pour changer de langue.",
    "On traduit l'interface ; les données du serveur restent telles quelles.",
    "Alternatives : react-intl (FormatJS), Lingui, ou Intl seul.",
  ], side: { big: "t()", label: "une clé, la langue active, une règle de pluriel, un texte" },
    tip: "Langue par défaut explicite, pas la détection du navigateur : les tests e2e tournent dans un navigateur en anglais.",
    notes: "Lever la confusion i18next / Next.js dès la première phrase." });

  L.codeSlide(ctx, { title: "Configurer, puis typer les clés", bullets: [
    "Configuration importée dans main.tsx ET dans le setup des tests.",
    "`satisfies Translation` : une clé oubliée dans en.ts ne compile pas.",
    "`CustomTypeOptions` : `t(\"room.puzle\")` ne compile pas.",
  ], label: "src/i18n/", code: "i18n.use(initReactI18next).init({\n  resources: { fr: { translation: fr },\n               en: { translation: en } },\n  lng: savedLanguage(),   // sinon \"fr\"\n  fallbackLng: \"fr\",\n  interpolation: { escapeValue: false },\n});\n\nexport const en = { /* … */ } satisfies Translation;\n\ndeclare module \"i18next\" {\n  interface CustomTypeOptions {\n    resources: { translation: Translation };\n  }\n}", codeH: 4.9, split: 4.6,
    notes: "Les deux vérifications ont été testées en introduisant volontairement une erreur. escapeValue: false parce que React échappe déjà le texte." });

  L.table(ctx, { title: "Les pluriels viennent d'Intl", header: ["Nombre", "Intl.PluralRules(\"fr\")", "Intl.PluralRules(\"en\")"], colW: [2.3, 4.8, 4.8], rows: [
    ["0", "one : « 0 événement »", "other : « 0 events »"],
    ["1", "one : « 1 événement »", "one : « 1 event »"],
    ["2", "other : « 2 événements »", "other : « 2 events »"],
  ], tip: "`t(\"room.events\", { count })` choisit `events_one` ou `events_other`. En français, 0 est au singulier.",
    notes: "Bon moment de surprise. Certaines langues ont jusqu'à six formes : seules les ressources s'allongent." });

  L.compare(ctx, { title: "Les pièges de l'internationalisation",
    left: { h: "À éviter", items: ["Coller deux traductions : « Supervision desk : 5 rooms »", "« énigme(s) » au lieu d'un vrai pluriel", "toLocaleTimeString() : la langue du navigateur", "Traduire des données venues du serveur"] },
    right: { h: "À faire", items: ["Une phrase entière par clé, ponctuation comprise", "count, et des clés _one et _other", "Intl.DateTimeFormat(i18n.resolvedLanguage)", "Le serveur envoie un code, le client le traduit"] },
    notes: "L'exemple de concaténation vient de la première version du corrigé : l'espace français avant les deux-points apparaissait en anglais." });

  L.tp(ctx, { name: "TP10 : Argus en français et en anglais", duration: "15 min", goal: "Une bascule sans rechargement, des pluriels justes, des clés vérifiées par le compilateur.",
    steps: ["fr.ts de référence, en.ts avec satisfies, configuration et typage des clés", "Traduire l'en-tête, les onglets, les cartes, les énigmes, le fil, le formulaire", "Pluriels, heure localisée, sélecteur de langue et attribut lang", "Le test qui casse, puis un test de bascule. Aide : fiches 67 à 69"],
    notes: "Corrigé vérifié : 11 tests verts, bascule et persistance rejouées dans Chromium. Bundle principal : 296 kB." });

  L.codeSlide(ctx, { title: "Charger une langue à la demande", bullets: [
    "import() dynamique : Vite fait de en.ts un fichier séparé (1 kB au build).",
    "addResourceBundle, puis changeLanguage : le sélecteur passe par cette fonction.",
    "Intl.RelativeTimeFormat : « il y a 2 minutes » sans clé de traduction.",
  ], label: "src/i18n/index.ts", code: "const loaders = {\n  en: () => import(\"./en\").then((m) => m.en),\n};\n\nexport async function changeLanguage(lng: Language) {\n  if (lng !== \"fr\" &&\n    !i18n.hasResourceBundle(lng, \"translation\")) {\n    i18n.addResourceBundle(lng, \"translation\",\n      await loaders[lng]());\n  }\n  await i18n.changeLanguage(lng);\n}", codeH: 4.2, split: 4.6,
    notes: "Corrigé vérifié : 11 tests du TP10 et 6 du défi verts, build avec en-….js (1,00 kB) séparé, bundle principal 295 kB. Deux tests du TP10 cassent pendant le défi (ils supposaient l'anglais chargé) : c'est prévu. Démarrage avec l'anglais enregistré vérifié dans Chromium : main.tsx attend la promesse i18nReady avant le premier rendu." });

  L.tp(ctx, { name: "Défi 2 : l'anglais à la demande", duration: "15 min", goal: "Ne charger l'anglais qu'au premier passage en anglais, et dater les événements en relatif.",
    steps: ["Projet : argus-defi-i18n (corrigé du TP10 + tests du défi)", "npm run test:defis : 4 tests rouges à passer au vert", "npm run build : un fichier en-….js doit apparaître", "Deux tests du TP10 vont casser : les adapter. Indices : fiche des défis"],
    notes: "Débrief à 14h50 : combien pèse en-….js, et le gain vaut-il la complexité ici ?" });

  // ---------- Conventions ----------
  L.table(ctx, { title: "Conventions de code : qui vérifie ?", header: ["Convention", "Vérifiable par un outil"], colW: [7.2, 4.7], rows: [
    ["Composant en PascalCase, hook en useX", "oui : react/rules-of-hooks"],
    ["Props typées par une interface, pas de any", "oui : typescript/no-explicit-any"],
    ["Dépendances d'effets complètes", "oui : react/exhaustive-deps"],
    ["Élément cliquable = button, champ = label", "oui : plugin jsx-a11y"],
    ["onX dans les props, handleX dans le composant", "non : relecture"],
    ["Pas de state dérivé, pas d'effet pour un événement", "non : relecture"],
  ], tip: "Ce qu'un outil peut vérifier, on le confie à l'outil : la relecture humaine garde la conception.",
    notes: "Page animée « Conventions pas à pas », partie 1. Sur le composant d'exemple : 10 erreurs oxlint, 0 après correction. react/exhaustive-deps n'est pas dans .oxlintrc.json, mais oxlint l'active par défaut en avertissement : npm run lint signale bien useMemo(..., []). Un avertissement que personne ne lit : la passer en error." });

  L.table(ctx, { title: "Six défauts cachés dans du code qui marche", header: ["Défaut", "Conséquence", "Qui le voit"], colW: [3.7, 4.9, 3.3], rows: [
    ["Composant défini dans un composant", "remonté à chaque rendu : state perdu", "oxlint"],
    ["Clé d'index", "le state suit la position, pas l'élément", "oxlint"],
    ["Booléens qui s'excluent", "état incohérent possible", "une union TypeScript"],
    ["Effet pour remettre à zéro", "un rendu avec l'ancienne valeur", "relecture : key côté parent"],
    ["Contexte reconstruit à chaque rendu", "tous les consommateurs re-rendent", "oxlint"],
    ["Clé secrète en VITE_", "publiée dans le bundle", "scanner de secrets en CI"],
  ], notes: "Page animée, partie 2. Les deux premiers comportements ont été reproduits par des tests Vitest. Règles oxlint : react/no-unstable-nested-components, react/no-array-index-key, react/jsx-no-constructed-context-values." });

  L.table(ctx, { title: "Quel hook pour quel besoin ?", header: ["Besoin", "Hook", "Exemple Argus"], colW: [4.6, 3.4, 3.9], rows: [
    ["Une donnée du serveur", "useQuery", "useRoomQuery(roomId)"],
    ["Une valeur calculable", "rien ; useMemo si coûteux", "estimateCompletion dans RoomCard"],
    ["Une valeur qui change et s'affiche", "useState (useReducer si liées)", "l'onglet actif de Console"],
    ["Une fonction transmise à un enfant memo", "useCallback", "handleHintSubmit dans RoomDetail"],
    ["Une valeur non affichée, un élément DOM", "useRef", "inputRef, feedEndRef"],
    ["Se synchroniser avec l'extérieur", "useEffect, avec nettoyage", "le setTimeout de useCountdown"],
    ["Partager dans une branche", "useContext", "useGameSession()"],
  ], tip: "useEffect en dernier recours : ni pour un calcul, ni pour un clic, ni pour un chargement. Les autres hooks : fiche 78.",
    notes: "Lire le tableau de haut en bas : la première ligne qui correspond donne le hook. Les exemples sont tous dans la solution complète d'Argus. useReducer n'est pas utilisé dans Argus : un minuteur avec démarrer, pause, remise à zéro en serait un bon cas." });

  L.cards(ctx, { title: "Trois confusions fréquentes", items: [
    { h: "useEffect ou useMemo ?", t: "Pour une valeur calculée : useMemo, ou rien. Un effet ajoute un rendu, et ce rendu affiche l'ancienne valeur." },
    { h: "useMemo ou useCallback ?", t: "On mémoïse ce qu'on transmet. Une fonction appelée pendant le rendu : useMemo sur son résultat." },
    { h: "useRef ou useState ?", t: "L'écran doit-il changer quand la valeur change ? Oui : useState. Non : useRef." },
  ], tip: "Une dépendance oubliée ne se voit pas : « Fin estimée » reste à 24 min au lieu de 16. Oxlint la signale en avertissement : à passer en erreur.",
    notes: "Les trois questions posées par le groupe pendant la formation. useMemo ou useCallback : mesuré au jour 2 sur 20 salles, la variante useCallback appelée dans le JSX donne 25 appels d'estimation contre 20 avec useMemo ; avec le React Compiler, les deux donnent 20. useEffect ou useMemo : vérifié, l'effet produit un rendu supplémentaire avec la valeur périmée." });

  L.cards(ctx, { title: "Organiser, concevoir, durcir", items: [
    { h: "Organiser", t: "Par fonctionnalité ; tests et styles à côté du code." },
    { h: "Concevoir", t: "Composer avec `children` ; `ref` est une prop en React 19." },
    { h: "State et effets", t: "Chaque donnée à sa place ; `key` pour réinitialiser." },
    { h: "Robustesse", t: "Error Boundaries par zone ; `VITE_` est public." },
  ], tip: "Détails et exemples : fiches take away 72 à 78. À garder sous la main pour les défis 3 et 4.",
    notes: "72 conventions, 73 organisation, 74 conception de composants, 75 state et effets, 76 TypeScript, 77 robustesse, 78 quel hook pour quel besoin." });

  L.tp(ctx, { name: "Défi 3 : cinq hooks mal choisis", duration: "20 min", goal: "Un composant qui s'affiche bien, cinq hooks mal choisis, cinq tests qui les révèlent.",
    steps: ["Fichier : src/expert/hooks/RoomInsights.tsx", "npm run test:defis -- hooks : un test à la fois, du rouge au vert", "Référence : slides 40 et 41, fiche take away 78", "Bonus : oxlint sur la version d'origine ; useOnlineStatus avec useSyncExternalStore"],
    notes: "Les cinq tests échouent chacun pour sa propre raison (vérifié). Débrief à 15h40 : lesquels se voient à l'écran, lesquels seulement en mesurant, lesquels un outil aurait trouvés (un seul)." });

  // ---------- IA ----------
  L.cards(ctx, { title: "L'IA appliquée à React : trois réflexes", items: [
    { h: "Dire ce qu'il ne voit pas", t: "Le symptôme, les fichiers, ce que « fini » veut dire, les commandes. Pas la structure : il la lit." },
    { h: "Donner une vérification", t: "Une commande qui répond oui ou non : un test, un type-check, un build. Sinon, c'est vous le test." },
    { h: "Demander des preuves", t: "La commande lancée et sa sortie, pas « tous les tests passent »." },
  ], tip: "Source : la page « Best practices » de la documentation officielle de Claude Code.",
    notes: "Page animée « L'IA dans la boucle », étapes 1 à 4. Les réflexes valent pour n'importe quel assistant." });

  L.compare(ctx, { title: "Suggéré ou imposé",
    left: { h: "Suggéré : l'assistant décide", items: ["Le prompt, CLAUDE.md, les skills", "Suivi presque toujours", "Pour les conventions et les préférences"] },
    right: { h: "Imposé : l'outillage décide", items: ["Un hook Stop, des règles deny, la CI", "Appliqué à chaque fois", "Pour ce qui n'a aucune exception"] },
    tip: "Une ligne de CLAUDE.md oubliée malgré l'emphase doit devenir un hook. Un hook pour une simple préférence est de trop.",
    notes: "Exemple de hook Stop dans solutions/jour3-tp11-ia/.claude/settings.json : \"command\": \"npm run type-check --silent 1>&2 || exit 2\". Le code de sortie 2 renvoie l'assistant au travail." });

  L.bulletsSlide(ctx, { title: "Juger le code produit", bullets: [
    "Relecture par un regard neuf : pas de style, un scénario concret par problème.",
    "Tester les pannes : bloquer une requête, /api/_chaos?rate=1.",
    "Appliquer des mutants : un test doit échouer quand on casse le code.",
    "Celui qui fusionne reste responsable du code.",
  ], side: { big: "~10 s", label: "de panne réseau suffisaient à effacer l'écran d'une salle dans notre propre corrigé, pourtant vert" },
    tip: "Histoire vraie : la solution du jour 3, écrite avec l'aide d'une IA, testait `isError` avant la donnée. Aucun test ne simulait une panne.",
    notes: "C'est le fichier RoomDetail.a-relire.tsx de l'exercice B. Mesuré au jour 2 (défi D8.1) en bloquant /api/rooms." });

  L.tp(ctx, { name: "Défi 4 : mesurer un relecteur IA", duration: "25 min", goal: "Vous connaissez les cinq problèmes de RoomInsights : notez un relecteur IA comme on évalue un modèle.",
    steps: ["Fichier : src/expert/ia/RoomInsights.a-relire.tsx", "Version 1, consigne naïve ; version 2, avec une grille et un scénario par problème", "Version 3 : sous-agent, hook Stop sur les tests, deny sur les tests (ou allers-retours à la main)", "Tableau : vrais problèmes sur 5, fausses alertes, style. Débrief : chacun partage le sien"],
    notes: "Oxlint, avec la configuration d'Argus, ne voit qu'un problème sur cinq (la dépendance manquante, en avertissement). Exemples de sous-agent et de settings.json dans le corrigé (dossier .claude). Ne pas annoncer de score attendu : il varie selon l'assistant et la consigne." });

  L.cards(ctx, { title: "Bilan des trois jours", items: [
    { h: "Concepts", t: "Hooks, Context, refs, réconciliation : le modèle mental de React." },
    { h: "Pratiques", t: "Mesurer, mémoïser avec discernement, découper le code, tester." },
    { h: "Écosystème", t: "Séparer state client et state serveur ; TanStack Query pour le second." },
  ], tip: "Argus est maintenant mesuré, testé, découpé et branché à une API : le fil rouge complet.",
    notes: "Questions, retours des stagiaires, certificat de réussite." });

  await L.save(ctx, process.argv[2] || "/mnt/user-data/outputs/formation-react-avance-jour3.pptx");
  console.log("ok");
})();
