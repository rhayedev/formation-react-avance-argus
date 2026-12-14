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
