import { lazy, Suspense, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import type { Room } from "../types";
import { Dashboard } from "./Dashboard";

// TP6 : vues secondaires chargées à la demande (StatsView embarque recharts).
const StatsView = lazy(() => import("../views/StatsView"));
const DebugView = lazy(() => import("../views/DebugView"));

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
      {/* Un échec de chargement reste local à la vue ; changer d'onglet (resetKeys) efface
          l'erreur, pour que la vue en échec n'empêche pas d'ouvrir les autres. */}
      <ErrorBoundary
        resetKeys={[view]}
        fallback={<p className="console__placeholder" role="alert">Impossible de charger cette vue.</p>}
      >
        <Suspense fallback={<p className="console__placeholder" role="status">Chargement de la vue...</p>}>
          {view === "stats" && <StatsView rooms={rooms} />}
          {view === "debug" && <DebugView rooms={rooms} />}
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
