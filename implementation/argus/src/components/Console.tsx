import { lazy, Suspense, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import type { Room } from "../types";
import { Dashboard } from "./Dashboard";

type View = "supervision" | "stats" | "debug";

// TP6 : vues secondaires chargées à la demande (StatsView embarque recharts).
// Les fonctions d'import sont gardées à part pour pouvoir précharger (bonus) : le navigateur
// met le module en cache, lazy le trouve déjà chargé au clic.
const loadStatsView = () => import("../views/StatsView");
const loadDebugView = () => import("../views/DebugView");
const StatsView = lazy(loadStatsView);
const DebugView = lazy(loadDebugView);

const PRELOAD: Partial<Record<View, () => Promise<unknown>>> = {
  stats: loadStatsView,
  debug: loadDebugView,
};

interface ConsoleProps {
  rooms: Room[];
}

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
            // Bonus TP6 : survol ou focus clavier lancent le téléchargement avant le clic.
            // En cas d'échec ici, on se tait : lazy refera la requête au clic et l'ErrorBoundary
            // affichera l'erreur.
            onMouseEnter={() => PRELOAD[key]?.().catch(() => {})}
            onFocus={() => PRELOAD[key]?.().catch(() => {})}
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
