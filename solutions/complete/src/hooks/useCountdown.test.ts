import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCountdown } from "./useCountdown";

describe("useCountdown", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("décrémente chaque seconde et s'arrête à 0", () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() => useCountdown(2, onExpire));

    expect(result.current).toBe(2);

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
