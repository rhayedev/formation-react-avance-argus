# Fiche - Context : createContext, Provider et useContext

**En une phrase** : un contexte permet de publier une valeur à un endroit de l'arbre et de la lire dans n'importe quel descendant, sans la faire passer par les props.

## Définitions

- **`createContext(valeurParDefaut)`** : crée le contexte.
- **Provider** : composant qui fournit la valeur à tous ses descendants. En React 19, le contexte lui-même se rend comme provider : `<MonContexte value={...}>`.
- **`useContext(MonContexte)`** : lit la valeur fournie par le provider le plus proche au-dessus dans l'arbre.
- **Consommateur** : tout composant qui appelle `useContext`.

## Le montage en trois pièces

```tsx
type GameSession = {
  selectedRoomId: string | null;
  selectRoom: (id: string) => void;
  theme: "dark" | "light";
};

// 1. le contexte (null = "pas de provider au-dessus")
const GameSessionContext = createContext<GameSession | null>(null);

// 2. le provider, qui détient le state
function GameSessionProvider({ children }: { children: React.ReactNode }) {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  const value: GameSession = {
    selectedRoomId,
    selectRoom: setSelectedRoomId,
    theme: "dark",
  };

  return <GameSessionContext value={value}>{children}</GameSessionContext>;
}

// 3. le hook d'accès, qui vérifie la présence du provider
function useGameSession() {
  const ctx = useContext(GameSessionContext);
  if (!ctx) throw new Error("useGameSession doit être utilisé sous GameSessionProvider");
  return ctx;
}
```

Usage :

```tsx
<GameSessionProvider>
  <Dashboard />
</GameSessionProvider>

// dans n'importe quel descendant
const { selectedRoomId, selectRoom } = useGameSession();
```

## Pourquoi le hook avec vérification

Sans lui, un composant utilisé hors du provider recevrait `null` et planterait plus loin, avec un message obscur (`Cannot read properties of null`). Le hook transforme cette erreur silencieuse en **erreur explicite, au bon endroit**. C'est aussi ce qui évite de répéter `if (!ctx)` dans chaque consommateur et de retourner un type `GameSession | null` partout.

## Le piège classique

**Oublier d'envelopper l'arbre dans le provider**, ou le placer trop bas : les composants situés en dehors lisent la valeur par défaut (ici `null`). Placez le provider au-dessus de **tous** les consommateurs, généralement à la racine (`main.tsx` ou `App.tsx`).

## Questions fréquentes

**`<Ctx.Provider value>` ou `<Ctx value>` ?** Les deux fonctionnent en React 19. L'ancienne forme est annoncée comme vouée à disparaître : écrivez la nouvelle dans du code neuf et sachez reconnaître l'ancienne.

**Un contexte, est-ce du state global ?** C'est un **canal de diffusion**, pas un outil de gestion d'état. Le state vit dans le provider (`useState` ou `useReducer`), le contexte ne fait que le distribuer.

**Plusieurs providers imbriqués ?** C'est normal, on en empile un par préoccupation (session, thème...).

## À retenir

- `createContext` + Provider + `useContext` : publier à un endroit, lire partout en dessous
- Le state vit dans le provider, le contexte le diffuse
- Toujours exposer un hook (`useGameSession`) qui vérifie la présence du provider
- React 19 : `<Ctx value={...}>` remplace `<Ctx.Provider value={...}>`
