import "./App.css";
import { useRoomsQuery } from "./api/rooms";
import { useTranslation } from "react-i18next";
import { Console } from "./components/Console";
import { LanguageSwitcher } from "./components/LanguageSwitcher";
import { GameSessionProvider } from "./context/GameSessionContext";

function App() {
  const { t } = useTranslation();
  const { data: rooms, isPending, isError, error, refetch } = useRoomsQuery();

  return (
    <GameSessionProvider>
      <div className="app">
        <header className="app__header">
          <h1>Argus</h1>
          <p>
            {rooms ? t("app.subtitleWithRooms", { count: rooms.length }) : t("app.subtitle")}
          </p>
          <LanguageSwitcher />
        </header>

        {isPending && <p role="status">{t("app.loading")}</p>}
        {isError && (
          <div role="alert">
            <p>{t("app.loadError", { message: error.message })}</p>
            <button type="button" onClick={() => refetch()}>
              {t("app.retry")}
            </button>
          </div>
        )}
        {rooms && <Console rooms={rooms} />}
      </div>
    </GameSessionProvider>
  );
}

export default App;
