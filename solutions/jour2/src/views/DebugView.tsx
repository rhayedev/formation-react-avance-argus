import type { Room } from "../types";

interface DebugViewProps {
  rooms: Room[];
}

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
