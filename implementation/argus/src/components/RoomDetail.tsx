import { useEffect, useState } from "react";
import type { Room } from "../types";
import { EventFeed } from "./EventFeed";
import { HintForm } from "./HintForm";
import { ProgressBar } from "./ProgressBar";
import { PuzzleList } from "./PuzzleList";
import { RoomHeader } from "./RoomHeader";

interface RoomDetailProps {
  room: Room;
}

// Ce composant mélange la logique du minuteur, celle des énigmes et celle des événements.
// Il fonctionne, mais rien n'est réutilisable ni testable séparément : à refactorer (TP1b).
export function RoomDetail({ room }: RoomDetailProps) {
  const [secondsLeft, setSecondsLeft] = useState(room.durationSeconds);
  const [puzzles, setPuzzles] = useState(room.puzzles);
  const [solvedCount, setSolvedCount] = useState(0);
  const [events, setEvents] = useState(room.events);

  useEffect(() => {
    if (secondsLeft <= 0) {
      console.log(`Temps écoulé pour ${room.name}`);
      return;
    }
    const id = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(id);
  }, [secondsLeft, room.name]);

  function solve(puzzleId: string) {
    setPuzzles((prev) =>
      prev.map((p) => (p.id === puzzleId ? { ...p, status: "solved" as const } : p)),
    );
    setSolvedCount((count) => count + 1);
  }

  function handleHintSubmit(message: string) {
    setEvents((prev) => [
      ...prev,
      { id: crypto.randomUUID(), message: `Indice : ${message}`, timestamp: Date.now() },
    ]);
  }

  const progress = puzzles.length === 0 ? 0 : solvedCount / puzzles.length;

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
