import type { GameEvent } from "../types";

interface EventFeedProps {
  events: GameEvent[];
}

export function EventFeed({ events }: EventFeedProps) {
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
    </div>
  );
}
