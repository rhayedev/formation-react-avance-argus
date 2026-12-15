# Fiche - react-hook-form : des formulaires sans un rendu par frappe

**En une phrase** : react-hook-form branche les champs par une ref (`register`) pour que la valeur vive dans le DOM, valide à la soumission, et expose l'état du formulaire (`errors`, `isSubmitting`) sans faire re-rendre le composant à chaque caractère.

## Définitions

- **Champ contrôlé** : sa valeur vient d'un state React (`value` + `onChange`). Chaque frappe déclenche un rendu.
- **Champ non contrôlé** : le DOM garde la valeur, React la lit quand il en a besoin. C'est le mode par défaut de `register`.
- **`register(name)`** : renvoie `name`, `ref`, `onChange`, `onBlur` à étaler sur l'élément.
- **`handleSubmit(fn)`** : empêche l'envoi natif, valide, puis appelle `fn` avec les valeurs validées.
- **`formState`** : `errors`, `isSubmitting`, `isDirty`… Seules les propriétés lues provoquent un rendu quand elles changent.

## L'essentiel en code

```tsx
const {
  register,
  handleSubmit,
  formState: { errors, isSubmitting },
} = useForm({ resolver: zodResolver(hintSchema), defaultValues: emptyHint });

const submit = handleSubmit(async (hint) => {
  await onSubmit(formatHint(hint, puzzles));
});

return (
  <form onSubmit={submit} noValidate>
    <label htmlFor="hint-message">Indice</label>
    <input id="hint-message" aria-invalid={errors.message ? true : undefined} {...register("message")} />
    {errors.message && <p role="alert">{errors.message.message}</p>}
    <button type="submit" disabled={isSubmitting}>Envoyer</button>
  </form>
);
```

## Suivre une valeur sans tout re-rendre

`watch("message")` dans le composant du formulaire le fait re-rendre à chaque frappe. `useWatch` dans un **petit composant enfant** ne fait re-rendre que lui : c'est la même idée que la colocation du state (fiche 37).

```tsx
function CharCount({ control }: { control: Control<HintFormValues> }) {
  const message = useWatch({ control, name: "message" });
  return <span>{message.trim().length}/140</span>;
}
```

## Le piège classique

**Forcer le type** avec `useForm<HintFormValues>()` alors qu'un resolver transforme les valeurs : les types d'entrée et de sortie ne correspondent plus. Laissez TypeScript les déduire du resolver.

**Tester le focus initial** : `setFocus` passe par un `setTimeout`. En test, `expect(input).toHaveFocus()` juste après le rendu échoue ; il faut `await waitFor(...)`.

## Questions fréquentes

**Et `noValidate` ?** Il désactive les bulles de validation natives du navigateur, pour que les messages viennent tous du schéma, avec le même style et la même langue.

**Faut-il encore `useState` pour un formulaire ?** Pour un champ isolé, non (le `HintForm` d'origine allait très bien). react-hook-form devient utile dès qu'il y a plusieurs champs, des règles et un envoi asynchrone.

## À retenir

- `register` : la valeur reste dans le DOM, pas de rendu par frappe
- `handleSubmit` valide puis appelle votre fonction avec les valeurs validées
- `useWatch` dans un enfant pour ce qui doit suivre la frappe
- Laisser TypeScript déduire les types du resolver
