/**
 * État des énigmes d'une salle et progression.
 *
 * TP5, palier 2, étape 5. Extrait au jour 1 (TP1b), stabilisé ici.
 * Concepts : `useCallback` sans dépendance grâce à la mise à jour fonctionnelle.
 * Cours jour 2, §2.5.
 */
import { useCallback, useState } from "react";
import type { Puzzle } from "../types";

export function usePuzzles(initialPuzzles: Puzzle[]) {
  const [puzzles, setPuzzles] = useState(initialPuzzles);

  // DEBRIEF TP5 : les dépendances peuvent rester vides parce qu'on écrit `setPuzzles((prev) =>
  // ...)`. En lisant `puzzles` directement, il faudrait `[puzzles]` : `solve` changerait à chaque
  // énigme résolue. Et avec `[]` quand même, on aurait une closure périmée (jour 1, §1.3).
  const solve = useCallback((puzzleId: string) => {
    setPuzzles((prev) =>
      prev.map((p) => (p.id === puzzleId ? { ...p, status: "solved" as const } : p))
    );
  }, []);

  // DEBRIEF TP5 (question) : faut-il un `useMemo` ici ?
  // Réponse : non. Filtrer trois éléments ne coûte rien, et le résultat est un nombre : `memo`
  // le compare par valeur, il n'y a pas de référence à stabiliser.
  const progress =
    puzzles.filter((p) => p.status === "solved").length / puzzles.length;

  return { puzzles, solve, progress };
}
