import { useMemo, useState } from "react";
import { GameSessionContext, type GameSession, type Theme } from "./gameSessionContext";

interface GameSessionProviderProps {
  children?: React.ReactNode;
  theme?: Theme;
}

export function GameSessionProvider({ children, theme = "dark" }: GameSessionProviderProps) {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  // value stable tant que la sélection et le thème ne changent pas : sans useMemo, chaque rendu
  // d'App (un par tick du simulateur) faisait rendre tous les consommateurs (TP4).
  // setSelectedRoomId est déjà stable (setter de useState) : pas besoin de useCallback.
  const value = useMemo<GameSession>(
    () => ({ selectedRoomId, selectRoom: setSelectedRoomId, theme }),
    [selectedRoomId, theme],
  );

  return <GameSessionContext value={value}>{children}</GameSessionContext>;
}
