# Fiches take away - Jour 1, matin

**Formation React Avancé (TypeScript)** : rappels, ES6 avancé, React fondamentaux et hooks.

Chaque fiche est **autonome** : on peut la lire seule, dans n'importe quel ordre. Elles reprennent les notions vues ce matin avec une définition, un exemple, le piège le plus fréquent et trois points à retenir.

## Rappels JavaScript et environnement

| Fiche | Pour retrouver |
|---|---|
| [01 - Node, npm, npx et le lockfile](fiche-01-npm-node-lockfile.md) | qui fait quoi, `^`, `npm install` ou `npm ci`, pourquoi ne pas supprimer le lockfile |
| [02 - Primitives, références et comparaison](fiche-02-primitives-et-references.md) | valeur contre référence, immutabilité, ce que React compare |
| [03 - Les closures](fiche-03-closures.md) | portée, une photo par rendu, la valeur périmée |
| [04 - La mémoization (le concept)](fiche-04-memoization-concept.md) | cache, fonction pure, le compromis |
| [05 - Promesses, async/await et fetch](fiche-05-promesses-async-await.md) | états d'une promesse, `res.ok`, effet asynchrone, réponses tardives |

## TypeScript et React fondamentaux

| Fiche | Pour retrouver |
|---|---|
| [06 - Typer les props](fiche-06-typescript-typer-les-props.md) | `interface` ou `type`, optionnel, `children`, `React.FC` |
| [07 - Typer les événements](fiche-07-typescript-typer-les-evenements.md) | `ChangeEvent`, `SubmitEvent` (et pourquoi pas `FormEvent`) |
| [08 - JSX, props et state](fiche-08-react-jsx-props-state.md) | ce qu'est un composant, règles du JSX |

## Les hooks

| Fiche | Pour retrouver |
|---|---|
| [09 - useState : snapshot et mises à jour fonctionnelles](fiche-09-usestate-snapshot-mises-a-jour-fonctionnelles.md) | `setCount(count + 1)` contre `setCount(c => c + 1)` |
| [10 - useEffect : dépendances et cleanup](fiche-10-useeffect-dependances-cleanup.md) | les trois formes, le nettoyage, le mode strict |
| [11 - Le modèle mental des hooks](fiche-11-modele-mental-des-hooks.md) | cases mémoire et ordre d'appel |
| [12 - Les règles des hooks](fiche-12-regles-des-hooks.md) | pourquoi, comment contourner, l'exception `use()` |
| [13 - useReducer](fiche-13-usereducer.md) | actions, reducer pur, `useState` ou `useReducer` |
| [14 - useMemo et useCallback (aperçu)](fiche-14-usememo-usecallback-apercu.md) | valeur contre fonction mémorisée (détail au jour 2) |
| [15 - Hooks personnalisés et useEffectEvent](fiche-15-hooks-personnalises-useeffectevent.md) | `useCountdown`, `usePuzzles`, callbacks frais |
| [16 - Le state dérivé](fiche-16-state-derive.md) | calculer plutôt que stocker |

## Ordre de lecture conseillé (pour réviser)

1. Fiches 02 et 03 (références, closures) : ce sont les deux clés de tout le reste.
2. Fiches 09 et 10 (`useState`, `useEffect`).
3. Fiches 11 et 12 (modèle mental, règles).
4. Le reste selon vos besoins.

## Où ça sert dans les TP

| TP | Fiches utiles |
|---|---|
| TP1a, composants et props | 06, 07, 08 |
| TP1b, hooks personnalisés (`useCountdown`, `usePuzzles`) | 09, 10, 11, 12, 15, 16 |
