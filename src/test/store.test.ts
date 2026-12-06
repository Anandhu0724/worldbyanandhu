import { expect, it, vi } from "vitest";
import { store } from "@/game/store";

it("does not notify the interface for empty or unchanged game updates", () => {
  const listener = vi.fn();
  const unsubscribe = store.sub(listener);
  try {
    store.set({});
    store.set({ hud: store.get().hud });
    expect(listener).not.toHaveBeenCalled();
    const original = store.get().banner;
    store.set({ banner: "performance-test" });
    expect(listener).toHaveBeenCalledTimes(1);
    store.set({ banner: original });
  } finally {
    unsubscribe();
  }
});