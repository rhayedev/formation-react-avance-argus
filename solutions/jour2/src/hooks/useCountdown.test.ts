/**
 * TP7, étape 2 : tester un hook avec des timers simulés.
 *
 * Concepts : `renderHook`, `act`, `vi.useFakeTimers`.
 * Cours jour 2, §4.5. FAQ jour 2, Q22 et Q25.
 */
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCountdown } from "./useCountdown";

describe("useCountdown", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    // DEBRIEF TP7 : à ne pas oublier, sinon les faux timers débordent sur les tests suivants.
    vi.useRealTimers();
  });

  it("décrémente chaque seconde et s'arrête à 0", () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() => useCountdown(2, onExpire));

    expect(result.current).toBe(2);

    // DEBRIEF TP7 (question) : pourquoi pas un seul `act` de 2000 ms ?
    // Réponse : le compteur ne baisserait que de 1. Le timer suivant est armé après le rendu, et le
    // rendu n'a lieu qu'à la sortie de `act`.
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current).toBe(1);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current).toBe(0);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it("ne descend pas sous 0 et n'appelle onExpire qu'une fois", () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() => useCountdown(1, onExpire));

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    act(() => {
      // DEBRIEF TP7 : on avance bien au-delà de 0 pour prouver que tout s'est arrêté. Casser le
      // hook avec `s - 2` fait échouer ce test et le précédent.
      vi.advanceTimersByTime(4000);
    });

    expect(result.current).toBe(0);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it("utilise le dernier callback onExpire sans relancer le minuteur", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(({ cb }) => useCountdown(2, cb), {
      initialProps: { cb: first },
    });

    // DEBRIEF TP7 (question) : remettez `onExpire` dans les dépendances de l'effet. Ce test
    // échoue-t-il ?
    // Réponse : non, il reste vert. Le callback change à 0 ms, relancer le minuteur à cet instant
    // ne se voit pas. Pour tenir la promesse du titre : avancer de 500 ms, changer le callback,
    // avancer de 500 ms, puis vérifier que le compteur vaut 1. Un test vert ne prouve que ce qu'il
    // vérifie.
    rerender({ cb: second });

    // Une seconde à la fois : le timer suivant n'est armé qu'après le re-render.
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});
