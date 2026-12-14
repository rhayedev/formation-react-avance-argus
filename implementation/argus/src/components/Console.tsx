import { useState } from "react";
import type { Room } from "../types";
import DebugView from "../views/DebugView";
import StatsView from "../views/StatsView";
import { Dashboard } from "./Dashboard";

interface ConsoleProps {
  rooms: Room[];
}

type View = "supervision" | "stats" | "debug";

const VIEW_LABELS: Record<View, string> = {
  supervision: "Supervision",
  stats: "Statistiques",
  debug: "Debug capteurs",
};

export function Console({ rooms }: ConsoleProps) {
  const [view, setView] = useState<View>("supervision");

  return (
    <div>
      <div role="tablist" aria-label="Vues de la console" className="tabs">
        {(Object.keys(VIEW_LABELS) as View[]).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={view === key}
            className={`tabs__tab ${view === key ? "tabs__tab--active" : ""}`}
            onClick={() => setView(key)}
          >
            {VIEW_LABELS[key]}
          </button>
        ))}
      </div>

      {view === "supervision" && <Dashboard rooms={rooms} />}
      {view === "stats" && <StatsView rooms={rooms} />}
      {view === "debug" && <DebugView rooms={rooms} />}
    </div>
  );
}
