import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Room } from "../types";
import { patchPuzzleStatus, postHint, roomQueryOptions } from "./rooms";

/** Clé commune aux écritures d'une salle : RoomDetail suspend son polling tant qu'il y en a une. */
export function roomMutationKey(roomId: string) {
  return ["rooms", roomId, "write"] as const;
}

/**
 * Envoi d'un indice. Après succès, on invalide le préfixe ["rooms"] : la liste (compteur
 * d'événements de la carte) ET le détail ["rooms", roomId] (fil d'événements) sont relus.
 */
export function useSendHintMutation(roomId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: roomMutationKey(roomId),
    mutationFn: (message: string) => postHint(roomId, message),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["rooms"] }),
  });
}

/**
 * Résolution d'une énigme avec mise à jour optimiste : le cache du détail est modifié tout de
 * suite, restauré si le serveur refuse, puis resynchronisé dans tous les cas.
 */
export function useSolvePuzzleMutation(roomId: string) {
  const queryClient = useQueryClient();
  const { queryKey } = roomQueryOptions(roomId);

  return useMutation({
    mutationKey: roomMutationKey(roomId),
    mutationFn: (puzzleId: string) => patchPuzzleStatus(roomId, puzzleId, "solved"),
    onMutate: async (puzzleId) => {
      // Une relecture en cours écraserait la valeur optimiste en arrivant.
      await queryClient.cancelQueries({ queryKey });
      const previousRoom = queryClient.getQueryData<Room>(queryKey);
      queryClient.setQueryData<Room>(queryKey, (old) =>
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
        queryClient.setQueryData(queryKey, context.previousRoom);
      }
    },
    // Succès ou échec : on relit la liste (progression des cartes) et le détail.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["rooms"] }),
  });
}
