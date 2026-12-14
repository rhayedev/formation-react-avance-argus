import { useState } from "react";
import "./App.css";
import { Dashboard } from "./components/Dashboard";
import { mockRooms } from "./data/mockRooms";

function App() {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  return (
    <div className="app">
      <header className="app__header">
        <h1>Argus</h1>
        <p>Poste de supervision</p>
      </header>
      <Dashboard
        rooms={mockRooms}
        selectedRoomId={selectedRoomId}
        onSelectRoom={setSelectedRoomId}
      />
    </div>
  );
}

export default App;
