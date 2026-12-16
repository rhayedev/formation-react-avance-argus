import { memo, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import type { GameEvent } from "../types";

interface EventFeedProps {
  events: GameEvent[];
}

export const EventFeed = memo(function EventFeed({ events }: EventFeedProps) {
  const { t, i18n } = useTranslation();
  const feedEndRef = useRef<HTMLDivElement>(null);
  // L'heure suit la langue de l'interface (14:05:12 ou 2:05:12 PM), pas celle du navigateur.
  const timeFormat = useMemo(
    () => new Intl.DateTimeFormat(i18n.resolvedLanguage, { timeStyle: "medium" }),
    [i18n.resolvedLanguage],
  );

  console.count("Render EventFeed");

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [events.length]);

  return (
    <div className="event-feed">
      {events.length === 0 && (
        <p className="event-feed__empty">{t("feed.empty")}</p>
      )}
      {events.map((event) => (
        <div key={event.id} className="event-feed__row">
          <span className="event-feed__time">
            {timeFormat.format(event.timestamp)}
          </span>
          <span>{event.message}</span>
        </div>
      ))}
      <div ref={feedEndRef} />
    </div>
  );
});
