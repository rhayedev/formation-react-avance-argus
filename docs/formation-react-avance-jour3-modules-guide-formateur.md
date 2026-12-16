# React Avancé, jour 3 après-midi : créneau à la carte (guide formateur)

Déroulé minuté, corrigés et chiffres mesurés pour les quatre sujets votés par le groupe : formulaires, i18n, IA appliquée à React, conventions.

## Mise à jour du 16 décembre : après-midi expert

Cours à distance, pas de dépôt partagé : la relecture croisée de 15h30 tombe. Tout l'après-midi (13h30-16h30) est refondu pour pousser les quatre sujets au niveau expert, avec le moins de prise de parole possible. **Le minutage et les phrases à dire sont dans les notes d'intervenant du jour 3** ; la consigne stagiaires est la fiche « défis experts de l'après-midi ». Le TP9 et le TP10 restent (15 min chacun), le TP11 et l'atelier conventions sont remplacés par les défis 4 et 3. Les sections plus bas (corrigés du TP9 et du TP10) restent valables.

| Fichier | Contenu |
|---|---|
| `starters/jour3-expert` (`argus-starter-jour3-expert.zip`) | starter du créneau + `src/expert` (défis 1, 3, 4) ; `npm run test:run` 8 verts, `npm run test:defis` 10 rouges |
| `starters/jour3-defi-i18n` (`argus-defi-i18n.zip`) | corrigé du TP10 + tests du défi 2 ; 11 verts, défi : 4 rouges et 2 verts |
| `solutions/jour3-expert` (`argus-corrige-defis-experts.zip`) | défi 1 en react-hook-form et en TanStack Form, défi 3 corrigé, `.claude/` (sous-agent, hook Stop, deny) : 15 tests verts |
| `solutions/jour3-defi-i18n` (`argus-corrige-defi-i18n.zip`) | défi 2 corrigé : 11 + 6 tests verts, build avec `en-….js` séparé |
| page « Hooks pas à pas » | https://claude.ai/artifact/3gVGFqAoer9oNVykvvDtuh |

### Défi 1 : programmer une série d'indices

- Schéma : `z.object({ hints: z.array(ligne).min(1).max(3).superRefine(…) })`, issue avec `path: [i, "delayMinutes"]`. Champ nombre vide = `NaN`, refusé par `z.number({ error })`.
- react-hook-form : `useFieldArray`, `register(…, { valueAsNumber: true })`, erreur `errors.hints?.[i]?.delayMinutes?.message`. TanStack Form : `form.Field name="hints" mode="array"`, `pushValue` / `removeValue`, sous-champs `hints[${i}].message`, erreurs lues par `form.Subscribe` sur `fieldMeta`, reparse dans `onSubmit`.
- **Vérifié** : les deux versions passent les mêmes 5 tests. Avec react-hook-form, remplacer `key={field.id}` par `key={index}` **ne casse pas** le test de suppression : la bibliothèque resynchronise les champs enregistrés. Ne pas prétendre le contraire au débrief ; `field.id` reste exigé par la documentation et devient nécessaire dès qu'une ligne porte un state local.

### Défi 2 : l'anglais à la demande

- `loaders = { en: () => import("./en").then((m) => m.en) }`, `addResourceBundle`, puis `i18n.changeLanguage`. `LanguageSwitcher` appelle `changeLanguage`. `main.tsx` attend `i18nReady` avant le premier rendu.
- `formatRelativeTime` : `Intl.RelativeTimeFormat(lng, { numeric: "auto" })`, unité heure, minute ou seconde selon l'écart. Sorties vérifiées : « maintenant », « il y a 30 secondes », « il y a 2 minutes », « 2 hours ago ».
- Deux tests du TP10 cassent (ils lisaient `en` dans les ressources chargées) : le corrigé passe par `changeLanguage` et compare les clés de `fr.ts` et `en.ts` directement.
- **Mesuré** : `en-….js` 1,00 kB, bundle principal 295 kB (296 kB après le TP10). Démarrage avec l'anglais enregistré vérifié dans Chromium : l'interface arrive directement en anglais.

### Défi 3 : cinq hooks mal choisis

| Test | Problème | Correction | Vu par oxlint ? |
|---|---|---|---|
| 1 | valeur calculable dans un `useState` + `useEffect` (2 commits au montage) | calcul pendant le rendu | non |
| 2 | `useEffect` du titre avec `[]` | `[room.name]` | oui, en avertissement |
| 3 | `useState(room.name)` | lire la prop | non |
| 4 | `useRef` pour un compteur affiché | `useState` | non |
| 5 | `useCallback` appelé pendant le rendu (recalcul à chaque rendu) | `useMemo` sur le résultat | non |

Chaque test échoue pour sa propre raison sur la version d'origine (vérifié, message par message), et passe sur la version corrigée.

**Correction d'une erreur des supports précédents** : `react/exhaustive-deps` n'est pas dans `.oxlintrc.json`, mais oxlint l'active par défaut **en avertissement** (vérifié sur `RoomCard` avec `[]`). `npm run lint` la signale donc déjà ; le conseil est de la passer en `error` (`"react-hooks/exhaustive-deps": "error"` ou `"react/exhaustive-deps": "error"`, les deux noms fonctionnent).

### Défi 4 : mesurer un relecteur IA

- Vérité terrain : les cinq problèmes du défi 3 ; le fichier `src/expert/ia/RoomInsights.a-relire.tsx` est la version d'origine, sans commentaire qui les annonce.
- Référence outillage : oxlint en voit 1 sur 5.
- Exemples Claude Code dans le corrigé : `.claude/agents/relecteur-hooks.md` (grille, « un scénario concret par problème, sinon ne le signale pas ») et `.claude/settings.json` (hook Stop `npm run test:defis --silent -- --run hooks 1>&2 || exit 2`, commande vérifiée ; `deny` sur `Edit(./src/expert/**/*.test.tsx)`).
- Aucun score attendu à annoncer : il dépend de l'assistant. Le message du débrief porte sur l'écart entre les versions et sur le rôle de la vérification automatique.

---

## Version d'origine du créneau (13h30-15h15)

**Ce qui a été vérifié** : les deux solutions (TP9, TP10) passent `tsc` strict, oxlint, Vitest et le build de production ; les parcours principaux ont été rejoués dans Chromium (envoi, erreur croisée, panne serveur ; bascule de langue, persistance, heure localisée). Versions installées : react-hook-form 7.93, @hookform/resolvers 7.0, zod 4.6, @tanstack/react-form 1.33, i18next 27.2, react-i18next 18.0.

## Fichiers fournis

| Fichier | Rôle |
|---|---|
| `argus-starter-jour3-modules.zip` | starter commun : fin du TP8, dépendances du créneau installées, correctif `!room` dans `RoomDetail` |
| `solutions/jour3-tp9-formulaires` | `src/forms/hintSchema.ts`, `HintForm.tsx` (react-hook-form, 7 tests), `HintFormTanstack.tsx` (TanStack Form, 4 tests), 16 tests au total |
| `solutions/jour3-tp10-i18n` | `src/i18n/` (fr, en, configuration, typage), `LanguageSwitcher.tsx`, composants traduits, 11 tests |
| `solutions/jour3-tp11-ia` | `CLAUDE.md` de référence, `.claude/settings.json` (hook `Stop` et règles `deny`), `RoomDetail.a-relire.tsx` |
| slides | deck du jour 3, slides 21 à 43 : annonce (21-22), formulaires (23-28), i18n (29-33), IA (34-37), conventions et hooks (38-43) ; bilan du jour en 44 |
| pages animées | à projeter en ouverture de chaque sujet (flèches ou Espace pour avancer, R pour rejouer) : [Formulaires pas à pas](https://claude.ai/artifact/Vx1cfh69PYgf2inLVbkfEn), [I18n pas à pas](https://claude.ai/artifact/SQQPVvjzxwQPyoW6JMFSYB), [L'IA dans la boucle](https://claude.ai/artifact/B1vEfspM3qT1xdzRWgWhZF), [Conventions pas à pas](https://claude.ai/artifact/SM4rtTdGjL7WyoZtTTJWzw). Sources HTML dans `docs/pages-animees/` |

## Déroulé

| Horaire | Contenu | Repère |
|---|---|---|
| 13h30-13h33 | Annonce (slides 21 et 22) : 4 sujets, 2 TP pratiques, 1 exercice critique, 1 grille | distribuer le starter s'il n'est pas déjà installé |
| 13h33-13h40 | Page animée « Formulaires » (étapes 0 à 9), puis slide 27 pour présenter le choix | le message : le schéma porte les règles ; react-hook-form et TanStack Form ne re-rendent que ce qui suit la frappe |
| 13h40-14h05 | **TP9**, react-hook-form ou TanStack Form au choix | 13h45 schéma fini ; 13h57 formulaire branché ; 14h02 tests ; 14h02-14h05 débrief croisé |
| 14h05-14h10 | Page animée « i18n » | le message : une clé, une règle de pluriel, un format |
| 14h10-14h35 | **TP10** | 14h18 configuration ; 14h30 composants traduits |
| 14h35-14h40 | Page animée « L'IA dans la boucle » | le message : l'outil propose, la vérification décide |
| 14h40-15h00 | **TP11**, exercices A et B | 14h48 fin de l'exercice A ; 14h55 fin de l'exercice B ; 14h55-15h00 débrief sur l'exercice B (slide 36) |
| 15h00-15h15 | Page animée « Conventions » (8 min), slides 40 et 41 « quel hook pour quel besoin » (4 min), grille | annoncer l'usage à 15h30 |

**Si le temps manque** : le débrief croisé du TP9 se fait sur les deux corrigés projetés côte à côte (2 min), le TP10 s'arrête après l'étape 2, l'exercice C du TP11 se fait en démonstration.

**Répartition du TP9.** Chacun choisit sa bibliothèque, avec au moins une personne sur chacune. Proposition : Julien, qui connaît déjà TanStack Query et zod, prend TanStack Form ; Jordan et Antoine prennent react-hook-form. Au débrief, Julien présente sa version face à l'une des deux autres.

**Profils.** Julien connaît zod et veut « challenger les choix des LLM » : lui confier l'exercice B du TP11 et lui demander de présenter son contre-avis. Antoine (mémoïsation) : la question du compteur isolé avec `useWatch` est pour lui. Jordan (tests) : l'exercice A du TP11, et la question du test qui casse au TP10.

---

## TP9 : corrigé

### Le schéma

```ts
export const hintSchema = z
  .object({
    message: z
      .string()
      .trim()
      .min(5, "L'indice doit faire au moins 5 caractères.")
      .max(140, "L'indice ne doit pas dépasser 140 caractères."),
    puzzleId: z.string(),
    tone: z.enum(["nudge", "direct"]),
  })
  .refine((hint) => hint.tone !== "direct" || hint.puzzleId !== "", {
    path: ["puzzleId"],
    message: "Un indice direct doit viser une énigme.",
  });

export type HintFormValues = z.input<typeof hintSchema>;
export type Hint = z.output<typeof hintSchema>;
```

**Réponse à la question 3.** `z.input` décrit ce que contient le formulaire, `z.output` ce que produit la validation. Ici ils ont la même forme, mais `.trim()` change la valeur : le formulaire contient `"  Regardez  "`, l'indice validé `"Regardez"`. Avec une transformation (`z.coerce.number()`, `.transform()`) ou un `.default()`, les deux types diffèrent vraiment. Le README de `@hookform/resolvers` le signale : ne pas forcer `useForm<T>()` avec un seul type, laisser la déduction se faire depuis le resolver.

`path: ["puzzleId"]` est ce qui fait apparaître l'erreur de la règle croisée sous le bon champ. Sans `path`, elle remonte à la racine du formulaire.

### Le formulaire avec react-hook-form

Les points à vérifier sur chaque poste :

- `useForm({ resolver: zodResolver(hintSchema), defaultValues })` sans générique explicite.
- `handleSubmit(async (hint) => …)` : `hint` est la valeur **validée et transformée**. C'est elle qu'on passe à `formatHint`.
- `await onSubmit(...)` dans un `try` : en cas d'échec, `setError("root.server", { message })` ; en cas de succès, `reset()`.
- `isSubmitting` reste vrai tant que la fonction asynchrone n'est pas terminée : c'est pour ça que `onSubmit` doit renvoyer une promesse. Dans `RoomDetail` : `const { mutateAsync } = sendHint;` puis `useCallback((message) => mutateAsync(message), [mutateAsync])`.
- Le message d'erreur générique « L'indice n'a pas pu être envoyé » de `RoomDetail` devient inutile : le formulaire porte l'erreur.
- Compteur : un petit composant `CharCount` avec `useWatch({ control, name: "message" })`. Avec `watch("message")` dans `HintForm`, tout le formulaire re-rend à chaque frappe ; avec `useWatch` dans un enfant, seul l'enfant re-rend. C'est le TP5 appliqué aux formulaires.
- `register` laisse la valeur dans le DOM (champ non contrôlé) : react-hook-form ne provoque pas de rendu à chaque frappe, contrairement au `useState` du `HintForm` d'origine.

### Le formulaire avec TanStack Form

```tsx
const form = useForm({
  defaultValues: emptyHint,
  validators: { onSubmit: hintSchema },
  onSubmit: async ({ value, formApi }) => {
    setServerError(null);
    const hint = hintSchema.parse(value);
    try {
      await onSubmit(formatHint(hint, puzzles));
      formApi.reset();
    } catch {
      setServerError("L'indice n'a pas pu être envoyé. Réessayez.");
    }
  },
});
```

Les points à vérifier sur chaque poste :

- `validators: { onSubmit: hintSchema }` accepte directement le schéma zod (Standard Schema), sans adaptateur.
- **Le validateur vérifie mais ne transforme pas** : `onSubmit` reçoit les valeurs brutes (avec les espaces). Il faut reparser avec `hintSchema.parse(value)` pour obtenir le message nettoyé. C'est la différence à faire trouver au débrief : react-hook-form, lui, transmet la sortie du resolver.
- Champs contrôlés explicites : `value={field.state.value}`, `onChange={(e) => field.handleChange(e.target.value)}`, `onBlur={field.handleBlur}`.
- Erreurs : `field.state.meta.errors` contient des objets (issues zod), on affiche `errors[0]?.message`. La règle croisée (`path: ["puzzleId"]`) est bien rattachée au champ Énigme, vérifié par test.
- Bouton : `<form.Subscribe selector={(state) => state.isSubmitting}>` ne fait re-rendre que le bouton. Même logique pour isoler un compteur.
- Erreur serveur : pas d'équivalent direct de `setError("root.server")` utilisé ici, un `useState` local la porte.
- `form.handleSubmit()` est appelé à la main dans le `onSubmit` du `<form>`, après `e.preventDefault()`.

### Les tests (16 tests verts)

Les tests passent par les rôles et les textes : les mêmes scénarios s'écrivent à l'identique pour les deux bibliothèques, ce qui est un bon argument au débrief.

Sept tests pour `HintForm` (react-hook-form) : message nettoyé puis formulaire vidé, message trop court (`aria-invalid` vérifié), règle croisée puis envoi réussi après choix de l'énigme, seules les énigmes non résolues proposées, bouton désactivé pendant l'envoi (promesse résolue à la main), erreur serveur avec texte conservé, focus au montage.

Quatre tests pour `HintFormTanstack` : message nettoyé puis champ vidé, message trop court (`aria-invalid` vérifié), règle croisée, erreur serveur avec texte conservé.

**Piège constaté en écrivant le corrigé.** `setFocus` de react-hook-form passe par un `setTimeout` : `expect(input).toHaveFocus()` juste après le rendu échoue. Il faut `await waitFor(() => expect(input).toHaveFocus())`.

### Vérification dans le navigateur (faite)

Envoi d'un message entouré d'espaces : l'événement affiche « Indice : Regardez sous le tapis » et le champ se vide. Indice direct sans énigme : erreur sous le champ Énigme. Après choix de l'énigme : « Indice : [Direct · Réparer la barre] Le code est 1234 ». Avec `/api/_chaos?rate=1` : le bouton passe à « Envoi… », puis l'erreur s'affiche et le texte reste dans le champ. Le test e2e du TP8 sur l'envoi d'indice reste compatible (même placeholder, même bouton, message sans préfixe par défaut).

### Débrief croisé (3 min)

| | react-hook-form | TanStack Form |
|---|---|---|
| Champs | non contrôlés (`register`), la valeur reste dans le DOM | contrôlés (`field.state.value`) |
| Schéma | via `@hookform/resolvers` | Standard Schema, sans adaptateur |
| Valeurs reçues à l'envoi | sortie du schéma (nettoyée) | valeurs brutes : reparser |
| Erreur serveur | `setError("root.server")` | un state local |
| Re-rendus fins | `useWatch` dans un enfant | `form.Subscribe` avec un `selector` |
| Écriture | compacte | plus explicite, plus verbeuse |

Les questions de la fiche, avec les réponses attendues : l'écriture (compacte contre explicite), les valeurs reçues (le piège du `trim`), la place de l'erreur serveur. Pour « lequel garder », pas de bonne réponse : react-hook-form est plus répandu et plus compact ; TanStack Form est typé de bout en bout et cohérent avec TanStack Query, que le groupe utilise déjà.

### Coût mesuré

Bundle principal en production : **236 kB** pour le starter, **358 kB** (111 kB gzip) après le TP9 avec react-hook-form, resolvers et zod, **378 kB** (112 kB gzip) avec TanStack Form et zod branché à la place dans `RoomDetail`. Mesuré en remplaçant l'import, puis en revenant à la version react-hook-form du corrigé. Écart négligeable une fois compressé : ce n'est pas un critère de choix. Question au groupe : « 120 kB pour un formulaire, est-ce raisonnable ? » Pistes : le schéma sert aussi côté serveur, `zod/mini` existe pour réduire la taille (non mesuré ici), ou un découpage du formulaire s'il n'est pas sur l'écran principal.

---

## TP10 : corrigé

### Configuration

- `fr.ts` est la référence et exporte `type Translation = typeof fr`.
- `en.ts` se termine par `} satisfies Translation;` : une clé manquante ou en trop est une erreur de compilation (vérifié en supprimant une clé).
- `i18next.d.ts` déclare `CustomTypeOptions` avec `resources: { translation: Translation }` : `t("room.puzle")` ne compile pas (vérifié), et l'éditeur propose les clés.
- `lng` vient de `localStorage` sinon `"fr"`. **Pas de détection automatique de la langue du navigateur** : Playwright tourne en `en-US`, et les tests e2e attendent du français. Vérifié : avec un navigateur en anglais, l'application démarre en français.
- `interpolation: { escapeValue: false }` : React échappe déjà le texte.
- `i18n.on("languageChanged")` met à jour `document.documentElement.lang` et la préférence.

Choix de TS plutôt que de JSON pour les traductions : le `satisfies` gratuit. En équipe avec des traducteurs, on garde souvent du JSON, et la vérification des clés passe par un test (celui du corrigé compare les clés des deux langues) ou un outil d'extraction.

### Pluriels

```ts
puzzles_one: "{{count}} énigme",
puzzles_other: "{{count}} énigmes",
```

`t("room.puzzles", { count })` : i18next choisit le suffixe avec `Intl.PluralRules`. **En français, 0 est au singulier** (`new Intl.PluralRules("fr").select(0)` vaut `"one"`) : « 0 événement ». En anglais, « 0 events ». C'est la réponse à la question 6, vérifiée par test.

### Ce qu'on ne traduit pas

Les noms de salles, les libellés d'énigmes et les messages d'événements viennent du serveur : ils restent en français. Exemple vérifié : interface en anglais, l'indice envoyé s'affiche « Indice : Look under the rug », parce que le préfixe est ajouté par l'API. À discuter : c'est au serveur de stocker un code d'événement, et au client de le traduire.

### Concaténation

Le corrigé traduit la phrase entière de l'en-tête : `subtitleWithRooms_one: "Poste de supervision : {{count}} salle en cours"` / `"Supervision desk: {{count}} room running"`. La première version concaténait deux traductions avec `" : "` et produisait « Supervision desk : 5 rooms running », avec l'espace français avant les deux-points. Bon exemple à montrer.

### Heure

`new Intl.DateTimeFormat(i18n.resolvedLanguage, { timeStyle: "medium" })`, mémoïsé sur la langue. Vérifié : « 10:36:49 AM » en anglais. `toLocaleTimeString()` sans argument suivait la langue du navigateur, pas celle de l'interface.

### Le test qui casse (question 9)

`RoomCard.test.tsx` cherchait « 2 énigme(s) ». Il casse parce qu'il testait un **texte**, et que le texte a changé. Conclusion à faire formuler : le test était juste (c'est un comportement visible), il faut le mettre à jour ; pour un test indépendant de la langue, on fixe la langue dans le setup (le corrigé importe la configuration dans `src/test/setup.ts`, langue française par défaut).

### Tests (11 verts)

Les 8 tests d'origine (dont `RoomCard` mis à jour) et 3 tests d'i18n : pluriels français dont 0, bascule en anglais avec `lang` mis à jour, mêmes clés dans les deux langues.

### Coût mesuré

Bundle principal : 236 kB pour le starter, **296 kB** après le TP10.

---

## TP11 : animation et attendus

### Le message

Une seule idée à faire passer : **l'outil propose, la vérification décide.** Trois réflexes, repris de la documentation officielle de Claude Code (« Best practices ») :

1. **Lui dire ce qu'il ne peut pas voir** : la commande de test, une décision d'équipe, un piège du dépôt. Pas ce qu'il trouve en lisant le code.
2. **Lui donner une vérification qui répond oui ou non** : un test, un type-check, un build. Sans elle, « ça a l'air fini » est son seul critère, et c'est vous qui servez de suite de tests.
3. **Lui demander des preuves** : la commande lancée et sa sortie, pas « tous les tests passent ».

Et une distinction utile pour Julien : ce qui est **suggéré** (le prompt, `CLAUDE.md`, que l'outil peut juger non applicable) et ce qui est **imposé** par l'outillage (un hook, une règle `deny`, la CI).

### Exercice A : attendus

Les tests générés pour `useCountdown` passent presque toujours. Les mutants sont là pour le prouver ou non :

- **Sans `clearTimeout`** : la suite de référence de la formation elle-même ne le détectait pas (mesuré au jour 2, défi D7.1). Test qui le tue : `vi.getTimerCount()` vaut 1 avant `unmount()` et 0 après.
- **`=== 0` au lieu de `<= 0`** : équivalent tant que la durée initiale est positive. Il ne se détecte qu'avec une durée initiale négative, ce qui oblige à décider si c'est un cas du domaine.

Grille de jugement à faire remplir : vérifie-t-il un comportement visible ? `act` autour de chaque avance du temps, une seconde à la fois ? `vi.useRealTimers()` en nettoyage ? Les cas limites (0, démontage, changement de callback) ?

### Exercice B : attendus

`RoomDetail.a-relire.tsx` est **la version de `RoomDetail` que contenait la solution de référence du jour 3** : `if (isError) return <p role="alert">…` avant d'avoir testé la donnée. Le vrai problème : après un rafraîchissement raté (polling toutes les 3 s), TanStack Query passe `isError` à vrai **en gardant `data`**. L'écran de détail, formulaire compris, est remplacé par une erreur au bout d'environ 10 s de panne (3 nouvelles tentatives par défaut). Mesuré au jour 2 (défi D8.1) en bloquant `/api/rooms`.

Scénario reproductible à exiger : DevTools, Network, bloquer `/api/rooms`, attendre 10 s avec une salle ouverte.

Ce qui compte au débrief : l'assistant a-t-il trouvé ce problème ? A-t-il proposé des « problèmes » sans scénario (style, `useCallback` superflu, nommage) ? La consigne « pas de style, un scénario concret par problème » vient de la documentation officielle : un relecteur à qui on demande des problèmes en trouve toujours.

Point honnête à partager : ce bug était dans le corrigé de la formation, qui a été écrit avec l'aide d'une IA ; c'est un test de panne qui l'a révélé.

### Exercice C : CLAUDE.md de référence

```markdown
# Commandes
- Installer : `npm ci`
- Tests unitaires : `npm run test:run` ; un seul fichier : `npx vitest run src/components/HintForm.test.tsx`
- Types : `npm run type-check` ; lint : `npm run lint`
- E2E : `npm run e2e -- --workers=1` (les tests du TP8 remettent à zéro le serveur mock partagé : en parallèle, ils échouent)

# Conventions
- Données serveur : TanStack Query, via les `queryOptions` de `src/api/rooms.ts`. Jamais de `fetch` dans un composant.
- Tests : interroger par rôle ou par label (`getByRole`), jamais par classe CSS.
- Formulaires : react-hook-form et un schéma zod dans `src/forms/`.

# Pièges
- Les `console.count` des composants sont des témoins pédagogiques : ne pas les supprimer.
- Après un rafraîchissement raté, `isError` est vrai mais `data` reste disponible : tester `!room`, pas `isError`.
```

Critère de la documentation : n'écrire que ce que l'outil ne trouve pas en lisant le dépôt, ou qu'il devrait redécouvrir à chaque session. La structure des dossiers ou « c'est un projet React » n'ont rien à y faire. `/init` génère une première version ; le travail consiste surtout à **retirer** des lignes.

Pour la démonstration du « imposé » : `.claude/settings.json` avec un hook `Stop` qui lance le type-check et renvoie l'outil au travail s'il échoue (code de sortie 2), et une règle `deny` qui interdit de modifier `server/`. Les deux sont dans `solutions/jour3-tp11-ia`.

Si un stagiaire n'a pas d'accès à Claude Code, il fait l'exercice C sur papier : c'est l'écriture du fichier qui compte.

---

## Atelier conventions et bonnes pratiques

**Support.** La page « Conventions pas à pas », en deux parties (17 étapes, environ 8 minutes en projection, étape 16 sautée), puis les slides 40 et 41 (quel hook pour quel besoin) et les fiches take away 72 à 78 pour la code review de 15h30.

**Partie 1, relire (étapes 0 à 7).** Un composant `roomSummary.tsx` qui fonctionne, six écarts visibles : nommage, `any`, `fetch` dans un effet, state dérivé, nommage des gestionnaires, `<div onClick>`. Quatre sont signalés par oxlint (10 erreurs sur l'original, 0 sur la version corrigée).

**Partie 2, concevoir mieux (étapes 8 à 16).** Un composant `RoomBoard.tsx` qui marche à l'écran mais cache six défauts de conception. Chacun a été vérifié :

| Défaut | Ce qui se passe | Vérifié par | Outil |
|---|---|---|---|
| Composant défini dans un composant | remonté à chaque rendu du parent, state perdu | test Vitest : un compteur interne repasse à 0 | `react/no-unstable-nested-components` |
| Clé d'index | le state suit la position, pas l'élément | test Vitest : la note de A passe sur B après suppression de A | `react/no-array-index-key` |
| Booléens qui s'excluent | état incohérent possible | | non ; une union le rend impossible |
| Effet pour remettre à zéro | un rendu avec l'ancienne valeur, oublis à chaque nouveau state | | non ; `key` côté parent |
| Contexte `any`, reconstruit, avec `Date.now()` | tous les consommateurs re-rendent à chaque rendu | | `react/jsx-no-constructed-context-values`, `no-explicit-any`, `only-export-components` |
| `VITE_API_KEY` affichée | tout `VITE_` est écrit dans le bundle public | documentation de Vite (`envPrefix`) | non ; scanner de secrets en CI |

Sur l'original, oxlint relève 4 erreurs et 1 avertissement ; la version repensée n'en a aucun et passe `tsc` strict. Bilan affiché à la dernière étape : **12 écarts, dont 7 vérifiables par un outil**.

**Les fiches.** 72 conventions de code (nommage, exports, ordre dans un composant), 73 organisation (par fonctionnalité, colocation, barrel files), 74 conception de composants (composition, `ComponentProps`, `ref` en React 19), 75 state et effets (où vit chaque donnée, unions discriminées, `key`), 76 TypeScript (unions de props, génériques, pas d'`enum` avec `erasableSyntaxOnly`, vérifié), 77 robustesse (Error Boundaries par zone, accessibilité, sécurité, outillage). Les exemples de code des fiches 74 à 76 compilent en TypeScript strict.

**Quel hook pour quel besoin (slides 40 et 41, fiche 78).** Ajouté à la demande du groupe. Un tableau de décision qui part du besoin (serveur, calcul, interaction, valeur non affichée, synchronisation, partage), chaque ligne illustrée par un fichier du starter, puis trois confusions fréquentes avec des chiffres vérifiés :

| Confusion | Réponse | Vérifié |
|---|---|---|
| `useEffect` ou `useMemo` pour une valeur calculée | `useMemo`, ou rien | test Vitest sur une salle de 2 énigmes : effet = 2 rendus, le premier affiche 0 ; `useMemo` = 1 rendu à 16 |
| `useMemo` ou `useCallback` | on mémoïse ce qu'on transmet | jour 2, 20 salles en production : `useCallback` appelé dans le JSX = 25 calculs, `useMemo` = 20 ; 20 et 20 avec le React Compiler |
| `useRef` ou `useState` | l'écran doit-il suivre ? | |
| `[]` au lieu de `[room.puzzles]` | `react/exhaustive-deps` | solution complète du TP8 : « Fin estimée » reste à 24 min au lieu de 16 |

**Questions à poser au groupe.**

- « Lequel de ces douze écarts avez-vous déjà vu en production ? » (souvent la clé d'index et le contexte instable)
- « Pourquoi le composant imbriqué est-il plus grave qu'un simple souci de performance ? » (perte de state, pas seulement des rendus)
- Pour Julien : « Où placeriez-vous la frontière entre ce qui va dans le lint, dans le CLAUDE.md, et dans la relecture ? »

**Pour la code review de 15h30.** Chaque stagiaire relève trois écarts chez un autre, avec la ligne, la correction, et « vérifiable par un outil ? ». Les écarts vérifiables deviennent des règles de lint : c'est la meilleure conclusion de la formation.
