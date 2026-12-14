import type { Room } from "../types";
import { RoomList } from "./RoomList";

interface SidebarProps {
  rooms: Room[];
}

export function Sidebar({ rooms }: SidebarProps) {
  return (
    <aside className="sidebar">
      <RoomList rooms={rooms} />
    </aside>
  );
}
