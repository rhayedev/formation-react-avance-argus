import { useGameSession } from "../context/useGameSession";
import type { Room } from "../types";
import { RoomCard } from "./RoomCard";

interface RoomListProps {
  rooms: Room[];
}

export function RoomList({ rooms }: RoomListProps) {
  // Lu une seule fois ici : chaque carte reçoit des props simples (isSelected, onSelect).
  // selectRoom est stable (setter de useState), ce qui préserve le memo des cartes.
  const { selectedRoomId, selectRoom } = useGameSession();

  return (
    <div className="room-list">
      {rooms.map((room) => (
        <RoomCard
          key={room.id}
          room={room}
          isSelected={room.id === selectedRoomId}
          onSelect={selectRoom}
        />
      ))}
    </div>
  );
}
