# Fiche de synthèse - Que tester, avec quel outil ?

**En une phrase** : on choisit l'outil de test d'après ce qu'on veut protéger, du plus petit et plus rapide au plus complet et plus lent.

## Le tableau de choix

| Ce que vous voulez protéger | Outil | Fiche |
|---|---|---|
| Une fonction pure (`formatRemainingTime`) | Vitest seul | 42 |
| Un composant et ses interactions (`HintForm`) | Vitest + RTL | 44 |
| Un hook avec du temps ou des effets (`useCountdown`) | `renderHook` + faux timers | 45 |
| Un composant qui dépend d'un module lent ou externe | + `vi.mock` / `vi.fn` | 46 |
| Un parcours complet dans un vrai navigateur | Playwright | 47 |

## La démarche pour un nouveau test

1. **Nommer le comportement** : "après 3 indices, le bouton est désactivé".
2. **Choisir le niveau le plus bas qui suffit** : si une fonction pure l'explique, pas de rendu.
3. **Préparer** : rendre le composant ou le hook, brancher les espions.
4. **Agir** comme l'utilisateur (`userEvent`, ou `act` pour un hook).
5. **Vérifier ce qui est visible** : texte, rôle, état désactivé, appel du callback.
6. **Nettoyer** : `cleanup`, `vi.useRealTimers()`, réinitialisation des espions.

## Les erreurs à éviter

| Erreur | Correction |
|---|---|
| Tester le state interne ou une classe CSS | interroger par rôle et texte |
| Un test E2E pour une règle de calcul | un test unitaire, bien plus rapide |
| Mocker ce qu'on teste | ne mocker que les dépendances |
| `waitForTimeout` fixe | assertions qui réessayent |
| Des tests dépendants les uns des autres | chaque test prépare son contexte |
| Oublier `await` sur `userEvent` | `await` systématique |

## Commandes de référence

| Commande | Effet |
|---|---|
| `npm test` | Vitest en mode watch |
| `npm run test:run` | Vitest en une exécution |
| `npx playwright install chromium` | installer le navigateur E2E (une fois) |
| `npm run e2e` | lancer les tests Playwright |
| `npx playwright test --ui` | mode interactif |

## À retenir

- Le niveau le plus bas qui suffit
- Comportement visible, pas implémentation
- Chaque test est indépendant et nettoie derrière lui
- Peu de E2E, sur les parcours critiques
