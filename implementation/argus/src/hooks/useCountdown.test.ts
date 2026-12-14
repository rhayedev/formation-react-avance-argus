import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCountdown } from "./useCountdown";

// Le hook arme le timer suivant après chaque rendu : on avance d'une seconde par act (cours §4.5).
function tick(seconds = 1) {
  for (let i = 0; i < seconds; i++) {
    act(() => {
      vi.advanceTimersByTime(1000);
    });
  }
}

describe("useCountdown", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("décroît d'une seconde à chaque seconde et appelle onExpire une fois à 0", () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() => useCountdown(3, onExpire));

    expect(result.current).toBe(3);
    tick();
    expect(result.current).toBe(2);
    tick();
    expect(result.current).toBe(1);
    expect(onExpire).not.toHaveBeenCalled();
    tick();
    expect(result.current).toBe(0);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it("ne descend pas sous 0 et n'appelle onExpire qu'une seule fois", () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() => useCountdown(1, onExpire));

    tick(5);

    expect(result.current).toBe(0);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it("appelle le dernier callback onExpire reçu", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(({ onExpire }) => useCountdown(2, onExpire), {
      initialProps: { onExpire: first },
    });

    tick();
    rerender({ onExpire: second });
    tick();

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});
