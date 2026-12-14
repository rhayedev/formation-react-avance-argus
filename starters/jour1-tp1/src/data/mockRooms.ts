import type { Room } from "../types";

const BASE = Date.now() - 10 * 60_000;

export const mockRooms: Room[] = [
  {
    id: "tombeau-maudit",
    name: "Le Tombeau Maudit",
    durationSeconds: 60 * 45,
    events: [
      { id: "e0", message: "Session démarrée", timestamp: BASE + 0 },
      { id: "e1", message: "Capteur porte d'entrée : ouverte", timestamp: BASE + 45000 },
      { id: "e2", message: "Équipe de 4 joueurs détectée", timestamp: BASE + 90000 },
      { id: "e3", message: "Code entré sur le panneau : incorrect", timestamp: BASE + 135000 },
      { id: "e4", message: "Capteur sarcophage : couvercle déplacé", timestamp: BASE + 180000 },
      { id: "e5", message: "Indice envoyé : Regardez les symboles au sol", timestamp: BASE + 225000 },
      { id: "e6", message: "Capteur lumière : puits activé", timestamp: BASE + 270000 },
      { id: "e7", message: "Code entré sur le panneau : incorrect", timestamp: BASE + 315000 },
      { id: "e8", message: "Capteur lumière : miroir orienté", timestamp: BASE + 360000 },
      { id: "e9", message: "Équipe bloquée sur les hiéroglyphes", timestamp: BASE + 405000 },
      { id: "e10", message: "Code entré sur le panneau : incorrect", timestamp: BASE + 450000 },
      { id: "e11", message: "Capteur hiéroglyphes : dalle pressée", timestamp: BASE + 495000 },
    ],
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
