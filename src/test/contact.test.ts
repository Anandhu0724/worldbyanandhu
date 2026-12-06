import { describe, expect, it } from "vitest";
import { contact } from "@/game/data/portfolio";

describe("contact", () => {
  it("builds the WhatsApp link with the prefilled, URL-encoded message", () => {
    expect(contact.whatsapp).toBe(
      "https://wa.me/919994420724?text=" + encodeURIComponent("Hi Anandhu, I explored your world and would like to talk!"),
    );
  });
});
