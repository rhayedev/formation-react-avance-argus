import { createContext } from "react";

export type Theme = "dark" | "light";

export interface GameSession {
  /** Salle affichée dans le détail, null tant qu'aucune n'est choisie. */
  selectedRoomId: string | null;
  selectRoom: (roomId: string) => void;
  theme: Theme;
}

// null par défaut : l'absence de provider est détectée par useGameSession.
export const GameSessionContext = createContext<GameSession | null>(null);
