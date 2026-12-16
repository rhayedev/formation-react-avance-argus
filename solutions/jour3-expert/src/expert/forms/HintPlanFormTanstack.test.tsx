import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { HintPlanForm } from "./HintPlanFormTanstack";

// Ces tests ne dépendent pas de la bibliothèque choisie : ils passent par les rôles
// et les libellés, comme un utilisateur. Ne les modifiez pas : faites-les passer.

function row(n: number) {
  return within(screen.getByRole("group", { name: `Indice ${n}` }));
}

async function fillRow(user: ReturnType<typeof userEvent.setup>, n: number, message: string, delay: string) {
  const r = row(n);
  await user.clear(r.getByRole("textbox", { name: "Message" }));
  await user.type(r.getByRole("textbox", { name: "Message" }), message);
  await user.clear(r.getByRole("spinbutton", { name: "Délai (min)" }));
  await user.type(r.getByRole("spinbutton", { name: "Délai (min)" }), delay);
}

describe("Défi formulaires : programmer une série d'indices", () => {
  it("1. commence avec une ligne, en ajoute jusqu'à 3, puis bloque l'ajout", async () => {
    const user = userEvent.setup();
    render(<HintPlanForm onSubmit={vi.fn()} />);

    expect(screen.getAllByRole("group")).toHaveLength(1);
    expect(row(1).getByRole("button", { name: "Retirer" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Ajouter un indice" }));
    await user.click(screen.getByRole("button", { name: "Ajouter un indice" }));

    expect(screen.getAllByRole("group")).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Ajouter un indice" })).toBeDisabled();
  });

  it("2. garde chaque saisie sur sa ligne quand on retire une ligne au-dessus", async () => {
    const user = userEvent.setup();
    render(<HintPlanForm onSubmit={vi.fn()} />);

    await fillRow(user, 1, "Premier indice", "5");
    await user.click(screen.getByRole("button", { name: "Ajouter un indice" }));
    await fillRow(user, 2, "Deuxième indice", "10");

    await user.click(row(1).getByRole("button", { name: "Retirer" }));

    expect(screen.getAllByRole("group")).toHaveLength(1);
    expect(row(1).getByRole("textbox", { name: "Message" })).toHaveValue("Deuxième indice");
    expect(row(1).getByRole("spinbutton", { name: "Délai (min)" })).toHaveValue(10);
  });

  it("3. affiche l'erreur d'un message trop court sous SA ligne", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<HintPlanForm onSubmit={onSubmit} />);

    await fillRow(user, 1, "Regardez sous le tapis", "5");
    await user.click(screen.getByRole("button", { name: "Ajouter un indice" }));
    await fillRow(user, 2, "abc", "10");
    await user.click(screen.getByRole("button", { name: "Programmer" }));

    expect(await row(2).findByRole("alert")).toHaveTextContent("au moins 5 caractères");
    expect(row(2).getByRole("textbox", { name: "Message" })).toHaveAttribute("aria-invalid", "true");
    expect(row(1).queryByRole("alert")).not.toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("4. refuse un délai qui ne dépasse pas celui de l'indice précédent, sous la bonne ligne", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<HintPlanForm onSubmit={onSubmit} />);

    await fillRow(user, 1, "Regardez sous le tapis", "10");
    await user.click(screen.getByRole("button", { name: "Ajouter un indice" }));
    await fillRow(user, 2, "Le code est 1234", "10");
    await user.click(screen.getByRole("button", { name: "Programmer" }));

    expect(await row(2).findByRole("alert")).toHaveTextContent(
      "Chaque délai doit dépasser celui de l'indice précédent.",
    );
    expect(row(1).queryByRole("alert")).not.toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("5. envoie le plan nettoyé : messages sans espaces autour, délais en nombres", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<HintPlanForm onSubmit={onSubmit} />);

    await fillRow(user, 1, "  Regardez sous le tapis  ", "5");
    await user.click(screen.getByRole("button", { name: "Ajouter un indice" }));
    await fillRow(user, 2, "Le code est 1234", "12");
    await user.click(screen.getByRole("button", { name: "Programmer" }));

    await vi.waitFor(() =>
      expect(onSubmit).toHaveBeenCalledExactlyOnceWith([
        { message: "Regardez sous le tapis", delayMinutes: 5 },
        { message: "Le code est 1234", delayMinutes: 12 },
      ]),
    );
  });
});
