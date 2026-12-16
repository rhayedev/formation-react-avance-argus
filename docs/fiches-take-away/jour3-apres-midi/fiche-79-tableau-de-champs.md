# Fiche - Un tableau de champs

**En une phrase** : une liste de lignes dans un formulaire se décrit par un tableau dans le schéma ; une règle entre deux lignes vit sur le tableau, et `path` range son erreur sous la ligne fautive.

## Le schéma

```ts
const plannedHintSchema = z.object({
  message: z.string().trim().min(5, "L'indice doit faire au moins 5 caractères.").max(140),
  // Un champ nombre vide vaut NaN : z.number() le refuse avec ce message.
  delayMinutes: z.number({ error: "Indiquez un délai en minutes." }).int().min(1).max(60),
});

export const hintPlanSchema = z.object({
  hints: z.array(plannedHintSchema).min(1).max(3)
    // Une ligne ne connaît pas sa voisine : la règle va sur le tableau.
    .superRefine((hints, ctx) => {
      hints.forEach((hint, i) => {
        const previous = hints[i - 1];
        if (previous && hint.delayMinutes <= previous.delayMinutes) {
          ctx.addIssue({
            code: "custom",
            path: [i, "delayMinutes"], // l'erreur s'affiche sous la ligne i
            message: "Chaque délai doit dépasser celui de l'indice précédent.",
          });
        }
      });
    }),
});
```

## Avec react-hook-form

```tsx
const { fields, append, remove } = useFieldArray({ control, name: "hints" });

<fieldset key={field.id}>
  <legend>Indice {index + 1}</legend>
  <input {...register(`hints.${index}.message`)} />
  <input type="number" {...register(`hints.${index}.delayMinutes`, { valueAsNumber: true })} />
</fieldset>
// erreur d'une ligne : errors.hints?.[index]?.delayMinutes?.message
```

## Avec TanStack Form

```tsx
<form.Field name="hints" mode="array">
  {(hintsField) => hintsField.state.value.map((_, i) => (
    <form.Field key={i} name={`hints[${i}].message`}>
      {(field) => <input value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} />}
    </form.Field>
  ))}
</form.Field>
// ajouter, retirer : hintsField.pushValue(…), hintsField.removeValue(i)
// erreur d'une ligne : form.Subscribe sur state.fieldMeta[`hints[${i}].delayMinutes`]
// à l'envoi : hintPlanSchema.parse(value) pour obtenir les messages nettoyés
```

## Les pièges vérifiés

| Symptôme | Cause |
|---|---|
| Toutes les lignes affichent « Indiquez un délai en minutes. » | `valueAsNumber` oublié : le délai arrive en chaîne |
| L'erreur de délai s'affiche sous la mauvaise ligne, ou nulle part | `path` absent ou faux dans `addIssue` |
| Le message part avec ses espaces (TanStack Form) | pas de reparse dans `onSubmit` |
| Les tests ne trouvent pas les lignes | pas de `fieldset` / `legend`, ou `label` qui n'entoure pas le champ |

**La clé de ligne.** La documentation de react-hook-form demande `key={field.id}`. Mesuré : une clé d'index ne casse pas la suppression d'une ligne, car la bibliothèque resynchronise les champs enregistrés. Elle devient fausse dès qu'une ligne porte un state local : le state suit alors la position, pas la ligne (fiche 75).

## À retenir

- Un tableau dans le schéma, `min` et `max` pour le nombre de lignes
- Une règle entre lignes : `superRefine` sur le tableau, `path: [i, "champ"]`
- `valueAsNumber` pour un champ nombre avec react-hook-form
- `fieldset` et `legend` : chaque ligne a un nom accessible, utile aux lecteurs d'écran et aux tests
- Les mêmes tests, par rôles et libellés, valident les deux bibliothèques
