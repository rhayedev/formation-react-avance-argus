import { zodResolver } from "@hookform/resolvers/zod";
import { memo, useEffect } from "react";
import { useForm, useWatch, type Control } from "react-hook-form";
import { emptyHint, formatHint, hintSchema, type HintFormValues } from "../forms/hintSchema";
import type { Puzzle } from "../types";

interface HintFormProps {
  puzzles: Puzzle[];
  /** Renvoie une promesse : le formulaire attend la réponse du serveur avant de se vider. */
  onSubmit: (message: string) => Promise<unknown>;
}

export const HintForm = memo(function HintForm({ puzzles, onSubmit }: HintFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    setFocus,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(hintSchema),
    defaultValues: emptyHint,
  });

  useEffect(() => {
    setFocus("message");
  }, [setFocus]);

  // `hint` est la valeur validée et transformée par le schéma (message sans espaces autour).
  const submit = handleSubmit(async (hint) => {
    try {
      await onSubmit(formatHint(hint, puzzles));
      reset();
      setFocus("message");
    } catch {
      setError("root.server", { message: "L'indice n'a pas pu être envoyé. Réessayez." });
    }
  });

  const unsolved = puzzles.filter((p) => p.status !== "solved");

  return (
    <form className="hint-form" onSubmit={submit} noValidate>
      <div className="hint-form__row">
        <label className="visually-hidden" htmlFor="hint-message">
          Indice
        </label>
        <input
          id="hint-message"
          placeholder="Envoyer un indice..."
          aria-invalid={errors.message ? true : undefined}
          aria-describedby="hint-message-help"
          {...register("message")}
        />
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Envoi…" : "Envoyer"}
        </button>
      </div>
      <p id="hint-message-help" className="hint-form__help">
        <CharCount control={control} />
        {errors.message && <span role="alert"> {errors.message.message}</span>}
      </p>

      <div className="hint-form__row">
        <label htmlFor="hint-puzzle">Énigme</label>
        <select
          id="hint-puzzle"
          aria-invalid={errors.puzzleId ? true : undefined}
          {...register("puzzleId")}
        >
          <option value="">Indice général</option>
          {unsolved.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
        <fieldset className="hint-form__tone">
          <legend className="visually-hidden">Ton de l'indice</legend>
          <label>
            <input type="radio" value="nudge" {...register("tone")} /> Coup de pouce
          </label>
          <label>
            <input type="radio" value="direct" {...register("tone")} /> Direct
          </label>
        </fieldset>
      </div>
      {errors.puzzleId && (
        <p role="alert" className="hint-form__error">
          {errors.puzzleId.message}
        </p>
      )}
      {errors.root?.server && (
        <p role="alert" className="hint-form__error">
          {errors.root.server.message}
        </p>
      )}
    </form>
  );
});

/**
 * Compteur isolé dans son propre composant : `useWatch` ne fait re-rendre que lui
 * à chaque frappe, pas tout le formulaire (contrairement à `watch` dans le parent).
 */
function CharCount({ control }: { control: Control<HintFormValues> }) {
  const message = useWatch({ control, name: "message" });
  const length = message.trim().length;
  return <span className={length > 140 ? "hint-form__count--over" : undefined}>{length}/140</span>;
}
