import { queryOptions } from "@tanstack/react-query";
import type { GameEvent, Puzzle, Room } from "../types";

/**
 * fetch ne rejette que sur une panne réseau : une réponse 404 ou 500 est un « succès » pour lui.
 * On lève donc l'erreur nous-mêmes, sinon TanStack Query ne verrait jamais l'échec.
 */
async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    throw new Error(`Requête ${init?.method ?? "GET"} ${url} échouée (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export function fetchRooms(): Promise<Room[]> {
  return request<Room[]>("/api/rooms");
}

/**
 * Définition unique de la requête « liste des salles » (clé + fonction + rafraîchissement),
 * réutilisable par useQuery, prefetchQuery, getQueryData... sans dupliquer la clé.
 * Le serveur ajoute des événements en continu : on relit la liste toutes les 3 s.
 */
export const roomsQueryOptions = queryOptions({
  queryKey: ["rooms"],
  queryFn: fetchRooms,
  refetchInterval: 3000,
});

export function fetchRoom(roomId: string): Promise<Room> {
  return request<Room>(`/api/rooms/${encodeURIComponent(roomId)}`);
}

/**
 * Détail d'une salle. La clé commence par "rooms" : invalider ["rooms"] invalide aussi les détails.
 * Rafraîchi comme la liste, pour que le fil d'événements suive les capteurs.
 * staleTime (bonus 18) : une donnée de moins d'une période de polling est jugée fraîche ; revenir
 * sur une salle vue il y a moins de 3 s ne la recharge pas (par défaut, 0 : rechargée à chaque retour).
 */
export function roomQueryOptions(roomId: string) {
  return queryOptions({
    queryKey: ["rooms", roomId],
    queryFn: () => fetchRoom(roomId),
    refetchInterval: 3000,
    staleTime: 3000,
  });
}

export function postHint(roomId: string, message: string): Promise<GameEvent> {
  return request<GameEvent>(`/api/rooms/${encodeURIComponent(roomId)}/hints`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
}

export function patchPuzzleStatus(
  roomId: string,
  puzzleId: string,
  status: Puzzle["status"],
): Promise<Puzzle> {
  return request<Puzzle>(
    `/api/rooms/${encodeURIComponent(roomId)}/puzzles/${encodeURIComponent(puzzleId)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    },
  );
}
