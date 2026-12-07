// @ts-nocheck
// Procedural art: tiles, characters and props. Sprite-sheet art from the uploaded packs is drawn via sprites.ts.
import { sprites } from "./sprites";
export const TS = 32;
export const T = { GRASS: 0, PATH: 1, ROAD: 2, WATER: 3, DEEP: 4, SAND: 5, CLIFF: 6, ROCK: 7, TEA: 8, RIVER: 9, FLOOR: 10, WALL: 11, DOCK: 12, FLOWER: 13, DARK: 14, BRIDGE: 15, SNOW: 16, CARPET: 17, UWSAND: 18, UWROCK: 19, STEPS: 20, VOID: 21, HEDGE: 22, FENCE: 23, MOUNTAIN: 24 };
const floorPatterns = new WeakMap();

function hash(x: number, y: number, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

const GR = ["#4f8a32", "#5c9a3a", "#68a843", "#77b74c", "#8cc65a"];
const DG = ["#24382e", "#2c4537", "#355241", "#3f604b", "#4e7359"];
const SA = ["#d6b97a", "#e2c78b", "#ecd49b", "#f3e0ad", "#c9a96a"];
const RK = ["#6d6259", "#7d7166", "#8e8174", "#a09283", "#594f47"];
const UW = ["#2e6a8a", "#367898", "#3f86a4", "#4a94b0", "#275e7c"];

function speckle(g, ox, oy, pal, n, tx, ty, seed, size = 2) {
  for (let i = 0; i < n; i++) { const r = hash(tx, ty, seed + i); const r2 = hash(ty, tx, seed + i * 7); px(g, ox + Math.floor(r * 31), oy + Math.floor(r2 * 31), size, size, pal[Math.floor(hash(tx + i, ty, seed) * pal.length)]); }
}

export function drawTile(g, t, ox, oy, tx, ty, nb, depth = 0) {
  const h = hash(tx, ty);
  switch (t) {
    case T.GRASS: case T.FLOWER: case T.DARK: {
      const P = t === T.DARK ? DG : GR;
      px(g, ox, oy, 32, 32, P[1]);
      speckle(g, ox, oy, [P[0], P[2], P[2], P[3]], 22, tx, ty, 1);
      for (let i = 0; i < 6; i++) { const bx = ox + Math.floor(hash(tx, ty, 40 + i) * 30), by = oy + Math.floor(hash(tx, ty, 60 + i) * 28); px(g, bx, by, 1, 3, P[3]); px(g, bx + 1, by + 1, 1, 2, P[4]); px(g, bx - 1, by + 2, 1, 2, P[0]); }
      if (t === T.FLOWER || (t === T.GRASS && h > 0.93)) { const cols = ["#f5e663", "#f28bb0", "#ffffff", "#b08cf2", "#ff8a4c"]; for (let i = 0; i < 4; i++) { const fx = ox + 3 + Math.floor(hash(tx, ty, 80 + i) * 25), fy = oy + 3 + Math.floor(hash(tx, ty, 90 + i) * 25); px(g, fx, fy + 2, 1, 2, "#3d7a2a"); const c = cols[Math.floor(hash(tx, ty, 99 + i) * cols.length)]; px(g, fx - 1, fy, 3, 2, c); px(g, fx, fy - 1, 1, 1, c); px(g, fx, fy, 1, 1, "#fff6b0"); } }
      break;
    }
    case T.PATH: {
      px(g, ox, oy, 32, 32, "#b38c5a"); speckle(g, ox, oy, ["#a47c4d", "#c49c68", "#9a7346", "#d1ad7a"], 26, tx, ty, 3);
      for (let i = 0; i < 3; i++) { const sx = ox + Math.floor(hash(tx, ty, 20 + i) * 28), sy = oy + Math.floor(hash(tx, ty, 30 + i) * 28); px(g, sx, sy, 3, 2, "#8c7a68"); px(g, sx, sy, 2, 1, "#b8a796"); }
      edges(g, ox, oy, nb, (n) => n === T.GRASS || n === T.FLOWER, GR);
      break;
    }
    case T.ROAD: { const im = sprites.road_cobble; if (im?.width) { g.drawImage(im, ox, oy, 32, 32); g.save(); g.globalCompositeOperation = "color"; px(g, ox, oy, 32, 32, "#b59a78"); g.restore(); } else px(g, ox, oy, 32, 32, "#9a8a78"); edges(g, ox, oy, nb, (n) => n === T.GRASS || n === T.FLOWER, GR); break; }
    case T.SAND: { px(g, ox, oy, 32, 32, SA[1]); speckle(g, ox, oy, SA, 28, tx, ty, 5, 1); edges(g, ox, oy, nb, (n) => n === T.GRASS, GR); break; }
    case T.WATER: case T.DEEP: case T.RIVER: {
      const d = Math.min(1, depth / 5);
      const base = t === T.RIVER ? [60, 150, 200] : [Math.round(70 - 40 * d), Math.round(170 - 70 * d), Math.round(210 - 50 * d)];
      px(g, ox, oy, 32, 32, `rgb(${base})`);
      for (let i = 0; i < 6; i++) px(g, ox + Math.floor(hash(tx, ty, 70 + i) * 28), oy + Math.floor(hash(tx, ty, 75 + i) * 30), 4, 1, `rgba(255,255,255,${0.05 + 0.05 * (1 - d)})`);
      // wet edge / foam
      const land = (n) => n !== T.WATER && n !== T.DEEP && n !== T.RIVER && n !== T.DOCK && n !== T.BRIDGE && n != null;
      if (land(nb.n)) { px(g, ox, oy, 32, 4, "rgba(255,255,255,0.35)"); px(g, ox, oy + 4, 32, 2, "rgba(255,255,255,0.15)"); }
      if (land(nb.s)) px(g, ox, oy + 29, 32, 3, "rgba(255,255,255,0.3)");
      if (land(nb.w)) px(g, ox, oy, 3, 32, "rgba(255,255,255,0.3)");
      if (land(nb.e)) px(g, ox + 29, oy, 3, 32, "rgba(255,255,255,0.3)");
      break;
    }
    case T.CLIFF: {
      px(g, ox, oy, 32, 32, RK[1]);
      for (let b = 0; b < 4; b++) { px(g, ox, oy + b * 8, 32, 2, RK[3]); px(g, ox, oy + b * 8 + 6, 32, 2, RK[4]); }
      for (let i = 0; i < 5; i++) { const cx = ox + Math.floor(hash(tx, ty, 11 + i) * 28); px(g, cx, oy + Math.floor(hash(tx, ty, 17 + i) * 26), 1, 6, "#3e3630"); }
      if (nb.n !== T.CLIFF) { px(g, ox, oy, 32, 3, "#5d9a3c"); px(g, ox, oy + 3, 32, 1, "#3f6d2a"); }
      if (nb.s !== T.CLIFF) px(g, ox, oy + 28, 32, 4, "rgba(0,0,0,0.25)");
      break;
    }
    case T.ROCK: { px(g, ox, oy, 32, 32, "#8a8f74"); speckle(g, ox, oy, ["#7a7f66", "#9aa084", "#6e735c", "#a8ad93"], 26, tx, ty, 9); break; }
    case T.SNOW: { px(g, ox, oy, 32, 32, "#e8f0f7"); speckle(g, ox, oy, ["#d3e0ec", "#ffffff", "#c4d4e3"], 20, tx, ty, 13); break; }
    case T.TEA: {
      px(g, ox, oy, 32, 32, "#6b5033"); speckle(g, ox, oy, ["#5c442b", "#7a5c3c"], 10, tx, ty, 4);
      const c = ["#1f5a2a", "#2a6d33", "#36823e", "#4a9a4c", "#66b35f"];
      g.fillStyle = "rgba(0,0,0,0.25)"; g.beginPath(); g.ellipse(ox + 16, oy + 26, 16, 5, 0, 0, 7); g.fill();
      for (let i = 0; i < 18; i++) { const a = hash(tx, ty, i) * 6.28, r = hash(ty, tx, i) * 12; px(g, ox + 16 + Math.cos(a) * r * 1.3 - 2, oy + 14 + Math.sin(a) * r * 0.7 - 2, 4, 4, c[Math.min(4, Math.floor(i / 4))]); }
      break;
    }
    case T.DOCK: {
      px(g, ox, oy, 32, 32, "#3a8ab8");
      for (let i = 0; i < 4; i++) { px(g, ox, oy + i * 8, 32, 7, i % 2 ? "#8a5a32" : "#9a6a3c"); px(g, ox, oy + i * 8 + 7, 32, 1, "#4a2e18"); px(g, ox + 4 + i * 7, oy + i * 8 + 2, 1, 1, "#3a2010"); }
      break;
    }
    case T.BRIDGE: {
      px(g, ox, oy, 32, 32, "#315c60");
      for (let i = 0; i < 4; i++) {
        const x = ox + i * 8;
        px(g, x + 1, oy + 4, 6, 24, i % 2 ? "#72928a" : "#829d91");
        px(g, x, oy + 4, 1, 24, "#263f46");
        px(g, x + 7, oy + 4, 1, 24, "#263f46");
        px(g, x + 3, oy + 9 + (i % 2) * 3, 2, 2, "#c5b77d");
      }
      px(g, ox, oy, 32, 4, "#263f46"); px(g, ox, oy + 28, 32, 4, "#263f46");
      px(g, ox, oy + 1, 32, 1, "#a4b8a0"); px(g, ox, oy + 30, 32, 1, "#a4b8a0");
      for (let i = 0; i < 4; i++) { px(g, ox + 3 + i * 8, oy, 2, 4, "#d2bd75"); px(g, ox + 3 + i * 8, oy + 28, 2, 4, "#d2bd75"); }
      break;
    }
    case T.FLOOR: { const im = sprites.interior_floor || sprites.floor_wood; if (im?.width) { let pat=floorPatterns.get(g); if(!pat){pat=g.createPattern(im,"repeat");if(pat)floorPatterns.set(g,pat);} if(pat){g.fillStyle=pat;g.fillRect(ox,oy,32,32);}else g.drawImage(im,ox,oy,32,32); } else px(g, ox, oy, 32, 32, "#a0744a"); break; }
    case T.CARPET: { px(g, ox, oy, 32, 32, "#8c2f39"); speckle(g, ox, oy, ["#7a2730", "#9c3a44"], 12, tx, ty, 2, 1); break; }
    case T.WALL: { const im = sprites.wall_stone; if (im?.width) g.drawImage(im, ox, oy, 32, 32); else px(g, ox, oy, 32, 32, "#555c70"); if (nb.s !== T.WALL) px(g, ox, oy + 28, 32, 4, "#d8c9a6"); break; }
    case T.UWSAND: { px(g, ox, oy, 32, 32, "#c2b98a"); speckle(g, ox, oy, ["#b0a878", "#d4cb9c", "#9e9768"], 20, tx, ty, 21, 1); break; }
    case T.UWROCK: { px(g, ox, oy, 32, 32, UW[4]); speckle(g, ox, oy, UW, 20, tx, ty, 22, 3); px(g, ox, oy, 32, 2, "rgba(255,255,255,0.08)"); break; }
    case T.STEPS: { px(g, ox, oy, 32, 32, RK[2]); for (let i = 0; i < 4; i++) { px(g, ox + 2, oy + i * 8, 28, 6, "#b6aa98"); px(g, ox + 2, oy + i * 8 + 6, 28, 2, "#5e544a"); } px(g, ox, oy, 2, 32, "#d9b44a"); px(g, ox + 30, oy, 2, 32, "#d9b44a"); break; }
    case T.HEDGE: {
      px(g, ox, oy, 32, 32, "#244b32");
      for (let i = 0; i < 12; i++) { const cx = ox + Math.floor(hash(tx, ty, 200 + i) * 28), cy = oy + Math.floor(hash(ty, tx, 220 + i) * 24); px(g, cx, cy, 6, 6, ["#2f6740", "#3d7d49", "#559451"][i % 3]); px(g, cx + 1, cy, 3, 2, "#76ad5d"); }
      px(g, ox, oy + 27, 32, 5, "#183a29"); break;
    }
    case T.FENCE: {
      drawTile(g, T.GRASS, ox, oy, tx, ty, nb, depth);
      const horizontal = nb.w === T.FENCE || nb.e === T.FENCE;
      if (horizontal) { px(g, ox, oy + 9, 32, 4, "#8a5a32"); px(g, ox, oy + 21, 32, 4, "#8a5a32"); px(g, ox, oy + 9, 32, 1, "#c18a50"); px(g, ox, oy + 21, 32, 1, "#c18a50"); }
      else { px(g, ox + 8, oy, 4, 32, "#8a5a32"); px(g, ox + 21, oy, 4, 32, "#8a5a32"); px(g, ox + 8, oy, 1, 32, "#c18a50"); px(g, ox + 21, oy, 1, 32, "#c18a50"); }
      px(g, ox + 13, oy + 3, 7, 29, "#6b4423"); px(g, ox + 13, oy + 3, 7, 3, "#c99a5f"); px(g, ox + 14, oy + 6, 2, 21, "#9a6a3c"); break;
    }
    case T.MOUNTAIN: {
      px(g, ox, oy, 32, 32, "#4f5154");
      g.fillStyle = "#737a7c"; g.beginPath(); g.moveTo(ox - 3, oy + 31); g.lineTo(ox + 15, oy + 2); g.lineTo(ox + 35, oy + 31); g.fill();
      g.fillStyle = "#969e9d"; g.beginPath(); g.moveTo(ox + 15, oy + 2); g.lineTo(ox + 22, oy + 31); g.lineTo(ox + 7, oy + 31); g.fill();
      g.fillStyle = "#d9e4e5"; g.beginPath(); g.moveTo(ox + 9, oy + 12); g.lineTo(ox + 15, oy + 2); g.lineTo(ox + 22, oy + 13); g.lineTo(ox + 17, oy + 11); g.lineTo(ox + 14, oy + 16); g.fill();
      px(g, ox, oy + 29, 32, 3, "#353b3d"); break;
    }
    default: px(g, ox, oy, 32, 32, "#0b1020");
  }
}
function edges(g, ox, oy, nb, isOther, pal) {
  const fr = (x, y, w, hh) => { for (let i = 0; i < Math.max(w, hh); i += 2) { const len = 1 + ((i * 7) % 3); if (w > hh) px(g, x + i, y, 2, len, pal[(i / 2) % 2 ? 2 : 1]); else px(g, x, y + i, len, 2, pal[(i / 2) % 2 ? 2 : 1]); } };
  if (isOther(nb.n)) fr(ox, oy, 32, 1);
  if (isOther(nb.s)) { for (let i = 0; i < 32; i += 2) px(g, ox + i, oy + 30 - ((i * 3) % 2), 2, 2 + ((i * 3) % 2), pal[1]); }
  if (isOther(nb.w)) fr(ox, oy, 1, 32);
  if (isOther(nb.e)) { for (let i = 0; i < 32; i += 2) px(g, ox + 30 - ((i * 5) % 2), oy + i, 2 + ((i * 5) % 2), 2, pal[1]); }
}

// ---------- characters ----------
const shade = (hex, amt) => { const n = parseInt(hex.slice(1), 16); let r = (n >> 16) + amt, gg = ((n >> 8) & 255) + amt, b = (n & 255) + amt; r = Math.max(0, Math.min(255, r)); gg = Math.max(0, Math.min(255, gg)); b = Math.max(0, Math.min(255, b)); return `rgb(${r},${gg},${b})`; };
const charCache = new Map();
// look: { gender, outfit }, dir: 0 down 1 left 2 right 3 up; mode: walk|run|bike|surf|swim|climb|scuba
export function charSprite(look, dir, frame, mode) {
  const key = JSON.stringify(look) + dir + frame + mode;
  let c = charCache.get(key); if (c) return c;
  if (charCache.size > 600) charCache.clear();
  c = document.createElement("canvas"); c.width = 40; c.height = 56;
  const g = c.getContext("2d"); g.translate(4, 6);
  drawChar(g, look, dir, frame, mode);
  charCache.set(key, c); return c;
}
// Uploaded trainer art is used for the default looks; customised outfits and
// special equipment keep the procedural renderer so wardrobe choices still show.
export function playerSprite(look, dir, frame, mode) {
  const girl = look.gender === "girl";
  const defaultLook = girl
    ? look.outfit.top === "#d9506b" && look.outfit.hairColor === "#3b2219" && look.outfit.cap === "none" && look.outfit.accessory === "none"
    : look.outfit.top === "#2f6fd1" && look.outfit.hairColor === "#22160f" && look.outfit.cap === "none" && look.outfit.accessory === "none";
  const im = sprites[girl ? "hero_girl" : "hero_boy"];
  if (!defaultLook || (mode !== "walk" && mode !== "run") || !im?.width) return charSprite(look, dir, frame, mode);
  const key = "trainer-" + (girl ? "girl" : "boy") + dir + (frame % 4);
  let c = charCache.get(key); if (c) return c;
  c = document.createElement("canvas"); c.width = 40; c.height = 56;
  const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
  g.drawImage(im, (frame % 4) * 64, dir * 64, 64, 64, -8, 0, 56, 56);
  charCache.set(key, c); return c;
}
function drawChar(g, look, dir, frame, mode) {
  const o = look.outfit; const girl = look.gender === "girl"; const U = 2;
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x * U, y * U, w * U, h * U); };
  const step = frame % 4; const legA = step === 1 ? -1 : 0, legB = step === 3 ? -1 : 0;
  const bob = (step === 1 || step === 3) && mode !== "bike" && mode !== "surf" ? -0.5 : 0;
  const sway = step === 1 ? 1 : step === 3 ? -1 : 0;
  const scuba = mode === "scuba", climb = mode === "climb", surf = mode === "surf";
  let top = o.top, bottom = o.bottom, shoes = o.shoes;
  if (scuba) { top = "#1d2230"; bottom = "#1d2230"; shoes = "#f2c230"; }
  if (surf) { top = girl ? "#2fb6c9" : "#1f8fbf"; bottom = girl ? "#22476b" : "#2c3550"; }
  if (climb) { shoes = "#5a3a20"; }
  const skin = o.skin, hair = o.hairColor;
  // under-items
  if (mode === "bike") drawBike(g, dir, frame);
  if (surf) { g.fillStyle = "#f2e5c4"; g.beginPath(); g.ellipse(16, 45, 17, 4.5, 0, 0, 7); g.fill(); g.fillStyle = "#e94f37"; g.fillRect(1, 44, 30, 2); }
  g.save(); g.translate(0, bob * U);
  const tx = girl ? 5 : 4, tw = girl ? 6 : 8;
  // long hair behind (girl) when facing down/left/right
  const longHair = girl && !scuba && !climb && o.hairStyle !== 1;
  if (longHair && dir !== 3) { R(3 + (sway > 0 ? 0 : 0), 6, 10, 9 + (o.hairStyle === 2 ? 0 : 0), shade(hair, -20)); if (dir === 0) { R(3 + sway * 0.5, 14, 2, 2, shade(hair, -30)); R(11 + sway * 0.5, 14, 2, 2, shade(hair, -30)); } }
  if (scuba && dir !== 0) R(5, 9, 6, 8, "#9aa4b0"); // tank
  // legs
  if (mode === "bike") { R(5, 16, 2, 4 + legA, bottom); R(9, 16, 2, 4 + legB, bottom); R(5, 20 + legA, 2, 1, shoes); R(9, 20 + legB, 2, 1, shoes); }
  else if (dir === 1 || dir === 2) { R(6 + legA, 16, 3, 5, shade(bottom, -15)); R(7 - legA, 16, 3, 5, bottom); R(6 + legA, 21, 4, 2, shoes); R(7 - legA, 21, 4, 2, shade(shoes, -20)); }
  else { R(5, 16, 3, 5 + legA, bottom); R(8, 16, 3, 5 + legB, bottom); R(5, 21 + legA, 3, 2, shoes); R(8, 21 + legB, 3, 2, shoes); if (scuba) { R(4, 22 + legA, 4, 1, "#f2c230"); R(8, 22 + legB, 4, 1, "#f2c230"); } }
  // torso
  const kurta = o.topStyle === "kurta" && !scuba && !surf;
  R(tx, 10, tw, kurta ? 8 : 6, top);
  R(tx, 10, tw, 1, shade(top, 30));
  R(tx, (kurta ? 17 : 15), tw, 1, shade(top, -40));
  if (!scuba && !surf && dir === 0) {
    if (o.topStyle === "hoodie") { R(tx + 2, 13, tw - 4, 2, shade(top, -25)); R(7, 10, 1, 3, "#eee"); R(9, 10, 1, 3, "#eee"); }
    if (o.topStyle === "jersey") { R(tx, 12, tw, 1, "#ffffff"); R(7, 13, 2, 2, "#ffffff"); }
    if (o.topStyle === "jacket") { R(7, 10, 2, 6, "#efe6d6"); R(tx, 10, 1, 6, shade(top, -30)); }
    if (kurta) { R(7, 10, 2, 4, shade(top, 40)); }
  }
  if (scuba) { R(tx, 12, tw, 1, "#2fb6c9"); }
  if (o.accessory === "scarf" && !scuba) R(tx, 10, tw, 2, "#f2c230");
  // arms
  const armSwing = mode === "walk" || mode === "run" ? sway : 0;
  if (climb) { R(tx - 2, 7 + (step % 2 ? -1 : 1), 2, 5, top); R(tx + tw, 7 + (step % 2 ? 1 : -1), 2, 5, top); R(tx - 2, 6 + (step % 2 ? -1 : 1), 2, 2, "#5a3a20"); R(tx + tw, 6 + (step % 2 ? 1 : -1), 2, 2, "#5a3a20"); }
  else if (dir === 1 || dir === 2) { R(7 + armSwing, 11, 2, 5, shade(top, -20)); R(7 + armSwing, 16, 2, 1, skin); }
  else { R(tx - 2, 10 + (armSwing > 0 ? -0.5 : 0), 2, 5, shade(top, -10)); R(tx + tw, 10 + (armSwing < 0 ? -0.5 : 0), 2, 5, shade(top, -10)); R(tx - 2, 15, 2, 1, skin); R(tx + tw, 15, 2, 1, skin); }
  if (climb && dir !== 3) { R(tx, 11, tw, 1, "#c8a46a"); }
  // head
  R(4, 3, 8, 7, skin); R(4, 9, 8, 1, shade(skin, -25));
  if (dir === 0) { R(6, 6, 1, 2, "#1a1a1a"); R(9, 6, 1, 2, "#1a1a1a"); R(7, 8, 2, 1, shade(skin, -45)); R(5, 7, 1, 1, "rgba(255,120,120,0.5)"); R(10, 7, 1, 1, "rgba(255,120,120,0.5)"); }
  if (dir === 1) { R(5, 6, 1, 2, "#1a1a1a"); R(4, 8, 2, 1, shade(skin, -45)); }
  if (dir === 2) { R(10, 6, 1, 2, "#1a1a1a"); R(10, 8, 2, 1, shade(skin, -45)); }
  if (o.accessory === "glasses" && dir !== 3 && !scuba) { if (dir === 0) { R(5, 6, 3, 2, "rgba(30,30,30,0.9)"); R(8, 6, 3, 2, "rgba(30,30,30,0.9)"); R(6, 6, 1, 1, "#8fd3ff"); R(9, 6, 1, 1, "#8fd3ff"); } else R(dir === 1 ? 4 : 9, 6, 3, 2, "rgba(30,30,30,0.9)"); }
  // hair / headgear
  if (scuba) { R(3, 2, 10, 4, "#1d2230"); R(3, 2, 1, 8, "#1d2230"); R(12, 2, 1, 8, "#1d2230"); if (dir !== 3) { R(dir === 1 ? 3 : dir === 2 ? 8 : 4, 5, dir === 0 ? 8 : 5, 3, "#7fd6ff"); R(dir === 1 ? 3 : dir === 2 ? 8 : 4, 5, dir === 0 ? 8 : 5, 1, "#2f3a4a"); } else R(3, 2, 10, 8, "#1d2230"); }
  else {
    const H = hair, Hd = shade(hair, -25), Hl = shade(hair, 30);
    if (dir === 3) { R(3, 2, 10, 8, H); R(4, 2, 8, 1, Hl); if (girl && !climb) { if (o.hairStyle === 1) { R(7, 9, 2, 5 + Math.abs(sway), Hd); } else { R(3 + sway * 0.5, 9, 10, 6, H); R(4 + sway * 0.5, 14, 8, 2, Hd); if (o.hairStyle === 2) R(7, 15, 2, 3, Hd); } } }
    else {
      R(3, 2, 10, 3, H); R(4, 1, 8, 1, H); R(4, 1, 6, 1, Hl);
      if (dir === 0) { R(3, 4, 1, 4, H); R(12, 4, 1, 4, H); if (!girl && o.hairStyle === 1) { R(4, 0, 2, 1, H); R(7, 0, 2, 1, H); R(10, 0, 2, 1, H); } if (!girl && o.hairStyle === 2) { R(3, 1, 2, 2, Hl); R(11, 1, 2, 2, Hl); } if (girl) { R(3, 4, 2, 6, H); R(11, 4, 2, 6, H); R(4, 4, 2, 1, Hd); } }
      if (dir === 1) { R(7, 2, 6, 6, H); R(12, 4, 1, 5, Hd); if (girl && longHair) { R(9 + sway * 0.5, 6, 4, 8, H); } if (girl && o.hairStyle === 1) R(12, 4, 2, 6 + Math.abs(sway), Hd); }
      if (dir === 2) { R(3, 2, 6, 6, H); R(3, 4, 1, 5, Hd); if (girl && longHair) { R(3 + sway * 0.5, 6, 4, 8, H); } if (girl && o.hairStyle === 1) R(2, 4, 2, 6 + Math.abs(sway), Hd); }
      if (girl && o.hairStyle === 2 && dir === 0) { R(11, 10, 2, 5, Hd); R(11, 15, 2, 1, "#e94f37"); }
    }
    if (climb) { R(3, 1, 10, 3, "#f2c230"); R(3, 3, 10, 1, "#c99a1a"); R(4, 1, 4, 1, "#fff3a8"); if (girl && dir !== 0) R(dir === 1 ? 12 : dir === 2 ? 2 : 7, 6, 2, 4, shade(hair, -20)); }
    else if (o.cap === "cap") { R(3, 1, 10, 2, "#c0392b"); R(3, 1, 10, 1, "#e05a4a"); if (dir === 0) R(4, 3, 8, 1, "#8e2a20"); if (dir === 1) R(1, 3, 5, 1, "#8e2a20"); if (dir === 2) R(10, 3, 5, 1, "#8e2a20"); }
    else if (o.cap === "beanie") { R(3, 0, 10, 3, "#3a6ea5"); R(3, 2, 10, 1, "#2a4e75"); R(7, -1, 2, 1, "#f2f2f2"); }
  }
  g.restore();
}
function drawBike(g, dir, frame) {
  g.strokeStyle = "#222"; g.lineWidth = 2;
  const spin = frame % 2;
  if (dir === 1 || dir === 2) {
    [7, 25].forEach((x) => { g.beginPath(); g.arc(x, 42, 6, 0, 7); g.stroke(); g.fillStyle = spin ? "#777" : "#999"; g.fillRect(x - 1, 41, 2, 2); });
    g.strokeStyle = "#d43c3c"; g.lineWidth = 3; g.beginPath(); g.moveTo(7, 42); g.lineTo(15, 34); g.lineTo(25, 42); g.moveTo(15, 34); g.lineTo(dir === 2 ? 23 : 9, 32); g.stroke();
  } else { g.fillStyle = "#222"; g.fillRect(14, 30, 4, 16); g.fillStyle = "#d43c3c"; g.fillRect(14, 32, 4, 6); g.fillStyle = "#555"; g.fillRect(8, dir === 0 ? 30 : 32, 16, 2); }
}

// ---------- props ----------
export function drawProp(g, kind, x, y, t, extra: any = {}) {
  const R = (a, b, w, h, c) => px(g, x + a, y + b, w, h, c);
  switch (kind) {
    case "sign": R(14, 18, 4, 14, "#6b4423"); R(2, 4, 28, 16, "#a8743f"); R(2, 4, 28, 2, "#c99a5f"); R(2, 18, 28, 2, "#6b4423"); R(6, 9, 20, 2, "#4a2e18"); R(6, 13, 14, 2, "#4a2e18"); if (extra.glow) { g.fillStyle = `rgba(255,240,150,${0.15 + 0.1 * Math.sin(t * 3)})`; g.fillRect(x, y + 2, 32, 20); } break;
    case "talk": R(14, 18, 4, 14, "#6b4423"); R(0, 2, 32, 18, "#2fa84f"); R(0, 2, 32, 2, "#5fd07a"); g.fillStyle = "#fff"; g.font = "bold 7px monospace"; g.fillText("LET'S", x + 5, y + 11); g.fillText("TALK", x + 7, y + 18); break;
    case "notice": R(2, 20, 3, 12, "#5a3a20"); R(27, 20, 3, 12, "#5a3a20"); R(0, 2, 32, 22, "#7a5232"); R(2, 4, 28, 18, "#c9a877"); R(5, 6, 8, 6, "#fff"); R(16, 7, 10, 5, "#f2e5a0"); R(7, 14, 9, 6, "#a6d8f0"); R(19, 14, 7, 6, "#f5b3b3"); R(8, 6, 2, 1, "#e94f37"); break;
    case "mailbox": R(14, 16, 4, 16, "#5a3a20"); R(6, 4, 20, 13, "#2b5fa6"); R(6, 4, 20, 3, "#4a82d0"); R(24, 2, 2, 8, "#e94f37"); R(22, 2, 4, 3, "#e94f37"); break;
    case "lamp": R(14, 6, 4, 26, "#2c2c34"); R(10, 0, 12, 8, "#3a3a44"); R(12, 2, 8, 5, extra.night ? "#ffe9a0" : "#d8d2b0"); break;
    case "tent": { const c = extra.color || "#d35400"; g.fillStyle = c; g.beginPath(); g.moveTo(x + 2, y + 30); g.lineTo(x + 32, y - 8); g.lineTo(x + 62, y + 30); g.fill(); g.fillStyle = shade(c, -40); g.beginPath(); g.moveTo(x + 26, y + 30); g.lineTo(x + 32, y + 8); g.lineTo(x + 38, y + 30); g.fill(); break; }
    case "campfire": { R(4, 22, 24, 4, "#5a3a20"); R(8, 18, 16, 4, "#6b4423"); const f = Math.sin(t * 12) * 2; g.fillStyle = "#ff7a1a"; g.beginPath(); g.moveTo(x + 8, y + 20); g.quadraticCurveTo(x + 16, y - 4 + f, x + 24, y + 20); g.fill(); g.fillStyle = "#ffd23f"; g.beginPath(); g.moveTo(x + 12, y + 20); g.quadraticCurveTo(x + 16, y + 6 - f, x + 20, y + 20); g.fill(); break; }
    case "stage": R(0, 10, 128, 40, "#3a2a4a"); R(0, 10, 128, 4, "#6c4f8a"); R(6, -30, 6, 42, "#222"); R(116, -30, 6, 42, "#222"); R(6, -34, 116, 6, "#222"); for (let i = 0; i < 4; i++) { g.fillStyle = `hsla(${(t * 60 + i * 90) % 360},90%,60%,0.8)`; g.fillRect(x + 20 + i * 26, y - 26, 10, 6); } g.fillStyle = "#fff"; g.font = "bold 9px monospace"; g.fillText("HACK TILL DAWN", x + 24, y + 32); break;
    case "terminal": R(4, 14, 24, 18, "#3a3f4a"); R(2, 0, 28, 18, "#20242c"); R(4, 2, 24, 14, "#0c2a1a"); g.fillStyle = "#3dff8a"; for (let i = 0; i < 3; i++) g.fillRect(x + 6, y + 4 + i * 4, 6 + ((i * 7 + Math.floor(t * 4)) % 14), 2); if (Math.floor(t * 2) % 2) g.fillRect(x + 6, y + 14, 3, 1); break;
    case "frame": { R(0, 0, 32, 26, "#6b4423"); R(2, 2, 28, 22, "#c99a5f"); R(4, 4, 24, 18, extra.color || "#8fb8d8"); R(4, 16, 24, 6, "rgba(40,90,40,0.6)"); R(18, 6, 6, 6, "#fff3a8"); break; }
    case "post": R(14, 18, 4, 14, "#5a3a20"); drawProp(g, "frame", x, y - 6, t, extra); break;
    case "case": { R(2, 10, 28, 22, "#5a3a20"); R(4, 0, 24, 14, "rgba(180,220,255,0.5)"); g.fillStyle = extra.color || "#f2c230"; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; const r = i % 2 ? 4 : 7; g.lineTo(x + 16 + Math.cos(a) * r, y + 7 + Math.sin(a) * r); } g.fill(); R(14, 5, 4, 4, "#fff"); g.fillStyle = `rgba(255,255,255,${0.3 + 0.3 * Math.sin(t * 2)})`; g.fillRect(x + 6, y + 1, 3, 10); break; }
    case "chest": R(4, 12, 24, 16, "#8a5a2c"); R(4, 8, 24, 6, "#a8743f"); R(4, 12, 24, 2, "#d9b44a"); R(14, 12, 4, 6, "#d9b44a"); R(4, 26, 24, 2, "#4a2e18"); break;
    case "capsule": R(8, 4, 16, 24, "#c0c6d0"); R(8, 4, 16, 4, "#e6ebf2"); R(10, 14, 12, 3, "#2fb6c9"); R(8, 26, 16, 2, "#6c7480"); break;
    case "bottle": R(12, 14, 8, 14, "rgba(160,230,200,0.7)"); R(14, 10, 4, 4, "rgba(160,230,200,0.7)"); R(14, 8, 4, 2, "#8a5a2c"); R(13, 18, 6, 6, "#f3e0ad"); break;
    case "seaweed": { g.strokeStyle = "#2f8f5b"; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x + 8 + k * 8, y + 32); for (let i = 1; i <= 6; i++) g.lineTo(x + 8 + k * 8 + Math.sin(t * 2 + i * 0.8 + k) * (i * 0.8), y + 32 - i * 7); g.stroke(); } break; }
    case "coral": { const c = extra.color || "#ff7a8a"; g.fillStyle = c; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + 6 + i * 5, y + 22 - (i % 2) * 8, 5, 0, 7); g.fill(); } R(4, 22, 24, 10, shade(c, -40)); break; }
    case "wreck": { R(0, 20, 160, 50, "#5a3a20"); R(0, 20, 160, 6, "#7a5232"); for (let i = 0; i < 6; i++) R(10 + i * 26, 30, 16, 4, "#3a2410"); R(70, -40, 8, 62, "#4a2e18"); R(40, -30, 70, 4, "#4a2e18"); g.fillStyle = "rgba(220,220,200,0.5)"; g.beginPath(); g.moveTo(x + 78, y - 36); g.lineTo(x + 120, y - 10); g.lineTo(x + 78, y); g.fill(); R(130, 30, 14, 14, "#0e1a2a"); break; }
    case "flag": { R(4, 0, 3, 32, "#ddd"); const w = Math.sin(t * 5) * 2; g.fillStyle = "#e94f37"; g.beginPath(); g.moveTo(x + 7, y + 1); g.lineTo(x + 28, y + 6 + w); g.lineTo(x + 7, y + 12); g.fill(); g.fillStyle = "#fff"; g.font = "bold 6px monospace"; g.fillText("AK", x + 10, y + 9); break; }
    case "wardrobe": R(0, -20, 32, 52, "#7a4a28"); R(2, -18, 13, 46, "#9a6238"); R(17, -18, 13, 46, "#9a6238"); R(13, 0, 2, 6, "#d9b44a"); R(17, 0, 2, 6, "#d9b44a"); break;
    case "mirror": R(6, -14, 20, 30, "#d9b44a"); R(8, -12, 16, 26, "#bfe3f2"); g.fillStyle = "rgba(255,255,255,0.6)"; g.fillRect(x + 10, y - 10, 3, 14); break;
    case "window": { const c = extra.sky || "#8fd3ff"; R(2, 2, 28, 24, "#6b4423"); R(4, 4, 24, 20, c); R(15, 4, 2, 20, "#6b4423"); R(4, 13, 24, 2, "#6b4423"); if (extra.night) { R(20, 6, 4, 4, "#fff6c8"); } else R(6, 6, 5, 5, "#fff3a8"); break; }
    case "board": R(0, 0, 32, 26, "#4a2e18"); R(2, 2, 28, 22, "#2f4a3a"); g.fillStyle = "#e6f2e6"; for (let i = 0; i < 4; i++) g.fillRect(x + 5, y + 6 + i * 4, 10 + ((i * 9) % 12), 1); break;
    case "desk": R(0, 10, 32, 20, "#7a4a28"); R(0, 10, 32, 3, "#9a6238"); R(4, 2, 12, 9, "#2b5fa6"); R(20, 4, 8, 6, "#f3e0ad"); break;
    case "rack": R(2, 0, 4, 32, "#5a3a20"); R(26, 0, 4, 32, "#5a3a20"); R(2, 4, 28, 3, "#5a3a20"); if (extra.board) { R(8, 2, 6, 28, "#f2e5c4"); R(10, 2, 2, 28, "#e94f37"); R(18, 2, 6, 28, "#7fd6ff"); } else { R(8, 8, 10, 8, "#f2c230"); g.strokeStyle = "#c8a46a"; g.lineWidth = 2; g.beginPath(); g.arc(x + 22, y + 20, 5, 0, 7); g.stroke(); } break;
    case "shed": R(0, 4, 64, 28, "#8a5a32"); R(-4, -4, 72, 10, "#6b3a1a"); R(4, 12, 56, 20, "#3a2a1a"); g.save(); g.translate(x + 18, y - 10); drawBike(g, 2, 0); g.restore(); break;
    case "bike": g.save(); g.translate(x, y - 14); drawBike(g, 2, 0); g.restore(); break;
    case "orb": { const b = Math.sin(t * 3) * 2; g.fillStyle = "rgba(0,0,0,0.25)"; g.beginPath(); g.ellipse(x + 16, y + 28, 7, 2.5, 0, 0, 7); g.fill(); g.fillStyle = extra.color || "#7fd6ff"; g.beginPath(); g.arc(x + 16, y + 14 + b, 7, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.8)"; g.fillRect(x + 12, y + 10 + b, 3, 3); g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 1; g.beginPath(); g.arc(x + 16, y + 14 + b, 9 + Math.sin(t * 4), 0, 7); g.stroke(); break; }
    case "banana": { R(14, 8, 4, 24, "#7a6a3a"); g.fillStyle = "#3f9b4a"; for (let i = 0; i < 5; i++) { g.save(); g.translate(x + 16, y + 10); g.rotate(-1.2 + i * 0.6 + Math.sin(t + i) * 0.05); g.fillRect(0, -3, 22, 6); g.restore(); } break; }
    case "rope": R(14, -4, 3, 40, "#c8a46a"); for (let i = 0; i < 5; i++) R(13, i * 8, 5, 2, "#a8844a"); break;
    case "waterfall": {
      const width=(extra.w||8)*32,top=y-176;
      g.fillStyle='#28352e';g.fillRect(x,top,width,184);
      g.fillStyle='#536454';g.beginPath();g.moveTo(x,top+34);g.lineTo(x+36,top+8);g.lineTo(x+78,top+24);g.lineTo(x+115,top+5);g.lineTo(x+154,top+20);g.lineTo(x+196,top+3);g.lineTo(x+width,top+30);g.lineTo(x+width,top+56);g.lineTo(x,top+56);g.closePath();g.fill();
      g.fillStyle='#849078';for(let i=0;i<8;i++){const rx=x+i*(width/8);g.fillRect(rx+3,top+14+(i%3)*5,width/9,12+(i%2)*8);}
      g.fillStyle='#1f4059';g.fillRect(x+22,top+47,width-44,112);
      const fall=g.createLinearGradient(0,top+48,0,top+158);fall.addColorStop(0,'#2c70a1');fall.addColorStop(.42,'#55a9d8');fall.addColorStop(1,'#b7e9f4');g.fillStyle=fall;g.fillRect(x+28,top+50,width-56,105);
      for(let i=0;i<20;i++){
        const lane=x+34+(i*37)%(width-68),yy=top+52+((t*(72+i%4*11)+i*23)%100);
        g.fillStyle=i%3===0?'rgba(234,251,255,.82)':'rgba(172,228,247,.7)';g.fillRect(lane,yy,i%4===0?4:2,8+(i%4)*4);
      }
      g.fillStyle='#dff7f8';g.fillRect(x+12,top+148,width-24,13);
      g.fillStyle='#4a9cc2';g.fillRect(x+4,top+161,width-8,20);
      g.fillStyle='rgba(255,255,255,.82)';for(let i=0;i<18;i++){const fx=x+8+i*(width-16)/18+Math.sin(t*2+i)*3;g.beginPath();g.ellipse(fx,y-15+Math.sin(t*3+i)*2,7+(i%3),2.5,0,0,7);g.fill();}
      g.fillStyle='#34463a';g.fillRect(x,top+172,18,12);g.fillRect(x+width-18,top+172,18,12);
      g.fillStyle='rgba(218,244,255,.55)';for(let i=0;i<10;i++){const sx=x+16+(i*29)%(width-32),sy=top+42+((t*36+i*19)%120);g.fillRect(sx,sy,2,4);}
      break;
    }
    case "bench": R(2, 14, 28, 5, "#8a5a2b"); R(2, 8, 28, 4, "#a06a35"); R(4, 19, 3, 9, "#5a3a1a"); R(25, 19, 3, 9, "#5a3a1a"); break;
    case "spice": { R(12, 18, 8, 14, "#6b4a2a"); g.fillStyle = "#2f7a3a"; g.beginPath(); g.arc(x + 16, y + 14, 12, 0, 7); g.fill(); g.fillStyle = "#c0392b"; for (let i = 0; i < 6; i++) g.fillRect(x + 8 + (i * 7) % 18, y + 8 + (i * 5) % 12, 3, 3); break; }
    case "viewpoint": R(4, 20, 24, 12, "#7a7f66"); R(12, 6, 8, 16, "#3a3f4a"); R(8, 2, 16, 8, "#20242c"); R(10, 4, 4, 4, "#7fd6ff"); R(18, 4, 4, 4, "#7fd6ff"); break;
    case "bookshelf-skill": { const im = sprites.bookshelf; if (im?.width) g.drawImage(im, x, y - 30, 32, 52); break; }
  }
}
export { shade, hash };
