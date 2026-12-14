import { memo, useEffect, useRef } from "react";
import type { GameEvent } from "../types";

interface EventFeedProps {
  events: GameEvent[];
}

export const EventFeed = memo(function EventFeed({ events }: EventFeedProps) {
  const endRef = useRef<HTMLDivElement>(null);

  console.count("Render EventFeed");

  // À chaque nouvel événement (et au montage), on amène la sentinelle en vue.
  // block "nearest" : défile seulement le conteneur du fil, sans faire sauter la page
  // (le défaut "start" alignerait la sentinelle en haut de la fenêtre).
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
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
      <div ref={endRef} aria-hidden="true" />
    </div>
  );
});
