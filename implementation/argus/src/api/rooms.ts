import { queryOptions } from "@tanstack/react-query";
import type { Room } from "../types";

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
