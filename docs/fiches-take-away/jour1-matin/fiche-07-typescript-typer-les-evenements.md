# Fiche - TypeScript : typer les événements (formulaires, inputs)

**En une phrase** : un handler écrit inline dans le JSX est typé automatiquement, mais dès qu'on l'extrait dans une fonction nommée il faut annoter son événement, avec `React.ChangeEvent` pour un champ et `React.SubmitEvent` pour un formulaire.

## Définitions

- **Événement synthétique** : l'objet événement que React vous passe. Il enveloppe l'événement natif du navigateur et lui ressemble.
- **`React.ChangeEvent<HTMLInputElement>`** : événement de changement d'un `<input>`. `e.target.value` est un `string`.
- **`React.SubmitEvent<HTMLFormElement>`** : événement de soumission d'un `<form>`. On appelle `e.preventDefault()` pour éviter le rechargement de la page.
- **`React.MouseEvent<HTMLButtonElement>`** : événement de clic sur un bouton.

## Inline : aucun type à écrire

```tsx
<input value={message} onChange={(e) => setMessage(e.target.value)} />
//                               ^ e est déjà un ChangeEvent<HTMLInputElement>
```

## Extrait dans une fonction nommée : il faut annoter

```tsx
function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
  setMessage(e.target.value);
}

function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
  e.preventDefault();
  if (!message.trim()) return;      // on ignore un message vide
  onSend(message);
  setMessage("");
}

return (
  <form onSubmit={handleSubmit}>
    <input value={message} onChange={handleChange} />
    <button type="submit">Envoyer l'indice</button>
  </form>
);
```

Hors du JSX, TypeScript ne sait plus à quel élément la fonction sera attachée : sans annotation, `e` serait implicitement `any` et le compilateur refuse.

## Le piège classique : `React.FormEvent`

Beaucoup de tutoriels et de code généré écrivent `React.FormEvent<HTMLFormElement>`. Avec les types React 19.2 installés dans la formation, ce type est **marqué déprécié** (l'éditeur le barre) : utilisez `React.SubmitEvent<HTMLFormElement>`. Le comportement est le même, seule la précision du type change.

Autre oubli fréquent : `e.preventDefault()`. Sans lui, le formulaire recharge la page à la soumission et le state est perdu.

## Questions fréquentes

**Comment connaître le bon type d'événement ?** Survolez le handler inline dans l'éditeur : il affiche le type inféré. Copiez-le pour votre fonction extraite.

**`e.target` ou `e.currentTarget` ?** `currentTarget` est l'élément sur lequel le handler est attaché (le formulaire), `target` peut être un descendant. Sur un `<input>` avec `onChange`, `e.target.value` est le geste habituel.

## À retenir

- Inline : le type est inféré. Fonction nommée : on annote
- Champ : `React.ChangeEvent<HTMLInputElement>`. Formulaire : `React.SubmitEvent<HTMLFormElement>`
- `React.FormEvent` est déprécié, on ne l'écrit plus
- On n'oublie pas `e.preventDefault()` dans un `onSubmit`
