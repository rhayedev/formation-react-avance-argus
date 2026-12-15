import { useEffect, useEffectEvent, useState } from "react";

export function useCountdown(initialSeconds: number, onExpire?: () => void) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  const onExpireEvent = useEffectEvent(() => {
    onExpire?.();
  });

  useEffect(() => {
    if (secondsLeft <= 0) {
      onExpireEvent();
      return;
    }
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [secondsLeft]);

  return secondsLeft;
}
