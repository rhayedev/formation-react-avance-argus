# Fiche - TanStack Form ou react-hook-form ?

**En une phrase** : les deux gèrent un formulaire typé avec un schéma ; react-hook-form mise sur des champs non contrôlés et une API compacte, TanStack Form sur des champs contrôlés, des abonnements fins et une intégration naturelle de Standard Schema.

## Le même formulaire, deux bibliothèques

```tsx
// TanStack Form : le schéma zod est accepté tel quel (Standard Schema).
const form = useForm({
  defaultValues: emptyHint,
  validators: { onSubmit: hintSchema },
  onSubmit: async ({ value, formApi }) => {
    const hint = hintSchema.parse(value); // le validateur vérifie, mais ne transforme pas
    await onSubmit(formatHint(hint, puzzles));
    formApi.reset();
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
```

## Comparaison

| | react-hook-form | TanStack Form |
|---|---|---|
| Champs | non contrôlés (`register`, ref) | contrôlés (`field.state.value`) |
| Schéma | via `@hookform/resolvers` | Standard Schema direct |
| Valeurs reçues à l'envoi | **sortie** du schéma (transformée) | **valeurs brutes** : reparser si besoin |
| Rendus | peu de rendus par défaut | abonnements explicites (`form.Subscribe`) |
| Erreur serveur | `setError("root.server")` | un state local, ou un validateur asynchrone |
| Écriture | compacte | plus verbeuse, plus explicite |

## Le piège classique

**Croire que la validation transforme les valeurs** avec TanStack Form : la fonction d'envoi reçoit `"  Regardez  "`, pas `"Regardez"`. Le corrigé reparse avec `hintSchema.parse(value)`.

## Questions fréquentes

**Laquelle choisir ?** react-hook-form est la plus répandue et la plus compacte : un bon choix par défaut. TanStack Form se justifie quand l'équipe utilise déjà l'écosystème TanStack, ou pour des formulaires très dynamiques où l'on veut contrôler finement chaque abonnement. Le poids n'est pas un critère : sur Argus, le bundle principal pèse 111 kB gzip avec react-hook-form et 112 kB avec TanStack Form, zod compris dans les deux cas.

**Peut-on garder le même schéma ?** Oui : c'est le meilleur argument pour mettre les règles dans un schéma plutôt que dans la bibliothèque de formulaires.

## À retenir

- Même schéma, deux bibliothèques : les règles ne dépendent pas de l'outil
- react-hook-form transmet la sortie du schéma, TanStack Form les valeurs brutes
- Choisir sur la compacité, l'existant de l'équipe et le besoin de contrôle fin
