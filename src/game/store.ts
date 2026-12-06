// @ts-nocheck
// Tiny external store shared by the canvas engine and the React UI.
import { useSyncExternalStore } from "react";

export type Outfit = { hairColor: string; hairStyle: number; top: string; topStyle: string; bottom: string; shoes: string; cap: string; accessory: string; skin: string };
export type Dialogue = { speaker: string; portrait?: string; voice?: { pitch: number; rate: number }; pages: string[]; choices?: { label: string; action: () => void }[]; onEnd?: () => void };

export const defaultOutfit = (g: "boy" | "girl"): Outfit => g === "girl"
  ? { hairColor: "#3b2219", hairStyle: 0, top: "#d9506b", topStyle: "kurta", bottom: "#3d3a6b", shoes: "#f2f2f2", cap: "none", accessory: "none", skin: "#e0a77f" }
  : { hairColor: "#22160f", hairStyle: 0, top: "#2f6fd1", topStyle: "hoodie", bottom: "#2c2f3a", shoes: "#d43c3c", cap: "none", accessory: "none", skin: "#c98b63" };

const initial = {
  screen: "loading" as "loading" | "title" | "create" | "game",
  loadProgress: 0,
  hasSave: false,
  dialogue: null as Dialogue | null,
  modal: null as null | { type: string; data?: any },
  toasts: [] as { id: number; text: string }[],
  zone: "",
  banner: "",
  player: { name: "Traveler", gender: "boy" as "boy" | "girl", outfit: defaultOutfit("boy") },
  hud: { mode: "walk", oxygen: 1, underwater: false, bike: false, canBike: false, canDive: false, prompt: "" },
  settings: { master: 0.8, music: 0.5, sfx: 0.8, voice: 0.7, ambience: 0.6, muted: false, textSpeed: 2, reducedMotion: false, highContrast: false, rain: false, spokenVoice: false, showControls: true, lowGraphics: false, weather: "auto", season: "auto", chayaTalk: "full", pet: "none", pathHints: false },
  stats: { zones: 0, zonesTotal: 0, houses: 0, housesTotal: 0, offices: 0, officesTotal: 0, collectibles: 0, collectiblesTotal: 0, friends: 0, friendsTotal: 0, achievements: [] as string[] },
  repos: [] as any[],
  transition: 0,
  worldTime: { label: "--:--:-- IST", phase: "Day" },
  debug: { enabled: false, fps: 60, memory: "—", tools: false },
  lowGraphicsPrompt: false,
  living: { weather: "clear", season: "none", sitting: false, teaVisits: 0, rumours: 0, flowers: [], fish: [], scores: {}, cosmetics: [], race: null },
  photoMode: false,
};
export type State = typeof initial;
let state: State = initial;
const subs = new Set<() => void>();
export const store = {
  get: () => state,
  set(p: Partial<State> | ((s: State) => Partial<State>)) {
    const patch = typeof p === "function" ? p(state) : p;
    if (!Object.keys(patch).some((key) => !Object.is(state[key], patch[key]))) return;
    state = { ...state, ...patch };
    subs.forEach((f) => f());
  },
  sub(f: () => void) { subs.add(f); return () => subs.delete(f); },
};
export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(store.sub, () => sel(state), () => sel(initial));
}
let tid = 0;
export function toast(text: string) {
  const id = ++tid;
  store.set((s) => ({ toasts: [...s.toasts, { id, text }] }));
  setTimeout(() => store.set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3200);
}
export const fill = (t: string) => t.replace(/\{name\}/g, state.player.name);
