import { useState } from "react";
import type { Puzzle } from "../types";

export interface UsePuzzlesResult {
  puzzles: Puzzle[];
  solve: (puzzleId: string) => void;
  /** Part des énigmes résolues, entre 0 et 1. */
  progress: number;
}

export function usePuzzles(initialPuzzles: Puzzle[]): UsePuzzlesResult {
  const [puzzles, setPuzzles] = useState(initialPuzzles);

  // TP5 palier 3 : useCallback retiré, le compiler stabilise la fonction.
  function solve(puzzleId: string) {
    setPuzzles((prev) =>
      prev.map((p) => (p.id === puzzleId ? { ...p, status: "solved" } : p)),
    );
  }

  // Le nombre d'énigmes résolues se déduit de la liste : pas de state à part,
  // donc pas de risque de désynchronisation (ex. double clic sur la même énigme).
  const solvedCount = puzzles.filter((p) => p.status === "solved").length;
  const progress = puzzles.length === 0 ? 0 : solvedCount / puzzles.length;

  return { puzzles, solve, progress };
}
