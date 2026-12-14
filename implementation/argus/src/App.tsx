import "./App.css";
import { Dashboard } from "./components/Dashboard";
import { GameSessionProvider } from "./context/GameSessionProvider";
import { mockRooms } from "./data/mockRooms";

function App() {
  return (
    <GameSessionProvider>
      <div className="app">
        <header className="app__header">
          <h1>Argus</h1>
          <p>Poste de supervision</p>
        </header>
        <Dashboard rooms={mockRooms} />
      </div>
    </GameSessionProvider>
  );
}

export default App;
