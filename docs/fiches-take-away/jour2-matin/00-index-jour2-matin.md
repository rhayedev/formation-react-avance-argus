# Fiches take away - Jour 2, matin

**Formation React Avancé (TypeScript)** : performance, réconciliation, mesure et mémoization (TP4 et TP5).

La numérotation continue celle du jour 1. Chaque fiche est autonome.

## Comprendre le rendu

| Fiche | Pour retrouver |
|---|---|
| [24 - Virtual DOM et réconciliation](fiche-24-virtual-dom-et-reconciliation.md) | diffing par type et position, composant défini dans un composant |
| [25 - La prop `key`](fiche-25-la-prop-key.md) | clé stable, pourquoi pas l'index, réinitialiser un composant |
| [26 - Ce qui déclenche un re-rendu](fiche-26-ce-qui-declenche-un-rendu.md) | state, parent, contexte ; enfants qui suivent le parent |

## Mesurer

| Fiche | Pour retrouver |
|---|---|
| [27 - Mesurer avant d'optimiser](fiche-27-mesurer-avant-d-optimiser.md) | la démarche en quatre temps, bonnes conditions de mesure |
| [28 - `console.count` et `StrictMode`](fiche-28-console-count-et-strictmode.md) | le réflexe de 30 secondes, compteurs doublés |
| [29 - Le Profiler de React DevTools](fiche-29-profiler-react-devtools.md) | enregistrer, lire un flamegraph, raisons de rendu |
| [30 - L'onglet Performance de Chrome](fiche-30-onglet-performance-chrome.md) | CPU 4x, Long tasks, Bottom-Up |

## Mémoiser

| Fiche | Pour retrouver |
|---|---|
| [31 - Le React Compiler](fiche-31-react-compiler.md) | ce qu'il fait, sa limite sur les listes, quand écrire à la main |
| [32 - React.memo et composants purs](fiche-32-react-memo-et-composants-purs.md) | comparaison des props, conditions de réussite |
| [33 - useMemo](fiche-33-usememo.md) | calcul coûteux ou référence stable |
| [34 - useCallback](fiche-34-usecallback.md) | quand c'est utile, quand c'est inutile |
| [35 - Le piège memo + callback inline](fiche-35-piege-memo-et-callback-inline.md) | pourquoi `memo` ne sert à rien, checklist |
| [36 - Le piège de la `value` de Context](fiche-36-piege-value-du-context-recree.md) | "Context changed", stabiliser ou lire plus haut |

## Synthèse

| Fiche | Pour retrouver |
|---|---|
| [37 - Un composant se re-rend trop : que faire ?](fiche-37-synthese-trop-de-rendus.md) | arbre de décision, remèdes structurels avant mémoization |

## Où ça sert dans les TP

| TP | Fiches utiles |
|---|---|
| TP4, profiler les rendus | 26, 27, 28, 29, 30 |
| TP5, mémoïser (compilateur désactivé puis activé) | 31, 32, 33, 34, 35, 36, 37 |
