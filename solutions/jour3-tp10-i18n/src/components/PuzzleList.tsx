import { memo } from "react";
import { useTranslation } from "react-i18next";
import type { Puzzle } from "../types";

interface PuzzleListProps {
  puzzles: Puzzle[];
  onSolve: (id: string) => void;
}

export const PuzzleList = memo(function PuzzleList({ puzzles, onSolve }: PuzzleListProps) {
  const { t } = useTranslation();
  console.count("Render PuzzleList");

  return (
    <ul className="puzzle-list">
      {puzzles.map((puzzle) => (
        <li key={puzzle.id} className="puzzle-list__item">
          <span>{puzzle.label}</span>
          {puzzle.status === "solved" ? (
            <span className="puzzle-list__solved" aria-label={t("puzzle.solved")}>
              ✅
            </span>
          ) : (
            <button type="button" onClick={() => onSolve(puzzle.id)}>
              {t("puzzle.markSolved")}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
});
