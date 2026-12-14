import { memo } from "react";
import { useGameSession } from "../context/useGameSession";
import { estimateCompletion } from "../lib/estimateCompletion";
import type { Room } from "../types";

interface RoomCardProps {
  room: Room;
}

// TP5 : mémoïsé. Tant que la carte lit le contexte, memo ne suffit pas (voir MESURES.md).
export const RoomCard = memo(function RoomCard({ room }: RoomCardProps) {
  const { selectedRoomId, selectRoom } = useGameSession();
  const isSelected = room.id === selectedRoomId;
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
});
