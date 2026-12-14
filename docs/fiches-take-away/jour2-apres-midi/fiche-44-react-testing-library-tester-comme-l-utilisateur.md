# Fiche - React Testing Library : tester comme l'utilisateur

**En une phrase** : on rend le composant, on l'interroge par ce que voit un utilisateur (rôle accessible, texte, label), on interagit avec `userEvent`, puis on vérifie le résultat visible.

## Définitions

- **`render(<Composant />)`** : rend le composant dans le DOM simulé.
- **`screen`** : accès aux requêtes sur le document rendu.
- **Requête** : `getByRole`, `getByText`, `getByLabelText`... pour trouver un élément.
- **`userEvent`** : simule des interactions réalistes (clic, saisie, tabulation).
- **Rôle accessible** : le rôle sémantique d'un élément (`button`, `heading`, `textbox`), avec un **nom accessible** (son texte visible ou son label).

## Les trois étapes

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

test("le bouton d'indice se désactive après 3 indices envoyés", async () => {
  render(<HintButton maxHints={3} />);                                   // 1. rendre
  const button = screen.getByRole("button", { name: /envoyer un indice/i });

  await userEvent.click(button);                                         // 2. interagir
  await userEvent.click(button);
  await userEvent.click(button);

  expect(button).toBeDisabled();                                         // 3. vérifier
});
```

## Pourquoi `getByRole`

`getByRole("button", { name: /.../i })` cherche par rôle **et** nom accessible. Le test casse si le libellé change d'une façon qui compte pour l'utilisateur, mais **survit** à un refactor interne (renommer un state, changer le balisage) qui ne change rien à ce qu'il voit.

## Ordre de préférence des requêtes

1. `getByRole` (le plus proche de l'utilisateur, vérifie aussi l'accessibilité)
2. `getByLabelText` (champs de formulaire)
3. `getByText` (contenu visible)
4. `getByTestId` (dernier recours, quand rien d'autre n'identifie l'élément)

## Les trois familles de requêtes

| Préfixe | Si absent | Usage |
|---|---|---|
| `getBy...` | lève une erreur | l'élément **doit** être là |
| `queryBy...` | retourne `null` | vérifier qu'un élément est **absent** |
| `findBy...` | attend (asynchrone) | un élément qui **apparaît plus tard** |

## Le piège classique

**Tester l'implémentation** : `expect(component.state.count).toBe(1)` ou chercher par nom de classe CSS. Ces tests cassent à chaque refactor sans protéger l'utilisateur. Autre oubli : ne pas `await` un `userEvent` ou une requête `findBy`, ce qui fait vérifier l'écran **avant** la mise à jour.

## Questions fréquentes

**`userEvent` ou `fireEvent` ?** `userEvent` reproduit la séquence réelle (survol, focus, clic) et attrape plus de bugs. `fireEvent` envoie un seul événement brut.

**Tester un composant avec contexte ?** Envelopper le rendu dans le provider (`render(<Provider><Composant /></Provider>)`).

## À retenir

- Rendre, interagir, vérifier ce qui est visible
- `getByRole` en premier choix, `getByTestId` en dernier
- `getBy` (présent), `queryBy` (absent), `findBy` (asynchrone)
- Ne jamais tester le state interne ou les classes CSS
