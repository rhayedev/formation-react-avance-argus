interface RoomHeaderProps {
  name: string;
  remainingSeconds: number;
}

export function RoomHeader({ name, remainingSeconds }: RoomHeaderProps) {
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
