/**
 * Liste des énigmes du panneau de détail.
 *
 * TP5, palier 2, étape 5. Cours jour 2, §2.3 et §2.5.
 */
import { memo } from "react";
import type { Puzzle } from "../types";

interface PuzzleListProps {
  puzzles: Puzzle[];
  onSolve: (id: string) => void;
}

// DEBRIEF TP5 : ce `memo` tient parce que `puzzles` garde sa référence et que `solve` est stable
// (voir usePuzzles). Salle ouverte pendant 5 s : le compteur passe de 9 à 1.
export const PuzzleList = memo(function PuzzleList({ puzzles, onSolve }: PuzzleListProps) {
  console.count("Render PuzzleList");

  return (
    <ul className="puzzle-list">
      {puzzles.map((puzzle) => (
        <li key={puzzle.id} className="puzzle-list__item">
          <span>{puzzle.label}</span>
          {puzzle.status === "solved" ? (
            <span className="puzzle-list__solved" aria-label="Résolue">
              ✅
            </span>
          ) : (
            <button type="button" onClick={() => onSolve(puzzle.id)}>
              Marquer résolue
            </button>
          )}
        </li>
      ))}
    </ul>
  );
});
