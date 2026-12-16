import { useForm } from "@tanstack/react-form";
import { hintPlanSchema, MAX_HINTS, type HintPlanValues, type PlannedHint } from "./hintPlanSchema";

export interface HintPlanFormProps {
  onSubmit: (plan: PlannedHint[]) => Promise<unknown> | void;
}

const emptyHint = (delayMinutes: number) => ({ message: "", delayMinutes });
const defaultValues: HintPlanValues = { hints: [emptyHint(5)] };

export function HintPlanForm({ onSubmit }: HintPlanFormProps) {
  const form = useForm({
    defaultValues,
    validators: { onSubmit: hintPlanSchema },
    onSubmit: async ({ value }) => {
      // Le validateur vérifie sans transformer : on reparse pour obtenir les messages nettoyés.
      await onSubmit(hintPlanSchema.parse(value).hints);
    },
  });

  return (
    <form
      className="hint-plan"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.Field name="hints" mode="array">
        {(hintsField) => (
          <>
            {hintsField.state.value.map((_, index) => (
              // Les valeurs étant contrôlées, la clé d'index reste cohérente ici.
              <fieldset key={index} className="hint-plan__row">
                <legend>Indice {index + 1}</legend>
                <form.Field name={`hints[${index}].message`}>
                  {(field) => (
                    <label>
                      Message
                      <input
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                        aria-invalid={field.state.meta.errors.length > 0 ? true : undefined}
                      />
                    </label>
                  )}
                </form.Field>
                <form.Field name={`hints[${index}].delayMinutes`}>
                  {(field) => (
                    <label>
                      Délai (min)
                      <input
                        type="number"
                        value={Number.isNaN(field.state.value) ? "" : field.state.value}
                        onChange={(e) => field.handleChange(e.target.valueAsNumber)}
                        onBlur={field.handleBlur}
                        aria-invalid={field.state.meta.errors.length > 0 ? true : undefined}
                      />
                    </label>
                  )}
                </form.Field>
                <button
                  type="button"
                  onClick={() => hintsField.removeValue(index)}
                  disabled={hintsField.state.value.length === 1}
                >
                  Retirer
                </button>
                <form.Subscribe
                  selector={(state) =>
                    state.fieldMeta[`hints[${index}].message`]?.errors[0]?.message ??
                    state.fieldMeta[`hints[${index}].delayMinutes`]?.errors[0]?.message
                  }
                >
                  {(message) => message && <p role="alert">{message}</p>}
                </form.Subscribe>
              </fieldset>
            ))}
            <button
              type="button"
              onClick={() => hintsField.pushValue(emptyHint(5 * (hintsField.state.value.length + 1)))}
              disabled={hintsField.state.value.length >= MAX_HINTS}
            >
              Ajouter un indice
            </button>
          </>
        )}
      </form.Field>
      <button type="submit">Programmer</button>
    </form>
  );
}
