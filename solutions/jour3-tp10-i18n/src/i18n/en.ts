import type { Translation } from "./fr";

// `satisfies` : une clé oubliée ou en trop est une erreur de compilation.
export const en = {
  app: {
    subtitle: "Supervision desk",
    subtitleWithRooms_one: "Supervision desk: {{count}} room running",
    subtitleWithRooms_other: "Supervision desk: {{count}} rooms running",
    loading: "Loading rooms…",
    loadError: "Could not load rooms: {{message}}",
    retry: "Retry",
    language: "Language",
  },
  console: {
    tabs: { supervision: "Supervision", stats: "Statistics", debug: "Sensor debug" },
    tabsLabel: "Console views",
    placeholder: "Select a room to see its details.",
    viewLoading: "Loading view…",
    viewError: "Could not load this view.",
  },
  room: {
    puzzles_one: "{{count}} puzzle",
    puzzles_other: "{{count}} puzzles",
    events_one: "{{count}} event",
    events_other: "{{count}} events",
    estimatedEnd: "Estimated end: {{minutes}} min",
    loading: "Loading room…",
    loadError: "Could not load this room.",
    solveError: "Could not save the puzzle: the change was rolled back.",
    hintError: "The hint could not be sent.",
  },
  puzzle: { markSolved: "Mark as solved", solved: "Solved" },
  feed: { empty: "No events yet." },
  hint: { placeholder: "Send a hint...", send: "Send" },
} satisfies Translation;
