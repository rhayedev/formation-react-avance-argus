/**
 * Liste des salles : lit le contexte une fois, donne des props simples à chaque carte.
 *
 * TP5, palier 1, étape 3.
 * Concepts : callback stable, composant pur, clé de liste.
 * Cours jour 2, §1.3, §2.7 et §2.8.
 */
import { useGameSession } from "../context/GameSessionContext";
import type { Room } from "../types";
import { RoomCard } from "./RoomCard";

interface RoomListProps {
  rooms: Room[];
}

export function RoomList({ rooms }: RoomListProps) {
  // DEBRIEF TP5 : le contexte est lu ici, plus dans chaque carte. Sinon, changer de sélection
  // ferait rendre toutes les cartes, même avec une valeur de contexte stable.
  const { selectedRoomId, selectRoom } = useGameSession();

  return (
    <div className="room-list">
      {rooms.map((room) => (
        // DEBRIEF TP5 : RoomList n'est pas mémoïsé, et c'est normal. `rooms` change à chaque tick,
        // `memo` comparerait les props pour rien (§2.6).
        <RoomCard
          key={room.id}
          room={room}
          isSelected={selectedRoomId === room.id}
          // DEBRIEF TP5 : le piège classique est `onSelect={() => selectRoom(room.id)}`. Une
          // nouvelle fonction par carte et par rendu, donc `memo` annulé : retour à 6, 6, 6, 6, 6.
          onSelect={selectRoom}
        />
      ))}
    </div>
  );
}
