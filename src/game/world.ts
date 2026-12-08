// @ts-nocheck
// World layout: tiles, zones, buildings, props, NPCs and interiors. Coordinates are in 32px tiles.
import { T, hash } from "./art";
import * as P from "./data/portfolio";
import { defaultOutfit, store } from "./store";
import { installLandmarks } from "./landmarks";

export const W = 120, H = 90;
export const ZONES = [
  { id: "chaya", name: "Chaya Kada", rect: [51, 48, 12, 7], music: "village", amb: "village", entry: [56, 52] },
  { id: "river", name: "River", rect: [102, 22, 5, 50], music: "river", amb: "river", entry: [101, 30] },
  { id: "mountain", name: "Mountain", rect: [88, 0, 32, 24], music: "mountain", amb: "mountain", entry: [96, 23] },
  { id: "start", name: "Start Village", rect: [50, 36, 22, 20], music: "village", amb: "village", entry: [57, 45] },
  { id: "colony", name: "Code Colony", rect: [68, 31, 34, 25], music: "colony", amb: "village", entry: [72, 46] },
  { id: "reporow", name: "Repo Row", rect: [66, 56, 36, 10], music: "colony", amb: "village", entry: [74, 61] },
  { id: "campus", name: "Campus Quarter", rect: [11, 29, 39, 30], music: "campus", amb: "village", entry: [46, 46] },
  { id: "memory", name: "Memory Lane", rect: [47, 57, 19, 30], music: "memory", amb: "village", entry: [60, 58] },
  { id: "friends", name: "Friends' Village", rect: [8, 60, 39, 28], music: "friends", amb: "forest", entry: [44, 68] },
  { id: "ridge", name: "Hackathon Ridge", rect: [12, 2, 38, 26], music: "ridge", amb: "ridge", entry: [33, 25] },
  { id: "tea", name: "Tea Hills", rect: [50, 3, 37, 28], music: "forest", amb: "forest", entry: [60, 31] },
  { id: "lake", name: "Lake & Dock", rect: [66, 66, 44, 24], music: "lake", amb: "lake", entry: [81, 69] },
  { id: "forest", name: "Eastern Forest", rect: [107, 22, 13, 46], music: "forest", amb: "forest", entry: [108, 46] },
];
export function zoneAt(x, y) { for (const z of ZONES) { const [a, b, w, h] = z.rect; if (x >= a && y >= b && x < a + w && y < b + h) return z; } return { id: "wilds", name: "Wilds", music: "forest", amb: "forest" }; }

export const WALK = new Set([T.GRASS, T.PATH, T.ROAD, T.SAND, T.ROCK, T.DOCK, T.FLOWER, T.DARK, T.BRIDGE, T.SNOW, T.FLOOR, T.CARPET, T.UWSAND, T.STEPS]);
export const WATERS = new Set([T.WATER, T.DEEP, T.RIVER]);
export function surfaceOf(t) { return ({ [T.GRASS]: "grass", [T.FLOWER]: "grass", [T.DARK]: "grass", [T.PATH]: "dirt", [T.ROAD]: "stone", [T.ROCK]: "stone", [T.STEPS]: "stone", [T.SAND]: "sand", [T.UWSAND]: "sand", [T.DOCK]: "wood", [T.BRIDGE]: "wood", [T.FLOOR]: "wood", [T.CARPET]: "carpet", [T.SNOW]: "snow", [T.CLIFF]: "stone" })[t] || "grass"; }

function makeScene(id, w, h, fill) { return { id, w, h, tiles: new Uint8Array(w * h).fill(fill), depth: new Uint8Array(w * h), objects: [], solid: new Map(), inter: new Map(), reserved: new Uint8Array(w * h) }; }
const idx = (s, x, y) => y * s.w + x;
export function tileAt(s, x, y) { if (x < 0 || y < 0 || x >= s.w || y >= s.h) return T.VOID; return s.tiles[idx(s, x, y)]; }
function set(s, x, y, t) { if (x >= 0 && y >= 0 && x < s.w && y < s.h) s.tiles[idx(s, x, y)] = t; }
function rect(s, x, y, w, h, t) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(s, i, j, t); }
function reserve(s, x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < s.w && j < s.h) s.reserved[idx(s, i, j)] = 1; }
export function addObj(s, o) {
  s.objects.push(o);
  (o.solidTiles || []).forEach(([x, y]) => s.solid.set(x + "," + y, o));
  (o.interTiles || (o.interact ? [[o.x, o.y]] : [])).forEach(([x, y]) => s.inter.set(x + "," + y, o));
  return o;
}
const prop = (s, x, y, kind, opts: any = {}) => { reserve(s, x - 1, y - 1, (opts.w || 1) + 2, 3); return addObj(s, { kind: "prop", prop: kind, x, y, solidTiles: opts.solid === false ? [] : Array.from({ length: opts.w || 1 }, (_, i) => [x + i, y]), interTiles: opts.interact ? Array.from({ length: opts.w || 1 }, (_, i) => [x + i, y]) : [], ...opts }); };
const sprite = (s, x, y, img, sc = 1, solid = true, opts: any = {}) => addObj(s, { kind: "sprite", img, x, y, s: sc, solidTiles: solid ? [[x, y]] : [], ...opts });

// Solid tile borders make each region read like a Pokémon route: the only land
// crossings are the marked gates. Water and mountain tiles remain natural walls.
function borderRect(s, r, tile, gates: string[] = [], skipWater = false) {
  const [rx, ry, rw, rh] = r; const open = new Set(gates);
  const put = (x, y) => {
    if (open.has(x + "," + y)) { if (!WATERS.has(tileAt(s, x, y))) set(s, x, y, T.PATH); reserve(s, x, y, 1, 1); return; }
    if (skipWater && WATERS.has(tileAt(s, x, y))) return;
    set(s, x, y, tile); reserve(s, x, y, 1, 1);
  };
  for (let x = rx; x < rx + rw; x++) { put(x, ry); put(x, ry + rh - 1); }
  for (let y = ry + 1; y < ry + rh - 1; y++) { put(rx, y); put(rx + rw - 1, y); }
}
function borderLine(s, horizontal, fixed, from, to, tile, gates: string[] = []) {
  const open = new Set(gates);
  for (let i = from; i <= to; i++) { const x = horizontal ? i : fixed, y = horizontal ? fixed : i; if (open.has(x + "," + y)) { set(s, x, y, T.PATH); reserve(s, x, y, 1, 1); } else if (!WATERS.has(tileAt(s, x, y))) { set(s, x, y, tile); reserve(s, x, y, 1, 1); } }
}

// Buildings use the cottage sprite from the uploaded pack, recoloured per building.
function building(s, x, y, sc, opts) {
  const drawWidth = opts.drawWidth || 146, drawHeight = opts.drawHeight || 127;
  const w = Math.ceil((drawWidth * sc) / 32), h = Math.ceil((drawHeight * sc) / 32);
  const door = [x + Math.floor(((opts.doorFraction ?? (96 / 146)) * drawWidth * sc) / 32), y + h - 1];
  const solidTiles = [];
  for (let j = y + Math.floor(h * 0.3); j < y + h; j++) for (let i = x; i < x + w; i++) { solidTiles.push([i, j]); if ([T.FENCE,T.HEDGE].includes(tileAt(s,i,j))) set(s,i,j,T.GRASS); }
  reserve(s, x - 1, y - 1, w + 2, h + 3);
  const o = addObj(s, { kind: "building", x, y, s: sc, w, h, drawWidth, drawHeight, door, solidTiles, interTiles: [door], ...opts });
  // Open a real approach through boundary fences, not a single isolated tile.
  for (let j = door[1] + 1; j <= door[1] + 3; j++) {
    set(s, door[0], j, tileAt(s, door[0], j) === T.ROAD ? T.ROAD : T.PATH);
    reserve(s, door[0], j, 1, 1);
  }
  return o;
}

const NPC_LOOKS = [
  { gender: "boy", outfit: { ...defaultOutfit("boy"), top: "#3f9b4a", hairColor: "#1a1a1a" } },
  { gender: "girl", outfit: { ...defaultOutfit("girl"), top: "#8e44ad", hairColor: "#5a2d12", hairStyle: 1 } },
  { gender: "boy", outfit: { ...defaultOutfit("boy"), top: "#e67e22", topStyle: "jersey", hairStyle: 1 } },
  { gender: "girl", outfit: { ...defaultOutfit("girl"), top: "#16a085", topStyle: "jacket", hairStyle: 2, hairColor: "#2a1a10" } },
  { gender: "boy", outfit: { ...defaultOutfit("boy"), top: "#7f8c8d", topStyle: "jacket", accessory: "glasses", skin: "#a86f4c" } },
  { gender: "girl", outfit: { ...defaultOutfit("girl"), top: "#f2c230", topStyle: "hoodie", hairColor: "#1a1a1a", skin: "#b27a55" } },
  { gender: "boy", outfit: { ...defaultOutfit("boy"), top: "#c0392b", cap: "cap", skin: "#8d5a3b" } },
];
export const lookFor = (i) => NPC_LOOKS[i % NPC_LOOKS.length];
const genderLook = (gender, i) => {
  const looks = NPC_LOOKS.map((look, index) => ({ look, index })).filter(({ look }) => look.gender === (gender === "female" ? "girl" : "boy"));
  return looks[i % looks.length].look;
};
function npc(s, x, y, opts) { reserve(s, x - 1, y - 1, 3, 3); return addObj(s, { kind: "npc", x, y, fx: x, fy: y, hx: x, hy: y, dir: 0, frame: 0, look: lookFor(opts.lookIdx ?? Math.floor(hash(x, y) * 7)), voice: { pitch: 0.8 + hash(y, x) * 0.8, rate: 0.9 + hash(x, x) * 0.3 }, solidTiles: [], interTiles: [], ...opts }); }

const TREE_SETS = {
  village: [["tree_apple", 1.3], ["tree_apple2", 1.3], ["t_fruit_tree1", 0.75], ["t_flower_tree1", 0.75], ["tree_round", 1.4], ["pack_summer_tree_large", 0.3], ["pack_summer_tree_medium", 0.33], ["pack_summer_tree_small", 0.35]],
  forest: [["tree_dark", 1.3], ["tree_big", 1.3], ["tree_dark2", 1.3], ["t_tree1", 0.8], ["t_tree2", 0.8], ["t_autumn_tree1", 0.8]],
  ridge: [["t_christmas_tree1", 0.8], ["t_moss_tree1", 0.8], ["tree_dark", 1.2]],
  lake: [["t_palm_tree1_1", 0.8], ["t_palm_tree2_1", 0.8]],
  mountain: [["t_christmas_tree1", 0.75], ["pine_bush", 1.2]],
  snow: [["t_snow_christmass_tree1", 0.75], ["t_snow_tree1", 0.75]],
  tea: [["t_moss_tree1", 0.8], ["t_tree2", 0.8], ["pack_summer_tree_medium", 0.33]],
};
function tree(s, x, y, set) { const list = TREE_SETS[set]; const [img, sc] = list[Math.floor(hash(x, y, 5) * list.length)]; s.reserved[idx(s, x, y)] = 1; return addObj(s, { kind: "tree", img, s: sc * (0.9 + hash(y, x, 2) * 0.2), x, y, solidTiles: [[x, y]], flip: hash(x, y, 9) > 0.5 }); }

// -------------------------------------------------------------------------
export function buildOverworld(E) {
  const s = makeScene("overworld", W, H, T.GRASS);
  s.music = "village"; s.outdoor = true;
  // regions
  rect(s, 12, 2, 38, 26, T.DARK);
  rect(s, 88, 0, 32, 22, T.ROCK); rect(s, 88, 0, 32, 8, T.SNOW);
  rect(s, 88, 18, 32, 3, T.CLIFF); rect(s, 88, 10, 32, 2, T.CLIFF);
  for (let y = 0; y < 22; y++) { set(s, 86, y, T.MOUNTAIN); set(s, 87, y, T.MOUNTAIN); reserve(s, 86, y, 2, 1); }
  // tea rows
  for (let y = 6; y <= 27; y += 3) for (let x = 52; x <= 84; x++) if (!(x >= 59 && x <= 62) && x % 11 !== 0) set(s, x, y, T.TEA);
  // lake
  const lx = 90, ly = 80, rx = 18, ry = 8.5;
  for (let y = 60; y < H; y++) for (let x = 60; x < W; x++) { const d = Math.hypot((x - lx) / rx, (y - ly) / ry); if (d < 1) { set(s, x, y, d < 0.62 ? T.DEEP : T.WATER); s.depth[idx(s, x, y)] = Math.round((1 - d) * 8); } else if (d < 1.22) set(s, x, y, T.SAND); }
  // river with current from the mountain to the lake
  for (let y = 12; y <= 77; y++) for (let x = 104; x <= 106; x++) set(s, x, y, T.RIVER);
  for (let y = 12; y <= 77; y++) { if (tileAt(s, 103, y) !== T.RIVER && y > 21) set(s, 103, y, y > 72 ? T.SAND : T.GRASS); }
  // trail (descend only)
  [10, 11, 18, 19, 20].forEach((y) => set(s, 115, y, T.STEPS));
  // roads and paths
  rect(s, 3, 46, 101, 2, T.ROAD); rect(s, 104, 46, 3, 2, T.BRIDGE); rect(s, 107, 46, 10, 2, T.PATH);
  rect(s, 104, 61, 3, 1, T.BRIDGE); rect(s, 107, 61, 8, 1, T.PATH);
  rect(s, 60, 28, 2, 43, T.ROAD); rect(s, 59, 4, 4, 24, T.PATH);
  rect(s, 50, 29, 53, 2, T.PATH); rect(s, 96, 21, 2, 9, T.PATH);
  rect(s, 32, 14, 2, 32, T.PATH); rect(s, 18, 16, 30, 2, T.PATH);
  rect(s, 12, 37, 36, 1, T.PATH); rect(s, 12, 44, 36, 2, T.PATH); rect(s, 12, 55, 36, 2, T.PATH); rect(s, 46, 30, 2, 27, T.PATH);
  rect(s, 70, 39, 30, 2, T.PATH); rect(s, 62, 54, 38, 2, T.PATH); rect(s, 68, 61, 36, 1, T.PATH); rect(s, 62, 66, 41, 2, T.PATH); rect(s, 80, 66, 2, 5, T.PATH);
  rect(s, 48, 68, 12, 2, T.PATH); rect(s, 62, 68, 6, 2, T.PATH); rect(s, 48, 72, 12, 2, T.PATH);
  rect(s, 12, 68, 48, 2, T.PATH); rect(s, 20, 78, 22, 2, T.PATH); rect(s, 34, 70, 2, 8, T.PATH);
  rect(s, 52, 40, 18, 15, T.PATH); rect(s, 53, 49, 6, 6, T.FLOWER);
  for (let x = 82, y = 71; y <= 78; y++) set(s, x, y, T.DOCK); set(s, 81, 78, T.DOCK); set(s, 83, 78, T.DOCK);
  for (let y = 70; y <= 71; y++) for (let x = 79; x <= 84; x++) if (tileAt(s, x, y) === T.GRASS || tileAt(s, x, y) === T.SAND) set(s, x, y, T.SAND);

  // Connected routes between regions. These are the gates left open below.
  rect(s, 48, 16, 14, 2, T.PATH);       // Ridge ↔ Tea Hills
  rect(s, 96, 29, 2, 6, T.PATH);       // Tea Hills ↔ Mountain Pass ↔ Code Colony
  rect(s, 46, 55, 2, 15, T.PATH);      // Campus ↔ Friends' Village
  rect(s, 74, 54, 2, 17, T.PATH);      // Code Colony ↔ Repo Row ↔ Lake
  rect(s, 101, 61, 3, 1, T.PATH);      // Repo Row ↔ eastern bridge
  [21, 22].forEach((y) => set(s, 115, y, T.STEPS));

  // Continuous natural outer walls, then internal region boundaries.
  rect(s, 0, 0, W, 2, T.MOUNTAIN); rect(s, 0, H - 2, W, 2, T.HEDGE);
  rect(s, 0, 0, 3, H, T.HEDGE); rect(s, W - 3, 0, 3, H, T.MOUNTAIN);
  borderRect(s, [88, 0, 32, 22], T.MOUNTAIN, ["96,21", "97,21", "115,21"], true);
  borderRect(s, [12, 2, 38, 26], T.HEDGE, ["32,27", "33,27", "49,16", "49,17"]);
  borderRect(s, [50, 3, 37, 28], T.HEDGE, ["50,16", "50,17", "60,30", "61,30", "96,30", "97,30"]);
  borderRect(s, [11, 29, 39, 30], T.FENCE, ["32,29", "33,29", "49,46", "49,47", "46,58", "47,58"]);
  borderLine(s, true, 36, 50, 67, T.FENCE, ["60,36", "61,36"]);
  borderLine(s, true, 55, 50, 67, T.FENCE, ["60,55", "61,55"]);
  borderLine(s, true, 31, 68, 101, T.FENCE, ["96,31", "97,31"]);
  borderLine(s, true, 55, 68, 101, T.FENCE, ["74,55"]);
  borderLine(s, false, 101, 32, 54, T.FENCE, ["101,46", "101,47"]);
  borderRect(s, [66, 56, 36, 10], T.FENCE, ["74,56", "74,65", "101,61"]);
  borderRect(s, [47, 57, 19, 30], T.FENCE, ["60,57", "61,57", "47,68", "47,69", "65,68", "65,69"]);
  borderRect(s, [8, 60, 39, 28], T.HEDGE, ["46,60", "46,68", "46,69"]);
  borderRect(s, [107, 22, 13, 46], T.HEDGE, ["107,46", "107,47", "107,61"]);
  rect(s, 86, 2, 2, 20, T.MOUNTAIN);
  // Two-tile woodland trails form a loop; keep scenery out of these corridors.
  rect(s, 109, 38, 2, 24, T.PATH); rect(s, 113, 28, 2, 34, T.PATH);
  rect(s, 109, 38, 6, 2, T.PATH); rect(s, 109, 59, 6, 3, T.PATH);
  rect(s, 110, 28, 5, 2, T.PATH); rect(s, 109, 30, 2, 3, T.PATH);
  for (let y = 23; y < 67; y++) for (let x = 108; x < 117; x++) if (tileAt(s, x, y) === T.PATH) reserve(s, x, y, 1, 1);

  // flower patches
  for (let i = 0; i < 260; i++) { const x = Math.floor(hash(i, 1, 77) * W), y = Math.floor(hash(1, i, 77) * H); if (tileAt(s, x, y) === T.GRASS) set(s, x, y, T.FLOWER); }

  // ---- Start Village ----
  const home = building(s, 53, 38, 1.2, { name: "Anandhu's House", img: "pack_summer_house", drawWidth: 135, drawHeight: 180, doorFraction: 0.52, enter: () => E.enterInterior("home"), emblem: "AK" });
  prop(s, 63, 42, "notice", { interact: () => E.modal("stack"), label: "Notice Board" });
  prop(s, 66, 41, "shed", { w: 2, interact: () => E.bikeShed(), label: "Bicycle Shed" });
  prop(s, 59, 44, "mailbox", { interact: () => E.modal("contact"), label: "Mailbox" });
  prop(s, 62, 51, "talk", { interact: () => E.modal("contact"), label: "Let's Talk" });
  prop(s, 50, 45, "sign", { glow: true, interact: () => E.say({ speaker: "Signpost", pages: ["← Campus Quarter (Clubs) · ↑ Tea Hills & Hackathon Ridge", "→ Code Colony (Projects) · ↓ Memory Lane, Friends' Village & the Lake"] }) });
  [[52, 40], [69, 40], [52, 54], [69, 54]].forEach(([x, y]) => prop(s, x, y, "lamp", { lamp: true }));
  sprite(s, 65, 52, "pack_summer_well", 0.28);
  npc(s, 66, 49, { name: "Lab Researcher", portrait: "av_33", roam: 3, lookIdx: 4, talk: () => E.npcSay("Lab Researcher", "av_33", P.npcLines.lab) });

  // ---- Code Colony ----
  const pos = [[71, 34], [80, 34], [89, 34], [71, 49], [80, 49], [89, 49]];
  P.projects.forEach((pr, i) => {
    const [x, y] = pos[i];
    const b = building(s, x, y, 1.25, { name: pr.name, tint: pr.color, enter: () => E.enterInterior("project", pr), track: ["houses", pr.id] });
    npc(s, b.door[0] + 2, b.door[1] + 1, { name: pr.npc.name, portrait: pr.npc.portrait, roam: 0, lookIdx: i, talk: () => E.npcSay(pr.npc.name, pr.npc.portrait, [`I maintain ${pr.name}.`, pr.summary, "Step inside to see the screenshots and links!"]) });
  });
  prop(s, 70, 45, "sign", { glow: true, interact: () => E.say({ speaker: "Code Colony", pages: ["Every house here is one of Anandhu's projects.", "Repo Row (south) has cottages for his other GitHub repositories."] }) });
  // Repo Row & Code Colony cottages (filled from GitHub)
  const repoCoords: [number, number][] = [];
  for (let i = 0; i < 12; i++) repoCoords.push([70 + (i % 6) * 5, i < 6 ? 57 : 62]);
  for (let i = 0; i < 6; i++) repoCoords.push([70 + i * 5, 42]);
  repoCoords.push([96, 34], [96, 49]);
  repoCoords.forEach(([x, y], i) => building(s, x, y, 0.85, { name: "Repo", tint: ["#2b5fa6", "#3f9b4a", "#8e44ad", "#e67e22", "#16a085", "#7f8c8d"][i % 6], repoIndex: i, enter: () => E.enterInterior("repo", { id: "repo-" + i, repoIndex: i }) }));
  prop(s, 72, 54, "sign", { glow: true, interact: () => E.say({ speaker: "Repo Row Gate", pages: ["Follow the narrow path south between the cottages.", "Walk through any front door to meet the repository keeper and open its GitHub links."] }) });

  // ---- Campus Quarter ----
  const cpos = [[14, 31], [25, 31], [36, 31], [14, 38], [25, 38], [36, 38], [14, 49], [25, 49], [36, 49]];
  P.clubs.forEach((c, i) => {
    const [x, y] = cpos[i];
    building(s, x, y, 1.1, { name: c.name, tint: c.color, enter: () => E.enterInterior("club", c), sign: true, track: ["offices", c.id] });
  });
  npc(s, 30, 46, { name: "Gym Leader", portrait: "av_32", roam: 4, lookIdx: 6, talk: () => E.npcSay("Gym Leader", "av_32", P.npcLines.gym) });
  prop(s, 48, 43, "sign", { glow: true, interact: () => E.say({ speaker: "Campus Quarter", pages: ["Each office here belongs to a club Anandhu is part of. Walk in to meet them!"] }) });

  // ---- Memory Lane ----
  building(s, 49, 59, 1.8, { name: "Memory Museum", tint: "#6c4f8a", enter: () => E.enterInterior("museum") });
  building(s, 62, 59, 1.55, { name: "Hall of Fame", tint: "#d9b44a", enter: () => E.enterInterior("hall") });
  P.memories.forEach((m, i) => prop(s, 49 + i * 2, 71, "post", { interact: () => E.modal("memory", m), color: ["#8fb8d8", "#f5b3b3", "#b3f5c8", "#f5e6a0", "#c9b3f5", "#a0e6f5"][i % 6] }));

  // ---- Friends' Village ----
  // Summer-pack village: an open central green, looping lanes and a campsite.
  rect(s, 20, 63, 2, 20, T.PATH); rect(s, 34, 63, 2, 20, T.PATH);
  rect(s, 20, 63, 16, 2, T.PATH); rect(s, 20, 81, 16, 2, T.PATH);
  rect(s, 23, 71, 9, 7, T.PATH);
  building(s, 12, 62, 1.25, { name: P.restingMansion.name, tint: '#3f9b4a', enter: () => E.enterInterior('mansion') });
  const summer = (x, y, img, width, solid = true) => sprite(s, x, y, img, width / 180, solid);
  summer(39, 64, 'summer_windmill', 100); summer(27, 74, 'summer_well', 48);
  summer(13, 78, 'summer_tent', 70); summer(16, 83, 'summer_tent', 60);
  for (const [x,y] of [[10,63],[18,63],[25,61],[32,61],[43,62],[10,72],[43,73],[10,85],[23,85],[32,85],[43,85]]) summer(x,y,'summer_tree',90);
  for (const [x,y] of [[18,75],[37,77],[39,82]]) summer(x,y,'summer_bush',55);
  P.villageFriends.forEach((f, i) => {
    const [x,y] = findFree(s, 22 + (i % 4) * 3, 66 + Math.floor(i / 4) * 4);
    npc(s, x, y, { friendId: f.id, name: f.name, portrait: f.portrait, look: genderLook(f.gender, i), roam: 30, roamBounds: [9,61,37,26], lookIdx: i + 2, talk: () => E.friendTalk(f) });
  });
  addObj(s, { kind: 'bus', img: 'bus_side', x: 20, y: 47, solidTiles: [] });
  prop(s, 45, 66, "sign", { glow: true, interact: () => E.say({ speaker: "Thank-You Town", pages: ["The friends, mentors and teammates who helped Anandhu live here.", "Say hi to each of them!"] }) });

  // ---- Hackathon Ridge ----
  prop(s, 18, 9, "stage", { w: 4, interact: () => E.modal("hackathons") });
  for (const [x, y] of [[30, 8], [38, 10], [24, 13]]) { reserve(s, x - 1, y - 2, 4, 4); sprite(s, x, y, "pack_summer_tent", 0.24); }
  prop(s, 36, 15, "campfire", { fire: true });
  prop(s, 42, 13, "terminal", { interact: () => E.modal("hackathons"), label: "CTF Terminal" });
  prop(s, 34, 24, "sign", { glow: true, interact: () => E.say({ speaker: "Hackathon Ridge", pages: ["Hackers gather here under the same Indian sky as the rest of the world.", "Check the CTF terminal and the stage for Anandhu's hackathon history."] }) });

  // ---- Lake ----
  prop(s, 79, 70, "rack", { board: true, interact: () => E.getBoard("lake") });
  addObj(s, { kind: "marker", x: 82, y: 78, interTiles: [[82, 79], [81, 79], [83, 79]], interact: () => E.askDive() });
  npc(s, 77, 71, { name: "Linux Penguin Fan", portrait: "av_11", roam: 2, lookIdx: 0, talk: () => E.npcSay("Linux Fan", "av_11", P.npcLines.pond) });

  // ---- River & Mountain ----
  prop(s, 101, 23, "rack", { board: true, interact: () => E.getBoard("river") });
  prop(s, 102, 14, "rack", { board: true, interact: () => E.getBoard("river") });
  prop(s, 94, 24, "rack", { interact: () => E.getGear() });
  prop(s, 98, 23, "sign", { glow: true, interact: () => E.say({ speaker: "Mountain Base", pages: ["Grab climbing gear from the rack, then climb the cliffs.", "Use the yellow trail on the east side to slide back down.", "Surfboards wait by the river. Ride the current down to the lake!"] }) });
  prop(s, 92, 17, "rope", { solid: false }); prop(s, 96, 9, "rope", { solid: false });
  prop(s, 102, 3, "flag", { interact: () => E.summit() });
  npc(s, 97, 5, { name: "Mountain Sage", portrait: "av_23", roam: 1, lookIdx: 4, talk: () => E.npcSay("Mountain Sage", "av_23", P.npcLines.summit) });

  // ---- Hidden spots inspired by real places around Peermade & Idukki ----
  const spot = (id, title, pages) => () => { E.achieve("spot-" + id, "Hidden spot: " + title + " ✨"); E.say({ speaker: title, pages }); };
  rect(s, 110, 34, 4, 3, T.WATER); reserve(s, 109, 31, 6, 7);
  reserve(s, 106, 29, 11, 10);
  addObj(s, { kind: 'prop', prop: 'waterfall', x: 107, y: 37, w: 8, solidTiles: [], interTiles: [[110, 35], [111, 35], [112, 35]], interact: spot("falls", "Valanjanganam Falls", ["A hidden waterfall tumbles out of the forest.", "Inspired by Valanjanganam Falls, on the Kuttikkanam–Mundakayam road near Peermade.", "Swim in the pool below if you have a surfboard!"]) });
  prop(s, 84, 4, "viewpoint", { interact: spot("eagle", "Parunthumpara Viewpoint", ["Eagle Rock! The whole of Anandhu's World stretches out below you.", "Inspired by Parunthumpara, the famous rock viewpoint near Peermade."]) });
  prop(s, 82, 5, "bench", {});
  rect(s, 38, 81, 8, 5, T.FLOWER);
  [[38, 81], [41, 81], [44, 81], [38, 85], [44, 85]].forEach(([x, y]) => prop(s, x, y, "spice", {}));
  prop(s, 41, 84, "bench", { interact: spot("garden", "Spice Garden", ["Pepper, cardamom and cinnamon grow in this quiet garden.", "Inspired by the spice plantations of Idukki district."]) });
  rect(s, 14, 20, 6, 4, T.FLOWER);
  prop(s, 16, 21, "bench", { interact: spot("meadow", "Vagamon Meadows", ["Rolling green meadows and pine trees, hidden behind Hackathon Ridge.", "Inspired by the meadows and pine forest of Vagamon in Idukki."]) });
  prop(s, 108, 4, "viewpoint", { interact: spot("summit-view", "Mountain-top View", ["The highest point in the world. Clouds drift below you.", "Press M to open the map and see every place you've discovered."]) });
  // Transparent layers from the uploaded forest pack form dense distant canopy.
  sprite(s, 14, 3, "forest_canopy", 0.55, false, { floor: true });
  sprite(s, 108, 24, "forest_canopy", 0.38, false, { floor: true });
  prop(s, 44, 57, "sign", { glow: true, interact: () => E.say({ speaker: "South Gate", pages: ["Friends' Village is through the hedge gate below.", "The east path leads to Memory Lane; the north road returns to Campus Quarter."] }) });
  prop(s, 98, 32, "sign", { glow: true, interact: () => E.say({ speaker: "Mountain Pass", pages: ["North: Tea Hills and the mountain climbing route.", "South: Code Colony. Follow the fenced roads to reach each district."] }) });

  installLandmarks(s, E, addObj, lookFor);

  // collectibles: tech stack scattered around
  const spots = [[56, 10], [80, 14], [20, 20], [44, 6], [112, 30], [110, 55], [94, 15], [16, 75], [40, 84], [66, 82], [24, 41], [86, 44]];
  P.techStack.forEach((t, i) => { const [x, y] = findFree(s, spots[i][0], spots[i][1]); reserve(s, x, y, 1, 1); addObj(s, { kind: "item", x, y, id: "tech-" + i, label: t, color: ["#f7df1e", "#61dafb", "#ffffff", "#e34c26", "#3ecf8e", "#336791", "#3776ab", "#a8b9cc", "#1793d1", "#f05032", "#000000", "#a259ff"][i] }); });
  { const [x, y] = findFree(s, 112, 3); reserve(s, x, y, 1, 1); addObj(s, { kind: "item", x, y, id: "summit-star", label: "Summit Star", color: "#ffd23f" }); }
  prop(s, 114, 40, "sign", { glow: true, interact: () => E.say({ speaker: "Hidden Signpost", pages: ["You found a secret! Anandhu loves people who explore every corner.", "Psst... try the Konami code."] }) });

  // Street companions use the owner's original animation sheets.
  [["dog", 54, 51], ["cat", 56, 53], ["bird", 57, 50], ["bird", 20, 72], ["cat", 40, 75], ["dog", 30, 82], ["rat", 18, 80]].forEach(([street, x, y]) => addObj(s, { kind: "animal", street, x, y, fx: x, fy: y, hx: x, hy: y, dir: 0, frame: 0, solidTiles: [] }));
  // Keep original random scenery out of the summer village, after placing collectibles.
  reserve(s, 9, 61, 37, 26);
  // decorations: rocks, bushes, mushrooms
  for (let i = 0; i < 160; i++) { const x = Math.floor(hash(i, 3, 31) * W), y = Math.floor(hash(3, i, 31) * H); const t = tileAt(s, x, y); if ((t === T.GRASS || t === T.FLOWER || t === T.DARK || t === T.ROCK) && !s.reserved[idx(s, x, y)] && freeAround(s, x, y)) { const k = ["pack_summer_bush", "bush_small", "pack_summer_rock", "mushrooms", "stump", "log", "rock_med", "bush_apple"][i % 8]; s.reserved[idx(s, x, y)] = 1; sprite(s, x, y, k, k.startsWith("pack_summer_") ? 0.32 : 1, !["mushrooms", "bush_small"].includes(k)); } }
  // banana plants in tea hills
  for (let i = 0; i < 18; i++) { const x = 52 + Math.floor(hash(i, 8) * 32), y = 5 + Math.floor(hash(8, i) * 22); if (tileAt(s, x, y) === T.GRASS && !s.reserved[idx(s, x, y)]) { s.reserved[idx(s, x, y)] = 1; prop(s, x, y, "banana", {}); } }

  // trees
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = tileAt(s, x, y); if (s.reserved[idx(s, x, y)]) continue;
    const border = x < 3 || y < 2 || x >= W - 3 || y >= H - 2 || (x >= 86 && x <= 87 && y < 22);
    const walkT = t === T.GRASS || t === T.FLOWER || t === T.DARK || t === T.ROCK || t === T.SNOW || t === T.SAND;
    if (!walkT || !freeAround(s, x, y)) continue;
    const z = zoneAt(x, y).id; const r = hash(x, y, 123);
    const dens = border ? 0.55 : { forest: 0.2, wilds: 0.1, tea: 0.03, ridge: 0.08, mountain: 0.05, lake: 0.03, start: 0.0, colony: 0.015, reporow: 0.0, campus: 0.015, memory: 0.02, friends: 0.04, river: 0.06 }[z] ?? 0.08;
    if (r < dens) { const setName = t === T.SNOW ? "snow" : t === T.ROCK ? "mountain" : t === T.SAND ? "lake" : z === "ridge" ? "ridge" : z === "tea" ? "tea" : ["start", "friends", "memory", "campus", "colony"].includes(z) ? "village" : z === "lake" ? "lake" : "forest"; tree(s, x, y, setName); }
  }
  for (let y = 0; y < 22; y += 2) { addObj(s, { kind: "tree", img: "t_christmas_tree1", s: 0.8, x: 86 + (y % 4 ? 1 : 0), y, solidTiles: [] }); }
  // Layered canopy, mature trunks and undergrowth from the owner's CraftPix packs.
  // Trail tiles and all interaction approaches are reserved before decoration.
  for (let y = 24; y < 67; y += 2) for (let x = 108; x <= 116; x += 2) {
    if (s.reserved[idx(s, x, y)] || s.solid.has(x + "," + y) || ![T.GRASS, T.FLOWER, T.DARK].includes(tileAt(s, x, y))) continue;
    tree(s, x, y, "forest");
    if (x + 1 < 117 && !s.reserved[idx(s, x + 1, y)] && tileAt(s, x + 1, y) === T.GRASS) sprite(s, x + 1, y, "mushrooms", 0.85, false);
  }
  s.spawn = [home.door[0], home.door[1] + 1];
  return s;
}
function freeAround(s, x, y) { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const t = tileAt(s, x + i, y + j); if (t === T.PATH || t === T.ROAD || t === T.WATER || t === T.DEEP || t === T.RIVER || t === T.DOCK || t === T.BRIDGE || t === T.STEPS || t === T.CLIFF) return false; if (s.solid.has(x + i + "," + (y + j))) return false; } return true; }
function findFree(s, x, y) { for (let r = 0; r < 8; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const t = tileAt(s, x + i, y + j); if (WALK.has(t) && !s.solid.has(x + i + "," + (y + j)) && !s.reserved[idx(s, x + i, y + j)]) return [x + i, y + j]; } return [x, y]; }

// -------------------------------------------------------------------------
export function buildInterior(E, kind, data) {
  const w = kind === 'bus' ? 19 : kind === 'mansion' ? 21 : kind === "museum" || kind === "hall" ? 19 : 15, h = kind === 'mansion' ? 15 : kind === 'bus' ? 13 : 11;
  const s = makeScene("in-" + kind + (data?.id || ""), w, h, T.FLOOR);
  s.indoor = true; s.music = "house";
  rect(s, 0, 0, w, 2, T.WALL);
  const cx = Math.floor(w / 2);
  s.exit = [cx, h - 1]; s.spawn = [cx, h - 2];
  addObj(s, { kind: "door-mat", x: cx, y: h - 1 });
  rect(s, cx, 4, 1, 6, T.CARPET);
  const say = (sp, pt, pages, extra = {}) => E.say({ speaker: sp, portrait: pt, pages, ...extra });
  const look = (i) => lookFor(i);
  const furniture = (x, y, img, scale = 0.24, opts = {}) => sprite(s, x, y, img, scale, false, opts);
  if (kind === 'bus') {
    s.name = 'Jai Krishna Bus'; s.music = 'village';
    s.busInterior = true;
    rect(s, 0, 0, w, h, T.WALL); rect(s, 5, 2, 9, h - 2, T.FLOOR);
    for (const y of [5, 7, 9]) for (const x of [5, 13]) addObj(s, { kind: 'bus-seat', x, y, solidTiles: [[x, y]] });
    npc(s, 9, 3, { name: 'Libu', roam: 0, lookIdx: 6, talk: () => E.npcSay('Libu', null, ['Welcome aboard Jai Krishna. I am Libu, your driver.', 'Where would you like to get off?'], { choices: [
      { label: "Friends' Village", action: () => E.busTravelTo('friends') },
      { label: 'Start Street', action: () => E.busTravelTo('start') },
      { label: 'Code Colony', action: () => E.busTravelTo('colony') },
    ] }) });
    for (const [x, y, lookIdx] of [[6, 5, 1], [12, 5, 3], [6, 8, 4]]) npc(s, x, y, { name: 'Passenger', roam: 0, lookIdx, talk: () => E.say({ speaker: 'Passenger', pages: ['There is room by the window.'] }) });
  } else if (kind === 'mansion') {
    s.name = P.restingMansion.name;
    // Shared open-plan lounge, beds and dining; only the two washrooms are enclosed.
    rect(s, 0, 2, 1, h-2, T.WALL); rect(s, w-1, 2, 1, h-2, T.WALL);
    rect(s,12,8,8,1,T.WALL); rect(s,12,8,1,5,T.WALL);
    rect(s,16,8,1,5,T.WALL); rect(s,12,12,8,1,T.WALL);
    for (const x of [14,18]) rect(s,x,12,1,1,T.FLOOR);
    rect(s,9,2,3,12,T.CARPET);
    const facility = (x,y,img,action,scale=1) => sprite(s,x,y,img,scale,true,{ mansionAction: action, label: P.restingMansion.activities[action].label, interact:()=>E.modal('mansion',{action}) });
    for (const x of [2,5,7,9]) facility(x,3,'bed','sleep',1.1);
    for (const x of [2,4,6,8]) facility(x,10,'armchair','rest',1.2);
    facility(15,4,'table_oval','eat',.8); facility(18,3,'shelf_food','eat',.7);
    sprite(s,3,12,'rug_blue',.5,false,{floor:true});
    for (const [x,action] of [[14,'toilet'],[18,'shower']]) {
      addObj(s,{kind:'mansion-fixture',x,y:9,action,label:P.restingMansion.activities[action].label,solidTiles:[[x,9]],interact:()=>E.modal('mansion',{action})});
      addObj(s,{kind:'mansion-door',x,y:12,action,label:action==='toilet'?'Private toilet':'Private shower',interact:()=>E.modal('mansion',{action})});
    }
    prop(s,10,2,'board',{solid:false,interTiles:[[10,3]],interact:()=>E.modal('mansion'),label:P.restingMansion.name});
    P.friends.slice(0,4).forEach((f,i)=>npc(s,3+i*4,6,{name:f.name,portrait:f.portrait,mansionGuest:i,roam:0,lookIdx:i+2,talk:()=>E.say({speaker:f.name,portrait:f.portrait,pages:P.restingMansion.welcome,choices:[{label:'Take a break',action:()=>E.modal('mansion')},{label:'About you',action:()=>E.friendTalk(f)}]})}));
  } else if (kind === "chapel") {
    s.name = 'Sunken Chapel'; s.music = 'underwater';
    rect(s,cx,4,1,6,T.FLOOR);
    for(const y of [2,6])sprite(s, cx, y, 'chapel_carpet', 1, false, { floor: true });
    for (const x of [3, 10]) for (const y of [5, 7]) sprite(s, x, y, 'chapel_pew', 1.2, true);
    sprite(s, cx, 3, 'chapel_altar', 1.5, true, { interact: () => { E.achieve('sunken-chapel', 'Discovered the Sunken Chapel!'); E.say({ speaker: 'Sunken Chapel', pages: ['A quiet chamber sheltered beneath the lake.', 'The old altar glows softly. Outside, the underwater trail leads back to the surface rope.'] }); } });
  } else if (kind === "cave" || kind === "ruin") {
    s.name = kind === 'cave' ? 'Behind the Waterfall' : 'Old Stone Ruin';
    rect(s,0,0,w,2,T.UWROCK);
    prop(s,7,3,kind === 'cave' ? 'chest' : 'terminal',{interact:()=>E.modal('activity',{kind:kind==='cave'?'cave':'blocks'})});
    sprite(s,3,5,'rock_small',1,true); sprite(s,11,6,'rock_med',1,true);
  } else if (kind === "home") {
    prop(s, 2, 2, "wardrobe", { interact: () => E.modal("wardrobe"), label: "Wardrobe" });
    prop(s, 4, 2, "mirror", { interact: () => say("Mirror", null, [`Looking good, {name}!`, "Fun fact: " + P.profile.funFact]) });
    prop(s, 6, 1, "window", { solid: false, window: true, interTiles: [[6, 2]], interact: () => say("Window", null, [E.timeText()]) });
    sprite(s, 9, 2, "bookshelf", 1.1, true, { interTiles: [[9, 3]], interact: () => E.modal("skills") });
    prop(s, 11, 2, "desk", { w: 2, interact: () => E.modal("trainer") });
    sprite(s, 13, 3, "bed", 1.2, true); s.solid.set("13,2", {}); 
    sprite(s, 3, 7, "rug_blue", 0.6, false, { floor: true });
    furniture(4, 8, 'interior_sofa_rust', 0.23); furniture(10, 2, 'interior_tv_stand', 0.24); furniture(10, 1, 'interior_tv', 0.34);
    sprite(s, 11, 7, "table_round", 0.8, true); sprite(s, 1, 9, "plant", 1.2, true); sprite(s, 13, 9, "vase", 1.2, true);
    npc(s, 7, 5, { name: "Guide", portrait: P.profile.portrait, roam: 0, lookIdx: 4, talk: () => E.guide() });
    s.name = "Anandhu's House";
  } else if (kind === "project") {
    s.name = data.name;
    data.images.slice(0, 3).concat(data.images.length < 3 ? [] : []).forEach((img, i) => prop(s, 2 + i * 2, 1, "frame", { solid: false, interTiles: [[2 + i * 2, 2]], interact: () => E.modal("photo", { src: img, caption: data.name }) }));
    if (!data.images.length) prop(s, 2, 1, "frame", { solid: false, interTiles: [[2, 2]], interact: () => E.modal("photo", { src: "", caption: data.name }) });
    prop(s, 9, 1, "board", { solid: false, interTiles: [[9, 2]], interact: () => E.modal("project", data) });
    prop(s, 12, 2, "terminal", { interact: () => E.modal("project", data) });
    sprite(s, 2, 8, "shelf", 0.8, true); sprite(s, 13, 8, "barrel", 1.2, true); sprite(s, 4, 5, "table_oval", 0.9, true);
    furniture(5, 8, 'interior_sofa_blue', 0.23); furniture(10, 2, 'interior_tv_stand', 0.22); furniture(10, 1, 'interior_tv', 0.32);
    npc(s, 9, 5, { name: data.npc.name, portrait: data.npc.portrait, roam: 0, lookIdx: 1, talk: () => E.npcSay(data.npc.name, data.npc.portrait, [...data.npc.lines, `Want the details? Check the board or the terminal.`]) });
  } else if (kind === "repo") {
    const r = store.get().repos[data.repoIndex] || P.fallbackRepos[data.repoIndex];
    if (!r) {
      s.name = "Empty Repository Cottage";
      npc(s, 7, 5, { name: "Caretaker", portrait: "av_44", roam: 0, lookIdx: 4, talk: () => say("Caretaker", "av_44", ["This cottage is waiting for another public repository.", "Visit the other houses or check GitHub again later."]) });
    } else {
      s.name = r.name + " · Repository";
      sprite(s, 7, 3, "repo_street", 0.36, false, { interTiles: [[7, 2], [7, 3]], interact: () => E.modal("repo", r) });
      prop(s, 2, 1, "board", { solid: false, interTiles: [[2, 2]], interact: () => E.modal("repo", r) });
      prop(s, 11, 2, "terminal", { interact: () => E.modal("repo", r), label: "Open Repository" });
      sprite(s, 2, 8, "shelf", 0.8, true); sprite(s, 13, 8, "barrel", 1.2, true); sprite(s, 4, 6, "table_oval", 0.9, true);
      furniture(5, 8, 'interior_sofa_rust', 0.23); furniture(11, 5, 'interior_tv_stand', 0.20); furniture(11, 4, 'interior_tv', 0.3); furniture(2, 5, 'interior_bookcase', 0.24);
      npc(s, 8, 6, { name: "Repo Keeper", portrait: "av_44", roam: 0, lookIdx: 4, talk: () => E.npcSay("Repo Keeper", "av_44", [`Welcome to ${r.name}.`, r.description, r.language ? `Main language: ${r.language}.` : "", "Use the terminal or the wall display for the repository and live-site links."].filter(Boolean)) });
    }
  } else if (kind === "club") {
    s.name = data.name;
    prop(s, 3, 1, "board", { solid: false, interTiles: [[3, 2]], interact: () => E.modal("club", data) });
    prop(s, 6, 1, "frame", { solid: false, interTiles: [[6, 2]], interact: () => E.modal("photo", { src: data.photos[0] || "", caption: data.name }) });
    prop(s, 10, 1, "frame", { solid: false, interTiles: [[10, 2]], color: "#f5b3b3", interact: () => E.modal("photo", { src: data.photos[1] || "", caption: data.name }) });
    prop(s, 6, 4, "desk", { w: 3, interact: () => E.modal("club", data) });
    sprite(s, 12, 8, "shelf_food", 0.6, true); sprite(s, 2, 8, "armchair", 1.1, true); sprite(s, 13, 3, "plant", 1.2, true);
    furniture(5, 8, 'interior_sofa_blue', 0.23); furniture(10, 2, 'interior_tv_stand', 0.22); furniture(10, 1, 'interior_tv', 0.32);
    npc(s, 7, 3, { name: data.npc.name, portrait: data.npc.portrait, roam: 0, lookIdx: 3, talk: () => E.npcSay(data.npc.name, data.npc.portrait, [`Welcome to ${data.name}!`, data.description, `Anandhu's role here: ${data.role}.`, data.events.length ? `Highlights: ${data.events.join(", ")}.` : ""].filter(Boolean)) });
  } else if (kind === "museum") {
    s.name = "Memory Museum";
    P.memories.forEach((m, i) => prop(s, 2 + i * 3, 1, "frame", { solid: false, interTiles: [[2 + i * 3, 2]], color: ["#8fb8d8", "#f5b3b3", "#b3f5c8", "#f5e6a0", "#c9b3f5", "#a0e6f5"][i % 6], interact: () => E.modal("memory", m) }));
    for (let i = 0; i < 4; i++) prop(s, 3 + i * 4, 6, "case", { color: "#7fd6ff", interact: () => E.modal("memories") });
    npc(s, 9, 4, { name: "Curator", portrait: "av_43", roam: 0, lookIdx: 4, talk: () => E.npcSay("Curator", "av_43", ["Welcome to the Memory Museum.", "Each frame holds a moment from Anandhu's journey. The cases show the full timeline."]) });
  } else if (kind === "hall") {
    s.name = "Hall of Fame";
    P.badges.forEach((b, i) => prop(s, 3 + i * 4, 3, "case", { color: b.color, interact: () => E.modal("badge", b) }));
    rect(s, 2, 6, 15, 1, T.CARPET);
    npc(s, 9, 7, { name: "Hall Keeper", portrait: "av_26", roam: 0, lookIdx: 6, talk: () => E.npcSay("Hall Keeper", "av_26", ["These are Anandhu's badges, earned like a gym champion.", "Take a look at each display case."]) });
  } else if (kind === "friend") {
    s.name = data.name + "'s House";
    sprite(s, 2, 3, "bed", 1.2, true); sprite(s, 11, 6, "table_round", 0.8, true); sprite(s, 12, 2, "bookshelf", 1.1, true); sprite(s, 3, 8, "plant", 1.2, true);
    furniture(5, 8, 'interior_sofa_rust', 0.22); furniture(10, 2, 'interior_tv_stand', 0.22); furniture(10, 1, 'interior_tv', 0.32);
    prop(s, 7, 1, "frame", { solid: false, interTiles: [[7, 2]], interact: () => E.modal("photo", { src: "", caption: data.name }) });
    npc(s, 7, 5, { name: data.name, portrait: data.portrait, roam: 0, lookIdx: 2, talk: () => E.friendTalk(data) });
  }
  return s;
}

export function buildUnderwater(E) {
  const w = 40, h = 28; const s = makeScene("underwater", w, h, T.UWSAND);
  s.underwater = true; s.music = "underwater"; s.name = "Under the Lake";
  rect(s, 0, 0, w, 1, T.UWROCK); rect(s, 0, h - 1, w, 1, T.UWROCK); rect(s, 0, 0, 1, h, T.UWROCK); rect(s, w - 1, 0, 1, h, T.UWROCK);
  for (let i = 0; i < 40; i++) { const x = 2 + Math.floor(hash(i, 2, 5) * (w - 4)), y = 4 + Math.floor(hash(2, i, 5) * (h - 6)); if (Math.abs(x - 20) > 3) set(s, x, y, T.UWROCK); }
  s.spawn = [20, 3];
  prop(s, 20, 2, "rope", { interact: () => E.surface(), label: "Surface" });
  // The chapel exists only in this scene: no surface-world door or fast travel.
  rect(s, 18, 3, 5, 22, T.UWSAND); rect(s, 20, 23, 14, 2, T.UWSAND);
  const chapel = addObj(s, { kind: 'building', img: 'sunken_chapel', drawWidth: 128, drawHeight: 160, x: 29, y: 17, s: 1.2, w: 5, h: 6, door: [31, 22], name: 'Sunken Chapel', solidTiles: [], interTiles: [[31, 22]], enter: () => E.enterInterior('chapel') });
  for (let y = 19; y <= 22; y++) for (let x = 29; x <= 33; x++) { chapel.solidTiles.push([x,y]); s.solid.set(`${x},${y}`,chapel); }
  for (let y = 22; y <= 24; y++) set(s,31,y,T.UWSAND);
  addObj(s, { kind: "prop", prop: "wreck", x: 4, y: 16, solidTiles: [0, 1, 2, 3, 4].flatMap((i) => [[4 + i, 16], [4 + i, 17]]) });
  prop(s, 28, 20, "chest", { interact: () => E.chest() });
  prop(s, 11, 22, "capsule", { interact: () => E.modal("memory", P.hiddenMemories[0]) });
  prop(s, 35, 6, "bottle", { interact: () => E.secretBottle() });
  for (let i = 0; i < 30; i++) { const x = 2 + Math.floor(hash(i, 9) * (w - 4)), y = 3 + Math.floor(hash(9, i) * (h - 5)); if (tileAt(s, x, y) === T.UWSAND && !s.solid.has(x + "," + y) && Math.abs(x - 20) + Math.abs(y - 3) > 3) addObj(s, { kind: "prop", prop: i % 3 ? "seaweed" : "coral", color: ["#ff7a8a", "#ffb347", "#c77dff"][i % 3], x, y, solidTiles: [] }); }
  npc(s, 24, 10, { name: "Friendly Diver", portrait: "av_45", roam: 2, scuba: true, lookIdx: 2, talk: () => E.npcSay("Friendly Diver", "av_45", P.npcLines.diver) });
  return s;
}
