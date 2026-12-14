import { memo } from "react";
import type { Puzzle } from "../types";

interface PuzzleListProps {
  puzzles: Puzzle[];
  onSolve: (id: string) => void;
}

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
