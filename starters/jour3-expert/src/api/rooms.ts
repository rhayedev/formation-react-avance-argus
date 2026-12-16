import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { GameEvent, Puzzle, Room } from "../types";

async function request<T>(input: string, init?: RequestInit): Promise<T> {
  const res = await fetch(input, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    throw new Error(`Requête échouée (${res.status})`);
  }
  return res.json() as Promise<T>;
}

/** Une seule définition de la clé et de la fonction de lecture, partagée par tous les composants. */
export const roomsQueryOptions = queryOptions({
  queryKey: ["rooms"],
  queryFn: (): Promise<Room[]> => request("/api/rooms"),
  // Remplace le simulateur de capteurs du jour 2 : on interroge le serveur toutes les 3 s.
  refetchInterval: 3000,
});

export function roomQueryOptions(roomId: string) {
  return queryOptions({
    queryKey: ["rooms", roomId],
    queryFn: (): Promise<Room> => request(`/api/rooms/${roomId}`),
    refetchInterval: 3000,
  });
}

export function useRoomsQuery() {
  return useQuery(roomsQueryOptions);
}

export function useRoomQuery(roomId: string) {
  return useQuery(roomQueryOptions(roomId));
}

export function useSendHintMutation(roomId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (message: string) =>
      request<GameEvent>(`/api/rooms/${roomId}/hints`, {
        method: "POST",
        body: JSON.stringify({ message }),
      }),
    onSuccess: () => {
      // Invalide la liste ET le détail : les deux commencent par ["rooms"].
      return queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });
}

export function useSolvePuzzleMutation(roomId: string) {
  const queryClient = useQueryClient();
  const detailKey = ["rooms", roomId];

  return useMutation({
    mutationFn: (puzzleId: string) =>
      request<Puzzle>(`/api/rooms/${roomId}/puzzles/${puzzleId}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "solved" }),
      }),
    onMutate: async (puzzleId) => {
      // Évite qu'un rafraîchissement en cours n'écrase la mise à jour optimiste.
      await queryClient.cancelQueries({ queryKey: detailKey });
      const previousRoom = queryClient.getQueryData<Room>(detailKey);

      queryClient.setQueryData<Room>(detailKey, (old) =>
        old
          ? {
              ...old,
              puzzles: old.puzzles.map((p) =>
                p.id === puzzleId ? { ...p, status: "solved" } : p,
              ),
            }
          : old,
      );

      return { previousRoom };
    },
    onError: (_error, _puzzleId, context) => {
      if (context?.previousRoom) {
        queryClient.setQueryData(detailKey, context.previousRoom);
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["rooms"] }),
  });
}
