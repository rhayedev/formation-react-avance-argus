# Formation React Avancé : Jour 2
## Corrections TP

Document réservé au formateur. Solutions complètes, pas à pas, avec les mesures relevées en les exécutant, les erreurs fréquentes à surveiller et des repères de timing. Toutes les solutions de ce document ont été exécutées sur le starter (`argus-solution-complete-formateur.zip` contient l'état final) : types vérifiés, tests Vitest et Playwright passants, build de production.

---

## Préparation avant le jour 2

À faire la veille ou le matin, sur chaque poste si possible :

- [ ] Le starter se lance : `npm install && npm run dev`, puis `http://localhost:5173/?rooms=20` affiche 20 salles.
- [ ] `npx playwright install chromium` est exécuté (environ 150 Mo). Si le réseau de la salle le bloque, prévoir le plan B : ajouter `channel: "chrome"` dans le bloc `use` de `playwright.config.ts` pour utiliser le Chrome installé, ou faire la partie Playwright en démonstration sur le poste du formateur.
- [ ] L'extension React Developer Tools est installée dans le navigateur de chaque stagiaire (Chrome, Firefox ou Edge). Sur un poste verrouillé où l'installation est impossible, faire le TP4 en binôme.
- [ ] Le formateur a lui-même exécuté le TP4 une fois avec le Profiler, pour connaître l'apparence exacte de l'interface de sa version de l'extension.

**Repère sur les compteurs.** En développement, `StrictMode` double chaque rendu : les compteurs `console.count` sont environ le double de ceux d'un build de production. Toutes les valeurs de ce document sont relevées sur un **build de production** (propre) ; en `npm run dev`, attendre le double. Seule la comparaison entre composants compte.

**Repère sur les durées.** Les durées en millisecondes dépendent de la machine. Les chiffres ci-dessous ont été relevés dans un conteneur avec un ralentissement CPU de 4x : ils servent d'ordre de grandeur et d'avant/après, pas de valeurs à retrouver à l'identique.

---

## TP4 : Diagnostiquer un problème de performance

**Timing.** 75 min prévues. Partie A (observer) : 10 à 15 min. Partie B (Profiler React) : 30 min, la plus longue car la prise en main de l'extension prend du temps. Partie C (Chrome Performance) : 15 min. Partie D (rédaction du diagnostic) : 15 min. Si le groupe est lent sur la partie B, la partie C peut être faite en démonstration.

### Ce que le groupe doit trouver

Mesures relevées sur le starter, build de production, 5 salles, 8 secondes d'observation (soit environ 5 ticks du simulateur) :

| Problème | Preuve | Cause | Correction (TP5) |
|---|---|---|---|
| **P1. Cascade de rendus dans la liste** | Les 5 compteurs `Render RoomCard` passent à 6 chacun, alors que seule 1 salle sur 5 reçoit un événement à chaque tick (30 rendus au lieu de 10 nécessaires) | `RoomCard` n'est pas mémoïsé et son parent (`RoomList`) re-rend à chaque nouveau tableau `rooms` | `React.memo` sur un composant pur |
| **P2. Valeur de Context instable** | Dans le Profiler, la raison de rendu des cartes sans événement mentionne le contexte. Même après `React.memo`, les compteurs ne bougent pas | La `value` de `GameSessionProvider` est un objet littéral recréé à chaque rendu d'`App` | `useMemo` sur la valeur, `useCallback` sur `selectRoom` (§2.8) |
| **P3. Calcul coûteux répété** | Avec `?rooms=20` et CPU 4x : environ 8 tâches longues sur 10 s, 1,5 s de blocage cumulé, tâche max d'environ 240 ms. Dans Bottom-Up, `estimateCompletion` domine | `estimateCompletion(room.puzzles)` est recalculé à chaque rendu de chaque carte, alors que `room.puzzles` ne change presque jamais | `useMemo(..., [room.puzzles])` |
| **P4. Panneau de détail re-rendu chaque seconde** | Une salle ouverte : `Render EventFeed` passe de 1 à 9 en 5 secondes (5 secondes de minuteur plus 3 événements) | `useCountdown` met à jour le state de `RoomDetail` chaque seconde, donc tous les enfants re-rendent | `React.memo` sur les enfants et `useCallback` sur `solve` et le handler d'indice, ou déplacer le minuteur dans `RoomHeader` |

Les groupes trouvent presque toujours P1 et P3. P2 et P4 sont les plus riches pour la discussion : P2 parce que "le contexte change alors que rien n'a changé" est contre-intuitif, P4 parce qu'il ouvre le débat "mémoïser ou rapprocher le state" (voir FAQ jour 2, Q15).

### Ce que montre le Profiler React

- Vue **Ranked** sur un commit du simulateur : les 5 `RoomCard` ont à peu près la même durée, très proche. Avec `?rooms=20`, la somme des cartes domine le commit.
- Raison de rendu des cartes qui n'ont pas reçu d'événement : l'interface affiche selon la version de l'extension "The parent component rendered" et/ou une mention du contexte ou des hooks. Ne pas chercher une formulation exacte : l'important est que ce n'est **pas** "Props changed", puisque l'objet `room` de ces salles est resté identique.
- Une carte qui a reçu l'événement affiche "Props changed: room".
- Avec "Highlight updates" activé, toute la colonne de gauche clignote à chaque tick.

### Erreurs fréquentes à surveiller

- **Corriger avant d'avoir diagnostiqué.** Certains stagiaires ajoutent `React.memo` dès la partie A. Leur rappeler que le TP4 ne modifie pas le code : sans mesure, impossible de prouver qu'une correction fonctionne.
- **Oublier de cocher "Record why each component rendered while profiling".** Le Profiler affiche alors des durées mais pas de raison. À vérifier si un stagiaire dit ne pas voir "Why did this render?".
- **Mesurer avec 5 salles et conclure qu'il n'y a pas de problème.** Faire passer à `?rooms=20` et activer le ralentissement CPU.
- **Confondre les compteurs doublés avec un bug** (StrictMode, voir plus haut).
- **Rester sur la vue Flamegraph** et ne pas utiliser Ranked, qui est bien plus rapide pour trouver le composant lent.

### Critères d'observation

Le diagnostic est satisfaisant si chaque problème est adossé à une mesure et à une cause, et s'il distingue **fréquence** de rendu (P1, P4) et **coût** d'un rendu (P3).

---

## TP5 : Corriger par la mémoization (compiler désactivé)

**Timing.** 45 min prévues, c'est court : le palier 1 seul prend en général 25 à 30 min car il contient deux pièges. Prévoir de faire le palier 3 (compiler) **en démonstration** au vidéoprojecteur pendant la synthèse, sauf pour un groupe très rapide. Si le groupe déborde nettement, empiéter sur la pause du matin plutôt que sur le TP6.

La solution se construit en quatre paliers de mesure. Les valeurs sont celles de `console.count` après 8 secondes en production, pour 5 salles. La somme minimale attendue est 10 (5 rendus initiaux plus 5 ticks, chacun ne touchant qu'une salle).

| Palier de correction | Compteurs `Render RoomCard` |
|---|---|
| Starter (aucune correction) | 6, 6, 6, 6, 6 |
| 1. `React.memo` seul | **6, 6, 6, 6, 6** (aucun effet) |
| 2. `memo` plus valeur de contexte stable | par exemple 2, 2, 1, 4, 1 (seules les salles qui reçoivent un événement) |
| 3. Carte pure avec callback inline | **6, 6, 6, 6, 6** (le piège du §2.7) |
| 4. Carte pure avec callback stable | par exemple 1, 1, 3, 3, 2 (somme = 10) |

### Palier 1 : la liste des salles

**Étape 1. `React.memo` seul.** Résultat : aucun changement. C'est le piège central, à laisser les stagiaires découvrir. Le Profiler doit pointer le contexte (selon la version de l'extension, une mention de contexte ou de hooks) et non les props comme cause du rendu.

```tsx
export const RoomCard = memo(function RoomCard({ room }: RoomCardProps) {
  // ... inchangé
});
```

**Étape 2. Stabiliser la valeur du contexte** (`src/context/GameSessionContext.tsx`) :

```tsx
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface GameSession {
  selectedRoomId: string | null;
  selectRoom: (id: string) => void;
  theme: "dark" | "light";
}

const GameSessionContext = createContext<GameSession | null>(null);

export function GameSessionProvider({ children }: { children: ReactNode }) {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  const selectRoom = useCallback((id: string) => setSelectedRoomId(id), []);

  // Sans useMemo, `value` est un nouvel objet à chaque rendu du Provider : tous les
  // consommateurs re-render, même quand aucune valeur n'a réellement changé.
  const value = useMemo<GameSession>(
    () => ({ selectedRoomId, selectRoom, theme: "dark" }),
    [selectedRoomId, selectRoom],
  );

  return <GameSessionContext value={value}>{children}</GameSessionContext>;
}

export function useGameSession() {
  const ctx = useContext(GameSessionContext);
  if (!ctx) {
    throw new Error("useGameSession doit être utilisé sous GameSessionProvider");
  }
  return ctx;
}
```

Après cette étape, `RoomCard` (qui lit encore le contexte) ne re-rend que pour les salles qui ont reçu un événement, plus toutes les cartes lors d'un changement de sélection, puisque `selectedRoomId` change pour tous les consommateurs.

**Étape 3. Rendre `RoomCard` pur.** `RoomCard` reçoit `isSelected` et `onSelect`, et `RoomList` lit le contexte une seule fois. Le changement de sélection ne touche alors que les deux cartes concernées.

`src/components/RoomCard.tsx` :

```tsx
import { memo, useMemo } from "react";
import { estimateCompletion } from "../lib/estimateCompletion";
import type { Room } from "../types";

interface RoomCardProps {
  room: Room;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export const RoomCard = memo(function RoomCard({ room, isSelected, onSelect }: RoomCardProps) {
  const estimatedMinutes = useMemo(
    () => estimateCompletion(room.puzzles),
    [room.puzzles],
  );

  // Sert à observer les re-renders dans la console avant même d'ouvrir le Profiler.
  console.count(`Render RoomCard: ${room.name}`);

  return (
    <button
      type="button"
      className={`room-card ${isSelected ? "room-card--selected" : ""}`}
      onClick={() => onSelect(room.id)}
    >
      <h3>{room.name}</h3>
      <p>{room.puzzles.length} énigme(s)</p>
      <p>{room.events.length} événement(s)</p>
      <p>Fin estimée : {estimatedMinutes} min</p>
    </button>
  );
});
```

`src/components/RoomList.tsx` :

```tsx
import { useGameSession } from "../context/GameSessionContext";
import type { Room } from "../types";
import { RoomCard } from "./RoomCard";

interface RoomListProps {
  rooms: Room[];
}

export function RoomList({ rooms }: RoomListProps) {
  const { selectedRoomId, selectRoom } = useGameSession();

  return (
    <div className="room-list">
      {rooms.map((room) => (
        <RoomCard
          key={room.id}
          room={room}
          isSelected={selectedRoomId === room.id}
          onSelect={selectRoom}
        />
      ))}
    </div>
  );
}
```

**Le piège de cette étape.** La première version qu'écrivent la plupart des stagiaires est `onSelect={() => selectRoom(room.id)}` dans `RoomList`, avec `onSelect: () => void` dans la carte. Compteurs : retour à 6, 6, 6, 6, 6. Chaque rendu de `RoomList` crée une nouvelle fonction par carte (§2.7). La correction proposée ci-dessus fait passer l'identifiant à la fonction (`onSelect(room.id)` dans la carte) et passe directement `selectRoom`, dont la référence est stable grâce au `useCallback` du Provider. Autre option équivalente : un `useCallback` local dans `RoomList`.

### Palier 2 : calcul et panneau de détail

**Étape 4. `useMemo` sur `estimateCompletion`** (déjà présent dans la carte ci-dessus) :

```tsx
const estimatedMinutes = useMemo(
  () => estimateCompletion(room.puzzles),
  [room.puzzles],
);
```

Vérification avec le compteur `estimateCompletion (calcul coûteux)` : **5 appels** en 8 secondes (un par salle au montage) au lieu de **30** sans `useMemo`. La dépendance est `[room.puzzles]` et non `[room]` : quand une salle reçoit un événement, son objet `room` change mais pas `room.puzzles`. Avec `[room]`, le calcul serait refait à chaque événement (voir FAQ jour 2, Q16).

À savoir : dans ce starter, "Fin estimée" ne change jamais, même quand on résout une énigme. La résolution reste dans le state local de `usePuzzles` et ne modifie pas `room.puzzles`. Même cause pour "Énigmes résolues", toujours à 0 dans la vue Statistiques. L'API du jour 3 règle les deux.

**Étape 5. Panneau de détail** (`src/components/RoomDetail.tsx`) :

```tsx
import { useCallback } from "react";
import { useCountdown } from "../hooks/useCountdown";
import { usePuzzles } from "../hooks/usePuzzles";
import type { Room } from "../types";
import { EventFeed } from "./EventFeed";
import { HintForm } from "./HintForm";
import { ProgressBar } from "./ProgressBar";
import { PuzzleList } from "./PuzzleList";
import { RoomHeader } from "./RoomHeader";

interface RoomDetailProps {
  room: Room;
}

export function RoomDetail({ room }: RoomDetailProps) {
  const secondsLeft = useCountdown(room.durationSeconds, () => {
    console.log(`Temps écoulé pour ${room.name}`);
  });
  const { puzzles, solve, progress } = usePuzzles(room.puzzles);

  const handleHintSubmit = useCallback((message: string) => {
    console.log("Indice envoyé :", message);
  }, []);

  return (
    <section className="room-detail">
      <RoomHeader name={room.name} remainingSeconds={secondsLeft} />
      <ProgressBar value={progress} />
      <PuzzleList puzzles={puzzles} onSolve={solve} />
      <EventFeed events={room.events} />
      <HintForm onSubmit={handleHintSubmit} />
    </section>
  );
}
```

`usePuzzles` stabilise `solve` (mise à jour fonctionnelle, donc dépendances vides) :

```ts
import { useCallback, useState } from "react";
import type { Puzzle } from "../types";

export function usePuzzles(initialPuzzles: Puzzle[]) {
  const [puzzles, setPuzzles] = useState(initialPuzzles);

  const solve = useCallback((puzzleId: string) => {
    setPuzzles((prev) =>
      prev.map((p) => (p.id === puzzleId ? { ...p, status: "solved" as const } : p))
    );
  }, []);

  const progress =
    puzzles.filter((p) => p.status === "solved").length / puzzles.length;

  return { puzzles, solve, progress };
}
```

Et `PuzzleList`, `EventFeed`, `ProgressBar`, `HintForm` sont enveloppés dans `memo` (même mécanique que `RoomCard`) :

```tsx
export const PuzzleList = memo(function PuzzleList({ puzzles, onSolve }: PuzzleListProps) {
  // ...
});
```

Mesure : une salle ouverte pendant 5 secondes, `Render EventFeed` passe de **9** à **1** (aucun événement reçu dans la fenêtre), `Render PuzzleList` de 9 à 1. `RoomHeader` n'est pas mémoïsé : il doit rendre chaque seconde.

> **Discussion de fin de palier.** Mémoïser quatre enfants est un moyen de compenser un state placé trop haut. L'alternative est de déplacer `useCountdown` dans `RoomHeader` : rien d'autre ne re-rend. Poser la question au groupe avant de montrer la solution (FAQ jour 2, Q15).

### Palier 3 : comparer avec le React Compiler

Activer le compiler dans `vite.config.ts` (les dépendances sont déjà dans `package.json`) :

```ts
import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
});
```

Vérifier qu'il est actif : `npm run build`, puis `grep -c memo_cache_sentinel dist/assets/index-*.js` doit renvoyer un nombre supérieur à 0. Dans le Profiler, les composants compilés portent un badge "Memo ✨".

Quatre expériences relevées, toujours après 8 secondes en production :

| Expérience | `Render RoomCard` | `estimateCompletion` | Panneau de détail |
|---|---|---|---|
| Compiler sur le **starter brut** (aucune mémoization manuelle) | 6, 6, 6, 6, 6 | 5 appels | stable (le compiler met en cache les éléments JSX) |
| Compiler plus `React.memo` sur `RoomCard`, **sans** `useMemo`/`useCallback` | 2, 3, 3, 1, 1 (somme 10) | 5 appels | stable |
| Corrigé complet, mais `useMemo`/`useCallback` retirés (garder les `memo`), compiler actif | somme 10 | 5 appels | stable |
| La même chose, compiler **inactif** | 6, 6, 6, 6, 6 | 30 appels | `PuzzleList` re-rendu chaque seconde (callback instable) |

**État à garder après le palier 3.** Revenir à l'état du palier 2 (compiler retiré, `useMemo` et `useCallback` en place) : les chiffres du TP6 sont relevés sans le compiler (il ajoute environ 5 kB au fichier principal) et le starter du jour 3 repart de cet état.

À retenir pour la synthèse :

1. Le compiler remplace `useMemo`, `useCallback` et la stabilisation de la valeur du contexte : c'est ce qui rend le palier 1 étape 2 et le palier 2 étape 4 inutiles à la main.
2. Le compiler ne met **pas** de frontière `memo` autour des composants rendus dans une boucle `.map(...)` : `React.memo` sur `RoomCard` reste utile avec le compiler actif (FAQ jour 2, Q13).
3. Comprendre le mécanisme manuel reste nécessaire pour lire un code qui n'a pas le compiler, et pour diagnostiquer ce que le compiler ne couvre pas.

### Erreurs fréquentes

- **Passer directement `selectRoom={selectRoom}` mais oublier `useCallback` dans le Provider** quand `selectRoom` était une fonction recréée : `memo` ne sert à rien.
- **Mémoïser sans mesurer.** Rappeler le §1.5 : on prouve chaque correction avec un compteur.
- **Dépendance `[room]` dans le `useMemo`**, qui annule le gain.
- **`useMemo` sur une valeur triviale** (un `filter().length` de trois éléments) : coût de comparaison supérieur au gain. À signaler quand cela arrive.
- **Retirer les `console.count` trop tôt**, avant d'avoir comparé.
- **Oublier de relancer le build** avant de mesurer en production : les compteurs d'un `dev` et d'un `preview` ne sont pas comparables.

### Critères d'observation

Le TP est réussi si le stagiaire a **expliqué** pourquoi `memo` seul ne suffisait pas (contexte instable), a obtenu des compteurs où seules les salles concernées rendent, et sait dire ce que le compiler a remplacé.

---

## TP6 : Optimiser le chargement par le code splitting

**Timing.** 60 min prévues, c'est suffisant. L'écriture du `lazy`/`Suspense` prend 10 min ; les vérifications (build, Network, blocage de requête, tests Playwright) occupent le reste. Le bonus (préchargement au survol) est à proposer aux plus rapides.

### Mesure avant/après

`npm run build` :

| | Avant | Après |
|---|---|---|
| Fichier principal | **617 kB** (gzip 181 kB), avertissement "chunks larger than 500 kB" | **202 kB** (gzip 64 kB) |
| `StatsView` (avec `recharts`) | inclus dans le principal | **417 kB** (gzip 119 kB), chargé au premier clic |
| `DebugView` | inclus dans le principal | 0,8 kB |

Le fichier principal est réduit d'environ 67 % : `recharts` pèse plus lourd que tout le reste de l'application, et la majorité des sessions n'ouvrent jamais l'onglet Statistiques.

### Solution : `src/components/Console.tsx`

```tsx
import { lazy, Suspense, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { useGameSession } from "../context/GameSessionContext";
import type { Room } from "../types";
import { RoomDetail } from "./RoomDetail";
import { RoomList } from "./RoomList";

// Chargés à la demande : leur code (et celui de recharts) n'est téléchargé que
// lorsque l'onglet correspondant est affiché pour la première fois.
const StatsView = lazy(() => import("../views/StatsView"));
const DebugView = lazy(() => import("../views/DebugView"));

interface ConsoleProps {
  rooms: Room[];
}

type View = "supervision" | "stats" | "debug";

const VIEW_LABELS: Record<View, string> = {
  supervision: "Supervision",
  stats: "Statistiques",
  debug: "Debug capteurs",
};

export function Console({ rooms }: ConsoleProps) {
  const { selectedRoomId } = useGameSession();
  const [view, setView] = useState<View>("supervision");
  const selectedRoom = rooms.find((room) => room.id === selectedRoomId) ?? null;

  return (
    <div>
      <div role="tablist" aria-label="Vues de la console" className="tabs">
        {(Object.keys(VIEW_LABELS) as View[]).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={view === key}
            className={`tabs__tab ${view === key ? "tabs__tab--active" : ""}`}
            onClick={() => setView(key)}
          >
            {VIEW_LABELS[key]}
          </button>
        ))}
      </div>

      {view === "supervision" && (
        <div className="console">
          <RoomList rooms={rooms} />
          {selectedRoom ? (
            <RoomDetail key={selectedRoom.id} room={selectedRoom} />
          ) : (
            <p className="console__placeholder">
              Sélectionnez une salle pour afficher son détail.
            </p>
          )}
        </div>
      )}

      {(view === "stats" || view === "debug") && (
        <ErrorBoundary
          key={view}
          fallback={<p role="alert">Impossible de charger cette vue.</p>}
        >
          <Suspense fallback={<p>Chargement de la vue…</p>}>
            {view === "stats" ? <StatsView rooms={rooms} /> : <DebugView rooms={rooms} />}
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}
```

Points à expliciter :

- `lazy(() => import("../views/StatsView"))` est déclaré **au niveau du module**, jamais dans le corps d'un composant (voir erreurs fréquentes).
- `StatsView` et `DebugView` sont déjà en **export par défaut**, ce que `lazy` exige (FAQ jour 2, Q17).
- `ErrorBoundary` enveloppe `Suspense` (et non l'inverse), pour attraper l'échec de chargement (§3.4).
- `key={view}` sur l'`ErrorBoundary` : sans lui, une fois la boundary passée en état d'erreur sur la vue Statistiques, elle y resterait aussi en changeant d'onglet. La clé la remonte à zéro à chaque changement de vue.
- Le `fallback` de `Suspense` ne s'affiche qu'au premier chargement d'une vue : ensuite le module est en cache.

### Vérifications

1. **Network.** Au chargement de la page, aucun fichier `StatsView`. Au clic sur l'onglet, un fichier apparaît. Avec la limitation sur "Slow 4G", le fallback "Chargement de la vue…" est visible plusieurs secondes.
2. **Échec.** Bloquer la requête (clic droit, Block request URL) puis cliquer : le message "Impossible de charger cette vue." s'affiche, l'onglet Supervision continue de fonctionner.
3. **Tests d'acceptation.** `npm run e2e` : les deux tests de `e2e/code-splitting.spec.ts` sont rouges sur le starter (la vue est dans le bundle principal, et bloquer son chargement fait planter la page entière) et verts avec la solution.

### Erreurs fréquentes

- **Export nommé.** `lazy(() => import("./StatsView"))` avec un `export function StatsView` : erreur "Element type is invalid". Corriger avec un export par défaut ou `.then((m) => ({ default: m.StatsView }))`.
- **`lazy()` déclaré dans le composant.** À chaque rendu, une nouvelle fonction `lazy` est créée, donc React considère que c'est un nouveau composant : démontage, remontage, perte de l'état et clignotement du fallback à chaque tick du simulateur. Très fréquent, et la correction (remonter la déclaration au niveau du module) est immédiate.
- **Pas de `Suspense` au-dessus d'un composant `lazy`** : erreur explicite de React. À faire lire dans la console.
- **`ErrorBoundary` placé à l'intérieur du `Suspense`** : l'erreur de chargement n'est pas attrapée.
- **Oublier la `key` sur la boundary** : le message d'erreur reste affiché après le changement d'onglet.
- **Conclure d'après `npm run dev`.** En développement, Vite sert les modules séparément, la taille d'un bundle n'a pas de sens : le build de production est la bonne mesure.

### Critères d'observation

Chiffres avant/après relevés par le stagiaire, fallback visible, échec de chargement simulé et géré, tests d'acceptation verts.

---

## TP7 : Tester un composant et un hook

**Timing.** 60 min prévues, plus 15 minutes d'introduction à Playwright en fin de journée. La configuration (10 min) est souvent sous-estimée : prévoir de dépanner. Si le temps manque, sacrifier l'étape 3 (`vi.mock`) plutôt que l'étape 2 (hook).

### Étape 0 : configuration

`vite.config.ts` (`defineConfig` vient de `vitest/config`) :

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
```

`src/test/setup.ts` :

```ts
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Démonte les composants rendus entre deux tests.
afterEach(() => {
  cleanup();
});
```

Lancer `npm run test:run` : Vitest affiche "No test files found" et sort avec le code 1. C'est normal tant qu'aucun test n'existe (`npm test`, en mode continu, attend le premier fichier). Avec le setup chargé, les matchers de `jest-dom` (`toBeInTheDocument`, `toHaveFocus`, `toHaveValue`) sont typés et disponibles.

### Étape 1 : tester `HintForm`

`src/components/HintForm.test.tsx` :

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { HintForm } from "./HintForm";

describe("HintForm", () => {
  it("envoie le message saisi puis vide le champ", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<HintForm onSubmit={onSubmit} />);

    const input = screen.getByPlaceholderText(/envoyer un indice/i);
    await user.type(input, "Regardez sous le tapis");
    await user.click(screen.getByRole("button", { name: /envoyer/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith("Regardez sous le tapis");
    expect(input).toHaveValue("");
  });

  it("n'envoie rien quand le message est vide ou ne contient que des espaces", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<HintForm onSubmit={onSubmit} />);

    await user.type(screen.getByPlaceholderText(/envoyer un indice/i), "   ");
    await user.click(screen.getByRole("button", { name: /envoyer/i }));

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("donne le focus au champ au montage", () => {
    render(<HintForm onSubmit={vi.fn()} />);
    expect(screen.getByPlaceholderText(/envoyer un indice/i)).toHaveFocus();
  });
});
```

Points à faire remarquer :

- `userEvent.setup()` avant le rendu, et `await` sur chaque interaction.
- Les éléments sont trouvés **comme un utilisateur** : par placeholder et par rôle, jamais par classe CSS ou par state interne.
- Le test "espaces seulement" couvre la ligne `if (!message.trim()) return;` du composant : un cas limite que les stagiaires oublient volontiers.

### Étape 2 : tester `useCountdown`

`src/hooks/useCountdown.test.ts` :

```ts
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCountdown } from "./useCountdown";

describe("useCountdown", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("décrémente chaque seconde et s'arrête à 0", () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() => useCountdown(2, onExpire));

    expect(result.current).toBe(2);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current).toBe(1);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current).toBe(0);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it("ne descend pas sous 0 et n'appelle onExpire qu'une fois", () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() => useCountdown(1, onExpire));

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    act(() => {
      vi.advanceTimersByTime(4000);
    });

    expect(result.current).toBe(0);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it("utilise le dernier callback onExpire sans relancer le minuteur", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(({ cb }) => useCountdown(2, cb), {
      initialProps: { cb: first },
    });

    rerender({ cb: second });

    // Une seconde à la fois : le timer suivant n'est armé qu'après le re-render.
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});
```

**Le piège à anticiper.** Un seul `act(() => vi.advanceTimersByTime(2000))` ne fait avancer le compteur que d'une seconde : le timer suivant est armé après le re-render, qui n'a pas encore eu lieu dans le bloc `act`. Il faut avancer une seconde à la fois, chacune dans son `act` (§4.5, FAQ jour 2, Q25). Le troisième test (dernier callback `onExpire`) vérifie le comportement de `useEffectEvent` introduit au jour 1 : le callback le plus récent est appelé sans relancer le minuteur.

### Étape 3 : isoler une dépendance avec `vi.mock`

`src/components/RoomCard.test.tsx` :

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Room } from "../types";
import { RoomCard } from "./RoomCard";

// Le calcul réel est volontairement lent : on le remplace par une version contrôlée.
vi.mock("../lib/estimateCompletion", () => ({
  estimateCompletion: () => 42,
}));

const room: Room = {
  id: "tombeau-maudit",
  name: "Le Tombeau Maudit",
  durationSeconds: 2700,
  events: [{ id: "e1", message: "Porte ouverte", timestamp: 0 }],
  puzzles: [
    { id: "p1", label: "Ouvrir le sarcophage", status: "locked" },
    { id: "p2", label: "Déchiffrer les hiéroglyphes", status: "solved" },
  ],
};

describe("RoomCard", () => {
  it("affiche le nom, les compteurs et l'estimation", () => {
    render(<RoomCard room={room} isSelected={false} onSelect={vi.fn()} />);

    expect(screen.getByRole("heading", { name: "Le Tombeau Maudit" })).toBeInTheDocument();
    expect(screen.getByText("2 énigme(s)")).toBeInTheDocument();
    expect(screen.getByText("1 événement(s)")).toBeInTheDocument();
    expect(screen.getByText("Fin estimée : 42 min")).toBeInTheDocument();
  });

  it("appelle onSelect avec l'identifiant de la salle au clic", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<RoomCard room={room} isSelected={false} onSelect={onSelect} />);

    await user.click(screen.getByRole("button"));

    expect(onSelect).toHaveBeenCalledWith("tombeau-maudit");
  });
});
```

Sans `vi.mock`, chaque rendu de la carte exécuterait le calcul lent d'`estimateCompletion` et le test dépendrait d'un détail d'implémentation. Le mock rend la valeur affichée contrôlable.

### Vérification : les tests servent-ils à quelque chose ?

Exécuté pendant la préparation :

| Mutation du code | Résultat |
|---|---|
| `s - 1` remplacé par `s - 2` dans `useCountdown` | 2 tests rouges (décrément et arrêt à 0) |
| Suppression de `setMessage("")` dans `HintForm` | 1 test rouge (champ non vidé) |

Faire faire cette vérification aux stagiaires : un test qui ne peut jamais échouer n'est pas un test.

Résultat attendu : `npm run test:run` affiche 8 tests passants sur 3 fichiers (3 tests pour `HintForm`, 3 pour `useCountdown`, 2 pour `RoomCard`), ou 10 tests sur 4 fichiers avec `usePuzzles.test.ts` (2 tests), un exercice supplémentaire (progression à 0, puis à 50 % après une résolution) à proposer aux plus rapides.

### Introduction à Playwright (guidée, 15 min)

`playwright.config.ts` :

```ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Lance le serveur de développement si aucun n'est déjà démarré.
  webServer: {
    command: "npm run dev -- --port 5173 --strictPort",
    url: "http://localhost:5173",
    reuseExistingServer: true,
  },
});
```

Test à écrire avec le groupe, `e2e/console.spec.ts` :

```ts
import { expect, test } from "@playwright/test";

test("le MJ sélectionne une salle et marque une énigme comme résolue", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: /Le Tombeau Maudit/ }).click();
  await expect(page.getByRole("heading", { name: "Le Tombeau Maudit", level: 2 })).toBeVisible();

  const progress = page.getByRole("progressbar");
  await expect(progress).toHaveAttribute("aria-valuenow", "0");

  await page.getByRole("button", { name: "Marquer résolue" }).first().click();

  await expect(progress).toHaveAttribute("aria-valuenow", "33");
});
```

Points à montrer : même philosophie que RTL (sélection par rôle), attentes automatiques sans `sleep`, `npx playwright test --ui` pour déboguer, rapport HTML. Le simulateur de capteurs aléatoire ne gêne pas ce test, qui ne dépend d'aucun événement.

### Erreurs fréquentes

- **`toBeInTheDocument is not a function`** : le fichier de setup n'est pas déclaré dans `setupFiles`, ou n'importe pas `@testing-library/jest-dom/vitest`.
- **`document is not defined`** : environnement `jsdom` non configuré (`environment: "jsdom"`).
- **Tests qui se contaminent** : `cleanup` oublié dans le setup, ou `vi.useRealTimers()` oublié après un test avec timers simulés.
- **Importer `describe`/`it`/`expect` depuis nulle part** : Vitest n'a pas de globals par défaut, tout s'importe depuis `"vitest"`.
- **`getByText` pour tout** au lieu de `getByRole` : à corriger en code review croisée (FAQ jour 2, Q21).
- **Tests qui lisent l'état interne** ou le DOM par classe CSS : refuser, c'est l'esprit de RTL (FAQ jour 2, Q20).
- **Playwright qui n'arrive pas à télécharger Chromium** : plan B décrit en tête de ce document.

### Critères d'observation

Tests qui vérifient un comportement visible, cas limites couverts (message vide, arrêt à 0, callback changeant), capacité à expliquer pourquoi un `act` par seconde, mutation volontaire qui fait échouer un test.

---

## Synthèse de fin de journée (rappel)

1. Les trois couches de la pyramide de tests vues aujourd'hui : composant, hook, E2E.
2. La démarche en quatre temps du TP4 à TP6 : observer, localiser, expliquer, vérifier.
3. Le fil rouge à la fin du jour 2 : mêmes composants qu'au matin, mais une liste qui ne re-rend que ce qui change, un bundle découpé, une suite de tests. Cette base est exactement celle du starter `argus-starter-jour3-tp8`.
