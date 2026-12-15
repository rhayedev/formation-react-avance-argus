# Formation React Avancé : projet fil rouge "Argus"

Matériel de la formation **React Avancé** (3 jours, TypeScript, ratio 30/70) pour Human Coders.
Fil rouge : **Argus**, la console du maître du jeu d'un escape game (salles, énigmes, indices, minuteur, capteurs).

## Contenu du dépôt

| Dossier | Contenu |
|---|---|
| `starters/jour1-tp1` | Projet de départ du jour 1 (TP1 à TP3), défauts volontaires |
| `starters/jour2-tp4` | Projet de départ du jour 2 (TP4 à TP7) |
| `starters/jour3-tp8` | Projet de départ du jour 3 (TP8), API mock incluse |
| `solutions/jour1` | Solution du jour 1 (formateur) |
| `solutions/jour2` | Solution du jour 2 (formateur), annotée pour les débriefs : voir `DEBRIEF-JOUR2.md` |
| `solutions/complete` | État final après le TP8, donc solution du jour 3 (formateur) : 8 tests Vitest, 7 tests Playwright |
| `docs/` | Cours complets, fiches TP, corrections, FAQ formateur, grille horaire, notes d'intervenant, présentations |

## Démarrage rapide (n'importe quel projet)

```bash
cd starters/jour1-tp1   # ou jour2-tp4, jour3-tp8, solutions/...
npm install
npm run dev
```

Prérequis : Node.js 22 ou supérieur, Git, Chrome.
Les README de chaque projet décrivent les scripts (`type-check`, `lint`, `test`, `e2e`) et les défauts volontaires à corriger.

## Pile technique

React 19.2, TypeScript, Vite 8, Vitest 5 + React Testing Library, Playwright, TanStack Query v5, recharts, react-error-boundary, React Compiler 1.0 (activé au TP5 palier 3).

## Attention

Dépôt formateur : `solutions/` et les corrections dans `docs/` ne doivent pas être partagés avec les stagiaires avant la fin des TP concernés.
