import type { Room } from "../types";
import { RoomList } from "./RoomList";

interface SidebarProps {
  rooms: Room[];
  selectedRoomId: string | null;
  onSelectRoom: (id: string) => void;
}

// Ce composant ne sert qu'à transmettre les props à RoomList : c'est du prop drilling.
export function Sidebar({ rooms, selectedRoomId, onSelectRoom }: SidebarProps) {
  return (
    <aside className="sidebar">
      <RoomList rooms={rooms} selectedRoomId={selectedRoomId} onSelectRoom={onSelectRoom} />
    </aside>
  );
}
