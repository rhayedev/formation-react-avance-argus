# Argus : corrigé complet (formateur)

État final du fil rouge **après le TP8** : toutes les solutions des TP4 à TP8 appliquées et testées.

- `npm run test:run` : 8 tests Vitest (HintForm, useCountdown, RoomCard avec `vi.mock`)
- `npm run e2e` : 7 tests Playwright (chargement, énigme, indice, mise à jour optimiste, retour arrière en cas d'échec, code splitting)
- `npm run build` : bundle principal d'environ 200 kB, `StatsView` (recharts) et `DebugView` dans des chunks séparés

## Où trouver chaque solution

| TP | Fichiers principaux |
|---|---|
| TP5 | `src/context/GameSessionContext.tsx`, `src/components/RoomCard.tsx`, `RoomList.tsx`, `RoomDetail.tsx`, `PuzzleList.tsx`, `EventFeed.tsx`, `ProgressBar.tsx`, `HintForm.tsx` |
| TP6 | `src/components/Console.tsx` (`lazy`, `Suspense`, `ErrorBoundary`) |
| TP7 | `src/**/*.test.ts(x)`, `src/test/setup.ts`, `vite.config.ts` (bloc `test`), `e2e/` |
| TP8 | `src/api/rooms.ts`, `src/main.tsx`, `src/App.tsx`, `src/components/RoomDetail.tsx` |

Les corrections pas à pas sont dans les fiches de correction (jour 2 et jour 3). L'API mock (`server/mockApi.ts`) est décrite dans le starter du jour 3.
