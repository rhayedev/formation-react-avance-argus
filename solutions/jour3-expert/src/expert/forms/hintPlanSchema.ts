import { z } from "zod";

export const MAX_HINTS = 3;

const plannedHintSchema = z.object({
  message: z
    .string()
    .trim()
    .min(5, "L'indice doit faire au moins 5 caractères.")
    .max(140, "L'indice ne doit pas dépasser 140 caractères."),
  // Un champ number vide donne NaN : z.number() le refuse avec ce message.
  delayMinutes: z
    .number({ error: "Indiquez un délai en minutes." })
    .int("Un nombre entier de minutes.")
    .min(1, "Au moins 1 minute.")
    .max(60, "60 minutes au plus."),
});

export const hintPlanSchema = z.object({
  hints: z
    .array(plannedHintSchema)
    .min(1)
    .max(MAX_HINTS)
    // Une règle entre les lignes : l'erreur est rangée sous la ligne fautive grâce au path.
    .superRefine((hints, ctx) => {
      hints.forEach((hint, i) => {
        const previous = hints[i - 1];
        if (previous && hint.delayMinutes <= previous.delayMinutes) {
          ctx.addIssue({
            code: "custom",
            path: [i, "delayMinutes"],
            message: "Chaque délai doit dépasser celui de l'indice précédent.",
          });
        }
      });
    }),
});

export type HintPlanValues = z.input<typeof hintPlanSchema>;
export type PlannedHint = z.output<typeof plannedHintSchema>;
