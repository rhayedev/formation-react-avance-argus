/**
 * Carte d'une salle dans la liste.
 *
 * TP5, palier 1 (étapes 1 et 3) et palier 2 (étape 4).
 * Concepts : `React.memo`, composant pur, `useMemo` et le choix de sa dépendance.
 * Cours jour 2, §2.3, §2.4 et §2.6. FAQ jour 2, Q13 et Q16.
 */
import { memo, useMemo } from "react";
import { estimateCompletion } from "../lib/estimateCompletion";
import type { Room } from "../types";

interface RoomCardProps {
  room: Room;
  // DEBRIEF TP5 : un booléen, pas `selectedRoomId`. Avec l'identifiant, la prop changerait pour
  // toutes les cartes à chaque clic. Avec le booléen, seules deux cartes rendent.
  isSelected: boolean;
  onSelect: (id: string) => void;
}

// DEBRIEF TP5 : `memo` compare chaque prop par référence, sans regarder à l'intérieur.
// Il ne sert que si TOUTES les props sont stables : une seule instable suffit à l'annuler.
// Il reste utile avec le React Compiler, qui ne pose pas cette frontière dans un `.map()` (§2.1).
export const RoomCard = memo(function RoomCard({ room, isSelected, onSelect }: RoomCardProps) {
  // DEBRIEF TP5 (question) : pourquoi `[room.puzzles]` et pas `[room]` ?
  // Réponse : un événement capteur crée un nouvel objet `room`, mais garde le même `puzzles`.
  // Avec `[room]`, le calcul serait refait à chaque événement reçu.
  const estimatedMinutes = useMemo(
    () => estimateCompletion(room.puzzles),
    [room.puzzles],
  );

  // Sert à observer les re-renders dans la console avant même d'ouvrir le Profiler.
  //
  // DEBRIEF TP5 : en 8 s, 5 salles, build de production : 30 rendus de cartes avant, 10 après.
  // `estimateCompletion` passe de 30 appels à 5. En `npm run dev`, StrictMode double les compteurs.
  console.count(`Render RoomCard: ${room.name}`);

  return (
    <button
      type="button"
      className={`room-card ${isSelected ? "room-card--selected" : ""}`}
      // DEBRIEF TP5 : ici la fonction inline ne gêne pas. `button` est un élément natif, il n'y a
      // pas de `memo` à protéger. On stabilise ce qui traverse une frontière `memo`, pas le reste.
      onClick={() => onSelect(room.id)}
    >
      <h3>{room.name}</h3>
      <p>{room.puzzles.length} énigme(s)</p>
      <p>{room.events.length} événement(s)</p>
      <p>Fin estimée : {estimatedMinutes} min</p>
    </button>
  );
});
