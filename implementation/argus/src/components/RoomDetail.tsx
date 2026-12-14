import { useCallback, useMemo, useState } from "react";
import { useCountdown } from "../hooks/useCountdown";
import { usePuzzles } from "../hooks/usePuzzles";
import type { GameEvent, Room } from "../types";
import { EventFeed } from "./EventFeed";
import { HintForm } from "./HintForm";
import { ProgressBar } from "./ProgressBar";
import { PuzzleList } from "./PuzzleList";
import { RoomHeader } from "./RoomHeader";

interface RoomDetailProps {
  room: Room;
}

export function RoomDetail({ room }: RoomDetailProps) {
  const secondsLeft = useCountdown(room.durationSeconds, () => {
    console.log(`Temps écoulé pour ${room.name}`);
  });
  const { puzzles, solve, progress } = usePuzzles(room.puzzles);
  // Les événements capteurs arrivent en direct par room.events (simulateur) ;
  // les indices envoyés depuis le poste restent locaux à la salle ouverte.
  const [hints, setHints] = useState<GameEvent[]>([]);
  // Tableau et callback stables entre deux secondes du minuteur (EventFeed et HintForm sont memo).
  const events = useMemo(
    () => [...room.events, ...hints].sort((a, b) => a.timestamp - b.timestamp),
    [room.events, hints],
  );

  const handleHintSubmit = useCallback((message: string) => {
    setHints((prev) => [
      ...prev,
      { id: crypto.randomUUID(), message: `Indice : ${message}`, timestamp: Date.now() },
    ]);
  }, []);

  return (
    <section className="room-detail">
      <RoomHeader name={room.name} remainingSeconds={secondsLeft} />
      <ProgressBar value={progress} />
      <PuzzleList puzzles={puzzles} onSolve={solve} />
      <EventFeed events={events} />
      <HintForm onSubmit={handleHintSubmit} />
    </section>
  );
}
