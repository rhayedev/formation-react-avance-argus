# Fiche - Vitest : structure d'un test et matchers

**En une phrase** : on regroupe des tests avec `describe`, on déclare chaque cas avec `it` ou `test`, et on vérifie un résultat avec `expect(valeur).matcher(...)`.

## Définitions

- **`describe`** : regroupe des tests liés (souvent une fonction ou un composant).
- **`it` / `test`** : un cas de test individuel (synonymes).
- **`expect(valeur)`** : démarre une assertion.
- **Matcher** : la vérification enchaînée (`toBe`, `toEqual`...). La bibliothèque est compatible avec celle de Jest.

## Exemple

```ts
import { describe, it, expect } from "vitest";

describe("formatRemainingTime", () => {
  it("formate 90 secondes en 1:30", () => {
    expect(formatRemainingTime(90)).toBe("1:30");
  });

  it("formate 0 seconde en 0:00", () => {
    expect(formatRemainingTime(0)).toBe("0:00");
  });
});
```

## Les matchers les plus utiles

| Matcher | Vérifie |
|---|---|
| `toBe(x)` | égalité stricte (primitives, ou **même référence**) |
| `toEqual(x)` | égalité **de contenu** (objets, tableaux) |
| `toBeTruthy()` / `toBeNull()` | valeur vraie / nulle |
| `toThrow()` | la fonction lève une erreur |
| `toHaveBeenCalledWith(...)` | une fonction espion a été appelée avec ces arguments |
| `toHaveBeenCalledTimes(n)` | nombre d'appels |

## `toBe` ou `toEqual` : le lien avec les références

```ts
expect({ a: 1 }).toBe({ a: 1 });      // échoue : deux références différentes
expect({ a: 1 }).toEqual({ a: 1 });   // passe : même contenu
```

C'est la fiche 02 appliquée aux tests.

## Les fonctions de test s'importent

Dans cette formation, `describe`, `it`, `expect` et `vi` sont **importés explicitement** depuis `"vitest"` dans chaque fichier (pas de variables globales implicites). Les tests se placent **à côté du code testé** : `HintForm.test.tsx` à côté de `HintForm.tsx`.

## Lancer les tests

| Commande | Effet |
|---|---|
| `npm test` | mode **watch** : rejoue les tests concernés à chaque sauvegarde |
| `npm run test:run` | une seule exécution, avec code de sortie (idéal en intégration continue) |

Si aucun fichier de test n'existe encore, Vitest répond "No test files found" : ce n'est pas une erreur d'installation, il suffit de créer un premier fichier `.test.ts`.

## Le piège classique

**Un test qui ne vérifie rien** (aucun `expect`) passe toujours. Autre piège : des tests qui dépendent les uns des autres (l'ordre compte) ou partagent un état global : chaque test doit être **indépendant**.

## Questions fréquentes

**Un test par cas ou un test avec plusieurs `expect` ?** Un test = un comportement. Plusieurs `expect` sont corrects s'ils vérifient le même comportement.

**`it` ou `test` ?** Strictement équivalents.

## À retenir

- `describe` > `it` > `expect(...).matcher(...)`
- `toBe` pour une référence ou une primitive, `toEqual` pour un contenu
- Importer `describe`, `it`, `expect`, `vi` depuis `"vitest"`
- `npm test` : watch. `npm run test:run` : une exécution
