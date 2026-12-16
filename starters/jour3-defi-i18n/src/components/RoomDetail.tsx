import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useRoomQuery, useSendHintMutation, useSolvePuzzleMutation } from "../api/rooms";
import { useCountdown } from "../hooks/useCountdown";
import type { Room } from "../types";
import { EventFeed } from "./EventFeed";
import { HintForm } from "./HintForm";
import { ProgressBar } from "./ProgressBar";
import { PuzzleList } from "./PuzzleList";
import { RoomHeader } from "./RoomHeader";

interface RoomDetailProps {
  roomId: string;
}

/** Charge la salle puis délègue l'affichage : les hooks de RoomPanel ne s'exécutent qu'une fois la donnée présente. */
export function RoomDetail({ roomId }: RoomDetailProps) {
  const { t } = useTranslation();
  const { data: room, isError } = useRoomQuery(roomId);

  // Tester l'absence de donnée, pas l'erreur : après un rafraîchissement raté,
  // isError est vrai mais la dernière donnée reste affichable.
  if (!room) {
    return isError ? (
      <p role="alert">{t("room.loadError")}</p>
    ) : (
      <p role="status">{t("room.loading")}</p>
    );
  }

  return <RoomPanel room={room} />;
}

function RoomPanel({ room }: { room: Room }) {
  const { t } = useTranslation();
  const sendHint = useSendHintMutation(room.id);
  const solvePuzzle = useSolvePuzzleMutation(room.id);
  const secondsLeft = useCountdown(room.durationSeconds);

  const { mutate: sendHintMutate } = sendHint;
  const handleHintSubmit = useCallback(
    (message: string) => sendHintMutate(message),
    [sendHintMutate],
  );
  const { mutate: solvePuzzleMutate } = solvePuzzle;
  const handleSolve = useCallback(
    (puzzleId: string) => solvePuzzleMutate(puzzleId),
    [solvePuzzleMutate],
  );

  const solved = room.puzzles.filter((p) => p.status === "solved").length;
  const progress = room.puzzles.length === 0 ? 0 : solved / room.puzzles.length;

  return (
    <section className="room-detail">
      <RoomHeader name={room.name} remainingSeconds={secondsLeft} />
      <ProgressBar value={progress} />
      {solvePuzzle.isError && (
        <p role="alert">{t("room.solveError")}</p>
      )}
      <PuzzleList puzzles={room.puzzles} onSolve={handleSolve} />
      <EventFeed events={room.events} />
      {sendHint.isError && <p role="alert">{t("room.hintError")}</p>}
      <HintForm onSubmit={handleHintSubmit} />
    </section>
  );
}
