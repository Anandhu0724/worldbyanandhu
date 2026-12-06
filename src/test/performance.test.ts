import { expect, it } from "vitest";
import { slowFrameDuration, shouldOfferLowGraphics, smoothingFactor, cameraDirection } from "@/game/performance";
it("offers low graphics only after sustained FPS below 40 for five seconds", () => {
  expect(slowFrameDuration(4, 39, 1, true)).toBe(5);
  expect(shouldOfferLowGraphics(4.99, false, false)).toBe(false);
  expect(shouldOfferLowGraphics(5, false, false)).toBe(true);
  expect(shouldOfferLowGraphics(5, true, false)).toBe(false);
  expect(slowFrameDuration(4, 40, 1, true)).toBe(0);
  expect(slowFrameDuration(4, 20, 1, false)).toBe(0);
});

it("keeps camera follow consistent at 30, 60 and 120 FPS", () => {
  const follow = (fps: number) => {
    let position = 0;
    for (let i = 0; i < fps; i++) position += (100 - position) * smoothingFactor(.18, 1 / fps);
    return position;
  };
  expect(follow(30)).toBeCloseTo(follow(60), 8);
  expect(follow(120)).toBeCloseTo(follow(60), 8);
  expect(smoothingFactor(.18, 0)).toBe(0);
});

it("keeps look-ahead steady between tiles while a direction is held", () => {
  expect(cameraDirection(true, 2, 2)).toBe(2);
  expect(cameraDirection(false, 2, 2)).toBe(2);
  expect(cameraDirection(false, 2, -1)).toBe(-1);
});
