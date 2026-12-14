import { memo, useMemo } from "react";
import { estimateCompletion } from "../lib/estimateCompletion";
import type { Room } from "../types";

interface RoomCardProps {
  room: Room;
  isSelected: boolean;
  onSelect: (roomId: string) => void;
}

// Composant pur (TP5) : ne lit plus le contexte, tout arrive en props, donc memo est efficace
// tant que `room` et `onSelect` gardent la même référence.
export const RoomCard = memo(function RoomCard({ room, isSelected, onSelect }: RoomCardProps) {
  // Dépendance : room.puzzles, pas room. Le simulateur recrée `room` à chaque événement
  // mais garde la même référence de `puzzles` : le calcul n'est refait que si les énigmes changent.
  const estimatedMinutes = useMemo(() => estimateCompletion(room.puzzles), [room.puzzles]);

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
