# Argus : starter jour 2 (point de départ TP4)

Console de Game Master d'escape game, fil rouge de la formation React Avancé.

Ce starter correspond à l'état du projet **après les corrections du jour 1** (TP1a à TP3 : typage, hooks personnalisés, contexte, refs), étendu pour le jour 2 :

- plusieurs salles et un **simulateur de capteurs** (TP4, TP5) ;
- un **calcul coûteux** par salle (`estimateCompletion`) ;
- trois **vues** (Supervision, Statistiques, Debug capteurs), dont la vue Statistiques utilise `recharts` (TP6) ;
- l'outillage de **tests** installé (Vitest, React Testing Library, jsdom), non configuré (TP7) ;
- **Playwright**, installé et configuré, avec les tests d'acceptation du TP6.

## Installation

```bash
npm install
npx playwright install chromium   # une seule fois, à faire avant le TP6
npm run dev
```

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | serveur de développement |
| `npm run build` | build de production (`tsc -b && vite build`), affiche la taille des bundles |
| `npm run type-check` | vérification TypeScript seule |
| `npm run lint` | oxlint (inclut `react/rules-of-hooks`) |
| `npm test` / `npm run test:run` | Vitest (en continu / une seule fois) |
| `npm run e2e` | tests end-to-end Playwright (lance `npm run dev` si besoin) |

## Ce qui est déjà en place (jour 1)

- `src/context/GameSessionContext.tsx` : contexte de session (salle sélectionnée), syntaxe React 19 (`<Context value={...}>`)
- `src/hooks/useCountdown.ts` : minuteur, avec `useEffectEvent`
- `src/hooks/usePuzzles.ts` : progression des énigmes
- `src/components/RoomHeader.tsx`, `HintForm.tsx` : typés (props, event handlers)
- `src/components/EventFeed.tsx` : auto-scroll ; `HintForm.tsx` : focus auto

## Ce qui change par rapport à votre projet du jour 1

- **L'envoi d'indice est neutralisé** : `RoomDetail` écrit l'indice dans la console du navigateur au lieu de l'ajouter au fil. Il revient au jour 3, avec l'API.
- **Le fil d'événements est vide au départ** : les événements viennent du simulateur de capteurs.
- `Dashboard` et `Sidebar` sont remplacés par `Console`.

## Ce qui est spécifique au jour 2

- `src/data/mockRooms.ts`, `generateRooms.ts` : 5 salles par défaut ; **`/?rooms=20`** dans l'URL en affiche 20 (jusqu'à 200) pour amplifier le problème de performance
- `src/sensors/useSensorSimulator.ts` : génère un événement aléatoire toutes les 1,5 s sur une salle aléatoire ; met à jour tout le tableau `rooms` de façon immutable
- `src/components/RoomCard.tsx` : **volontairement non mémoïsé**, appelle `estimateCompletion` (`src/lib/estimateCompletion.ts`, calcul volontairement lent)
- `src/views/StatsView.tsx` (graphique `recharts`) et `DebugView.tsx` : importés statiquement dans `Console.tsx` (TP6)
- `e2e/code-splitting.spec.ts` : tests d'acceptation du TP6 (rouges au départ)
- `vite.config.ts` : **React Compiler désactivé** (fiche de cours jour 2, §2.2). `babel-plugin-react-compiler` et `@rolldown/plugin-babel` sont déjà installés, la fiche du TP5 indique comment l'activer.

## Le problème de performance à observer (TP4)

Ouvrir la console du navigateur : `Render RoomCard: <nom>` s'incrémente pour **toutes** les salles à chaque tick du simulateur, alors qu'une seule salle reçoit réellement un nouvel événement. Une fois une salle ouverte, `Render EventFeed` et `Render PuzzleList` s'incrémentent chaque seconde. C'est le point de départ du profiling (TP4) puis de la mémoization (TP5).

## Notes

- Pas d'ESLint séparé : oxlint (fourni par le scaffold Vite) couvre déjà `react/rules-of-hooks`.
- Les compteurs `console.count` sont des témoins pédagogiques, à ne pas retirer avant la fin du TP5.
- Aucune donnée ne vient d'une API pour l'instant : l'API arrive au jour 3 avec TanStack Query.
