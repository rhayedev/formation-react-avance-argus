import { useQueryClient } from "@tanstack/react-query";
import { roomQueryOptions } from "../api/rooms";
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
  const queryClient = useQueryClient();

  // Bonus 19 : précharge le détail au survol. prefetchQuery respecte staleTime (pas de requête si
  // la donnée en cache est fraîche) et ne lève jamais. queryClient est stable : le compiler garde
  // la même fonction d'un rendu à l'autre, le memo des cartes tient.
  function prefetchRoom(roomId: string) {
    void queryClient.prefetchQuery(roomQueryOptions(roomId));
  }

  return (
    <div className="room-list">
      {rooms.map((room) => (
        <RoomCard
          key={room.id}
          room={room}
          isSelected={room.id === selectedRoomId}
          onSelect={selectRoom}
          onPrefetch={prefetchRoom}
        />
      ))}
    </div>
  );
}
