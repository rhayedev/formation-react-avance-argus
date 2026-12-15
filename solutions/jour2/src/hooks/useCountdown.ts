/**
 * Minuteur d'une salle, en secondes (extrait au TP1b).
 *
 * Testé au TP7, étape 2 (useCountdown.test.ts). Cours jour 2, §4.5.
 */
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
    // DEBRIEF TP7 : un `setTimeout` par seconde, réarmé quand `secondsLeft` a changé et que le
    // rendu est fait. C'est ce détail qui oblige le test à avancer d'une seconde à la fois.
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [secondsLeft]);

  return secondsLeft;
}
