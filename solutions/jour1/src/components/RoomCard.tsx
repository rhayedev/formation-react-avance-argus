import { useGameSession } from "../context/GameSessionContext";
import type { Room } from "../types";

interface RoomCardProps {
  room: Room;
}

export function RoomCard({ room }: RoomCardProps) {
  const { selectedRoomId, selectRoom } = useGameSession();
  const isSelected = selectedRoomId === room.id;

  return (
    <button
      type="button"
      className={`room-card ${isSelected ? "room-card--selected" : ""}`}
      onClick={() => selectRoom(room.id)}
    >
      <h3>{room.name}</h3>
      <p>{room.puzzles.length} énigme(s)</p>
      <p>{room.events.length} événement(s)</p>
    </button>
  );
}
