/**
 * Vue Statistiques, chargée à la demande (voir Console.tsx).
 *
 * TP6. Cours jour 2, §3.2 et §3.3.
 */

// DEBRIEF TP6 : c'est `recharts` qui pèse lourd, pas notre code. Il part dans le fichier de cette
// vue parce qu'elle est la seule à l'importer. Chercher ce qui pèse avant de découper.
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Room } from "../types";

interface StatsViewProps {
  rooms: Room[];
}

// DEBRIEF TP6 : `lazy` attend un export par défaut. Avec un export nommé, TypeScript refuse. Si on
// force, la boundary n'affiche que le repli et la vraie erreur est dans la console.
// Solution : `.then((m) => ({ default: m.StatsView }))`.
export default function StatsView({ rooms }: StatsViewProps) {
  const data = rooms.slice(0, 12).map((room) => ({
    name: room.name.replace(/^(Le|La) /, ""),
    evenements: room.events.length,
    resolues: room.puzzles.filter((p) => p.status === "solved").length,
  }));

  return (
    <section className="stats-view">
      <h2>Statistiques de session</h2>
      <div style={{ width: "100%", height: 320 }}>
        <ResponsiveContainer>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="evenements" name="Événements" fill="#f5a524" />
            <Bar dataKey="resolues" name="Énigmes résolues" fill="#22d3ee" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
