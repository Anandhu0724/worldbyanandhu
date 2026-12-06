import { describe, expect, it } from "vitest";
import { worldTime } from "@/game/worldTime";
describe("real Indian Standard Time", () => {
  it("uses UTC plus 05:30, not a simulated day", () => {
    expect(worldTime(Date.parse("2026-12-06T09:15:00Z")).label).toBe("14:45:00 IST");
  });
  it("rolls the calendar at Indian midnight", () => {
    expect(worldTime(Date.parse("2026-12-06T18:30:00Z")).label).toBe("00:00:00 IST");
  });
  it("sets daytime and night lighting from the same Indian clock", () => {
    expect(worldTime(Date.parse("2026-12-06T06:30:00Z"))).toMatchObject({ phase: "Day", darkness: 0 });
    expect(worldTime(Date.parse("2026-12-06T15:00:00Z"))).toMatchObject({ phase: "Night", darkness: 1 });
  });
});