import type { Room } from "../types";
import { mockRooms } from "./mockRooms";

/**
 * Retourne `count` salles. Au-delà des 5 salles de démo, les salles sont dupliquées
 * avec un identifiant et un nom distincts. Permet d'amplifier le problème de
 * performance du TP4 : ouvrir l'application avec `?rooms=60` dans l'URL.
 */
export function generateRooms(count: number): Room[] {
  if (count <= mockRooms.length) return mockRooms.slice(0, count);

  return Array.from({ length: count }, (_, index) => {
    const base = mockRooms[index % mockRooms.length];
    if (index < mockRooms.length) return base;
    return {
      ...base,
      id: `${base.id}-${index}`,
      name: `${base.name} #${index + 1}`,
    };
  });
}

/** Lit le paramètre `?rooms=N` de l'URL (5 par défaut, 200 au maximum). */
export function roomCountFromUrl(search: string = window.location.search): number {
  const raw = Number(new URLSearchParams(search).get("rooms"));
  if (!Number.isFinite(raw) || raw < 1) return mockRooms.length;
  return Math.min(Math.floor(raw), 200);
}
