import { useQuery } from "@tanstack/react-query";
import "./App.css";
import { roomsQueryOptions } from "./api/rooms";
import { Console } from "./components/Console";
import { GameSessionProvider } from "./context/GameSessionProvider";

function App() {
  // Les salles sont du state serveur : plus de useState ni de simulateur côté client.
  // Rafraîchies toutes les 3 s par TanStack Query (refetchInterval), sans setInterval.
  const roomsQuery = useQuery(roomsQueryOptions);

  return (
    <GameSessionProvider>
      <div className="app">
        <header className="app__header">
          <h1>Argus</h1>
          <p>
            Poste de supervision
            {roomsQuery.data && ` — ${roomsQuery.data.length} salles en cours`}
          </p>
        </header>
        {roomsQuery.isPending ? (
          <p className="console__placeholder" role="status">
            Chargement des salles…
          </p>
        ) : roomsQuery.isError ? (
          <div className="console__placeholder" role="alert">
            <p>Impossible de charger les salles : {roomsQuery.error.message}</p>
            <button type="button" onClick={() => roomsQuery.refetch()}>
              Réessayer
            </button>
          </div>
        ) : (
          <Console rooms={roomsQuery.data} />
        )}
      </div>
    </GameSessionProvider>
  );
}

export default App;
