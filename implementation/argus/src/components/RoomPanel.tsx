import { useSendHintMutation, useSolvePuzzleMutation } from "../api/roomMutations";
import { useCountdown } from "../hooks/useCountdown";
import type { Room } from "../types";
import { EventFeed } from "./EventFeed";
import { HintForm } from "./HintForm";
import { ProgressBar } from "./ProgressBar";
import { PuzzleList } from "./PuzzleList";
import { RoomHeader } from "./RoomHeader";

interface RoomPanelProps {
  room: Room;
  /** Vrai quand la dernière relecture a échoué : la salle affichée vient du cache. */
  isStale?: boolean;
}

export function RoomPanel({ room, isStale = false }: RoomPanelProps) {
  const secondsLeft = useCountdown(room.durationSeconds, () => {
    console.log(`Temps écoulé pour ${room.name}`);
  });

  // La progression se calcule à partir des énigmes de la salle (donnée serveur).
  const solvedCount = room.puzzles.filter((p) => p.status === "solved").length;
  const progress = room.puzzles.length === 0 ? 0 : solvedCount / room.puzzles.length;

  // Les indices sont envoyés au serveur : ils reviennent dans room.events après invalidation.
  const sendHint = useSendHintMutation(room.id);

  // Résolution d'énigme : mise à jour optimiste du cache, retour arrière en cas d'échec.
  const solvePuzzle = useSolvePuzzleMutation(room.id);

  return (
    <section className="room-detail">
      <RoomHeader name={room.name} remainingSeconds={secondsLeft} />
      {isStale && (
        <p role="alert">
          Mise à jour de la salle impossible : les données affichées peuvent être anciennes.
        </p>
      )}
      <ProgressBar value={progress} />
      <PuzzleList puzzles={room.puzzles} onSolve={solvePuzzle.mutate} />
      {solvePuzzle.isError && (
        <p role="alert">L'énigme n'a pas pu être enregistrée : la modification a été annulée.</p>
      )}
      <EventFeed events={room.events} />
      <HintForm onSubmit={sendHint.mutate} />
      {sendHint.isError && <p role="alert">L'indice n'a pas pu être envoyé.</p>}
    </section>
  );
}
