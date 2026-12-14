import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Room } from "../types";
import { RoomCard } from "./RoomCard";

// Le calcul réel est volontairement lent : on le remplace par une version contrôlée.
vi.mock("../lib/estimateCompletion", () => ({
  estimateCompletion: () => 42,
}));

const room: Room = {
  id: "tombeau-maudit",
  name: "Le Tombeau Maudit",
  durationSeconds: 2700,
  events: [{ id: "e1", message: "Porte ouverte", timestamp: 0 }],
  puzzles: [
    { id: "p1", label: "Ouvrir le sarcophage", status: "locked" },
    { id: "p2", label: "Déchiffrer les hiéroglyphes", status: "solved" },
  ],
};

describe("RoomCard", () => {
  it("affiche le nom, les compteurs et l'estimation", () => {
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

    await user.click(screen.getByRole("button"));

    expect(onSelect).toHaveBeenCalledWith("tombeau-maudit");
  });
});
