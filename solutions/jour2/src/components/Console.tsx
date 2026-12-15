/**
 * Onglets de la console : Supervision, Statistiques, Debug capteurs.
 *
 * TP6. Les deux dernières vues sont chargées à la demande.
 * Concepts : `lazy`, `Suspense`, Error Boundary, `key` pour remettre un composant à zéro.
 * Cours jour 2, §3.2 à §3.4. FAQ jour 2, Q17 à Q19.
 */
import { lazy, Suspense, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { useGameSession } from "../context/GameSessionContext";
import type { Room } from "../types";
import { RoomDetail } from "./RoomDetail";
import { RoomList } from "./RoomList";

// DEBRIEF TP6 : `lazy` se déclare au niveau du module, jamais dans le composant. Sinon, chaque
// rendu crée un nouveau `lazy` à résoudre : la vue est masquée et le fallback clignote à chaque
// tick.
//
// DEBRIEF TP6 : un seul `import StatsView from ...` oublié ailleurs annule le découpage. Le build
// le signale (INEFFECTIVE_DYNAMIC_IMPORT) et le fichier principal remonte au-dessus de 600 kB.
//
// DEBRIEF TP6 : build de production, fichier principal de 617 à 202 kB, StatsView 417 kB à part.
//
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
            // DEBRIEF TP4 : la `key` change avec la salle, donc React démonte l'ancien panneau et
            // en monte un neuf. Sans elle, le minuteur et les énigmes de la salle précédente
            // resteraient.
            <RoomDetail key={selectedRoom.id} room={selectedRoom} />
          ) : (
            <p className="console__placeholder">
              Sélectionnez une salle pour afficher son détail.
            </p>
          )}
        </div>
      )}

      {(view === "stats" || view === "debug") && (
        // DEBRIEF TP6 : la boundary est à l'extérieur de Suspense. Suspense gère l'attente, pas
        // l'échec : l'erreur remonte à la boundary la plus proche au-dessus du composant `lazy`. À
        // l'intérieur de Suspense, elle marcherait aussi. Ce qui ne marche pas : aucune boundary
        // au-dessus.
        <ErrorBoundary
          // DEBRIEF TP6 : sans cette `key`, une erreur sur Statistiques resterait affichée sur
          // Debug. Limite à connaître : `lazy` garde l'échec en cache. Revenir sur l'onglet en
          // panne affiche encore l'erreur, même réseau rétabli, jusqu'au rechargement de la page.
          key={view}
          fallback={<p role="alert">Impossible de charger cette vue.</p>}
        >
          {/* DEBRIEF TP6 (question) : le fallback s'affiche-t-il à chaque clic sur l'onglet ?
              Réponse : non, au premier seulement. Ensuite, le module est déjà en mémoire. */}
          <Suspense fallback={<p>Chargement de la vue…</p>}>
            {view === "stats" ? <StatsView rooms={rooms} /> : <DebugView rooms={rooms} />}
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}
