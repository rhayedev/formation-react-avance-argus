import { createContext, useContext, useState, type ReactNode } from "react";

interface GameSession {
  selectedRoomId: string | null;
  selectRoom: (id: string) => void;
  theme: "dark" | "light";
}

const GameSessionContext = createContext<GameSession | null>(null);

export function GameSessionProvider({ children }: { children: ReactNode }) {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  const value: GameSession = {
    selectedRoomId,
    selectRoom: setSelectedRoomId,
    theme: "dark",
  };

  return <GameSessionContext value={value}>{children}</GameSessionContext>;
}

export function useGameSession() {
  const ctx = useContext(GameSessionContext);
  if (!ctx) {
    throw new Error("useGameSession doit être utilisé sous GameSessionProvider");
  }
  return ctx;
}
