# Formation React Avancé : Jour 3, après-midi
## Fiche de cours complet : formulaires, internationalisation, hooks et conventions, IA appliquée à React

Cette fiche couvre l'après-midi expert du jour 3, sur les quatre sujets choisis par le groupe. Elle fait suite au cours du matin (sections 1 et 2) : la numérotation continue à 3. Chaque section renvoie au TP ou au défi qui la met en pratique, et aux fiches take away correspondantes. Les chiffres cités ont été mesurés sur les corrigés d'Argus.

---

## 3. Formulaires

### 3.1 Contrôlé ou non contrôlé

Un champ **contrôlé** garde sa valeur dans un state React : chaque frappe appelle un setter, et le composant re-rend.

```tsx
const [message, setMessage] = useState("");
<input value={message} onChange={(e) => setMessage(e.target.value)} />
```

Un champ **non contrôlé** laisse la valeur dans le DOM, branchée par une ref. React ne re-rend pas pendant la frappe. C'est le choix de react-hook-form avec `register` :

```tsx
<input {...register("message")} />
```

Ce qui doit suivre la frappe (un compteur « 23/140 ») s'isole dans un petit composant abonné avec `useWatch` : seul ce composant re-rend. `watch("message")` appelé dans le formulaire abonnerait tout le formulaire.

```tsx
function CharCount({ control }: { control: Control<HintFormValues> }) {
  const message = useWatch({ control, name: "message" });
  return <span>{message.trim().length}/140</span>;
}
```

Contrôlé ne veut pas dire lent : TanStack Form est contrôlé, mais chaque `form.Field` s'abonne à son seul champ. Mesuré sur le corrigé : 8 frappes, 0 rendu du composant formulaire, 8 rendus du seul champ.

### 3.2 Les règles dans un schéma zod

Le schéma est la **seule source de vérité** des règles : il se teste sans React, se partage avec le serveur, et sert aux deux bibliothèques.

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

Trois points :

- **Une règle entre deux champs** s'écrit avec `refine` sur l'objet. `path` dit sous quel champ afficher l'erreur ; sans `path`, elle remonte à la racine du formulaire.
- **`z.input` et `z.output`** : `.trim()` transforme la valeur. Le formulaire contient `"  Regardez  "`, l'indice validé `"Regardez"`. Avec une transformation, une coercition ou un `.default()`, les deux types diffèrent.
- **Ne pas forcer le type** de `useForm<T>()` quand on utilise un resolver : laisser TypeScript le déduire.

### 3.3 Un formulaire qui attend le serveur (react-hook-form)

```tsx
const {
  register, handleSubmit, reset, setError,
  formState: { errors, isSubmitting },
} = useForm({ resolver: zodResolver(hintSchema), defaultValues: emptyHint });

const submit = handleSubmit(async (hint) => {
  try {
    await onSubmit(formatHint(hint, puzzles));
    reset();
  } catch {
    setError("root.server", { message: "L'indice n'a pas pu être envoyé. Réessayez." });
  }
});
```

- `handleSubmit` appelle la fonction avec la **sortie** du schéma, déjà nettoyée.
- La fonction est asynchrone : tant qu'elle n'a pas fini, `isSubmitting` est vrai. Le bouton passe à « Envoi… » et se désactive.
- Pour que l'attente soit réelle, `onSubmit` doit renvoyer une promesse : dans `RoomDetail`, `mutateAsync` et non `mutate`. Avec `mutate`, qui ne renvoie rien, le formulaire se viderait même si le serveur refuse.
- Une erreur serveur se range à la racine (`root.server`) : le texte saisi reste en place.
- Accessibilité : un `label` par champ, `aria-invalid` sur un champ en erreur, `role="alert"` sur les messages.
- `setFocus` passe par un `setTimeout` : un test du focus initial demande `await waitFor(...)`.

### 3.4 Le même formulaire avec TanStack Form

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

<form.Field name="message">
  {(field) => (
    <input
      value={field.state.value}
      onChange={(e) => field.handleChange(e.target.value)}
      onBlur={field.handleBlur}
    />
  )}
</form.Field>

<form.Subscribe selector={(state) => state.isSubmitting}>
  {(isSubmitting) => <button disabled={isSubmitting}>{isSubmitting ? "Envoi…" : "Envoyer"}</button>}
</form.Subscribe>
```

- `validators` accepte le schéma zod tel quel : zod implémente **Standard Schema**, comme Valibot et ArkType.
- **Le validateur vérifie, mais ne transforme pas** : `onSubmit` reçoit les valeurs brutes, espaces compris. On reparse avec `hintSchema.parse(value)`.
- Les erreurs d'un champ sont des objets : on affiche `field.state.meta.errors[0]?.message`.
- Pas d'équivalent direct de `setError("root.server")` : un `useState` local porte l'erreur serveur.
- `form.Subscribe` avec un `selector` ne fait re-rendre que ce qu'il entoure.
- On appelle `form.handleSubmit()` soi-même, après `e.preventDefault()`.

### 3.5 Choisir entre les deux

| | react-hook-form | TanStack Form |
|---|---|---|
| Champs | non contrôlés (`register`) | contrôlés (`field.state.value`) |
| Schéma | via `@hookform/resolvers` | Standard Schema, sans adaptateur |
| Valeurs reçues à l'envoi | sortie du schéma | valeurs brutes : reparser |
| Erreur serveur | `setError("root.server")` | un state local |
| Re-rendus fins | `useWatch` dans un enfant | `form.Subscribe`, `form.Field` |
| Écriture | compacte | plus explicite |

Le poids n'est pas un critère : sur Argus, le bundle principal pèse 358 kB (111 kB compressé) avec react-hook-form et zod, 378 kB (112 kB compressé) avec TanStack Form et zod. react-hook-form est plus répandu et plus compact ; TanStack Form est typé de bout en bout et cohérent avec TanStack Query.

### 3.6 Un tableau de champs (défi 1)

Quand le formulaire contient une liste de lignes (ici : jusqu'à trois indices programmés, chacun avec un délai), le schéma décrit un **tableau**, et une règle entre deux lignes vit **sur le tableau** : une ligne ne connaît pas sa voisine.

```ts
const plannedHintSchema = z.object({
  message: z.string().trim()
    .min(5, "L'indice doit faire au moins 5 caractères.")
    .max(140, "L'indice ne doit pas dépasser 140 caractères."),
  // Un champ nombre vide vaut NaN : z.number() le refuse avec ce message.
  delayMinutes: z.number({ error: "Indiquez un délai en minutes." })
    .int("Un nombre entier de minutes.").min(1, "Au moins 1 minute.").max(60, "60 minutes au plus."),
});

export const hintPlanSchema = z.object({
  hints: z.array(plannedHintSchema).min(1).max(3)
    .superRefine((hints, ctx) => {
      hints.forEach((hint, i) => {
        const previous = hints[i - 1];
        if (previous && hint.delayMinutes <= previous.delayMinutes) {
          ctx.addIssue({
            code: "custom",
            path: [i, "delayMinutes"],
            message: "Chaque délai doit dépasser celui de l'indice précédent.",
          });
        }
      });
    }),
});
```

`path: [i, "delayMinutes"]` range l'erreur sous la ligne fautive.

**Avec react-hook-form** :

```tsx
const { register, control, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(hintPlanSchema),
  defaultValues: { hints: [{ message: "", delayMinutes: 5 }] },
});
const { fields, append, remove } = useFieldArray({ control, name: "hints" });

{fields.map((field, index) => {
  const error = errors.hints?.[index];
  const message = error?.message?.message ?? error?.delayMinutes?.message;
  return (
    <fieldset key={field.id}>
      <legend>Indice {index + 1}</legend>
      <label>Message <input {...register(`hints.${index}.message`)} /></label>
      <label>
        Délai (min)
        <input type="number" {...register(`hints.${index}.delayMinutes`, { valueAsNumber: true })} />
      </label>
      <button type="button" onClick={() => remove(index)} disabled={fields.length === 1}>Retirer</button>
      {message && <p role="alert">{message}</p>}
    </fieldset>
  );
})}
```

- **`valueAsNumber: true`** est indispensable : sans lui, le délai arrive en chaîne et `z.number()` le refuse (vérifié : toutes les lignes affichent « Indiquez un délai en minutes. »).
- **`key={field.id}`**, comme le demande la documentation. Mesuré : avec react-hook-form, une clé d'index ne casse pas la suppression d'une ligne, car la bibliothèque resynchronise les champs qu'elle a enregistrés. La clé stable devient indispensable dès qu'une ligne porte un state local (voir §5.2).
- `fieldset` et `legend` donnent à chaque ligne un nom accessible (« Indice 2 »), utile aux lecteurs d'écran comme aux tests.

**Avec TanStack Form** : `<form.Field name="hints" mode="array">` fournit `pushValue` et `removeValue` ; chaque sous-champ s'écrit `<form.Field name={`hints[${i}].message`}>`. Les erreurs d'une ligne se lisent par `form.Subscribe` sur `state.fieldMeta[`hints[${i}].delayMinutes`]`. Le reparse dans `onSubmit` reste nécessaire.

### 3.7 Tester un formulaire

Les tests passent par les **rôles et les libellés**, comme un utilisateur : ils ne dépendent pas de la bibliothèque. Les mêmes cinq tests du défi 1 ont validé, sans modification, la version react-hook-form et la version TanStack Form du corrigé.

```tsx
function row(n: number) {
  return within(screen.getByRole("group", { name: `Indice ${n}` }));
}

await user.click(screen.getByRole("button", { name: "Programmer" }));
expect(await row(2).findByRole("alert")).toHaveTextContent("Chaque délai doit dépasser");
expect(row(1).queryByRole("alert")).not.toBeInTheDocument();
```

Cas à couvrir : envoi d'une valeur nettoyée puis formulaire vidé, règle d'un champ, règle entre champs, erreur serveur avec saisie conservée (promesse rejetée), état « Envoi… » pendant l'attente (promesse résolue à la main).

---

## 4. Internationalisation

### 4.1 i18next, sans framework

i18next n'a rien à voir avec Next.js : c'est une bibliothèque JavaScript indépendante. react-i18next y ajoute `useTranslation`, qui renvoie `t()` pour lire une clé et `i18n` pour changer de langue. Alternatives : react-intl (FormatJS), Lingui, ou `Intl` seul pour une petite application.

Deux principes :

- **On traduit l'interface**, pas les données du serveur (noms de salles, messages d'événements). Le serveur envoie un code, le client le traduit.
- **La langue par défaut est explicite** : le français, pas la langue du navigateur. Playwright tourne dans un navigateur en anglais, et les tests e2e attendent du français.

### 4.2 Configurer, puis typer les clés

```ts
i18n.use(initReactI18next).init({
  resources: { fr: { translation: fr }, en: { translation: en } },
  lng: savedLanguage(), // localStorage, sinon "fr"
  fallbackLng: "fr",
  interpolation: { escapeValue: false }, // React échappe déjà le texte
});

i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = lng;
});
```

- La configuration est importée dans `main.tsx` **et** dans le setup des tests, sinon `t()` renvoie les clés.
- `fr.ts` est la référence et exporte `type Translation = typeof fr`. `en.ts` se termine par `satisfies Translation` : une clé oubliée ou en trop ne compile pas.
- `CustomTypeOptions` rend `t("room.puzle")` non compilable et active l'autocomplétion :

```ts
declare module "i18next" {
  interface CustomTypeOptions {
    resources: { translation: Translation };
  }
}
```

Les deux vérifications ont été testées en introduisant volontairement une erreur. En équipe avec des traducteurs, on garde souvent du JSON : la vérification des clés passe alors par un test qui compare les clés des langues.

### 4.3 Les pluriels viennent d'Intl

```ts
events_one: "{{count}} événement",
events_other: "{{count}} événements",

t("room.events", { count: room.events.length });
```

i18next demande à `Intl.PluralRules` la forme du nombre, puis choisit la clé suffixée.

| Nombre | `Intl.PluralRules("fr")` | `Intl.PluralRules("en")` |
|---|---|---|
| 0 | `one` : « 0 événement » | `other` : « 0 events » |
| 1 | `one` | `one` |
| 2 | `other` | `other` |

**En français, 0 est au singulier.** Certaines langues ont jusqu'à six formes : seules les ressources s'allongent, le code ne change pas.

### 4.4 Dates, heures, nombres

`Intl` formate selon la langue qu'on lui passe : la langue **de l'interface**, pas celle du navigateur.

```ts
const timeFormat = useMemo(
  () => new Intl.DateTimeFormat(i18n.resolvedLanguage, { timeStyle: "medium" }),
  [i18n.resolvedLanguage],
);
timeFormat.format(event.timestamp); // fr : 14:05:12, en : 2:05:12 PM
```

`toLocaleTimeString()` sans argument suit la langue du navigateur : en interface anglaise sur un navigateur français, l'heure resterait en français.

### 4.5 Les pièges

| À éviter | À faire |
|---|---|
| Coller deux traductions : « Supervision desk : 5 rooms » | une phrase entière par clé, ponctuation comprise |
| « énigme(s) » | `count` et des clés `_one` / `_other` |
| `toLocaleTimeString()` | `Intl.DateTimeFormat(i18n.resolvedLanguage)` |
| Traduire des données du serveur | le serveur envoie un code, le client le traduit |

Un test qui cherchait « 2 énigme(s) » casse quand on traduit : il avait raison de tester un texte visible. On le met à jour, et on fixe la langue dans le setup des tests.

### 4.6 Charger une langue à la demande (défi 2)

Toutes les langues dans le bundle principal, c'est faire télécharger à chacun des traductions qu'il ne lira pas. Un `import()` dynamique en fait un fichier séparé, chargé au premier besoin, comme le `lazy` du jour 2.

```ts
// Seul le français (défaut et repli) est dans le bundle principal.
const loaders: Record<Exclude<Language, "fr">, () => Promise<Translation>> = {
  en: () => import("./en").then((m) => m.en),
};

async function loadLanguage(lng: Language): Promise<void> {
  if (lng === "fr" || i18n.hasResourceBundle(lng, "translation")) return;
  i18n.addResourceBundle(lng, "translation", await loaders[lng]());
}

export async function changeLanguage(lng: Language): Promise<void> {
  await loadLanguage(lng);
  await i18n.changeLanguage(lng);
}

// Langue enregistrée chargée avant le premier rendu : pas d'instant en français.
export const i18nReady = changeLanguage(savedLanguage());
```

```tsx
// main.tsx
void i18nReady.then(() => createRoot(document.getElementById("root")!).render(<App />));
```

- Le sélecteur de langue appelle `changeLanguage`, plus `i18n.changeLanguage` directement.
- Un `import type { … } from "./en"` reste permis : il disparaît à la compilation.
- Mesuré : `en-….js` pèse 1 kB au build, le bundle principal passe de 296 à 295 kB. Le gain est symbolique pour deux petites langues ; il compte avec de nombreuses langues ou de gros fichiers.
- Les tests qui lisaient l'anglais dans les ressources chargées au démarrage doivent passer par `changeLanguage`, ou comparer les fichiers `fr.ts` et `en.ts` directement.

### 4.7 Des dates relatives sans clé de traduction

```ts
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["hour", 3_600_000],
  ["minute", 60_000],
  ["second", 1_000],
];

export function formatRelativeTime(timestamp: number, now: number, lng: string): string {
  const elapsed = timestamp - now; // négatif : dans le passé
  const format = new Intl.RelativeTimeFormat(lng, { numeric: "auto" });
  for (const [unit, ms] of UNITS) {
    if (Math.abs(elapsed) >= ms) return format.format(Math.round(elapsed / ms), unit);
  }
  return format.format(0, "second");
}
```

Sorties vérifiées : « maintenant », « il y a 30 secondes », « il y a 2 minutes », « 2 hours ago ». Sans `numeric: "auto"`, on obtient « dans 0 seconde » au lieu de « maintenant » ; avec une valeur positive, « dans 2 minutes ». La grammaire de chaque langue (ordre des mots, pluriels, « hier ») est déjà dans le navigateur : inutile d'écrire une clé « il y a {{n}} minutes ».

---

## 5. Hooks et conventions

### 5.1 Ce qu'un outil peut vérifier

Une convention vérifiable par un outil doit être confiée à l'outil : la relecture humaine garde ce qu'aucun outil ne voit, la conception.

| Convention | Vérifiée par |
|---|---|
| Composant en PascalCase, hook en `useX`, pas de hook conditionnel | `react/rules-of-hooks` |
| Pas de `any` | `typescript/no-explicit-any` |
| Dépendances complètes | `react/exhaustive-deps` |
| Élément cliquable = `button`, champ = `label` | plugin jsx-a11y |
| `onX` dans les props, `handleX` dans le composant | relecture |
| Pas de state dérivé, pas d'effet pour un événement | relecture |

**`exhaustive-deps` dans Argus.** La règle n'est pas écrite dans `.oxlintrc.json`, mais oxlint l'active par défaut, **en avertissement** : `npm run lint` signale `useMemo(..., [])` dans `RoomCard` (vérifié). Un avertissement passe inaperçu ; pour qu'il bloque :

```json
{ "rules": { "react-hooks/exhaustive-deps": "error" } }
```

### 5.2 Six défauts cachés dans du code qui marche

| Défaut | Conséquence | Qui le voit |
|---|---|---|
| Composant défini dans un composant | recréé à chaque rendu : son state repart à zéro | `react/no-unstable-nested-components` |
| Clé d'index | le state suit la position, pas l'élément | `react/no-array-index-key` |
| Booléens qui s'excluent | état incohérent possible | une union discriminée |
| Effet pour remettre à zéro | un rendu avec l'ancienne valeur | relecture : `key` côté parent |
| Contexte reconstruit à chaque rendu | tous les consommateurs re-rendent | `react/jsx-no-constructed-context-values` |
| Clé secrète en `VITE_` | écrite dans le bundle public | scanner de secrets en CI |

Les deux premiers ont été reproduits par des tests : un compteur interne repasse à 0 ; après suppression d'une ligne, la note de A passe sur B.

### 5.3 Quel hook pour quel besoin

On part du besoin, pas du hook. La première réponse « oui » donne le hook :

1. La donnée vient du serveur ? **`useQuery`**.
2. Elle se calcule à partir des props ou du state ? **Aucun hook** ; `useMemo` si le calcul est coûteux.
3. Elle change sur un clic, et l'écran doit suivre ? **`useState`** (`useReducer` si plusieurs valeurs changent ensemble).
4. Elle survit aux rendus sans s'afficher ? **`useRef`**.
5. Plusieurs composants d'une branche la lisent ? **`useContext`**, valeur stabilisée.
6. Il faut se synchroniser avec l'extérieur (minuteur, abonnement, DOM) ? **`useEffect`**, avec nettoyage.

| Hook | Exemple Argus | Pas pour |
|---|---|---|
| `useQuery` | `useRoomQuery(roomId)` | le state d'interface |
| aucun | la progression d'une salle | |
| `useState` | l'onglet actif de `Console` | une valeur calculable, la copie d'une prop |
| `useMemo` | `estimateCompletion` dans `RoomCard` | un calcul trivial |
| `useCallback` | `handleHintSubmit` dans `RoomDetail` | une fonction appelée pendant le rendu |
| `useRef` | `inputRef` de `HintForm` | une valeur affichée |
| `useEffect` | le `setTimeout` de `useCountdown` | dériver, réagir à un clic, charger, réinitialiser |
| `useEffectEvent` | `onExpire` dans `useCountdown` | un gestionnaire ordinaire |
| `useContext` | `useGameSession()` | une valeur qui change très souvent |

Hors Argus : `useId` (relier label et champ), `useTransition` et `useDeferredValue` (garder la saisie fluide pendant un rendu lourd, sans raccourcir le calcul), `useSyncExternalStore` (s'abonner à une source extérieure comme `navigator.onLine`), `use` (lire une promesse ou un Context ; le seul hook appelable dans une condition), `useLayoutEffect` (mesurer le DOM avant affichage).

### 5.4 Trois confusions fréquentes

**`useEffect` ou `useMemo` pour une valeur calculée.** L'effet s'exécute après l'affichage : React affiche d'abord la valeur initiale, puis le setter déclenche un second rendu. Vérifié par un test sur une salle de deux énigmes : avec l'effet, deux rendus, le premier affiche 0 ; avec `useMemo`, un seul rendu, directement à 16.

**`useMemo` ou `useCallback`.** `useCallback(fn, deps)` équivaut à `useMemo(() => fn, deps)`. On mémoïse ce qu'on transmet :

```tsx
// Transmise à un enfant memo : on mémoïse la fonction
const handleHintSubmit = useCallback((message: string) => sendHintMutate(message), [sendHintMutate]);

// Appelée pendant le rendu : c'est le résultat qu'il faut
const estimatedMinutes = useMemo(() => estimateCompletion(room.puzzles), [room.puzzles]);
```

Mesuré au jour 2 sur 20 salles : une fonction `useCallback` appelée dans le JSX fait 25 calculs d'estimation, la version `useMemo` en fait 20.

**`useRef` ou `useState`.** L'écran doit-il changer quand la valeur change ? Oui : `useState`. Non : `useRef`. Modifier `ref.current` ne provoque aucun rendu, et on ne lit pas `ref.current` pendant le rendu.

### 5.5 Les dépendances

Toute valeur réactive lue dans `useEffect`, `useMemo` ou `useCallback` va dans le tableau de dépendances. Un `[]` qui ment ne fait pas d'erreur : il fige une valeur. Mesuré sur la solution du TP8 : avec `useMemo(..., [])` dans `RoomCard`, « Fin estimée » reste à 24 min après une énigme résolue au lieu de passer à 16. Une dépendance manquante ne coûte rien en performance, elle coûte en exactitude, et seulement quand la donnée change.

Supprimer le tableau de dépendances fait tourner l'effet à chaque rendu : correct pour une écriture légère (le titre de l'onglet), dangereux pour un abonnement ou un calcul coûteux.

### 5.6 Avec le React Compiler

Le compilateur mémoïse automatiquement : `useMemo`, `useCallback` et `memo` deviennent souvent inutiles dans le code neuf (mesuré au jour 2 : les variantes `useCallback` et `useMemo` font toutes deux 20 calculs avec le compilateur). Il ne change rien au reste : `useState`, `useRef`, `useEffect` et leurs dépendances gardent les mêmes règles. Les confusions 1 et 3 du §5.4 sont des questions de justesse, pas de performance : le compilateur ne les corrige pas.

### 5.7 Prouver un choix de hook par un test (défi 3)

Un hook mal choisi ne se voit pas toujours à l'écran. Un test peut le révéler, à condition de mesurer la bonne chose.

```tsx
// Un seul commit au montage : le Profiler compte les rendus validés
const onRender = vi.fn();
render(<Profiler id="insights" onRender={onRender}><RoomInsights room={room} /></Profiler>);
expect(onRender).toHaveBeenCalledTimes(1);

// La valeur suit la prop : on change la prop
const { rerender } = render(<RoomInsights room={room} />);
rerender(<RoomInsights room={{ ...room, name: "Le laboratoire" }} />);
expect(document.title).toBe("Le laboratoire · Argus");

// Un calcul coûteux n'est pas refait : on espionne la fonction sans la remplacer
vi.mock("../../lib/estimateCompletion", { spy: true });
rerender(<RoomInsights room={room} />);
expect(estimation.estimateCompletion).toHaveBeenCalledTimes(1);
```

Sur le composant du défi 3, cinq hooks mal choisis, cinq tests, cinq raisons d'échec distinctes. Oxlint n'en voit qu'un (la dépendance oubliée, en avertissement) : les quatre autres sont du code valide, que seuls un test ou une mesure révèlent.

---

## 6. L'IA appliquée à React

### 6.1 Trois réflexes

Tirés de la page « Best practices » de la documentation officielle de Claude Code, valables pour n'importe quel assistant :

1. **Lui dire ce qu'il ne peut pas voir** : le symptôme, les fichiers, ce que « fini » veut dire, les commandes. Pas la structure du projet : il la lit.
2. **Lui donner une vérification** : une commande qui répond oui ou non (un test, un type-check, un build). Sans elle, « ça a l'air fini » est son seul critère, et c'est vous qui servez de suite de tests.
3. **Lui demander des preuves** : la commande lancée et sa sortie, pas « tous les tests passent ».

Ce qui revient à chaque session va dans un `CLAUDE.md` court : commandes, décisions d'équipe, pièges du dépôt. On n'y écrit que ce que l'outil ne trouve pas en lisant le code. `/init` en génère une première version ; le travail consiste surtout à retirer des lignes.

### 6.2 Suggéré ou imposé

| Suggéré : l'assistant décide | Imposé : l'outillage décide |
|---|---|
| le prompt, `CLAUDE.md`, les skills | un hook, une règle `deny`, la CI |
| suivi presque toujours | appliqué à chaque fois |
| pour les conventions et préférences | pour ce qui n'a aucune exception |

```json
{
  "hooks": {
    "Stop": [
      { "hooks": [{ "type": "command", "command": "npm run test:defis --silent -- --run hooks 1>&2 || exit 2" }] }
    ]
  },
  "permissions": {
    "deny": ["Read(./.env)", "Edit(./server/**)", "Edit(./src/expert/**/*.test.tsx)"]
  }
}
```

Le hook `Stop` s'exécute quand l'assistant veut s'arrêter ; le code de sortie 2 le renvoie au travail avec le message d'erreur. La règle `deny` sur les tests l'empêche de « réussir » en les modifiant. Une ligne de `CLAUDE.md` oubliée malgré l'emphase doit devenir un hook ; un hook pour une simple préférence est de trop.

### 6.3 Juger le code produit

- **Un regard neuf** : faire relire par une session qui n'a pas écrit le code, avec une consigne cadrée : pas de style, un scénario concret par problème. Un relecteur à qui l'on demande des problèmes en trouve toujours.
- **Tester les pannes** : bloquer une requête, `/api/_chaos?rate=1`. Histoire vraie : le corrigé du jour 3, écrit avec l'aide d'une IA, testait `isError` avant la donnée. Après un rafraîchissement raté, TanStack Query passe `isError` à vrai en gardant `data` : environ 10 s de panne effaçaient l'écran de la salle. Tous les tests étaient verts ; c'est un test de panne qui l'a révélé. Correctif : `if (!room) return isError ? <Erreur /> : <Chargement />`.
- **Appliquer des mutants** : casser le code exprès et vérifier qu'un test échoue. Le mutant « sans `clearTimeout` » de `useCountdown` survivait à la suite de référence de la formation ; le test qui le tue vérifie `vi.getTimerCount()` avant et après le démontage.
- **Celui qui fusionne reste responsable du code.**

### 6.4 Évaluer un relecteur IA (défi 4)

Pour juger un outil, il faut connaître la réponse : une **vérité terrain**. Le composant du défi 3 en fournit une, cinq problèmes connus. On fait relire le fichier d'origine plusieurs fois et on note :

| Mesure | Ce qu'elle dit |
|---|---|
| Vrais problèmes trouvés (sur 5) | le **rappel** : trouve-t-il tout ? |
| Fausses alertes | la **précision** : ce qu'il signale est-il vrai ? |
| Remarques de style | le bruit, quand la consigne ne l'exclut pas |
| Scénario concret fourni | la capacité à prouver ce qu'il avance |

On compare trois versions : une consigne naïve, une consigne avec grille et scénario obligatoire, puis l'outillage (sous-agent, hook sur les tests, `deny` sur les tests). Un sous-agent Claude Code est un fichier Markdown dans `.claude/agents/` :

```markdown
---
name: relecteur-hooks
description: Relit un composant React et signale uniquement les hooks mal choisis, avec un scénario qui le prouve.
tools: Read, Grep, Glob
---

Pour chaque problème : la ligne, un scénario concret et reproductible, la correction en une phrase.
Si tu n'as pas de scénario concret, tu ne signales pas le problème.
```

Point de comparaison sûr : oxlint, avec la configuration d'Argus, trouve 1 problème sur 5. Le score d'un assistant dépend de l'assistant et de la consigne ; ce qui s'apprend, c'est l'écart entre les versions, et le fait que la vérification automatique change davantage le résultat qu'une consigne mieux écrite.

---

## Récapitulatif : sections, pratique et fiches

| Section | Mise en pratique | Fiches take away |
|---|---|---|
| §3.1 à §3.5 Formulaires | TP9 | 63, 64, 65, 66 |
| §3.6, §3.7 Tableau de champs, tests | Défi 1 | 79 |
| §4.1 à §4.5 Internationalisation | TP10 | 67, 68, 69 |
| §4.6, §4.7 Langue à la demande, dates relatives | Défi 2 | 80 |
| §5.1, §5.2 Conventions | page « Conventions pas à pas » | 72 à 77 |
| §5.3 à §5.6 Quel hook pour quel besoin | page « Hooks pas à pas », défi 3 | 75, 78 |
| §5.7 Prouver un choix de hook | Défi 3 | 81 |
| §6.1 à §6.3 L'IA appliquée à React | page « L'IA dans la boucle » | 70, 71 |
| §6.4 Évaluer un relecteur | Défi 4 | 82 |
