import type { Room } from "../types";

export const mockRooms: Room[] = [
  {
    id: "tombeau-maudit",
    name: "Le Tombeau Maudit",
    durationSeconds: 60 * 45,
    events: [],
    puzzles: [
      { id: "sarcophage", label: "Ouvrir le sarcophage", status: "locked" },
      { id: "hieroglyphes", label: "Déchiffrer les hiéroglyphes", status: "locked" },
      { id: "puits-lumiere", label: "Aligner le puits de lumière", status: "locked" },
    ],
  },
  {
    id: "vaisseau-fantome",
    name: "Le Vaisseau Fantôme",
    durationSeconds: 60 * 45,
    events: [],
    puzzles: [
      { id: "barre-navire", label: "Réparer la barre", status: "locked" },
      { id: "code-morse", label: "Décoder le message en morse", status: "locked" },
      { id: "cale-inondee", label: "Vider la cale inondée", status: "locked" },
      { id: "carte-marine", label: "Reconstituer la carte marine", status: "locked" },
    ],
  },
  {
    id: "laboratoire-interdit",
    name: "Le Laboratoire Interdit",
    durationSeconds: 60 * 45,
    events: [],
    puzzles: [
      { id: "formule", label: "Compléter la formule chimique", status: "locked" },
      { id: "coffre-fort", label: "Ouvrir le coffre-fort", status: "locked" },
      { id: "microscope", label: "Identifier l'échantillon au microscope", status: "locked" },
    ],
  },
  {
    id: "bibliotheque-hantee",
    name: "La Bibliothèque Hantée",
    durationSeconds: 60 * 45,
    events: [],
    puzzles: [
      { id: "livre-interdit", label: "Retrouver le livre interdit", status: "locked" },
      { id: "escalier-secret", label: "Actionner l'escalier secret", status: "locked" },
      { id: "chandelier", label: "Aligner le chandelier", status: "locked" },
    ],
  },
  {
    id: "manoir-secrets",
    name: "Le Manoir des Secrets",
    durationSeconds: 60 * 45,
    events: [],
    puzzles: [
      { id: "portrait", label: "Trouver le passage derrière le portrait", status: "locked" },
      { id: "coffret-musique", label: "Réparer le coffret à musique", status: "locked" },
      { id: "cave-vin", label: "Explorer la cave à vin", status: "locked" },
      { id: "grenier", label: "Fouiller le grenier", status: "locked" },
    ],
  },
];
