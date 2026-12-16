import { Profiler } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as estimation from "../../lib/estimateCompletion";
import type { Room } from "../../types";
import { RoomInsights } from "./RoomInsights";

// Ne modifiez pas ces tests : corrigez RoomInsights.tsx jusqu'à ce qu'ils passent.

const room: Room = {
  id: "r1",
  name: "Le manoir",
  durationSeconds: 3600,
  events: [],
  puzzles: [
    { id: "a", label: "Ouvrir le coffre", status: "solved" },
    { id: "b", label: "Réparer la barre", status: "locked" },
    { id: "c", label: "Trouver la clé", status: "locked" },
  ],
};

vi.mock("../../lib/estimateCompletion", { spy: true });

beforeEach(() => {
  vi.mocked(estimation.estimateCompletion).mockClear();
});

describe("Défi hooks : cinq hooks mal choisis", () => {
  it("1. une valeur calculable s'affiche dès le premier rendu (un seul commit au montage)", () => {
    const onRender = vi.fn();
    render(
      <Profiler id="insights" onRender={onRender}>
        <RoomInsights room={room} />
      </Profiler>,
    );
    expect(screen.getByText("Énigmes résolues : 1/3")).toBeInTheDocument();
    expect(onRender).toHaveBeenCalledTimes(1);
  });

  it("2. le titre de l'onglet suit la salle affichée", () => {
    const { rerender } = render(<RoomInsights room={room} />);
    expect(document.title).toBe("Le manoir · Argus");
    rerender(<RoomInsights room={{ ...room, name: "Le laboratoire" }} />);
    expect(document.title).toBe("Le laboratoire · Argus");
  });

  it("3. le nom affiché suit la prop room", () => {
    const { rerender } = render(<RoomInsights room={room} />);
    rerender(<RoomInsights room={{ ...room, name: "Le laboratoire" }} />);
    expect(screen.getByRole("heading", { name: "Le laboratoire" })).toBeInTheDocument();
  });

  it("4. le compteur d'indices rapides se met à jour à l'écran", async () => {
    const user = userEvent.setup();
    render(<RoomInsights room={room} />);
    await user.click(screen.getByRole("button", { name: "Envoyer un indice rapide" }));
    await user.click(screen.getByRole("button", { name: "Envoyer un indice rapide" }));
    expect(screen.getByText("Indices rapides envoyés : 2")).toBeInTheDocument();
  });

  it("5. l'estimation coûteuse n'est recalculée que si les énigmes changent", () => {
    const { rerender } = render(<RoomInsights room={room} />);
    rerender(<RoomInsights room={room} />);
    rerender(<RoomInsights room={room} />);
    expect(estimation.estimateCompletion).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Fin estimée : 16 min")).toBeInTheDocument();

    const solvedOne = room.puzzles.map((p) => (p.id === "b" ? { ...p, status: "solved" as const } : p));
    rerender(<RoomInsights room={{ ...room, puzzles: solvedOne }} />);
    expect(screen.getByText("Fin estimée : 8 min")).toBeInTheDocument();
  });
});
