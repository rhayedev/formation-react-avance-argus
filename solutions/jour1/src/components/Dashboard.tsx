import { useGameSession } from "../context/GameSessionContext";
import type { Room } from "../types";
import { RoomDetail } from "./RoomDetail";
import { Sidebar } from "./Sidebar";

interface DashboardProps {
  rooms: Room[];
}

export function Dashboard({ rooms }: DashboardProps) {
  const { selectedRoomId } = useGameSession();
  const selectedRoom = rooms.find((room) => room.id === selectedRoomId) ?? null;

  return (
    <div className="console">
      <Sidebar rooms={rooms} />
      {selectedRoom ? (
        <RoomDetail key={selectedRoom.id} room={selectedRoom} />
      ) : (
        <p className="console__placeholder">Sélectionnez une salle pour afficher son détail.</p>
      )}
    </div>
  );
}
