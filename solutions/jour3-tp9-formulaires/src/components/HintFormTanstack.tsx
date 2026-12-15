import { useForm } from "@tanstack/react-form";
import { memo, useState } from "react";
import { emptyHint, formatHint, hintSchema } from "../forms/hintSchema";
import type { Puzzle } from "../types";

interface HintFormProps {
  puzzles: Puzzle[];
  onSubmit: (message: string) => Promise<unknown>;
}

/** Bonus du TP9 : le même formulaire avec TanStack Form et le même schéma zod. */
export const HintFormTanstack = memo(function HintFormTanstack({ puzzles, onSubmit }: HintFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm({
    defaultValues: emptyHint,
    // zod implémente Standard Schema : TanStack Form l'accepte directement, sans adaptateur.
    validators: { onSubmit: hintSchema },
    onSubmit: async ({ value, formApi }) => {
      setServerError(null);
      // Le validateur vérifie, mais ne transforme pas : on reparse pour obtenir le message nettoyé.
      const hint = hintSchema.parse(value);
      try {
        await onSubmit(formatHint(hint, puzzles));
        formApi.reset();
      } catch {
        setServerError("L'indice n'a pas pu être envoyé. Réessayez.");
      }
    },
  });

  const unsolved = puzzles.filter((p) => p.status !== "solved");

  return (
    <form
      className="hint-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.Field name="message">
        {(field) => (
          <>
            <div className="hint-form__row">
              <label className="visually-hidden" htmlFor="hint-message-ts">
                Indice
              </label>
              <input
                id="hint-message-ts"
                placeholder="Envoyer un indice..."
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                aria-invalid={field.state.meta.errors.length > 0 ? true : undefined}
              />
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Envoi…" : "Envoyer"}
                  </button>
                )}
              </form.Subscribe>
            </div>
            <p className="hint-form__help">
              {field.state.value.trim().length}/140
              {field.state.meta.errors.length > 0 && (
                <span role="alert"> {field.state.meta.errors[0]?.message}</span>
              )}
            </p>
          </>
        )}
      </form.Field>

      <div className="hint-form__row">
        <form.Field name="puzzleId">
          {(field) => (
            <>
              <label htmlFor="hint-puzzle-ts">Énigme</label>
              <select
                id="hint-puzzle-ts"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                aria-invalid={field.state.meta.errors.length > 0 ? true : undefined}
              >
                <option value="">Indice général</option>
                {unsolved.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </>
          )}
        </form.Field>
        <form.Field name="tone">
          {(field) => (
            <fieldset className="hint-form__tone">
              <legend className="visually-hidden">Ton de l'indice</legend>
              {(["nudge", "direct"] as const).map((tone) => (
                <label key={tone}>
                  <input
                    type="radio"
                    name={field.name}
                    checked={field.state.value === tone}
                    onChange={() => field.handleChange(tone)}
                  />{" "}
                  {tone === "nudge" ? "Coup de pouce" : "Direct"}
                </label>
              ))}
            </fieldset>
          )}
        </form.Field>
      </div>
      <form.Field name="puzzleId">
        {(field) =>
          field.state.meta.errors.length > 0 && (
            <p role="alert" className="hint-form__error">
              {field.state.meta.errors[0]?.message}
            </p>
          )
        }
      </form.Field>
      {serverError && (
        <p role="alert" className="hint-form__error">
          {serverError}
        </p>
      )}
    </form>
  );
});
