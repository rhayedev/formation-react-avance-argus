import { useEffect, useMemo, useState } from "react";
import { estimateCompletion } from "../../lib/estimateCompletion";
import type { Room } from "../../types";

interface RoomInsightsProps {
  room: Room;
}

/** Corrigé du défi hooks : chaque donnée a le hook (ou l'absence de hook) qui lui convient. */
export function RoomInsights({ room }: RoomInsightsProps) {
  // 3. On lit la prop : une copie dans un state ne la suivrait plus.
  const roomName = room.name;

  // 1. Une valeur calculable se calcule pendant le rendu : pas de state, pas d'effet.
  const solvedCount = room.puzzles.filter((p) => p.status === "solved").length;

  // 2. Un effet légitime (synchroniser le titre de l'onglet), avec toutes ses dépendances.
  useEffect(() => {
    document.title = `${room.name} · Argus`;
  }, [room.name]);

  // 5. On mémoïse le résultat, pas la fonction qu'on appelle pendant le rendu.
  const estimatedMinutes = useMemo(() => estimateCompletion(room.puzzles), [room.puzzles]);

  // 4. L'écran doit suivre : useState, pas useRef.
  const [sentCount, setSentCount] = useState(0);

  return (
    <section aria-label="Analyse de la salle">
      <h2>{roomName}</h2>
      <p>
        Énigmes résolues : {solvedCount}/{room.puzzles.length}
      </p>
      <p>Fin estimée : {estimatedMinutes} min</p>
      <p>Indices rapides envoyés : {sentCount}</p>
      <button type="button" onClick={() => setSentCount((n) => n + 1)}>
        Envoyer un indice rapide
      </button>
    </section>
  );
}
