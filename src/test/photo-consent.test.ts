import { describe, expect, it } from "vitest";
import { friends, memories, hiddenMemories } from "@/game/data/portfolio";
describe("photo permissions", () => {
  it("requires consent before displaying any supplied friend photo", () => {
    expect(friends.length).toBe(16);
    for (const friend of friends) expect(friend.consent).toBe(false);
  });
  it("defaults public and hidden memory photos to no consent", () => {
    expect(memories.length + hiddenMemories.length).toBe(7);
    for (const memory of [...memories, ...hiddenMemories]) expect(memory.consent).toBe(false);
  });
});