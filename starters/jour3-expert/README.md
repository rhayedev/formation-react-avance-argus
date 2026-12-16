# Argus : starter expert du jour 3 après-midi

Le starter du créneau (fin du TP8, bibliothèques installées), avec les **défis experts** dans `src/expert/` :

| Dossier | Défi | Tests |
|---|---|---|
| `src/expert/forms` | 1. programmer une série d'indices | `npm run test:defis -- forms` |
| `src/expert/hooks` | 3. cinq hooks mal choisis | `npm run test:defis -- hooks` |
| `src/expert/ia` | 4. mesurer un relecteur IA | (pas de test : un tableau de score) |

Le défi 2 (internationalisation) a son propre projet, `argus-defi-i18n`, qui part du corrigé du TP10.

`npm run test:run` ne lance que les tests du projet (8 verts) ; `npm run test:defis` lance ceux des défis, rouges au départ, en mode surveillance.

---


Console de Game Master d'escape game, fil rouge de la formation React Avancé.

Ce starter correspond à l'état du projet **à la fin du TP8** (TanStack Query : lecture, mutations, mise à jour optimiste, polling), avec :

- les bibliothèques du créneau **déjà installées** : `react-hook-form`, `@hookform/resolvers`, `zod`, `@tanstack/react-form` (TP9), `i18next`, `react-i18next` (TP10) ;
- un correctif dans `src/components/RoomDetail.tsx` : on teste `!room` et non `isError`, pour qu'une salle déjà chargée reste affichée si un rafraîchissement échoue.

## Installation

```bash
npm install
npx playwright install chromium   # si ce n'est pas déjà fait au jour 2
npm run dev
```

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | serveur de développement, avec l'API simulée (`server/mockApi.ts`) |
| `npm run test:run` | Vitest, une exécution (8 tests verts au départ) |
| `npm test` | Vitest en mode watch |
| `npm run type-check` | vérification TypeScript |
| `npm run lint` | oxlint |
| `npm run build` | build de production |
| `npm run e2e -- --workers=1` | tests Playwright, en série (les tests du TP8 partagent l'état du serveur simulé) |

## API simulée

| Méthode | Chemin | Rôle |
|---|---|---|
| GET | `/api/rooms`, `/api/rooms/:id` | lecture |
| POST | `/api/rooms/:id/hints` | envoie un indice `{ message }` |
| PATCH | `/api/rooms/:id/puzzles/:puzzleId` | change le statut d'une énigme `{ status }` |
| GET | `/api/_chaos?rate=1` | fait échouer les écritures (`rate=0` pour revenir à la normale) |
| GET | `/api/_reset` | remet les données à zéro |

Les consignes sont dans la fiche de TP du créneau (TP9 formulaires, TP10 i18n, TP11 IA).
