import { useCallback, useState } from "react";
import type { Puzzle } from "../types";

export function usePuzzles(initialPuzzles: Puzzle[]) {
  const [puzzles, setPuzzles] = useState(initialPuzzles);

  const solve = useCallback((puzzleId: string) => {
    setPuzzles((prev) =>
      prev.map((p) => (p.id === puzzleId ? { ...p, status: "solved" as const } : p)),
    );
  }, []);

  const progress =
    puzzles.length === 0
      ? 0
      : puzzles.filter((p) => p.status === "solved").length / puzzles.length;

  return { puzzles, solve, progress };
}
