// Typage volontairement absent : à corriger dans le TP1a.
export function RoomHeader({ name, remainingSeconds }) {
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  return (
    <header className="room-header">
      <h2>{name}</h2>
      <span className="room-header__timer">
        {minutes}:{seconds.toString().padStart(2, "0")}
      </span>
    </header>
  );
}
