import { memo } from "react";
import { estimateCompletion } from "../lib/estimateCompletion";
import type { Room } from "../types";

interface RoomCardProps {
  room: Room;
  isSelected: boolean;
  onSelect: (roomId: string) => void;
  /** Appelé au survol ou au focus : permet de précharger le détail avant le clic (TP8 bonus 19). */
  onPrefetch?: (roomId: string) => void;
}

// Composant pur (TP5) : ne lit plus le contexte, tout arrive en props, donc memo est efficace
// tant que `room` et `onSelect` gardent la même référence.
export const RoomCard = memo(function RoomCard({
  room,
  isSelected,
  onSelect,
  onPrefetch,
}: RoomCardProps) {
  // TP5 palier 3 : useMemo retiré, le compiler mémoïse le calcul sur room.puzzles.
  const estimatedMinutes = estimateCompletion(room.puzzles);

  // Sert à observer les re-renders dans la console avant même d'ouvrir le Profiler.
  console.count(`Render RoomCard: ${room.name}`);

  return (
    <button
      type="button"
      className={`room-card ${isSelected ? "room-card--selected" : ""}`}
      onClick={() => onSelect(room.id)}
      onMouseEnter={() => onPrefetch?.(room.id)}
      onFocus={() => onPrefetch?.(room.id)}
    >
      <h3>{room.name}</h3>
      <p>{room.puzzles.length} énigme(s)</p>
      <p>{room.events.length} événement(s)</p>
      <p>Fin estimée : {estimatedMinutes} min</p>
    </button>
  );
});
