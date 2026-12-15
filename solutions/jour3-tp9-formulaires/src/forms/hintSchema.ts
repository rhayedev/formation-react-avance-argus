import { z } from "zod";
import type { Puzzle } from "../types";

/** Règles de l'indice : une seule source de vérité, partagée par le formulaire et les tests. */
export const hintSchema = z
  .object({
    message: z
      .string()
      .trim()
      .min(5, "L'indice doit faire au moins 5 caractères.")
      .max(140, "L'indice ne doit pas dépasser 140 caractères."),
    // Chaîne vide : indice général, qui ne vise aucune énigme.
    puzzleId: z.string(),
    tone: z.enum(["nudge", "direct"]),
  })
  .refine((hint) => hint.tone !== "direct" || hint.puzzleId !== "", {
    path: ["puzzleId"],
    message: "Un indice direct doit viser une énigme.",
  });

/** Ce que contient le formulaire (avant validation). */
export type HintFormValues = z.input<typeof hintSchema>;
/** Ce que produit la validation (message nettoyé de ses espaces). */
export type Hint = z.output<typeof hintSchema>;

export const emptyHint: HintFormValues = { message: "", puzzleId: "", tone: "nudge" };

/** Construit le texte envoyé à l'API : « [Direct · Ouvrir le coffre] Regardez sous le tapis ». */
export function formatHint(hint: Hint, puzzles: Puzzle[]): string {
  const label = puzzles.find((p) => p.id === hint.puzzleId)?.label;
  const tags = [hint.tone === "direct" ? "Direct" : null, label ?? null].filter(Boolean);
  return tags.length > 0 ? `[${tags.join(" · ")}] ${hint.message}` : hint.message;
}
