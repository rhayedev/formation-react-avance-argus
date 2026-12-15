import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { HintForm } from "./HintForm";

describe("HintForm", () => {
  it("envoie le message saisi puis vide le champ", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<HintForm onSubmit={onSubmit} />);

    const input = screen.getByPlaceholderText(/envoyer un indice/i);
    await user.type(input, "Regardez sous le tapis");
    await user.click(screen.getByRole("button", { name: /envoyer/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith("Regardez sous le tapis");
    expect(input).toHaveValue("");
  });

  it("n'envoie rien quand le message est vide ou ne contient que des espaces", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<HintForm onSubmit={onSubmit} />);

    await user.type(screen.getByPlaceholderText(/envoyer un indice/i), "   ");
    await user.click(screen.getByRole("button", { name: /envoyer/i }));

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("donne le focus au champ au montage", () => {
    render(<HintForm onSubmit={vi.fn()} />);
    expect(screen.getByPlaceholderText(/envoyer un indice/i)).toHaveFocus();
  });
});
