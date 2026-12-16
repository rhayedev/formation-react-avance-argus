import { memo, useMemo } from "react";
import { estimateCompletion } from "../lib/estimateCompletion";
import type { Room } from "../types";

interface RoomCardProps {
  room: Room;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export const RoomCard = memo(function RoomCard({ room, isSelected, onSelect }: RoomCardProps) {
  const estimatedMinutes = useMemo(
    () => estimateCompletion(room.puzzles),
    [room.puzzles],
  );

  // Sert à observer les re-renders dans la console avant même d'ouvrir le Profiler.
  console.count(`Render RoomCard: ${room.name}`);

  return (
    <button
      type="button"
      className={`room-card ${isSelected ? "room-card--selected" : ""}`}
      onClick={() => onSelect(room.id)}
    >
      <h3>{room.name}</h3>
      <p>{room.puzzles.length} énigme(s)</p>
      <p>{room.events.length} événement(s)</p>
      <p>Fin estimée : {estimatedMinutes} min</p>
    </button>
  );
});
