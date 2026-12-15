# Fiche - Un formulaire qui attend le serveur

**En une phrase** : un formulaire bien conçu sait quand l'envoi est en cours, affiche l'échec du serveur sans perdre la saisie, et annonce ses erreurs à tout le monde, y compris aux lecteurs d'écran.

## Définitions

- **`isSubmitting`** : vrai tant que la fonction passée à `handleSubmit` n'a pas fini. Elle doit donc être **asynchrone** et attendre l'envoi.
- **`mutateAsync`** : la version de `mutate` (TanStack Query) qui renvoie une promesse, rejetée en cas d'échec.
- **`setError("root.server", …)`** : une erreur qui ne concerne aucun champ en particulier.
- **`aria-invalid`** : signale un champ invalide aux technologies d'assistance.

## L'essentiel en code

```tsx
// Dans le parent : une fonction qui renvoie la promesse de la mutation.
const { mutateAsync } = useSendHintMutation(room.id);
const handleHintSubmit = useCallback((message: string) => mutateAsync(message), [mutateAsync]);

// Dans le formulaire :
const submit = handleSubmit(async (hint) => {
  try {
    await onSubmit(formatHint(hint, puzzles));
    reset();
    setFocus("message");
  } catch {
    setError("root.server", { message: "L'indice n'a pas pu être envoyé. Réessayez." });
  }
});
```

```tsx
<button type="submit" disabled={isSubmitting}>{isSubmitting ? "Envoi…" : "Envoyer"}</button>
{errors.root?.server && <p role="alert">{errors.root.server.message}</p>}
```

## Accessibilité minimale

- Un `<label htmlFor>` pour chaque champ (ou un label visuellement masqué).
- `aria-invalid` sur le champ en erreur, `role="alert"` sur le message pour qu'il soit annoncé.
- Le focus revient dans le champ après un envoi réussi.

Ces choix servent aussi les tests : `getByRole("textbox", { name: "Indice" })` ne fonctionne que si le label existe.

## Le piège classique

**Passer `mutate` au lieu de `mutateAsync`** : `mutate` ne renvoie rien, la fonction d'envoi se termine tout de suite, `isSubmitting` repasse à faux avant la réponse, et le formulaire se vide même si le serveur refuse.

**Vider le formulaire avant la réponse** : en cas d'échec, l'utilisateur perd son texte.

## Questions fréquentes

**Comment provoquer une erreur serveur dans Argus ?** `/api/_chaos?rate=1` fait échouer toutes les écritures, `rate=0` revient à la normale.

**Et l'erreur de `useMutation` (`isError`) ?** Elle fait doublon avec celle du formulaire : une seule source d'affichage suffit, celle du formulaire.

## À retenir

- La fonction d'envoi est asynchrone et attend la mutation (`mutateAsync`)
- `reset()` seulement après un succès
- `setError("root.server")` pour l'échec, la saisie reste en place
- Label, `aria-invalid`, `role="alert"` : accessible et testable
