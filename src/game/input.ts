// @ts-nocheck
// Keyboard, touch (virtual buttons) and gamepad input merged into one state.
export const input = {
  held: new Set<string>(), // up down left right a b
  pressed: new Set<string>(),
  press(k: string) { if (!this.held.has(k)) this.pressed.add(k); this.held.add(k); },
  release(k: string) { this.held.delete(k); },
  take(k: string) { const p = this.pressed.has(k); this.pressed.delete(k); return p; },
  dir(): number { // most recent wins order
    for (const k of this.order) if (this.held.has(k)) return { down: 0, left: 1, right: 2, up: 3 }[k];
    return -1;
  },
  order: [] as string[],
};
const KEYMAP = { ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", KeyE: "a", Enter: "a", Space: "a", ShiftLeft: "b", ShiftRight: "b", KeyB: "b", KeyC: "c", Escape: "menu", KeyM: "map", KeyQ: "quest", KeyP: "photo" };
function track(k) { if (["up", "down", "left", "right"].includes(k)) { input.order = [k, ...input.order.filter((x) => x !== k)]; } }
let guardUntil = 0;
export function guardInput(ms = 200) { guardUntil = performance.now() + ms; input.pressed.clear(); input.held.clear(); input.order = []; }
export function bindKeyboard(isTyping: () => boolean) {
  const down = (e: KeyboardEvent) => {
    if (e.code === "F3") { e.preventDefault(); if (!e.repeat) window.dispatchEvent(new Event("game-debug")); return; }
    if (isTyping() || performance.now() < guardUntil) return;
    const k = KEYMAP[e.code]; if (!k) return;
    if (["up", "down", "left", "right", "a"].includes(k) && (e.target as HTMLElement)?.closest?.("[data-ui-modal]")) return;
    if (["up", "down", "left", "right"].includes(k) || k === "a") e.preventDefault();
    track(k); input.press(k);
  };
  const up = (e: KeyboardEvent) => { const k = KEYMAP[e.code]; if (k) input.release(k); };
  const blur = () => { input.held.clear(); input.pressed.clear(); input.order = []; };
  window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("blur", blur);
  return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", blur); };
}
export function virtualPress(k: string) { if (performance.now() < guardUntil && k === "a") return; track(k); input.press(k); }
export function virtualRelease(k: string) { input.release(k); }
let padPrev = {};
export function pollGamepad() {
  const pads = navigator.getGamepads?.() || []; const p = pads[0]; if (!p) return;
  const st = { up: p.axes[1] < -0.5 || p.buttons[12]?.pressed, down: p.axes[1] > 0.5 || p.buttons[13]?.pressed, left: p.axes[0] < -0.5 || p.buttons[14]?.pressed, right: p.axes[0] > 0.5 || p.buttons[15]?.pressed, a: p.buttons[0]?.pressed, b: p.buttons[1]?.pressed, menu: p.buttons[9]?.pressed, c: p.buttons[2]?.pressed };
  for (const k in st) { if (st[k] && !padPrev[k]) { track(k); input.press(k); } if (!st[k] && padPrev[k]) input.release(k); }
  padPrev = st;
}
