/**
 * Racine d'Argus : détient les salles et branche le simulateur de capteurs.
 *
 * TP4 (diagnostic). Point de départ de la cascade de rendus.
 * Concepts : ce qui déclenche un rendu, propagation du parent aux enfants.
 * Cours jour 2, §1.4.
 */
import { useState } from "react";
import "./App.css";
import { Console } from "./components/Console";
import { GameSessionProvider } from "./context/GameSessionContext";
import { generateRooms, roomCountFromUrl } from "./data/generateRooms";
import { useSensorSimulator } from "./sensors/useSensorSimulator";

function App() {
  // DEBRIEF TP4 : ce state change toutes les 1,5 s, donc App rend toutes les 1,5 s. C'est normal.
  // On ne cherche pas à supprimer ce rendu, on l'empêche de descendre là où rien n'a changé.
  const [rooms, setRooms] = useState(() => generateRooms(roomCountFromUrl()));
  useSensorSimulator(setRooms);

  return (
    // DEBRIEF TP4 (question) : le contexte n'a rien à voir avec les salles. Pourquoi rend-il ici ?
    // Réponse : son parent (App) rend, donc le Provider rend. C'est le problème P2 du diagnostic.
    <GameSessionProvider>
      <div className="app">
        <header className="app__header">
          <h1>Argus</h1>
          <p>Poste de supervision — {rooms.length} salles en cours</p>
        </header>
        <Console rooms={rooms} />
      </div>
    </GameSessionProvider>
  );
}

export default App;
