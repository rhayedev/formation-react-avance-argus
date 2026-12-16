import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { hintPlanSchema, MAX_HINTS, type PlannedHint } from "./hintPlanSchema";

export interface HintPlanFormProps {
  onSubmit: (plan: PlannedHint[]) => Promise<unknown> | void;
}

const emptyHint = (delayMinutes: number) => ({ message: "", delayMinutes });

export function HintPlanForm({ onSubmit }: HintPlanFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(hintPlanSchema),
    defaultValues: { hints: [emptyHint(5)] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "hints" });

  const submit = handleSubmit(async ({ hints }) => {
    await onSubmit(hints);
  });

  return (
    <form className="hint-plan" noValidate onSubmit={submit}>
      {fields.map((field, index) => {
        const error = errors.hints?.[index];
        const message = error?.message?.message ?? error?.delayMinutes?.message;
        return (
          // field.id, comme le demande la documentation : la clé suit la ligne, pas sa position.
          <fieldset key={field.id} className="hint-plan__row">
            <legend>Indice {index + 1}</legend>
            <label>
              Message
              <input
                {...register(`hints.${index}.message`)}
                aria-invalid={error?.message ? true : undefined}
              />
            </label>
            <label>
              Délai (min)
              <input
                type="number"
                {...register(`hints.${index}.delayMinutes`, { valueAsNumber: true })}
                aria-invalid={error?.delayMinutes ? true : undefined}
              />
            </label>
            <button type="button" onClick={() => remove(index)} disabled={fields.length === 1}>
              Retirer
            </button>
            {message && <p role="alert">{message}</p>}
          </fieldset>
        );
      })}
      <button
        type="button"
        onClick={() => append(emptyHint(5 * (fields.length + 1)))}
        disabled={fields.length >= MAX_HINTS}
      >
        Ajouter un indice
      </button>
      <button type="submit">Programmer</button>
    </form>
  );
}
