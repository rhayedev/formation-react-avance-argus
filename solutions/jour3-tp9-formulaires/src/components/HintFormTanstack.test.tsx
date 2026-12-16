import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Puzzle } from "../types";
import { HintFormTanstack } from "./HintFormTanstack";

const puzzles: Puzzle[] = [{ id: "coffre", label: "Ouvrir le coffre", status: "locked" }];

describe("HintFormTanstack (même comportement, autre bibliothèque)", () => {
  it("envoie le message nettoyé, puis vide le champ", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<HintFormTanstack puzzles={puzzles} onSubmit={onSubmit} />);
    const input = screen.getByRole("textbox", { name: "Indice" });

    await user.type(input, "  Regardez sous le tapis  ");
    await user.click(screen.getByRole("button", { name: "Envoyer" }));

    await waitFor(() => expect(input).toHaveValue(""));
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith("Regardez sous le tapis");
  });

  it("applique les mêmes règles que le schéma", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<HintFormTanstack puzzles={puzzles} onSubmit={onSubmit} />);

    await user.type(screen.getByRole("textbox", { name: "Indice" }), "Le code est 1234");
    await user.click(screen.getByRole("radio", { name: "Direct" }));
    await user.click(screen.getByRole("button", { name: "Envoyer" }));

    expect(await screen.findByText("Un indice direct doit viser une énigme.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("refuse un message trop court sans appeler le serveur", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<HintFormTanstack puzzles={puzzles} onSubmit={onSubmit} />);
    const input = screen.getByRole("textbox", { name: "Indice" });

    await user.type(input, "abc");
    await user.click(screen.getByRole("button", { name: "Envoyer" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("5 caractères");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("affiche l'erreur du serveur et garde le texte saisi", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockRejectedValue(new Error("500"));
    render(<HintFormTanstack puzzles={puzzles} onSubmit={onSubmit} />);
    const input = screen.getByRole("textbox", { name: "Indice" });

    await user.type(input, "Regardez sous le tapis");
    await user.click(screen.getByRole("button", { name: "Envoyer" }));

    expect(await screen.findByText("L'indice n'a pas pu être envoyé. Réessayez.")).toBeInTheDocument();
    expect(input).toHaveValue("Regardez sous le tapis");
  });
});
