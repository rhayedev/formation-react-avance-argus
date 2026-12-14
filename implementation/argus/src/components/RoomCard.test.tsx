import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Room } from "../types";
import { RoomCard } from "./RoomCard";

// Le vrai calcul est volontairement lent : on le remplace par une valeur connue.
vi.mock("../lib/estimateCompletion", () => ({
  estimateCompletion: () => 42,
}));

const room: Room = {
  id: "tombeau-maudit",
  name: "Le Tombeau Maudit",
  durationSeconds: 2700,
  puzzles: [
    { id: "sarcophage", label: "Ouvrir le sarcophage", status: "locked" },
    { id: "hieroglyphes", label: "Déchiffrer les hiéroglyphes", status: "solved" },
  ],
  events: [{ id: "e0", message: "Session démarrée", timestamp: 0 }],
};

describe("RoomCard", () => {
  it("affiche le nom, les compteurs et la fin estimée", () => {
    render(<RoomCard room={room} isSelected={false} onSelect={vi.fn()} />);

    expect(screen.getByRole("heading", { name: "Le Tombeau Maudit" })).toBeInTheDocument();
    expect(screen.getByText("2 énigme(s)")).toBeInTheDocument();
    expect(screen.getByText("1 événement(s)")).toBeInTheDocument();
    expect(screen.getByText("Fin estimée : 42 min")).toBeInTheDocument();
  });

  it("appelle onSelect avec l'identifiant de la salle au clic", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<RoomCard room={room} isSelected={false} onSelect={onSelect} />);

    await user.click(screen.getByRole("button", { name: /Le Tombeau Maudit/ }));

    expect(onSelect).toHaveBeenCalledWith("tombeau-maudit");
  });
});
