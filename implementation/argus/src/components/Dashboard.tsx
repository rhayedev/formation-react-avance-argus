import type { Room } from "../types";
import { RoomDetail } from "./RoomDetail";
import { Sidebar } from "./Sidebar";

interface DashboardProps {
  rooms: Room[];
  selectedRoomId: string | null;
  onSelectRoom: (id: string) => void;
}

export function Dashboard({ rooms, selectedRoomId, onSelectRoom }: DashboardProps) {
  const selectedRoom = rooms.find((room) => room.id === selectedRoomId) ?? null;

  return (
    <div className="console">
      <Sidebar rooms={rooms} selectedRoomId={selectedRoomId} onSelectRoom={onSelectRoom} />
      {selectedRoom ? (
        <RoomDetail key={selectedRoom.id} room={selectedRoom} />
      ) : (
        <p className="console__placeholder">Sélectionnez une salle pour afficher son détail.</p>
      )}
    </div>
  );
}
