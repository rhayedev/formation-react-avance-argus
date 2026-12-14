import { useGameSession } from "../context/useGameSession";
import type { Room } from "../types";
import { RoomDetail } from "./RoomDetail";
import { Sidebar } from "./Sidebar";

interface DashboardProps {
  rooms: Room[];
}

export function Dashboard({ rooms }: DashboardProps) {
  const { selectedRoomId } = useGameSession();

  return (
    <div className="console">
      <Sidebar rooms={rooms} />
      {selectedRoomId ? (
        // key : changer de salle remonte le détail (minuteur remis à zéro).
        <RoomDetail key={selectedRoomId} roomId={selectedRoomId} />
      ) : (
        <p className="console__placeholder">Sélectionnez une salle pour afficher son détail.</p>
      )}
    </div>
  );
}
