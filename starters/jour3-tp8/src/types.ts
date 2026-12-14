export interface Puzzle {
  id: string;
  label: string;
  status: "locked" | "solved";
}

export interface GameEvent {
  id: string;
  message: string;
  timestamp: number;
}

export interface Room {
  id: string;
  name: string;
  durationSeconds: number;
  puzzles: Puzzle[];
  events: GameEvent[];
}
