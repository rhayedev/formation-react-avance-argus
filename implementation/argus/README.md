# Argus : starter jour 3 (point de départ TP8)

Ce projet correspond à l'état d'Argus **après les corrections du jour 2** (mémoization, code splitting, tests Vitest et Playwright). Les corrections du jour 2 sont appliquées pour que tout le groupe reparte de la même base.

## Installation

```bash
npm install
npx playwright install chromium
npm run dev
```

## Nouveauté du jour 3 : une vraie API

`npm run dev` démarre aussi une **API mock** (`server/mockApi.ts`, branchée sur le serveur Vite : aucun second processus à lancer).

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/api/rooms` | liste des salles |
| GET | `/api/rooms/:id` | une salle |
| POST | `/api/rooms/:id/hints` | envoie un indice, corps `{ "message": "..." }` |
| PATCH | `/api/rooms/:id/puzzles/:puzzleId` | change le statut d'une énigme, corps `{ "status": "solved" }` |
| GET | `/api/_chaos?rate=0.5` | fait échouer 50 % des écritures (POST/PATCH), pour tester les erreurs |
| GET | `/api/_reset` | remet les données à zéro et le taux d'échec à 0 |

- Latence artificielle de 300 à 700 ms sur chaque appel, pour rendre les états de chargement visibles.
- Un faux capteur ajoute un événement à une salle aléatoire toutes les 1,5 s, côté serveur.
- `ROOMS=20 npm run dev` démarre l'API avec 20 salles.
- `@tanstack/react-query` est déjà installé, mais **rien n'est encore branché** : l'application utilise toujours l'état local et le simulateur de capteurs du jour 2.

## Test d'acceptation du TP8

`e2e/tp8.spec.ts` décrit le résultat attendu du TP8 (4 tests Playwright). Au départ, **3 tests échouent** (chargement, envoi d'indice, échec serveur) ; le test de mise à jour optimiste passe déjà, car l'état local est instantané, et doit continuer à passer. À la fin du TP, les 4 passent.

```bash
npm run e2e -- e2e/tp8.spec.ts
```

## Scripts

`npm run dev`, `build`, `type-check`, `lint`, `test` / `test:run` (Vitest), `e2e` (Playwright).
