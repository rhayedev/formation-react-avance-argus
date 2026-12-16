/**
 * Défi formulaires : programmer une série d'indices (1 à 3), chacun avec un délai.
 *
 * Avec react-hook-form (useFieldArray) ou TanStack Form (form.Field en mode "array"),
 * au choix. Les tests de HintPlanForm.test.tsx décrivent le comportement attendu :
 * npm run test:defis -- forms
 */

export interface PlannedHint {
  message: string;
  delayMinutes: number;
}

export interface HintPlanFormProps {
  onSubmit: (plan: PlannedHint[]) => Promise<unknown> | void;
}

export function HintPlanForm({ onSubmit }: HintPlanFormProps) {
  void onSubmit;
  return <p>À vous de jouer : voir HintPlanForm.test.tsx.</p>;
}
