import { useContext } from "react";
import { GameSessionContext, type GameSession } from "./gameSessionContext";

export function useGameSession(): GameSession {
  const session = useContext(GameSessionContext);
  if (!session) {
    throw new Error("useGameSession doit être utilisé sous <GameSessionProvider>.");
  }
  return session;
}
