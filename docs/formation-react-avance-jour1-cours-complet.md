# Formation React Avancé : Jour 1
## Fiche de cours complet : Rappels et concepts avancés

Cette fiche couvre l'intégralité de la théorie du jour 1. Chaque section est numérotée pour permettre des renvois précis depuis les fiches de TP (ex. "voir §3.5").

> **Écrit pour React 19.2**, la version installée dans les projets de la formation (elle est verrouillée par le `package-lock.json` des starters). React 19.3 est sortie en septembre 2026 (`<ViewTransition>` et les refs sur Fragment passent en stable) : rien dans ce cours n'en est modifié. Quatre points reflètent les évolutions récentes de React 19, signalés par un encart "🆕 React 19" : la syntaxe de provider de contexte (§4.2), le hook `useEffectEvent` qui modernise le pattern de `useCountdown` (§3.5), une clarification sur `use()` face aux règles des hooks (§3.2) et les changements côté `ref` (§5.4).

---

## 1. Rappels environnement & ES6 avancé

### 1.1 npm, yarn, npx, NodeJS, V8 : qui fait quoi

- **NodeJS** est le runtime qui exécute du JavaScript en dehors du navigateur, construit sur le moteur **V8** (celui de Chrome). C'est V8 qui compile et exécute le code JS ; NodeJS ajoute autour les APIs système (fichiers, réseau, process...) qu'un navigateur n'expose pas.
- **npm** (Node Package Manager) est à la fois un registre de paquets publics et le client en ligne de commande installé avec NodeJS pour les installer/publier.
- **yarn** est une alternative à npm, née pour corriger des problèmes historiques de déterminisme des installations (lockfile) et de vitesse. Aujourd'hui les deux sont globalement équivalents fonctionnellement.
- **npx** exécute un binaire d'un paquet sans l'installer globalement (ou en utilisant celui déjà présent dans `node_modules/.bin`). Utile pour des outils ponctuels (`npx create-vite`, par exemple) sans polluer le système.

### 1.2 Valeurs primitives vs valeurs par référence

C'est la distinction la plus structurante pour comprendre React ensuite (comparaisons, dépendances de hooks, mémoization).

- **Primitives** (`string`, `number`, `boolean`, `null`, `undefined`, `symbol`, `bigint`) sont comparées **par valeur**. Deux primitives égales sont toujours `===`.

```ts
"abc" === "abc" // true
5 === 5 // true
```

- **Objets, tableaux et fonctions** sont comparés **par référence**. Deux objets au contenu identique mais créés séparément ne sont jamais `===`.

```ts
{ id: 1 } === { id: 1 } // false
[1, 2] === [1, 2] // false

const a = { id: 1 };
const b = a;
a === b // true, car b pointe vers la même référence que a
```

Conséquence directe en React : un objet ou tableau recréé à chaque rendu (ex. `{ ...props }` ou `[].filter(...)` dans le corps du composant) casse toute mémoization basée dessus, même si son contenu n'a "logiquement" pas changé. On y reviendra en détail au §3.5 et jour 2.

### 1.3 Closures

Une closure est une fonction qui "capture" les variables de son environnement lexical au moment de sa création, et continue d'y avoir accès même après que cet environnement a normalement fini de s'exécuter.

```ts
function makeCounter() {
  let count = 0;
  return () => {
    count += 1;
    return count;
  };
}

const counter = makeCounter();
counter(); // 1
counter(); // 2
```

`count` n'est pas recréée à chaque appel de `counter()` : elle est capturée une fois, au moment où `makeCounter()` a été appelée, et reste "vivante" tant que la fonction retournée existe.

C'est le mécanisme qui explique le fonctionnement des hooks React (chaque rendu crée une nouvelle closure qui capture le state du rendu courant) : voir §3.1.

### 1.4 Mémoization (le concept)

La mémoization est une technique d'optimisation : mettre en cache le résultat d'un calcul coûteux pour éviter de le refaire si les entrées n'ont pas changé.

```ts
function memoize<Args extends unknown[], R>(fn: (...args: Args) => R) {
  const cache = new Map<string, R>();
  return (...args: Args): R => {
    const key = JSON.stringify(args);
    if (!cache.has(key)) {
      cache.set(key, fn(...args));
    }
    return cache.get(key)!;
  };
}
```

Ici c'est un concept générique, indépendant de React. On le retrouvera appliqué spécifiquement aux composants et aux hooks (`React.memo`, `useMemo`, `useCallback`) au jour 2, dans un contexte de performance et de réconciliation.

### 1.5 Promesses et async/await

Une **promesse** représente le résultat futur d'une opération asynchrone (appel réseau, timer, lecture de fichier). Elle est dans l'un de trois états : *pending* (en attente), *fulfilled* (résolue avec une valeur) ou *rejected* (rejetée avec une erreur). Une fois réglée, elle ne change plus jamais d'état.

```ts
fetch("/api/rooms")
  .then((res) => res.json())     // chaque then retourne une NOUVELLE promesse
  .then((rooms) => console.log(rooms))
  .catch((err) => console.error(err)) // attrape un rejet de n'importe quelle étape au-dessus
  .finally(() => console.log("terminé"));
```

`async`/`await` est une écriture plus lisible des mêmes promesses : une fonction `async` retourne toujours une promesse, et `await` suspend la fonction jusqu'à ce que la promesse soit réglée. Les erreurs se gèrent avec `try/catch`.

```ts
async function fetchRoom(id: string): Promise<Room> {
  const res = await fetch(`/api/rooms/${id}`);
  if (!res.ok) throw new Error(`Requête échouée (${res.status})`);
  return res.json();
}

// Plusieurs requêtes indépendantes en parallèle : on attend la plus lente, pas la somme.
const [rooms, stats] = await Promise.all([fetchRooms(), fetchStats()]);
```

Trois points qui reviennent directement dans React :

- **`fetch` ne rejette que sur une panne réseau**, pas sur une réponse 404 ou 500 : il faut tester `res.ok` et lever l'erreur soi-même (c'est la source d'erreur la plus fréquente du TP8, jour 3).
- **Le callback d'un `useEffect` ne peut pas être `async`** : il retournerait une promesse, alors que React attend soit rien, soit une fonction de nettoyage. On appelle une fonction asynchrone à l'intérieur, avec `.then` ou une fonction interne.
- **Réponses obsolètes (race condition).** Si l'identifiant change pendant qu'une requête est en vol, la réponse tardive de l'ancienne requête peut écraser la bonne. On neutralise dans le cleanup :

```tsx
useEffect(() => {
  let ignore = false;
  fetchRoom(roomId).then((room) => {
    if (!ignore) setRoom(room); // ignorée si le composant est démonté ou si roomId a changé
  });
  return () => {
    ignore = true;
  };
}, [roomId]);
```

C'est une des raisons pour lesquelles on délègue le state serveur à TanStack Query au jour 3 : cache, annulation et gestion des réponses obsolètes y sont déjà traités.

---

## 2. Rappels React fondamentaux

### 2.1 JSX

JSX est une extension de syntaxe qui permet d'écrire des structures ressemblant à du HTML directement dans le code JS/TS. Ce n'est pas du HTML : c'est du sucre syntaxique compilé en appels `React.createElement(...)` (ou l'équivalent avec le nouveau JSX transform).

```tsx
const element = <h1 className="title">Argus</h1>;
// équivaut à :
const element2 = React.createElement("h1", { className: "title" }, "Argus");
```

Points de vigilance habituels : `className` au lieu de `class`, fermeture obligatoire des balises auto-fermantes (`<img />`), expressions JS entre accolades `{ }`, un seul élément racine par retour (ou un Fragment `<>...</>`).

### 2.2 State et props

- **props** : données passées d'un composant parent à un composant enfant, en lecture seule côté enfant.
- **state** : données internes à un composant, qui peuvent changer dans le temps et déclenchent un nouveau rendu quand elles changent.

```tsx
function RoomCard({ name, remainingSeconds }: { name: string; remainingSeconds: number }) {
  // name et remainingSeconds sont des props : le composant ne doit jamais les modifier
  return <div>{name} - {remainingSeconds}s</div>;
}
```

### 2.3 Hooks de base : useState, useEffect

```tsx
function Timer() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id); // cleanup, exécuté au démontage ou avant le prochain effet
  }, []); // tableau de dépendances vide : l'effet ne s'exécute qu'au montage

  return <span>{seconds}s</span>;
}
```

Deux points essentiels déjà à ce stade, qu'on approfondit au §3.1 :
- `setSeconds((s) => s + 1)` (forme fonctionnelle) évite de dépendre de la valeur de `seconds` capturée dans la closure du rendu courant.
- Le cleanup retourné par `useEffect` est indispensable dès qu'on ouvre une ressource externe (timer, souscription, listener).

### 2.4 Typer les props et le composant

Cette formation se déroule en TypeScript. Deux façons de typer des props, avec une convention pratique plutôt qu'une règle stricte : `interface` pour une forme d'objet simple (extensible par déclaration, messages d'erreur généralement plus lisibles), `type` dès qu'il faut composer des unions ou des intersections.

```tsx
interface RoomCardProps {
  name: string;
  remainingSeconds: number;
  onSelect: (id: string) => void;
}

function RoomCard({ name, remainingSeconds, onSelect }: RoomCardProps) {
  return (
    <div onClick={() => onSelect(name)}>
      {name} - {remainingSeconds}s
    </div>
  );
}
```

Quelques cas fréquents au-delà des props simples :

- **Children** : `children?: React.ReactNode` pour un composant qui enveloppe un contenu arbitraire (`?` si le composant reste utilisable sans rien à l'intérieur).
- **Props optionnelles** : `?` après le nom de la prop (`remainingSeconds?: number`), à distinguer d'une prop requise. Une prop optionnelle doit avoir une valeur par défaut gérée dans le composant (déstructuration avec valeur par défaut, ou logique interne), pas laissée `undefined` en silence.
- **Événements DOM** : TypeScript infère automatiquement le type d'un handler défini inline dans le JSX (`onChange={(e) => ...}`, `e` est déjà typé `React.ChangeEvent<HTMLInputElement>` sur un `<input>`). Une fois le handler extrait en fonction nommée à l'extérieur du JSX, le type doit être annoté explicitement : `function handleChange(e: React.ChangeEvent<HTMLInputElement>) { ... }`. Pour le handler de soumission d'un formulaire, le type est `React.SubmitEvent<HTMLFormElement>` : `React.FormEvent` est marqué déprécié dans `@types/react` 19.2 (l'éditeur le barre), même s'il apparaît encore dans beaucoup de tutoriels et de code généré.

Un point de convention à connaître : `React.FC<Props>` (ou `React.FunctionComponent`) reste visible dans du code existant. Il n'est plus déconseillé pour la raison historique (jusqu'aux types React 17, il autorisait `children` implicitement, ce n'est plus le cas depuis les types React 18), mais il reste moins pratique que l'alternative : plus verbeux, il gère mal les composants génériques et n'apporte rien que l'inférence ne fasse déjà. Le support de `defaultProps` sur les composants fonction a de plus été supprimé en React 19, remplacé par les valeurs par défaut de déstructuration. Typer directement les props en paramètre de la fonction, comme dans l'exemple ci-dessus, est la forme à privilégier.

---

## 3. Hooks avancés et fonctionnement interne

### 3.1 Le modèle mental des hooks

Un hook n'est pas une fonction "magique" : c'est un point d'accès à une case mémoire que React associe à l'instance du composant, dans l'ordre d'appel.

À chaque rendu :
1. React exécute la fonction composant du début à la fin.
2. Chaque appel à `useState`, `useEffect`, etc. lit ou écrit dans une case de la "liste de hooks" associée à ce composant, à la position correspondant à l'ordre d'appel.
3. Le corps de la fonction composant crée une **nouvelle closure** à chaque rendu (voir §1.3), qui capture les valeurs de props/state de **ce rendu précis**.

C'est ce modèle qui explique la règle des hooks.

### 3.2 Les règles des hooks (pourquoi, pas juste quoi)

- **Ne jamais appeler un hook dans une condition, une boucle ou une fonction imbriquée.**
  Puisque React identifie chaque hook par sa position d'appel (règle du §3.1), un hook sauté conditionnellement à un rendu mais pas au suivant décale tous les hooks suivants : React associe alors le mauvais state à la mauvaise case.
- **N'appeler les hooks qu'au niveau supérieur d'un composant ou d'un autre hook.**
  Sinon l'ordre d'appel n'est plus stable d'un rendu à l'autre.

> 🆕 **React 19** : le nouveau hook `use()` (lecture de contexte ou de promesses) est une **exception documentée** à cette règle, il peut être appelé conditionnellement ou dans une boucle. Ce n'est pas une entorse au modèle du §3.1 : `use()` ne repose pas sur le même mécanisme d'ordre d'appel que les autres hooks. C'est la seule exception à ce jour : elle ne s'étend à aucun autre hook.

### 3.3 useReducer

Alternative à `useState` quand la logique de mise à jour du state devient complexe (plusieurs sous-valeurs qui changent ensemble, transitions d'état claires).

```tsx
type PuzzleStatus = "locked" | "solved" | "skipped";
type PuzzleAction = { type: "solve"; puzzleId: string } | { type: "skip"; puzzleId: string };

function puzzlesReducer(state: Record<string, PuzzleStatus>, action: PuzzleAction) {
  switch (action.type) {
    case "solve":
      return { ...state, [action.puzzleId]: "solved" as const };
    case "skip":
      return { ...state, [action.puzzleId]: "skipped" as const };
  }
}

const [puzzles, dispatch] = useReducer(puzzlesReducer, initialPuzzles);
dispatch({ type: "solve", puzzleId: "cadenas-1" });
```

### 3.4 Un aperçu de useMemo / useCallback

On les creuse en profondeur jour 2 (§ performance), mais leur rôle en une phrase :

- `useMemo(fn, deps)` mémoize la **valeur retournée** par `fn`, recalculée seulement si `deps` change.
- `useCallback(fn, deps)` mémoize la **référence de la fonction** elle-même, recréée seulement si `deps` change.

Les deux s'appuient directement sur la comparaison par référence du §1.2 : sans eux, un objet, un tableau ou une fonction est recréé à chaque rendu, avec une nouvelle référence à chaque fois.

### 3.5 Hooks personnalisés : extraire une logique réutilisable

Un hook personnalisé est simplement une fonction dont le nom commence par `use`, qui appelle d'autres hooks à l'intérieur. Il permet d'extraire une logique avec state, sans changer la hiérarchie de composants (contrairement à un HOC ou au render props historiques).

**Exemple : `useCountdown`**, le minuteur d'une salle d'Argus.

```tsx
function useCountdown(initialSeconds: number, onExpire?: () => void) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  const onExpireEvent = useEffectEvent(() => {
    onExpire?.();
  });

  useEffect(() => {
    if (secondsLeft <= 0) {
      onExpireEvent();
      return;
    }
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [secondsLeft]);

  return secondsLeft;
}
```

Points à noter, qui rejoignent le §1.3 et le §3.1 :
- `onExpireEvent` lit toujours la dernière version de `onExpire` (comme une closure "fraîche" à chaque appel) sans jamais faire partie du tableau de dépendances de l'effet : c'est exactement le problème de closure décrit au §1.3, résolu nativement plutôt qu'en le contournant.
- Le cleanup (`clearTimeout`) reste indispensable : sans lui, changer de salle sans démonter le composant laisserait tourner d'anciens timers.

> 🆕 **React 19.2** : `useEffectEvent` est stable depuis cette version et remplace l'ancien pattern "`useRef` + réassignation à chaque rendu" qui servait jusque-là à lire une valeur fraîche dans un effet sans la mettre en dépendance. Ce pattern historique (stocker `onExpire` dans un `useRef` et le réassigner à chaque rendu) reste correct et se rencontre encore beaucoup en code existant ou sur des projets bloqués sur React 18, il est utile de savoir le reconnaître, mais `useEffectEvent` est désormais la solution idiomatique pour du code neuf.

**Exemple : `usePuzzles`**, la progression des énigmes d'une salle.

```tsx
function usePuzzles(initialPuzzles: Puzzle[]) {
  const [puzzles, setPuzzles] = useState(initialPuzzles);

  const solve = (puzzleId: string) => {
    setPuzzles((prev) =>
      prev.map((p) => (p.id === puzzleId ? { ...p, status: "solved" } : p))
    );
  };

  // Garde : sans énigme, 0 / 0 donnerait NaN.
  const progress =
    puzzles.length === 0
      ? 0
      : puzzles.filter((p) => p.status === "solved").length / puzzles.length;

  return { puzzles, solve, progress };
}
```

Extraire cette logique dans un hook plutôt que de la laisser dans le composant permet de la réutiliser (plusieurs salles) et de la tester isolément (voir jour 2, §7 tests).

---

## 4. Contextes React

### 4.1 Le problème du prop drilling

Sans Context, une donnée nécessaire à un composant profondément imbriqué doit être passée en props à travers tous les composants intermédiaires, même ceux qui n'en ont pas besoin eux-mêmes. Dans Argus : la salle actuellement sélectionnée est utilisée par le header, la liste des énigmes et le panneau d'indices, qui ne sont pas forcément parents/enfants directs.

### 4.2 createContext, Provider, useContext

```tsx
type GameSession = {
  selectedRoomId: string | null;
  selectRoom: (id: string) => void;
  theme: "dark" | "light";
};

const GameSessionContext = createContext<GameSession | null>(null);

function GameSessionProvider({ children }: { children: React.ReactNode }) {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  const value: GameSession = {
    selectedRoomId,
    selectRoom: setSelectedRoomId,
    theme: "dark",
  };

  return <GameSessionContext value={value}>{children}</GameSessionContext>;
}

function useGameSession() {
  const ctx = useContext(GameSessionContext);
  if (!ctx) throw new Error("useGameSession doit être utilisé sous GameSessionProvider");
  return ctx;
}
```

Le hook `useGameSession` qui vérifie la présence du provider est un pattern courant : il transforme une erreur silencieuse (contexte `null` non géré) en erreur explicite au bon endroit.

> 🆕 **React 19** : le contexte peut désormais être rendu directement comme provider (`<GameSessionContext value={...}>`), sans passer par `.Provider`. L'ancienne syntaxe `<GameSessionContext.Provider value={...}>` fonctionne toujours et n'est pas cassée, mais elle est documentée comme vouée à disparaître à terme (avec un codemod annoncé pour la migration). Pour du code écrit aujourd'hui, la nouvelle syntaxe est à privilégier ; l'ancienne reste utile à reconnaître, elle se rencontre encore très probablement dans du code existant.

### 4.3 Bonnes pratiques et pièges (re-renders, découpage des contextes)

- **Tout composant qui consomme un contexte se re-rend quand `value` change**, même s'il n'utilise qu'une partie de cette valeur. Un contexte unique et volumineux (session + thème + son + capteurs...) provoque des re-renders inutiles dès qu'une seule de ces informations change.
- **Découper les contextes par fréquence de changement** est la parade la plus simple : un `GameSessionContext` (change rarement : salle sélectionnée) séparé d'un éventuel contexte d'événements temps réel (change très souvent), plutôt qu'un contexte fourre-tout.
- Rappel du §1.2 : l'objet `value` passé au `Provider` doit être stable en référence d'un rendu à l'autre s'il ne change pas logiquement (sinon tous les consommateurs se re-rendent pour rien). On combine ça avec `useMemo`, vu en détail jour 2.

---

## 5. Références (refs)

### 5.1 useRef vs useState : quand utiliser quoi

`useRef` retourne un objet mutable (`{ current: ... }`) qui **persiste entre les rendus sans déclencher de nouveau rendu** quand on le modifie. À l'inverse de `useState`, dont chaque mise à jour déclenche un rendu.

Utiliser `useRef` quand la valeur n'a pas besoin d'être reflétée à l'écran : un id de timer (vu au §3.5), une référence DOM, une valeur "précédente" à comparer, un flag interne.

### 5.2 Accès au DOM via ref

```tsx
function HintInput() {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return <input ref={inputRef} placeholder="Envoyer un indice..." />;
}
```

`ref={inputRef}` demande à React de stocker le nœud DOM réel dans `inputRef.current` une fois monté. C'est un des rares points d'échappement volontaires en dehors du modèle déclaratif de React.

### 5.3 Cas d'usage courants (focus, scroll, mesure, intégrations tierces)

**Auto-scroll du flux d'événements**, sur le fil d'événements d'une salle Argus :

```tsx
function EventFeed({ events }: { events: GameEvent[] }) {
  const feedEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // block: "nearest" : on ne fait défiler que le conteneur, pas toute la page
    feedEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [events.length]); // se redéclenche à chaque nouvel événement

  return (
    <div className="event-feed">
      {events.map((e) => <EventRow key={e.id} event={e} />)}
      <div ref={feedEndRef} />
    </div>
  );
}
```

Autres cas d'usage typiques du même mécanisme : mesurer les dimensions réelles d'un élément (`getBoundingClientRect`), intégrer une librairie tierce impérative (canvas, graphe, éditeur de texte) qui a besoin d'un nœud DOM concret plutôt que d'un rendu déclaratif.

### 5.4 🆕 Nouveautés React 19 côté refs

Deux changements ne concernent pas directement les TP du jour 1 (qui utilisent des refs locales, pas de refs transmises entre composants), mais valent d'être connus :

- **`ref` est désormais une prop ordinaire** des composants fonction : on peut écrire `<MonComposant ref={monRef} />` directement, sans `forwardRef`. `forwardRef` continue de fonctionner (documenté comme voué à une dépréciation future, pas supprimé), donc du code existant qui l'utilise n'est pas à réécrire en urgence.
- **Les callbacks de ref peuvent retourner une fonction de nettoyage**, sur le même principe que le cleanup de `useEffect` :

```tsx
<input
  ref={(node) => {
    console.log("ref attachée", node);
    return () => console.log("ref détachée", node);
  }}
/>
```

  Avant React 19, React appelait le callback avec `null` au démontage pour signaler le nettoyage ; si une fonction de cleanup est fournie, ce comportement disparaît au profit du cleanup explicite.

---

## Récapitulatif : table de références pour les fiches de TP

| TP | Notion clé | Référence |
|---|---|---|
| TP1a | Prise en main du starter, typage des premiers composants | §2.4 |
| TP1b | Hooks personnalisés (`useCountdown`, `usePuzzles`) | §3.1, §3.5 |
| TP2 | Context (`GameSessionContext`) | §4.2, §4.3 |
| TP3 | Refs / accès DOM (auto-scroll, focus) | §5.2, §5.3 |
| TP8 (jour 3) | Promesses, `fetch` et `res.ok`, races dans un effet | §1.5 |
