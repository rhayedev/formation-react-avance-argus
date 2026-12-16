import "./App.css";
import { useRoomsQuery } from "./api/rooms";
import { Console } from "./components/Console";
import { GameSessionProvider } from "./context/GameSessionContext";

function App() {
  const { data: rooms, isPending, isError, error, refetch } = useRoomsQuery();

  return (
    <GameSessionProvider>
      <div className="app">
        <header className="app__header">
          <h1>Argus</h1>
          <p>
            Poste de supervision
            {rooms ? ` — ${rooms.length} salles en cours` : ""}
          </p>
        </header>

        {isPending && <p role="status">Chargement des salles…</p>}
        {isError && (
          <div role="alert">
            <p>Impossible de charger les salles : {error.message}</p>
            <button type="button" onClick={() => refetch()}>
              Réessayer
            </button>
          </div>
        )}
        {rooms && <Console rooms={rooms} />}
      </div>
    </GameSessionProvider>
  );
}

export default App;
