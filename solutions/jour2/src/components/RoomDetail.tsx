/**
 * Panneau de détail : minuteur, énigmes, événements, indices.
 *
 * TP5, palier 2, étape 5.
 * Concepts : `memo` et `useCallback` vont par deux, où placer un state qui change souvent.
 * Cours jour 2, §2.5 et §2.6. FAQ jour 2, Q15.
 */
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
  // DEBRIEF TP5 : ce state change chaque seconde, donc tout le panneau rend chaque seconde (P4).
  // (question) Y a-t-il mieux que mémoïser quatre enfants ?
  // Réponse : descendre `useCountdown` dans RoomHeader, le seul à afficher le temps, ET mettre un
  // seul `memo` sur RoomDetail. Le déplacement seul ne suffit pas : App rend à chaque tick, donc ce
  // panneau aussi. Rendus d'EventFeed en 5 s : 8 au départ, 4 sans le `memo`, 1 avec.
  // Le compromis : si la salle reçoit un événement, tout le panneau rend, pas seulement EventFeed.
  //
  // Le callback inline ne pose pas de problème : `useEffectEvent` lit toujours le dernier (jour 1).
  const secondsLeft = useCountdown(room.durationSeconds, () => {
    console.log(`Temps écoulé pour ${room.name}`);
  });
  const { puzzles, solve, progress } = usePuzzles(room.puzzles);

  // DEBRIEF TP5 : sans `useCallback`, le `memo` de HintForm ne sert à rien. Sans le `memo` de
  // HintForm, ce `useCallback` ne sert à rien non plus. Les deux vont ensemble.
  const handleHintSubmit = useCallback((message: string) => {
    console.log("Indice envoyé :", message);
  }, []);

  return (
    <section className="room-detail">
      {/* DEBRIEF TP5 : RoomHeader n'est pas mémoïsé, sa prop change chaque seconde. Un `memo`
          n'éviterait que les rendus venus du simulateur, pour un composant presque gratuit. */}
      <RoomHeader name={room.name} remainingSeconds={secondsLeft} />
      <ProgressBar value={progress} />
      <PuzzleList puzzles={puzzles} onSolve={solve} />
      <EventFeed events={room.events} />
      <HintForm onSubmit={handleHintSubmit} />
    </section>
  );
}
