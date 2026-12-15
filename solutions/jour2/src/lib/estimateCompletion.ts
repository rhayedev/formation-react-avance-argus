import type { Puzzle } from "../types";

/**
 * Estime le temps restant (en minutes) pour finir les énigmes non résolues.
 *
 * Le calcul est volontairement coûteux (boucle numérique) pour simuler un modèle
 * d'estimation réel. C'est ce qui rend l'intérêt de `useMemo` observable au TP5.
 */
export function estimateCompletion(puzzles: Puzzle[]): number {
  console.count("estimateCompletion (calcul coûteux)");

  // DEBRIEF TP4 : c'est la fonction qui domine Bottom-Up dans l'onglet Performance (problème P3).
  // Distinguer deux questions : combien de fois on rend (P1, P4), combien coûte un rendu (P3).
  let noise = 0;
  for (let i = 1; i < 60_000; i++) {
    noise += Math.sin(i) * Math.cos(i);
  }
  // `noise` reste très petit : il ne change pas le résultat, mais empêche le moteur
  // JS d'éliminer la boucle comme code mort.
  const jitter = Math.abs(noise) > 1e9 ? 1 : 0;

  const remaining = puzzles.filter((p) => p.status === "locked").length;
  return remaining * 8 + jitter;
}
