import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Room } from "../types";

interface StatsViewProps {
  rooms: Room[];
}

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
