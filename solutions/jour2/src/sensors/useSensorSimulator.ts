import { useEffect, type Dispatch, type SetStateAction } from "react";
import type { Room } from "../types";

const EVENT_MESSAGES = [
  "Porte ouverte",
  "Code entré sur le cadenas",
  "Capteur de pression déclenché",
  "Interrupteur actionné",
  "Tiroir secret ouvert",
];

/**
 * Simule un flux d'événements capteurs venant de plusieurs salles en simultané,
 * comme le ferait un vrai capteur physique installé dans chaque salle d'escape game.
 *
 * Toutes les 1,5s, une salle aléatoire reçoit un nouvel événement. La mise à jour est
 * immutable (nouveau tableau `rooms`), ce qui fait re-render tout ce qui observe `rooms` -
 * volontairement, pour TP4/TP5 : sans mémoization, toutes les RoomCard re-render à chaque
 * tick, même les salles qui n'ont reçu aucun événement.
 */
export function useSensorSimulator(setRooms: Dispatch<SetStateAction<Room[]>>) {
  useEffect(() => {
    const intervalId = setInterval(() => {
      setRooms((prev) => {
        if (prev.length === 0) return prev;
        const targetIndex = Math.floor(Math.random() * prev.length);
        const message =
          EVENT_MESSAGES[Math.floor(Math.random() * EVENT_MESSAGES.length)];

        // DEBRIEF TP4 : une seule salle reçoit un nouvel objet, les autres gardent leur référence.
        // C'est cette mise à jour immutable qui rend `React.memo` possible au TP5. Si on recopiait
        // toutes les salles (`{ ...room }` partout), `memo` ne servirait plus à rien.
        return prev.map((room, index) =>
          index === targetIndex
            ? {
                ...room,
                events: [
                  ...room.events,
                  { id: crypto.randomUUID(), message, timestamp: Date.now() },
                ],
              }
            : room
        );
      });
    }, 1500);

    return () => clearInterval(intervalId);
  }, [setRooms]);
}
