import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { HintForm } from "./HintForm";

describe("HintForm", () => {
  it("envoie le message saisi puis vide le champ", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<HintForm onSubmit={onSubmit} />);

    const input = screen.getByPlaceholderText("Envoyer un indice...");
    await user.type(input, "Regardez sous le tapis");
    await user.click(screen.getByRole("button", { name: "Envoyer" }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith("Regardez sous le tapis");
    expect(input).toHaveValue("");
  });

  it("n'envoie rien pour un message vide ou fait d'espaces", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<HintForm onSubmit={onSubmit} />);

    await user.click(screen.getByRole("button", { name: "Envoyer" }));
    await user.type(screen.getByPlaceholderText("Envoyer un indice..."), "   ");
    await user.click(screen.getByRole("button", { name: "Envoyer" }));

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("donne le focus au champ dès le montage", () => {
    render(<HintForm onSubmit={vi.fn()} />);

    expect(screen.getByPlaceholderText("Envoyer un indice...")).toHaveFocus();
  });
});
