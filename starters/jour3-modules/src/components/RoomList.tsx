import { useGameSession } from "../context/GameSessionContext";
import type { Room } from "../types";
import { RoomCard } from "./RoomCard";

interface RoomListProps {
  rooms: Room[];
}

export function RoomList({ rooms }: RoomListProps) {
  const { selectedRoomId, selectRoom } = useGameSession();

  return (
    <div className="room-list">
      {rooms.map((room) => (
        <RoomCard
          key={room.id}
          room={room}
          isSelected={selectedRoomId === room.id}
          onSelect={selectRoom}
        />
      ))}
    </div>
  );
}
