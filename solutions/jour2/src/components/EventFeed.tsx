/**
 * Fil d'événements de la salle, avec défilement automatique (TP3).
 *
 * TP5, palier 2, étape 5. Cours jour 2, §2.3.
 */
import { memo, useEffect, useRef } from "react";
import type { GameEvent } from "../types";

interface EventFeedProps {
  events: GameEvent[];
}

export const EventFeed = memo(function EventFeed({ events }: EventFeedProps) {
  const feedEndRef = useRef<HTMLDivElement>(null);

  // DEBRIEF TP5 : le compteur ne reste pas forcément à 1. Il monte quand la salle ouverte reçoit un
  // événement, et c'est le but : supprimer les rendus inutiles, pas tous les rendus.
  console.count("Render EventFeed");

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [events.length]);

  return (
    <div className="event-feed">
      {events.length === 0 && (
        <p className="event-feed__empty">Aucun événement pour l'instant.</p>
      )}
      {events.map((event) => (
        <div key={event.id} className="event-feed__row">
          <span className="event-feed__time">
            {new Date(event.timestamp).toLocaleTimeString()}
          </span>
          <span>{event.message}</span>
        </div>
      ))}
      <div ref={feedEndRef} />
    </div>
  );
});
