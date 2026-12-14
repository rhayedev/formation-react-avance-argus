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
        ) : !roomsQuery.data ? (
          // Écran d'erreur seulement sans aucune donnée : un échec du polling garde les données
          // en cache (isError vrai, data présent), la console doit alors rester affichée.
          <div className="console__placeholder" role="alert">
            <p>Impossible de charger les salles : {roomsQuery.error?.message}</p>
            <button type="button" onClick={() => roomsQuery.refetch()}>
              Réessayer
            </button>
          </div>
        ) : (
          <>
            {roomsQuery.isError && (
              <p role="alert">
                Mise à jour des salles impossible : les données affichées peuvent être anciennes.
                Nouvel essai automatique.
              </p>
            )}
            <Console rooms={roomsQuery.data} />
          </>
        )}
      </div>
    </GameSessionProvider>
  );
}

export default App;
