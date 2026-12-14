# Fiche - Isoler une dépendance : `vi.fn` et `vi.mock`

**En une phrase** : `vi.fn()` crée une fonction espion pour un simple callback, `vi.mock(chemin, fabrique)` remplace un module entier par une version contrôlée, pour isoler la logique testée d'un calcul lent, d'un réseau ou d'une horloge.

## Définitions

- **Mock** : doublure d'une dépendance réelle, contrôlée par le test.
- **Espion (`vi.fn()`)** : fonction qui enregistre ses appels (arguments, nombre) pour qu'on les vérifie.
- **`vi.mock(chemin, fabrique)`** : remplace un module pour la durée du fichier de test.

## Cas 1 : un callback passé en prop

```tsx
const onSelect = vi.fn();
render(<RoomCard room={room} onSelect={onSelect} />);

await userEvent.click(screen.getByRole("button", { name: /tombeau maudit/i }));

expect(onSelect).toHaveBeenCalledWith("tombeau-maudit");
```

`vi.fn()` suffit : on vérifie **que** le callback a été appelé et **avec quoi**.

## Cas 2 : remplacer un module entier

Quand le composant dépend d'un module lent, aléatoire ou externe (calcul coûteux, appel réseau, horloge) :

```tsx
import { vi } from "vitest";

// Remplace le calcul réel (volontairement lent) par une version contrôlée.
vi.mock("../lib/estimateCompletion", () => ({
  estimateCompletion: () => 42,
}));
```

L'appel est **automatiquement remonté en haut du fichier** (hoisting) : le composant importé juste après reçoit déjà la version remplacée. On teste ensuite avec une valeur connue :

```tsx
expect(screen.getByText("Fin estimée : 42 min")).toBeInTheDocument();
```

## Quand mocker, quand ne pas mocker

| Mocker | Ne pas mocker |
|---|---|
| calcul lent, réseau, horloge, aléatoire | la logique que vous testez réellement |
| module tiers imprévisible | un composant enfant simple (rendez-le) |
| callback à observer | un état interne |

Plus on mocke, moins le test prouve de choses : un test qui remplace tout ne vérifie plus que ses propres doublures.

## Le piège classique

**Mocker le module sous test.** Si vous remplacez le calcul que vous voulez vérifier, le test passe toujours et ne protège rien. Autre piège : l'ordre. `vi.mock` est remonté automatiquement, mais une variable externe utilisée dans la fabrique n'est pas encore initialisée à ce moment (erreur "Cannot access before initialization") : déclarez les valeurs à l'intérieur de la fabrique.

Enfin, pensez à **réinitialiser** les espions entre les tests (`vi.clearAllMocks()` dans un `afterEach`) pour éviter que les compteurs d'appels ne se cumulent.

## Questions fréquentes

**Mock partiel ?** On peut ne remplacer qu'une partie d'un module en gardant le reste (`importOriginal` dans la fabrique).

**Et pour le réseau ?** Pour des appels `fetch`, on mocke au niveau réseau (jour 3) plutôt qu'au niveau d'un module, quand c'est possible.

## À retenir

- `vi.fn()` : espion pour un callback, on vérifie ses appels
- `vi.mock(chemin, fabrique)` : remplace un module, remonté en haut du fichier
- On mocke ce qui est lent, externe ou aléatoire, pas ce qu'on teste
- Nettoyer les espions entre les tests
