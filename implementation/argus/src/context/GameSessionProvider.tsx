import { useState } from "react";
import { GameSessionContext, type GameSession, type Theme } from "./gameSessionContext";

interface GameSessionProviderProps {
  children?: React.ReactNode;
  theme?: Theme;
}

export function GameSessionProvider({ children, theme = "dark" }: GameSessionProviderProps) {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  // TP5 palier 3 : plus de useMemo manuel, le React Compiler mémoïse cette value.
  const value: GameSession = { selectedRoomId, selectRoom: setSelectedRoomId, theme };

  return <GameSessionContext value={value}>{children}</GameSessionContext>;
}
