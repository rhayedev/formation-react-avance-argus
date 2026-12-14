# Fiches take away - Jour 2, après-midi

**Formation React Avancé (TypeScript)** : code splitting et tests (TP6 et TP7).

La numérotation continue celle du matin. Chaque fiche est autonome.

## Code splitting

| Fiche | Pour retrouver |
|---|---|
| [38 - Le code splitting](fiche-38-code-splitting.md) | pourquoi découper, par route ou par fonctionnalité, vérifier le résultat |
| [39 - React.lazy et Suspense](fiche-39-react-lazy-et-suspense.md) | chargement au premier rendu, export par défaut, où placer `Suspense` |
| [40 - Error Boundary et échec de chargement](fiche-40-error-boundary-et-chargement.md) | ce qu'il intercepte, le piège de `lazy` qui met un échec en cache |

## Tests

| Fiche | Pour retrouver |
|---|---|
| [41 - État de l'art et pyramide](fiche-41-etat-de-l-art-des-tests.md) | Vitest, RTL, Playwright, enzyme, Jest, Cypress |
| [42 - Vitest : structure et matchers](fiche-42-vitest-structure-matchers.md) | `describe`, `it`, `expect`, `toBe` contre `toEqual`, `npm test` contre `npm run test:run` |
| [43 - Configurer Vitest et RTL](fiche-43-configurer-vitest-et-rtl.md) | `vite.config.ts`, `setup.ts`, jsdom, cleanup |
| [44 - React Testing Library](fiche-44-react-testing-library-tester-comme-l-utilisateur.md) | requêtes par rôle, `userEvent`, `getBy` / `queryBy` / `findBy` |
| [45 - Tester un hook](fiche-45-tester-un-hook-renderhook-faux-timers.md) | `renderHook`, faux timers, `act`, une seconde par `act` |
| [46 - `vi.fn` et `vi.mock`](fiche-46-vi-mock-et-vi-fn.md) | espions, remplacer un module, quand ne pas mocker |
| [47 - Playwright](fiche-47-playwright-end-to-end.md) | un parcours dans un vrai navigateur, mise en place, auto-wait |

## Synthèse

| Fiche | Pour retrouver |
|---|---|
| [48 - Que tester, avec quel outil ?](fiche-48-synthese-que-tester-avec-quoi.md) | tableau de choix, démarche, commandes |

## Où ça sert dans les TP

| TP | Fiches utiles |
|---|---|
| TP6, code splitting | 38, 39, 40 |
| TP7, tests | 41, 42, 43, 44, 45, 46, 47, 48 |
