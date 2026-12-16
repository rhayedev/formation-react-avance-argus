import { useCallback, useEffect, useRef, useState } from "react";
import { estimateCompletion } from "../../lib/estimateCompletion";
import type { Room } from "../../types";

interface RoomInsightsProps {
  room: Room;
}

/**
 * Défi hooks : ce composant s'affiche correctement au premier coup d'œil,
 * mais il contient cinq hooks mal choisis. Chacun est révélé par un test de
 * RoomInsights.test.tsx. Corrigez-les un par un, jusqu'au vert.
 */
export function RoomInsights({ room }: RoomInsightsProps) {
  const [roomName] = useState(room.name);

  const [solvedCount, setSolvedCount] = useState(0);
  useEffect(() => {
    setSolvedCount(room.puzzles.filter((p) => p.status === "solved").length);
  }, [room.puzzles]);

  useEffect(() => {
    document.title = `${room.name} · Argus`;
  }, []);

  const estimate = useCallback((puzzles: Room["puzzles"]) => estimateCompletion(puzzles), []);

  const sentRef = useRef(0);

  return (
    <section aria-label="Analyse de la salle">
      <h2>{roomName}</h2>
      <p>
        Énigmes résolues : {solvedCount}/{room.puzzles.length}
      </p>
      <p>Fin estimée : {estimate(room.puzzles)} min</p>
      <p>Indices rapides envoyés : {sentRef.current}</p>
      <button type="button" onClick={() => (sentRef.current += 1)}>
        Envoyer un indice rapide
      </button>
    </section>
  );
}
