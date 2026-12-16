/** Langue de référence : c'est elle qui définit la liste des clés (voir en.ts et i18next.d.ts). */
export const fr = {
  app: {
    subtitle: "Poste de supervision",
    // Phrase entière, ponctuation comprise : on ne concatène jamais deux traductions
    // (en français, espace avant les deux-points ; pas en anglais).
    subtitleWithRooms_one: "Poste de supervision : {{count}} salle en cours",
    subtitleWithRooms_other: "Poste de supervision : {{count}} salles en cours",
    loading: "Chargement des salles…",
    loadError: "Impossible de charger les salles : {{message}}",
    retry: "Réessayer",
    language: "Langue",
  },
  console: {
    tabs: { supervision: "Supervision", stats: "Statistiques", debug: "Debug capteurs" },
    tabsLabel: "Vues de la console",
    placeholder: "Sélectionnez une salle pour afficher son détail.",
    viewLoading: "Chargement de la vue…",
    viewError: "Impossible de charger cette vue.",
  },
  room: {
    puzzles_one: "{{count}} énigme",
    puzzles_other: "{{count}} énigmes",
    events_one: "{{count}} événement",
    events_other: "{{count}} événements",
    estimatedEnd: "Fin estimée : {{minutes}} min",
    loading: "Chargement de la salle…",
    loadError: "Impossible de charger cette salle.",
    solveError: "Impossible d'enregistrer l'énigme : la modification a été annulée.",
    hintError: "L'indice n'a pas pu être envoyé.",
  },
  puzzle: { markSolved: "Marquer résolue", solved: "Résolue" },
  feed: { empty: "Aucun événement pour l'instant." },
  hint: { placeholder: "Envoyer un indice...", send: "Envoyer" },
};

export type Translation = typeof fr;
