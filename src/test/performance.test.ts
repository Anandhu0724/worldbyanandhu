import { expect, it } from "vitest";
import { slowFrameDuration, shouldOfferLowGraphics } from "@/game/performance";
it("offers low graphics only after sustained FPS below 40 for five seconds", () => {
  expect(slowFrameDuration(4, 39, 1, true)).toBe(5);
  expect(shouldOfferLowGraphics(4.99, false, false)).toBe(false);
  expect(shouldOfferLowGraphics(5, false, false)).toBe(true);
  expect(shouldOfferLowGraphics(5, true, false)).toBe(false);
  expect(slowFrameDuration(4, 40, 1, true)).toBe(0);
  expect(slowFrameDuration(4, 20, 1, false)).toBe(0);
});
