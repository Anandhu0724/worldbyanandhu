// @ts-nocheck
import { describe, expect, it, vi } from "vitest";
import { buildInterior, buildOverworld, tileAt, WALK, ZONES } from "@/game/world";
import { T } from "@/game/art";

const engine = () => ({
  modal: vi.fn(), say: vi.fn(), npcSay: vi.fn(), friendTalk: vi.fn(),
  enterInterior: vi.fn(), repoModal: vi.fn(), achieve: vi.fn(),
});

describe("connected world", () => {
  it("keeps every zone entrance reachable from the player spawn through walkable gates", () => {
    const s = buildOverworld(engine());
    const queue = [s.spawn];
    const seen = new Set([s.spawn.join(",")]);
    while (queue.length) {
      const [x, y] = queue.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, key = `${nx},${ny}`;
        if (seen.has(key) || !WALK.has(tileAt(s, nx, ny)) || s.solid.has(key)) continue;
        seen.add(key); queue.push([nx, ny]);
      }
    }
    for (const zone of ZONES) {
      expect(seen.has(zone.entry.join(",")), `${zone.name} entry ${zone.entry}`).toBe(true);
    }
  });

  it("uses solid hedges, fences and mountain faces instead of open grass between districts", () => {
    const s = buildOverworld(engine());
    expect(tileAt(s, 49, 40)).toBe(T.FENCE);
    expect(tileAt(s, 60, 36)).toBe(T.PATH);
    expect(tileAt(s, 90, 21)).toBe(T.MOUNTAIN);
    expect(WALK.has(T.FENCE)).toBe(false);
    expect(WALK.has(T.HEDGE)).toBe(false);
    expect(WALK.has(T.MOUNTAIN)).toBe(false);
  });
});

describe("repository cottages", () => {
  it("builds a real interior with an interactive repository terminal", () => {
    const E = engine();
    const s = buildInterior(E, "repo", { id: "repo-0", repoIndex: 0 });
    expect(s.name).toContain("RUNFREE-Marathon");
    expect(s.indoor).toBe(true);
    const terminal = s.objects.find((o) => o.prop === "terminal");
    expect(terminal.interact).toBeTypeOf("function");
    terminal.interact();
    expect(E.modal).toHaveBeenCalledWith("repo", expect.objectContaining({ name: "RUNFREE-Marathon" }));
  });
});
