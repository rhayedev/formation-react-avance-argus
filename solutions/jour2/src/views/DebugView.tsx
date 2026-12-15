/**
 * Vue Debug capteurs, chargée à la demande (voir Console.tsx).
 *
 * TP6. Cours jour 2, §3.3.
 */
import type { Room } from "../types";

interface DebugViewProps {
  rooms: Room[];
}

// DEBRIEF TP6 (question) : cette vue pèse 0,8 kB. Fallait-il la découper ?
// Réponse : pour la taille, non. Une requête et un fallback pour si peu ne se justifient pas dans
// un vrai projet. Elle est là pour pratiquer avec une deuxième vue.
export default function DebugView({ rooms }: DebugViewProps) {
  const rows = rooms
    .flatMap((room) => room.events.map((event) => ({ room: room.name, ...event })))
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 30);

  return (
    <section className="debug-view">
      <h2>Debug capteurs</h2>
      {rows.length === 0 ? (
        <p>Aucun événement capteur pour l'instant.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Heure</th>
              <th>Salle</th>
              <th>Événement</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{new Date(row.timestamp).toLocaleTimeString()}</td>
                <td>{row.room}</td>
                <td>{row.message}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
