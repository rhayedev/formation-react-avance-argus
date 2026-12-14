import { useEffect, useEffectEvent, useState } from "react";

/**
 * Décompte d'une seconde à chaque tick, à partir de `initialSeconds`.
 * `onExpire` est appelé une fois quand le décompte atteint 0 ; on lit toujours
 * sa dernière version (useEffectEvent) sans qu'il fasse partie des dépendances.
 */
export function useCountdown(initialSeconds: number, onExpire?: () => void): number {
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
