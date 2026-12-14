import { useIsMutating, useQuery } from "@tanstack/react-query";
import { roomMutationKey } from "../api/roomMutations";
import { roomQueryOptions } from "../api/rooms";
import { RoomPanel } from "./RoomPanel";

interface RoomDetailProps {
  roomId: string;
}

// Chargement et erreur ici ; l'affichage (et ses hooks, dont useCountdown) dans RoomPanel,
// qui reçoit une salle garantie présente : le minuteur démarre à la bonne valeur.
export function RoomDetail({ roomId }: RoomDetailProps) {
  // Pendant une écriture sur la salle, le polling est suspendu : une relecture partie avant que le
  // serveur ait enregistré la modification ramènerait l'ancien état par-dessus la valeur optimiste.
  const isWriting = useIsMutating({ mutationKey: roomMutationKey(roomId) }) > 0;
  const { data: room, isPending, isError, refetch } = useQuery({
    ...roomQueryOptions(roomId),
    refetchInterval: isWriting ? false : 3000,
  });

  if (isPending) {
    return (
      <section className="room-detail">
        <p role="status">Chargement de la salle…</p>
      </section>
    );
  }
  if (isError) {
    return (
      <section className="room-detail" role="alert">
        <p>Impossible de charger cette salle.</p>
        <button type="button" onClick={() => refetch()}>
          Réessayer
        </button>
      </section>
    );
  }
  return <RoomPanel room={room} />;
}
