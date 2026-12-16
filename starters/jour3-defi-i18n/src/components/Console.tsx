import { lazy, Suspense, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { useTranslation } from "react-i18next";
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

const VIEWS: View[] = ["supervision", "stats", "debug"];

export function Console({ rooms }: ConsoleProps) {
  const { t } = useTranslation();
  const { selectedRoomId } = useGameSession();
  const [view, setView] = useState<View>("supervision");

  return (
    <div>
      <div role="tablist" aria-label={t("console.tabsLabel")} className="tabs">
        {VIEWS.map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={view === key}
            className={`tabs__tab ${view === key ? "tabs__tab--active" : ""}`}
            onClick={() => setView(key)}
          >
            {t(`console.tabs.${key}`)}
          </button>
        ))}
      </div>

      {view === "supervision" && (
        <div className="console">
          <RoomList rooms={rooms} />
          {selectedRoomId ? (
            <RoomDetail key={selectedRoomId} roomId={selectedRoomId} />
          ) : (
            <p className="console__placeholder">
              {t("console.placeholder")}
            </p>
          )}
        </div>
      )}

      {(view === "stats" || view === "debug") && (
        <ErrorBoundary
          key={view}
          fallback={<p role="alert">{t("console.viewError")}</p>}
        >
          <Suspense fallback={<p>{t("console.viewLoading")}</p>}>
            {view === "stats" ? <StatsView rooms={rooms} /> : <DebugView rooms={rooms} />}
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}
