import { useMutation, useQueryClient } from "@tanstack/react-query";
import { postHint } from "./rooms";

/**
 * Envoi d'un indice. Après succès, on invalide le préfixe ["rooms"] : la liste (compteur
 * d'événements de la carte) ET le détail ["rooms", roomId] (fil d'événements) sont relus.
 */
export function useSendHintMutation(roomId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (message: string) => postHint(roomId, message),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["rooms"] }),
  });
}
