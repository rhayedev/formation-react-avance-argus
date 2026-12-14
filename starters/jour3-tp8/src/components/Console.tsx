import { lazy, Suspense, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { useGameSession } from "../context/GameSessionContext";
import type { Room } from "../types";
import { RoomDetail } from "./RoomDetail";
import { RoomList } from "./RoomList";

// Chargés à la demande : leur code (et celui de recharts) n'est téléchargé que
// lorsque l'onglet correspondant est affiché pour la première fois.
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
  const { selectedRoomId } = useGameSession();
  const [view, setView] = useState<View>("supervision");
  const selectedRoom = rooms.find((room) => room.id === selectedRoomId) ?? null;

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

      {view === "supervision" && (
        <div className="console">
          <RoomList rooms={rooms} />
          {selectedRoom ? (
            <RoomDetail key={selectedRoom.id} room={selectedRoom} />
          ) : (
            <p className="console__placeholder">
              Sélectionnez une salle pour afficher son détail.
            </p>
          )}
        </div>
      )}

      {(view === "stats" || view === "debug") && (
        <ErrorBoundary
          key={view}
          fallback={<p role="alert">Impossible de charger cette vue.</p>}
        >
          <Suspense fallback={<p>Chargement de la vue…</p>}>
            {view === "stats" ? <StatsView rooms={rooms} /> : <DebugView rooms={rooms} />}
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}
