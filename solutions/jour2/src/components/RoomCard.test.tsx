/**
 * TP7, étape 3 : isoler une dépendance.
 *
 * Concept : `vi.mock`. Cours jour 2, §4.8. FAQ jour 2, Q26.
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Room } from "../types";
import { RoomCard } from "./RoomCard";

// DEBRIEF TP7 : `vi.mock` est remonté en tête de fichier, avant les imports. Quand la
// fonction qu'on lui passe s'exécute, aucune variable du fichier n'est encore initialisée, même
// déclarée au-dessus. Pour partager une valeur : `vi.hoisted`.
// Ne mocker que ce qui est lent, aléatoire ou externe : trop de mocks vident le test de son sens.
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
    // DEBRIEF TP7 : 42 prouve que le mock est utilisé. Le vrai calcul donnerait 8 (une énigme
    // verrouillée, 8 minutes).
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
