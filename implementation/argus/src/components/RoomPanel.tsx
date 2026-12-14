import { useState } from "react";
import { useCountdown } from "../hooks/useCountdown";
import type { GameEvent, Room } from "../types";
import { EventFeed } from "./EventFeed";
import { HintForm } from "./HintForm";
import { ProgressBar } from "./ProgressBar";
import { PuzzleList } from "./PuzzleList";
import { RoomHeader } from "./RoomHeader";

interface RoomPanelProps {
  room: Room;
}

export function RoomPanel({ room }: RoomPanelProps) {
  const secondsLeft = useCountdown(room.durationSeconds, () => {
    console.log(`Temps écoulé pour ${room.name}`);
  });

  // La progression se calcule à partir des énigmes de la salle (donnée serveur).
  const solvedCount = room.puzzles.filter((p) => p.status === "solved").length;
  const progress = room.puzzles.length === 0 ? 0 : solvedCount / room.puzzles.length;

  // Indices encore locaux à cette étape : envoyés au serveur à l'étape 4.
  const [hints, setHints] = useState<GameEvent[]>([]);
  const events = [...room.events, ...hints].sort((a, b) => a.timestamp - b.timestamp);

  function handleHintSubmit(message: string) {
    setHints((prev) => [
      ...prev,
      { id: crypto.randomUUID(), message: `Indice : ${message}`, timestamp: Date.now() },
    ]);
  }

  // Résolution d'énigme : branchée sur l'API à l'étape 5.
  function handleSolve(puzzleId: string) {
    console.warn(`Résolution de ${puzzleId} pas encore branchée sur l'API (étape 5).`);
  }

  return (
    <section className="room-detail">
      <RoomHeader name={room.name} remainingSeconds={secondsLeft} />
      <ProgressBar value={progress} />
      <PuzzleList puzzles={room.puzzles} onSolve={handleSolve} />
      <EventFeed events={events} />
      <HintForm onSubmit={handleHintSubmit} />
    </section>
  );
}
