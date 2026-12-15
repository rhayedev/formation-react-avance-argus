import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Puzzle } from "../types";
import { HintForm } from "./HintForm";

const puzzles: Puzzle[] = [
  { id: "coffre", label: "Ouvrir le coffre", status: "locked" },
  { id: "morse", label: "Décoder le morse", status: "solved" },
];

function setup(onSubmit = vi.fn().mockResolvedValue(undefined)) {
  const user = userEvent.setup();
  render(<HintForm puzzles={puzzles} onSubmit={onSubmit} />);
  const input = screen.getByRole("textbox", { name: "Indice" });
  const send = screen.getByRole("button", { name: /envoyer/i });
  return { user, onSubmit, input, send };
}

describe("HintForm (react-hook-form + zod)", () => {
  it("envoie le message nettoyé, puis vide le champ", async () => {
    const { user, onSubmit, input, send } = setup();

    await user.type(input, "  Regardez sous le tapis  ");
    await user.click(send);

    await waitFor(() => expect(input).toHaveValue(""));
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith("Regardez sous le tapis");
  });

  it("refuse un message trop court et affiche l'erreur", async () => {
    const { user, onSubmit, input, send } = setup();

    await user.type(input, "abc");
    await user.click(send);

    expect(await screen.findByText("L'indice doit faire au moins 5 caractères.")).toBeInTheDocument();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("exige une énigme pour un indice direct (règle entre deux champs)", async () => {
    const { user, onSubmit, input, send } = setup();

    await user.type(input, "Le code est 1234");
    await user.click(screen.getByRole("radio", { name: "Direct" }));
    await user.click(send);

    expect(await screen.findByText("Un indice direct doit viser une énigme.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    await user.selectOptions(screen.getByRole("combobox", { name: "Énigme" }), "coffre");
    await user.click(send);

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledExactlyOnceWith("[Direct · Ouvrir le coffre] Le code est 1234"),
    );
  });

  it("ne propose que les énigmes non résolues", () => {
    setup();
    const select = screen.getByRole("combobox", { name: "Énigme" });
    expect(select).toHaveTextContent("Ouvrir le coffre");
    expect(select).not.toHaveTextContent("Décoder le morse");
  });

  it("désactive le bouton pendant l'envoi", async () => {
    let resolve!: () => void;
    const pending = new Promise<void>((r) => {
      resolve = r;
    });
    const { user, input, send } = setup(vi.fn().mockReturnValue(pending));

    await user.type(input, "Regardez sous le tapis");
    await user.click(send);

    expect(await screen.findByRole("button", { name: "Envoi…" })).toBeDisabled();
    resolve();
    expect(await screen.findByRole("button", { name: "Envoyer" })).toBeEnabled();
  });

  it("affiche l'erreur du serveur et garde le texte saisi", async () => {
    const { user, input, send } = setup(vi.fn().mockRejectedValue(new Error("500")));

    await user.type(input, "Regardez sous le tapis");
    await user.click(send);

    expect(await screen.findByText("L'indice n'a pas pu être envoyé. Réessayez.")).toBeInTheDocument();
    expect(input).toHaveValue("Regardez sous le tapis");
  });

  it("donne le focus au champ au montage", async () => {
    const { input } = setup();
    // setFocus de react-hook-form passe par un setTimeout : il faut attendre.
    await waitFor(() => expect(input).toHaveFocus());
  });
});
