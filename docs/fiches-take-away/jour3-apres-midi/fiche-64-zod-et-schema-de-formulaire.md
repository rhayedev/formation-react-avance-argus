# Fiche - zod : les règles d'un formulaire dans un schéma

**En une phrase** : un schéma zod décrit les règles (longueur, format, règles entre champs) en un seul endroit, testable sans React, et `zodResolver` le branche sur react-hook-form.

## Définitions

- **Schéma** : une description de la forme attendue des données, qui sait les **vérifier** et les **transformer**.
- **`refine`** : une règle personnalisée. Sur un objet, elle peut porter sur plusieurs champs.
- **`path`** : le champ sous lequel ranger l'erreur d'un `refine`.
- **`z.input` / `z.output`** : le type avant validation (ce que contient le formulaire) et après (ce que produit le schéma).
- **Standard Schema** : une interface commune à zod, Valibot, ArkType… que TanStack Form accepte directement.

## L'essentiel en code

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

Dans le composant : `useForm({ resolver: zodResolver(hintSchema), defaultValues })`. La fonction passée à `handleSubmit` reçoit la **sortie** du schéma : message sans espaces autour.

## Pourquoi deux types

`.trim()`, `.transform()`, `z.coerce.number()` ou `.default()` changent la valeur, et parfois le type : un champ texte « 42 » devient le nombre 42. Le formulaire manipule l'entrée, le reste de l'application manipule la sortie.

## Le piège classique

**Oublier `path` sur une règle entre champs** : l'erreur remonte à la racine du formulaire au lieu de s'afficher sous le champ concerné, et `errors.puzzleId` reste vide.

**Dupliquer les règles** dans le JSX (`maxLength`, `required`) et dans le schéma : elles finissent par diverger. Le schéma est la seule source de vérité.

## Questions fréquentes

**Un schéma pèse-t-il lourd ?** Mesuré sur Argus : le bundle principal passe de 236 kB à 358 kB avec react-hook-form, les resolvers et zod. Le même schéma peut servir côté serveur, ce qui amortit le coût. `zod/mini` existe pour réduire la taille.

**Le tester ?** Directement, sans rendu : `hintSchema.safeParse({ message: "abc", puzzleId: "", tone: "nudge" }).success` vaut `false`.

## À retenir

- Toutes les règles dans le schéma, aucune dans le JSX
- `refine` + `path` pour une règle entre deux champs
- `z.input` pour le formulaire, `z.output` pour l'envoi
- Le schéma se teste seul, sans React
