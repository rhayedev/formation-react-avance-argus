/**
 * Contexte de session : la salle sélectionnée et le thème.
 *
 * TP5, palier 1, étape 2. C'est le piège central de la matinée.
 * Concepts : référence stable, `useMemo` sur la valeur d'un Provider.
 * Cours jour 2, §2.8. FAQ jour 2, Q14.
 */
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

  // DEBRIEF TP5 : ce `useCallback` n'est pas indispensable ici. `setSelectedRoomId` est déjà
  // stable, on pourrait le mettre directement dans `value`. Il le devient dès que la fonction fait
  // autre chose qu'appeler le setter.
  const selectRoom = useCallback((id: string) => setSelectedRoomId(id), []);

  // Sans useMemo, `value` est un nouvel objet à chaque rendu du Provider : tous les
  // consommateurs re-render, même quand aucune valeur n'a réellement changé.
  // DEBRIEF TP5 (question) : j'ai mis `memo` sur RoomCard et les compteurs n'ont pas bougé.
  // Pourquoi ?
  // Réponse : la carte lisait le contexte, et `value={{ ... }}` était un nouvel objet à chaque
  // tick. `memo` protège d'un changement de props, jamais d'un changement de contexte.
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
