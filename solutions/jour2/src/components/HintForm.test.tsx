/**
 * TP7, étape 1 : tester un composant comme un utilisateur.
 *
 * Concepts : requêtes par rôle, `userEvent`, `vi.fn`.
 * Cours jour 2, §4.2 à §4.4. FAQ jour 2, Q20 et Q21.
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { HintForm } from "./HintForm";

describe("HintForm", () => {
  it("envoie le message saisi puis vide le champ", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<HintForm onSubmit={onSubmit} />);

    // DEBRIEF TP7 : le bouton est trouvé par son rôle, la requête à préférer. Le champ est trouvé
    // par son placeholder parce qu'il n'a pas de label. Le test révèle un défaut d'accessibilité.
    const input = screen.getByPlaceholderText(/envoyer un indice/i);
    await user.type(input, "Regardez sous le tapis");
    // DEBRIEF TP7 : `await` sur chaque interaction. Sans lui, l'assertion s'exécute avant la fin de
    // l'événement.
    await user.click(screen.getByRole("button", { name: /envoyer/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith("Regardez sous le tapis");
    // DEBRIEF TP7 : on vérifie ce que voit l'utilisateur (le champ est vide), jamais le state. Le
    // test survit à un refactor. Preuve qu'il sert : retirer `setMessage("")` le fait échouer.
    expect(input).toHaveValue("");
  });

  it("n'envoie rien quand le message est vide ou ne contient que des espaces", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<HintForm onSubmit={onSubmit} />);

    // DEBRIEF TP7 : le cas limite oublié le plus souvent. Il couvre `if (!message.trim()) return;`.
    await user.type(screen.getByPlaceholderText(/envoyer un indice/i), "   ");
    await user.click(screen.getByRole("button", { name: /envoyer/i }));

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("donne le focus au champ au montage", () => {
    render(<HintForm onSubmit={vi.fn()} />);
    expect(screen.getByPlaceholderText(/envoyer un indice/i)).toHaveFocus();
  });
});
