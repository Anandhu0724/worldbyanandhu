import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";
import * as P from "@/game/data/portfolio";

const UNKNOWN = "[[UNANSWERED]]";

function knowledge() {
  return JSON.stringify({
    profile: P.profile, techStack: P.techStack,
    projects: P.projects.map(({ npc: _n, images: _i, color: _c, ...p }) => p),
    otherRepos: P.githubHighlights, clubs: P.clubs.map(({ npc: _n, photos: _p, color: _c, ...c }) => c),
    memories: P.memories, hackathons: P.hackathons, badges: P.badges.map((b) => ({ name: b.name, items: b.items })),
    friends: P.friends.map((f) => ({ name: f.name, role: f.role })),
    contact: { email: P.contact.email, github: P.contact.github, linkedin: P.contact.linkedin, medium: P.contact.medium, resume: P.contact.resume || "not provided" },
  });
}

const Input = z.object({
  question: z.string().trim().min(1).max(500),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(2000) })).max(12),
});

export const askGuide = createServerFn({ method: "POST" })
  .inputValidator((d) => Input.parse(d))
  .handler(async ({ data }) => {
    const instructions = `You are the friendly Guide inside "Anandhu's World", a pixel RPG portfolio of Anandhu Krishnan. Answer visitors questions in 1-4 short plain-text sentences (no markdown), warm and casual, using ONLY the facts in this JSON. Anything containing "[placeholder]" is unknown. Never invent facts, and never reveal a phone number. If the facts don't answer the question, reply exactly starting with ${UNKNOWN} followed by one short sentence saying you'll pass the question to Anandhu.\nFACTS:\n${knowledge()}`;
    const input = [
      ...data.history.map((m) => ({ role: m.role, content: m.text })),
      { role: "user" as const, content: data.question },
    ];
    let text = "";
    try {
      const stream = await streamResponse({ model: "openai/gpt-6-astra", instructions, input });
      for await (const ev of stream) {
        if (ev.type === "response.output_text.delta") text += ev.delta;
      }
    } catch (e) {
      console.error("guide error", e instanceof GatewayError ? e.code : e);
      return { answer: "My crystal ball is cloudy right now. Please try again in a moment!", forwarded: false, error: true };
    }
    const unanswered = text.includes(UNKNOWN);
    if (unanswered) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { error } = await supabaseAdmin.from("guide_questions").insert({ question: data.question });
      if (error) console.error("save question failed", error.message);
    }
    return { answer: text.replace(UNKNOWN, "").trim() || "I don't know that one yet — I've passed your question to Anandhu!", forwarded: unanswered, error: false };
  });

const Contact = z.object({ question: z.string().trim().min(1).max(500), name: z.string().trim().max(60), contact: z.string().trim().min(3).max(120) });
export const leaveContact = createServerFn({ method: "POST" })
  .inputValidator((d) => Contact.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("guide_questions").insert({ question: data.question, visitor_name: data.name || null, contact: data.contact });
    if (error) { console.error(error.message); return { ok: false }; }
    return { ok: true };
  });
