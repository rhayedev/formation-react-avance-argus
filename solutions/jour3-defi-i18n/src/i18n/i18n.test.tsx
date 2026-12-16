import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { RoomCard } from "../components/RoomCard";
import type { Room } from "../types";
import { changeLanguage } from ".";
import { en } from "./en";
import { fr } from "./fr";

function room(puzzles: number, events: number): Room {
  return {
    id: "r1",
    name: "Le Tombeau Maudit",
    durationSeconds: 3600,
    puzzles: Array.from({ length: puzzles }, (_, i) => ({ id: `p${i}`, label: `É${i}`, status: "locked" as const })),
    events: Array.from({ length: events }, (_, i) => ({ id: `e${i}`, message: "Porte", timestamp: 0 })),
  };
}

afterEach(async () => {
  await act(() => changeLanguage("fr"));
});

describe("traductions et pluriels", () => {
  it("accorde au singulier et au pluriel en français, 0 compris", () => {
    render(<RoomCard room={room(1, 0)} isSelected={false} onSelect={() => {}} />);
    expect(screen.getByText("1 énigme")).toBeInTheDocument();
    // En français, 0 relève de la forme « one » d'Intl.PluralRules : « 0 événement ».
    expect(screen.getByText("0 événement")).toBeInTheDocument();
  });

  it("suit les règles anglaises après un changement de langue", async () => {
    render(<RoomCard room={room(3, 0)} isSelected={false} onSelect={() => {}} />);
    // Défi i18n : on passe par changeLanguage, qui charge l'anglais avant de basculer.
    await act(() => changeLanguage("en"));
    expect(screen.getByText("3 puzzles")).toBeInTheDocument();
    expect(screen.getByText("0 events")).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("en");
  });

  it("a exactement les mêmes clés dans chaque langue", () => {
    // L'anglais n'est plus chargé au démarrage : on compare les fichiers eux-mêmes.
    const keys = (resources: Record<string, unknown>) => Object.keys(flatten(resources)).sort();
    expect(keys(en)).toEqual(keys(fr));
  });
});

function flatten(obj: Record<string, unknown>, prefix = ""): Record<string, unknown> {
  return Object.entries(obj).reduce<Record<string, unknown>>((acc, [k, v]) => {
    const key = prefix ? `${prefix}.${k}` : k;
    return typeof v === "object" && v !== null
      ? { ...acc, ...flatten(v as Record<string, unknown>, key) }
      : { ...acc, [key]: v };
  }, {});
}
