# Formation React Avancé : Jour 1
## Corrections TP

Document réservé au formateur. Solutions complètes, pas à pas, avec erreurs fréquentes à surveiller et repères de timing. Les solutions ont été exécutées sur le starter `argus-starter-jour1-tp1` : `argus-solution-jour1-formateur.zip` contient l'état final après les TP1a, TP1b, TP2 et TP3 (types, lint et build passent, comportement vérifié dans le navigateur).

---

## Préparation avant le jour 1

- [ ] Le starter se lance : `npm install && npm run dev`, cliquer sur *Le Tombeau Maudit* affiche le minuteur à 45:00 qui décompte.
- [ ] `npm run type-check` affiche **5 erreurs** `implicitly has an 'any' type` (dans `RoomHeader.tsx` et `HintForm.tsx`). C'est voulu : les stagiaires savent qu'ils ont fini le TP1a quand le type-check et le build passent.
- [ ] Au départ, `npm run build` échoue pour la même raison. Prévenir les stagiaires pour qu'ils ne cherchent pas de problème d'installation.

**Défauts volontaires du starter** (à connaître pour guider sans donner la solution) :

| Fichier | Défaut | TP |
|---|---|---|
| `RoomHeader.tsx`, `HintForm.tsx` | props et événements sans type | TP1a |
| `RoomDetail.tsx` | minuteur écrit en dur dans un `useEffect` ; `puzzles` et `solvedCount` sont deux states séparés, dont le second est une valeur **dérivée** du premier | TP1b |
| `Dashboard`, `Sidebar`, `RoomList`, `RoomCard` | `selectedRoomId` et `onSelectRoom` transitent par `Sidebar` et `RoomList` qui n'en ont pas besoin | TP2 |
| `EventFeed.tsx`, `HintForm.tsx` | pas de défilement automatique, pas de focus au montage | TP3 |

Le starter contient la clé `key={selectedRoom.id}` sur `RoomDetail` : changer de salle réinitialise donc le minuteur et les énigmes. Sans elle, l'état de la salle précédente serait conservé.

---

## TP1a : Prise en main du starter et typage

**Timing.** 45 min prévues. Le tour du starter (5-10 min) est généralement rapide ; le typage de `HintForm.tsx` prend souvent plus de temps que `RoomHeader.tsx` à cause du handler d'événement.

### Solution : `RoomHeader.tsx`

```tsx
interface RoomHeaderProps {
  name: string;
  remainingSeconds: number;
}

export function RoomHeader({ name, remainingSeconds }: RoomHeaderProps) {
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  return (
    <header className="room-header">
      <h2>{name}</h2>
      <span className="room-header__timer">
        {minutes}:{seconds.toString().padStart(2, "0")}
      </span>
    </header>
  );
}
```

### Solution : `HintForm.tsx`

```tsx
interface HintFormProps {
  onSubmit: (message: string) => void;
}

export function HintForm({ onSubmit }: HintFormProps) {
  const [message, setMessage] = useState("");

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setMessage(e.target.value);
  }

  function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!message.trim()) return;
    onSubmit(message);
    setMessage("");
  }

  return (
    <form className="hint-form" onSubmit={handleSubmit}>
      <input value={message} onChange={handleChange} placeholder="Envoyer un indice..." />
      <button type="submit">Envoyer</button>
    </form>
  );
}
```

**Point à connaître : `React.SubmitEvent`.** Avec `@types/react` 19.2 (version installée par le lockfile du starter), `React.FormEvent` est marqué **déprécié** : l'éditeur le barre. Le type à utiliser pour un `onSubmit` de formulaire est `React.SubmitEvent<HTMLFormElement>`. Un stagiaire qui écrit `FormEvent` par réflexe (ou copié d'un tutoriel ou d'une réponse d'IA) obtient donc un texte barré, sans erreur de compilation : bon prétexte pour rappeler qu'un avertissement de dépréciation se lit. La garde `if (!message.trim()) return;` vient du starter : elle doit rester (sans elle, on peut envoyer un indice vide).

### Erreurs fréquentes à surveiller

- Utiliser `React.FC<HintFormProps>` par réflexe (habitude d'un projet précédent) : l'occasion de rappeler §2.4 de la fiche de cours plutôt que de simplement corriger.
- Oublier `e.preventDefault()` dans `handleSubmit` : la page se recharge visuellement, symptôme facile à repérer en live.
- Typer `handleChange` avec `React.FormEvent` au lieu de `React.ChangeEvent<HTMLInputElement>` : erreur de compilation sur `e.target.value`, bon prétexte pour rappeler la distinction entre les deux types d'événements. Même réflexe pour `handleSubmit` : `React.FormEvent` est déprécié, utiliser `React.SubmitEvent<HTMLFormElement>`.
- Recopier la solution en supprimant la garde `if (!message.trim()) return;` du starter : régression fonctionnelle (envoi d'indices vides), à repérer à la relecture.

---

## TP1b : Extraction de hooks personnalisés

**Timing.** 55 min prévues. L'extraction de `useCountdown` va généralement plus vite que celle de `usePuzzles` si le groupe a bien assimilé l'exemple de la fiche de cours (§3.5), ne pas hésiter à y renvoyer directement plutôt que de réexpliquer depuis zéro.

### Solution : `useCountdown`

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

Solution identique à l'exemple de la fiche de cours §3.5, attendu, puisque c'est exactement l'exemple que la théorie a préparé pour ce TP.

### Solution : `usePuzzles`

```tsx
interface Puzzle {
  id: string;
  label: string;
  status: "locked" | "solved";
}

function usePuzzles(initialPuzzles: Puzzle[]) {
  const [puzzles, setPuzzles] = useState(initialPuzzles);

  function solve(puzzleId: string) {
    setPuzzles((prev) =>
      prev.map((p) => (p.id === puzzleId ? { ...p, status: "solved" } : p))
    );
  }

  // Garde : une salle sans énigme donnerait 0 / 0 = NaN.
  const progress =
    puzzles.length === 0
      ? 0
      : puzzles.filter((p) => p.status === "solved").length / puzzles.length;

  return { puzzles, solve, progress };
}
```

### Solution : `RoomDetail.tsx` (après refactor)

```tsx
export function RoomDetail({ room }: RoomDetailProps) {
  const secondsLeft = useCountdown(room.durationSeconds, () => {
    console.log(`Temps écoulé pour ${room.name}`);
  });
  const { puzzles, solve, progress } = usePuzzles(room.puzzles);
  const [events, setEvents] = useState(room.events);

  function handleHintSubmit(message: string) {
    setEvents((prev) => [
      ...prev,
      { id: crypto.randomUUID(), message: `Indice : ${message}`, timestamp: Date.now() },
    ]);
  }

  return (
    <section className="room-detail">
      <RoomHeader name={room.name} remainingSeconds={secondsLeft} />
      <ProgressBar value={progress} />
      <PuzzleList puzzles={puzzles} onSolve={solve} />
      <EventFeed events={events} />
      <HintForm onSubmit={handleHintSubmit} />
    </section>
  );
}
```

**Le state `solvedCount` disparaît.** Dans le starter, `solvedCount` est un second state, mis à jour à la main dans `solve`. C'est une valeur dérivée de `puzzles` : le garder crée deux sources de vérité qui peuvent diverger (par exemple si une énigme est résolue autrement que par `solve`). Dans `usePuzzles`, la progression est **calculée** à chaque rendu. C'est le bon moment pour relier au cours : ne pas stocker ce qui peut se calculer.

### Erreurs fréquentes à surveiller

- Oublier le cleanup (`clearTimeout`) dans `useCountdown` : le minuteur continue de tourner en arrière-plan après changement de salle, symptôme visible en observant plusieurs `console.log` qui s'accumulent si on ajoute un log de debug dans l'effet.
- Muter directement `puzzles` dans `solve` (`puzzles[i].status = "solved"`) au lieu de `.map(...)` : ne déclenche pas de re-render puisque la référence du tableau ne change pas (bon moment pour relier à jour 1 §1.2 sur la comparaison par référence).
- Mettre `onExpire` directement dans le tableau de dépendances de l'effet plutôt que d'utiliser `useEffectEvent` : fonctionne, mais redéclenche l'effet à chaque rendu du parent si `onExpire` n'est pas lui-même stabilisé, l'occasion de vérifier que le groupe comprend pourquoi, pas seulement de corriger.

---

## TP2 : Contexte de session

**Timing.** 1h00 prévue. La création du contexte et du provider va vite ; le temps se joue surtout sur le remplacement effectif du prop drilling dans tous les composants concernés.

### Solution

```tsx
interface GameSession {
  selectedRoomId: string | null;
  selectRoom: (id: string) => void;
  theme: "dark" | "light";
}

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

`App.tsx` enveloppe l'arbre avec `GameSessionProvider`. Dans le starter, voici ce qui change :

| Composant | Avant (props) | Après |
|---|---|---|
| `App` | possède `useState(selectedRoomId)` | ne porte plus de state de session, rend `<GameSessionProvider>` |
| `Dashboard` | reçoit `selectedRoomId` et `onSelectRoom`, les transmet à `Sidebar` | appelle `useGameSession()` pour retrouver la salle sélectionnée, ne transmet plus rien |
| `Sidebar`, `RoomList` | transmettent `selectedRoomId` et `onSelectRoom` | ne reçoivent plus que `rooms` |
| `RoomCard` | reçoit `isSelected` et `onSelect` | appelle `useGameSession()` et calcule `isSelected` |

### Erreurs fréquentes à surveiller

- Recréer l'objet `value` sans s'en inquiéter : à ce stade du jour 1, ce n'est pas encore un problème pratique (la mémoization n'est vue qu'au jour 2), mais si un stagiaire pose la question de lui-même, c'est l'occasion de faire le lien en avance avec jour 2 §2 plutôt que d'esquiver.
- Utiliser encore `<GameSessionContext.Provider value={value}>` par habitude : fonctionne, mais l'occasion de rappeler la syntaxe React 19 vue en fiche de cours §4.2.
- Oublier la vérification `if (!ctx) throw ...` dans `useGameSession` : le composant plante avec une erreur peu explicite ("Cannot read properties of null") si jamais utilisé hors provider, au lieu d'un message clair.

---

## TP3 : Références et accès DOM

**Timing.** 55 min prévues, généralement le TP le plus rapide de la journée une fois le principe compris, bon TP pour terminer en avance et enchaîner sur l'atelier libre / code reviews croisées.

### Solution : `EventFeed.tsx`

```tsx
function EventFeed({ events }: { events: GameEvent[] }) {
  const feedEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // block: "nearest" limite le défilement au conteneur : sans lui, la page entière peut défiler.
    feedEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [events.length]);

  return (
    <div className="event-feed">
      {events.length === 0 && (
        <p className="event-feed__empty">Aucun événement pour l'instant.</p>
      )}
      {events.map((event) => (
        <div key={event.id} className="event-feed__row">
          <span className="event-feed__time">
            {new Date(event.timestamp).toLocaleTimeString()}
          </span>
          <span>{event.message}</span>
        </div>
      ))}
      <div ref={feedEndRef} />
    </div>
  );
}
```

### Solution : `HintForm.tsx` (complément du TP1a)

```tsx
function HintForm({ onSubmit }: HintFormProps) {
  const [message, setMessage] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // ... reste identique à la solution TP1a, avec ref={inputRef} sur l'input
}
```

### Erreurs fréquentes à surveiller

- Dépendance `[events]` au lieu de `[events.length]` sur l'effet de scroll : fonctionne dans la majorité des cas mais redéclenche l'effet à chaque nouvelle référence de tableau, même sans changement de longueur (par exemple si `events` est recréé par un parent), l'occasion de relier à jour 1 §1.2.
- Oublier que `scrollIntoView` doit être appelé sur l'élément sentinelle (`feedEndRef`), pas sur le conteneur de la liste lui-même : un stagiaire qui met la ref sur le `<div className="event-feed">` obtient un scroll vers le haut de la liste, pas vers le bas.
- Mettre le focus dans un gestionnaire de clic plutôt que dans un `useEffect` au montage : ne se déclenche qu'au clic. Il n'y a pas de panneau à ouvrir dans le starter : `HintForm` est monté en même temps que `RoomDetail`, donc le focus au montage (`useEffect` avec `[]`) se produit à la sélection d'une salle.
