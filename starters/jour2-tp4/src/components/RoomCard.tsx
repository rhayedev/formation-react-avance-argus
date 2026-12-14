import { useGameSession } from "../context/GameSessionContext";
import { estimateCompletion } from "../lib/estimateCompletion";
import type { Room } from "../types";

interface RoomCardProps {
  room: Room;
}

// Non mémoïsé volontairement : c'est le point de départ du TP4 (profiling) et du TP5
// (application de React.memo / useMemo / useCallback). Ne pas "corriger" ce composant
// avant le TP5.
export function RoomCard({ room }: RoomCardProps) {
  const { selectedRoomId, selectRoom } = useGameSession();
  const isSelected = selectedRoomId === room.id;
  const estimatedMinutes = estimateCompletion(room.puzzles);

  // Sert à observer les re-renders dans la console avant même d'ouvrir le Profiler.
  console.count(`Render RoomCard: ${room.name}`);

  return (
    <button
      type="button"
      className={`room-card ${isSelected ? "room-card--selected" : ""}`}
      onClick={() => selectRoom(room.id)}
    >
      <h3>{room.name}</h3>
      <p>{room.puzzles.length} énigme(s)</p>
      <p>{room.events.length} événement(s)</p>
      <p>Fin estimée : {estimatedMinutes} min</p>
    </button>
  );
}
