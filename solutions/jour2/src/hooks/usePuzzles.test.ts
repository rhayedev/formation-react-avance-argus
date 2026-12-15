/**
 * TP7, exercice supplémentaire (hors fiche) : tester un hook sans timer.
 *
 * Cours jour 2, §4.5.
 */
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Puzzle } from "../types";
import { usePuzzles } from "./usePuzzles";

const initial: Puzzle[] = [
  { id: "a", label: "Énigme A", status: "locked" },
  { id: "b", label: "Énigme B", status: "locked" },
];

describe("usePuzzles", () => {
  it("démarre à 0 % de progression", () => {
    const { result } = renderHook(() => usePuzzles(initial));
    expect(result.current.progress).toBe(0);
  });

  it("met à jour la progression quand une énigme est résolue", () => {
    const { result } = renderHook(() => usePuzzles(initial));

    act(() => {
      result.current.solve("a");
    });

    expect(result.current.progress).toBe(0.5);
    expect(result.current.puzzles.find((p) => p.id === "a")?.status).toBe("solved");
    // DEBRIEF TP7 : vérifier aussi ce qui ne doit PAS changer. Sans cette ligne, un `solve` qui
    // résoudrait tout ne serait repéré que par la progression.
    expect(result.current.puzzles.find((p) => p.id === "b")?.status).toBe("locked");
  });
});
