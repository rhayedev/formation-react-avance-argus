import { useCallback } from "react";
import { useCountdown } from "../hooks/useCountdown";
import { usePuzzles } from "../hooks/usePuzzles";
import type { Room } from "../types";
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

  const handleHintSubmit = useCallback((message: string) => {
    console.log("Indice envoyé :", message);
  }, []);

  return (
    <section className="room-detail">
      <RoomHeader name={room.name} remainingSeconds={secondsLeft} />
      <ProgressBar value={progress} />
      <PuzzleList puzzles={puzzles} onSolve={solve} />
      <EventFeed events={room.events} />
      <HintForm onSubmit={handleHintSubmit} />
    </section>
  );
}
