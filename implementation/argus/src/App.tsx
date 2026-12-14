import { useState } from "react";
import "./App.css";
import { Console } from "./components/Console";
import { GameSessionProvider } from "./context/GameSessionProvider";
import { generateRooms, roomCountFromUrl } from "./data/generateRooms";
import { useSensorSimulator } from "./sensors/useSensorSimulator";

function App() {
  const [rooms, setRooms] = useState(() => generateRooms(roomCountFromUrl()));
  useSensorSimulator(setRooms);

  return (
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
