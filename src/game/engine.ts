// @ts-nocheck
// Game engine: loop, player, NPCs, camera, chunked rendering, lighting, interactions and saving.
import { TS, T, drawTile, charSprite, playerSprite, drawProp, hash } from "./art";
import { sprites, tinted } from "./sprites";
import { audio } from "./audio";
import { input, pollGamepad } from "./input";
import { store, toast, fill } from "./store";
import { worldTime } from "./worldTime";
import { slowFrameDuration, shouldOfferLowGraphics, smoothingFactor, cameraDirection } from "./performance";
import { releasePhotos } from "./photos";
import { LivingWorld } from "./living";
import { drawLiving } from "./livingArt";
import { LIMITS, mergeWorldSettings } from "./enhancementRules";
import { diveAllowed, objectVisible, roamingAllowed } from './worldRules';
import { busPosition, BUS_STOPS, canBoardBus } from './townTraffic';
import { mansionGuestActivity, mansionPrivateRoom, residentBlocksPlayer } from './mansionRules';
import { routeFor } from './routines';
import { INK } from './livingArt';
import { drawStreetAnimal } from './streetAnimals';
import * as P from "./data/portfolio";
import { buildOverworld, buildInterior, buildUnderwater, tileAt, zoneAt, ZONES, WALK, WATERS, surfaceOf } from "./world";

const SAVE_KEY = "anandhus-world-save-v1";
const DIRS = [[0, 1], [-1, 0], [1, 0], [0, -1]];
const SPEED = { walk: 4.2, run: 8, bike: 11, surf: 6, river: 9, climb: 2.4, scuba: 4 };

export class Engine {
  canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D;
  scenes: Record<string, any> = {}; scene: any; over: any;
  player = { x: 0, y: 0, px: 0, py: 0, dir: 0, moving: false, fromX: 0, fromY: 0, t: 0, mode: "walk", frame: 0, anim: 0, turnT: 0, idleT: 0 };
  flags: any = {}; visited = new Set<string>(); collected = new Set<string>(); seen = new Set<string>(); achievements = new Set<string>();
  returnTo: any = null; cam = { x: 0, y: 0 }; zoom = 2; time = 0; clock = 0.35; fade = 0; fadeDir = 0; fadeCb = null;
  particles = []; chunks = new Map(); raf = 0; last = 0; acc = 0; shake = 0; zone: any = null; oxygen = 1; currentT = 0;
  konami = []; birds = []; fireflies = []; clouds = []; fish = []; minimapBase = null; footprints = [];
  metricsFrames = 0; metricsSeconds = 0; slowSeconds = 0; promptedGraphics = false; lastClockSecond = -1; collision = true;
  mansionStay = null;

  constructor(canvas) {
    this.canvas = canvas; this.ctx = canvas.getContext("2d");
    this.handleCanvasClick = (event) => {
      if (event.button !== 0 || this.paused()) return;
      const rect = this.canvas.getBoundingClientRect();
      const worldX = this.cam.x + ((event.clientX - rect.left) * this.canvas.width / rect.width) / this.zoom;
      const worldY = this.cam.y + ((event.clientY - rect.top) * this.canvas.height / rect.height) / this.zoom;
      const npc = this.scene.objects.find((o) => o.kind === "npc" && !o.hidden && worldX >= o.x * TS - 8 && worldX <= o.x * TS + 40 && worldY >= o.y * TS - 24 && worldY <= o.y * TS + 36);
      if (npc) this.talkToNpc(npc);
    };
    this.canvas.addEventListener("click", this.handleCanvasClick);
    this.over = buildOverworld(this); this.scenes.overworld = this.over;
    this.scenes.underwater = buildUnderwater(this);
    this.scene = this.over;
    this.living = new LivingWorld(this); this.livingSprites = sprites;
    for (let i = 0; i < 40; i++) this.fireflies.push({ x: Math.random() * 120 * TS, y: Math.random() * 90 * TS, p: Math.random() * 6 });
    for (let i = 0; i < 8; i++) this.clouds.push({ x: Math.random() * 120 * TS, y: Math.random() * 90 * TS, r: 120 + Math.random() * 160 });
    for (let i = 0; i < 14; i++) { const x = 52 + Math.random() * 18, y = 48 + Math.random() * 6; this.birds.push({ x: x * TS, y: y * TS, vx: 0, vy: 0, fly: 0, hx: x * TS, hy: y * TS }); }
    const stats = { zonesTotal: ZONES.length, housesTotal: P.projects.length, officesTotal: P.clubs.length, collectiblesTotal: P.techStack.length + 1, friendsTotal: P.friends.length };
    store.set((s) => ({ stats: { ...s.stats, ...stats } }));
    this.loadRepos();
  }

  // ---------------- save ----------------
  static hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch { return false; } }
  save() {
    try {
      const s = store.get();
      const pos = this.diveReturn || (this.scene === this.over || !this.returnTo ? { x: this.player.x, y: this.player.y } : { x: this.returnTo.x, y: this.returnTo.y });
      localStorage.setItem(SAVE_KEY, JSON.stringify({ player: s.player, settings: s.settings, pos, flags: this.flags, visited: [...this.visited], collected: [...this.collected], seen: [...this.seen], achievements: [...this.achievements] }));
    } catch {}
  }
  load() {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY) || "null"); if (!d) return false;
      store.set({ player: d.player, settings: mergeWorldSettings(store.get().settings,d.settings) });
      this.flags = d.flags || {}; this.visited = new Set(d.visited); this.collected = new Set(d.collected); this.seen = new Set(d.seen); this.achievements = new Set(d.achievements);
      this.over.objects = this.over.objects.filter((o) => !(o.kind === "item" && this.collected.has(o.id)));
      const valid = d.pos && WALK.has(tileAt(this.over, d.pos.x, d.pos.y)) && !this.over.solid.has(d.pos.x + "," + d.pos.y);
      const [px, py] = valid ? [d.pos.x, d.pos.y] : this.over.spawn;
      this.placePlayer(this.over, px, py); this.updateStats(); store.set((s) => ({ hud: { ...s.hud, canBike: !!this.flags.bike } })); return true;
    } catch { return false; }
  }
  static reset() { try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem("anandhus-world-repos"); } catch {} }

  // ---------------- lifecycle ----------------
  start(fromSave) {
    if (!fromSave || !this.load()) { const [x, y] = this.over.spawn; this.placePlayer(this.over, x, y); this.player.dir = 0; }
    this.living.intro = !fromSave ? 6 : 0;
    this.applySettings();
    this.last = performance.now();
    const loop = (t) => { this.raf = requestAnimationFrame(loop); this.frame(t); };
    this.raf = requestAnimationFrame(loop);
    this.saveTimer = setInterval(() => this.save(), 10000);
    this.enterZoneCheck(true);
    if (!fromSave) { let skip = false; try { skip = localStorage.getItem("aw-skip-help") === "true"; } catch {} if (!skip) store.set({ modal: { type: "onboarding" } }); }
  }
  destroy() { cancelAnimationFrame(this.raf); clearInterval(this.saveTimer); clearTimeout(this.bannerT); this.canvas.removeEventListener("click", this.handleCanvasClick); releasePhotos(); this.save(); }
  applySettings() { const st = store.get().settings; audio.setVolumes(st); }
  placePlayer(scene, x, y) { this.scene = scene; const p = this.player; p.x = x; p.y = y; p.px = x * TS; p.py = y * TS; p.moving = false; this.living.pet={x,y}; this.snapCam(); audio.playMusic(scene.outdoor ? zoneAt(x, y).music : scene.music); audio.setAmbience(scene.indoor ? "indoor" : scene.underwater ? "underwater" : zoneAt(x, y).amb, this.isNight()); audio.setUnderwater(!!scene.underwater); store.set((s) => ({ hud: { ...s.hud, underwater: !!scene.underwater } })); }

  resize() {
    const r = this.canvas.getBoundingClientRect(); const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.max(1, Math.round(r.width * dpr)); this.canvas.height = Math.max(1, Math.round(r.height * dpr));
    const fit = Math.min(this.canvas.height / (12 * TS), this.canvas.width / ((r.width < r.height ? 10 : 18) * TS));
    this.zoom = Math.max(1, Math.round(fit * 4) / 4); this.baseZoom = this.zoom;
    this.ctx.imageSmoothingEnabled = false;
  }

  paused() { const s = store.get(); return s.screen !== "game" || !!s.dialogue || !!s.modal || s.photoMode || this.living.sitting || this.living.intro > 0 || s.lowGraphicsPrompt || this.fadeDir !== 0; }

  frame(now) {
    pollGamepad();
    const elapsed = (now - this.last) / 1000;
    if (elapsed > 0 && elapsed < 0.5 && !document.hidden) { this.metricsFrames++; this.metricsSeconds += elapsed; }
    if (this.metricsSeconds >= 1) {
      const fps = Math.round(this.metricsFrames / this.metricsSeconds);
      const memory = performance.memory ? `${Math.round(performance.memory.usedJSHeapSize / 1048576)} MB heap` : `${Math.round(this.chunks.size * 512 * 512 * 4 / 1048576)} MB tile cache`;
      store.set((s) => ({ debug: { ...s.debug, fps, memory } }));
      this.slowSeconds = slowFrameDuration(this.slowSeconds, fps, this.metricsSeconds, !this.paused());
      if (shouldOfferLowGraphics(this.slowSeconds, this.promptedGraphics, store.get().settings.lowGraphics)) { this.promptedGraphics = true; store.set({ lowGraphicsPrompt: true }); }
      this.metricsFrames = 0; this.metricsSeconds = 0;
    }
    let dt = Math.min(0.1, (now - this.last) / 1000); this.last = now;
    this.acc += dt; const step = 1 / 60;
    while (this.acc >= step) { this.update(step); this.acc -= step; }
    this.render(dt);
  }

  // ---------------- update ----------------
  update(dt) {
    if (store.get().photoMode) return;
    this.time += dt;
    const bus = this.over.objects.find(o => o.kind === 'bus');
    if (bus && !store.get().settings.reducedMotion) Object.assign(bus, busPosition(this.time));
    this.living.update(dt);
    const canDive = diveAllowed(this.scene, this.player.x, this.player.y, tileAt(this.scene, this.player.x, this.player.y));
    if (store.get().hud.canDive !== canDive) store.set(st => ({ hud: { ...st.hud, canDive } }));
    const now = Date.now();
    if (Math.floor(now / 1000) !== this.lastClockSecond) {
      this.lastClockSecond = Math.floor(now / 1000); const current = worldTime(now); const wasNight = this.isNight(); this.clock = current.clock;
      store.set({ worldTime: { label: current.label, phase: current.phase } });
      if (wasNight !== this.isNight()) audio.setAmbience(this.scene.indoor ? "indoor" : this.scene.underwater ? "underwater" : zoneAt(this.player.x, this.player.y).amb, this.isNight());
    }
    if (this.fadeDir) { this.fade += this.fadeDir * dt * 3.5; if (this.fade >= 1 && this.fadeDir > 0) { this.fade = 1; const cb = this.fadeCb; this.fadeCb = null; this.fadeDir = -1; cb?.(); } else if (this.fade <= 0 && this.fadeDir < 0) { this.fade = 0; this.fadeDir = 0; } }
    this.updateParticles(dt); this.updateNpcs(dt); this.updateLife(dt);
    if (this.shake > 0) this.shake -= dt;
    if (this.scene.underwater) { this.oxygen = Math.max(0, this.oxygen - dt / 150); if (Math.random() < dt * 1.5) { this.particles.push({ t: "bubble", x: this.player.px + 16, y: this.player.py + 6, vy: -30, life: 2 }); audio.play("bubble"); } if (Math.random() < dt / 4) audio.play("breath"); if (this.oxygen <= 0 && !this.o2warn) { this.o2warn = true; this.say({ speaker: "Oxygen", pages: ["Your tank is running low! Let's head back up."], choices: [{ label: "Surface now", action: () => this.surface() }, { label: "Stay a bit (refill)", action: () => { this.oxygen = 0.5; this.o2warn = false; } }] }); } }
    else this.oxygen = Math.min(1, this.oxygen + dt / 3);
    if (Math.floor(this.time * 10) % 3 === 0) store.set((s) => (Math.abs(s.hud.oxygen - this.oxygen) > 0.01 ? { hud: { ...s.hud, oxygen: this.oxygen } } : {}));
    if (this.mansionStay && this.player.moving) {
      const p=this.player;p.t=Math.min(1,p.t+dt*4.2);p.anim+=dt*12;
      p.px=(p.fromX+(p.x-p.fromX)*p.t)*TS;p.py=(p.fromY+(p.y-p.fromY)*p.t)*TS;
      if(p.t===1)p.moving=false;
    }
    if (this.paused()) { input.pressed.clear(); return; }
    // global keys
    if (input.take("menu")) { audio.play("menu"); store.set({ modal: { type: "menu" } }); return; }
    if (input.take("map")) { store.set({ modal: { type: "map" } }); return; }
    if (input.take("quest")) { store.set({ modal: { type: "quests" } }); return; }
    if (input.take("photo")) { store.set({ photoMode: true }); return; }
    if (input.take("c")) this.toggleBike();
    const p = this.player;
    if (!p.moving && input.take("a")) { this.interact(); return; }
    if (input.pressed.has("b") && this.player.mode === "bike") audio.play("bell");
    input.pressed.delete("b");
    if (p.moving) {
      const sp = this.speed(); p.t += dt * sp;
      p.anim += dt * sp * 2;
      if (p.t >= 1) { p.t = 1; p.moving = false; this.arrive(); }
      p.px = (p.fromX + (p.x - p.fromX) * p.t) * TS; p.py = (p.fromY + (p.y - p.fromY) * p.t) * TS;
      if (p.moving) return;
    }
    const d = input.dir();
    if (d < 0) {
      p.turnT = 0; p.idleT += dt; if (p.idleT > 0.15) p.anim = 0;
      // river current
      if (p.mode === "surf" && tileAt(this.scene, p.x, p.y) === T.RIVER) { this.currentT += dt; if (this.currentT > 0.12) { this.currentT = 0; this.tryMove(0, true); } }
      return;
    }
    p.idleT = 0;
    if (d !== p.dir && !p.moving) { p.dir = d; p.turnT = 0.08; return; }
    if (p.turnT > 0) { p.turnT -= dt; return; }
    this.tryMove(d);
  }
  speed() { const p = this.player; if (p.mode === "surf") return tileAt(this.scene, p.x, p.y) === T.RIVER || tileAt(this.scene, p.fromX, p.fromY) === T.RIVER ? SPEED.river : SPEED.surf; if (p.mode === "climb") return SPEED.climb; if (p.mode === "scuba") return SPEED.scuba; if (p.mode === "bike") return SPEED.bike; const boost = this.flags.teaBoostUntil > Date.now() ? 1.25 : 1; if (input.held.has("b") && this.flags.shoes) return SPEED.run * boost; return SPEED.walk * boost; }
  running() { return this.player.mode === "walk" && input.held.has("b") && this.flags.shoes; }

  blocked(x, y) {
    const s = this.scene;
    const room = s.id === 'in-mansion' ? mansionPrivateRoom(x,y) : null;
    if (room && mansionPrivateRoom(this.player.x,this.player.y) !== room && s.objects.some(o=>o.kind==='npc'&&mansionPrivateRoom(o.x,o.y)===room)) return true;
    if (s.solid.has(x + "," + y)) return true;
    for (const o of s.objects) if (residentBlocksPlayer(o) && o.x === x && o.y === y) return true;
    return false;
  }
  tryMove(d, current = false) {
    const p = this.player, s = this.scene; const [dx, dy] = DIRS[d]; const nx = p.x + dx, ny = p.y + dy;
    const t = tileAt(s, nx, ny), here = tileAt(s, p.x, p.y);
    // doors
    const bo = s.solid.get(nx + "," + ny);
    if (bo && bo.kind === "building" && bo.door[0] === nx && bo.door[1] === ny && d === 3) return this.enterBuilding(bo);
    if (s.exit && nx === s.exit[0] && ny === s.exit[1] + 1) return this.leaveInterior();
    if (s.exit && p.x === s.exit[0] && p.y === s.exit[1] && d === 0) return this.leaveInterior();
    if (!this.collision && t !== T.VOID) { p.dir = d; p.fromX = p.x; p.fromY = p.y; p.x = nx; p.y = ny; p.t = 0; p.moving = true; return; }
    if (this.blocked(nx, ny)) return this.bump(current);
    let mode = p.mode;
    if (s.underwater) { if (t !== T.UWSAND) return this.bump(current); mode = "scuba"; }
    else if (WATERS.has(t)) {
      if (mode !== "surf") { if (!this.flags.board) { this.hint("water", "The water looks deep. Grab a surfboard from a rack at the dock or the river bank!"); return this.bump(current); } mode = "surf"; audio.play("splash"); this.achieve("surf", "First surf! 🏄"); this.outfitFx(); }
    } else if (t === T.CLIFF) {
      if (!this.flags.gear) { this.hint("cliff", "This cliff is too steep. Grab climbing gear from the rack at the mountain base."); return this.bump(current); }
      if (dx !== 0) return this.bump(current);
      if (mode !== "climb") { mode = "climb"; this.outfitFx(); this.achieve("climb", "First climb! 🧗"); }
      audio.play("grip"); if (Math.random() < 0.3) audio.play("pebble"); if (Math.random() < 0.2) audio.play("creak");
    } else if (t === T.STEPS) {
      if (dy !== 1 && here !== T.STEPS) { this.hint("steps", "This trail is for sliding down only."); return this.bump(current); }
      if (dy === -1) return this.bump(current);
      if (mode !== "walk" && mode !== "run") mode = "walk";
    } else if (WALK.has(t)) {
      if (mode === "surf" || mode === "climb") { mode = "walk"; if (p.mode === "surf") audio.play("splash"); this.outfitFx(); }
    } else return this.bump(current);
    if (mode === "bike" && (t === T.CLIFF || s.indoor)) mode = "walk";
    p.mode = mode; p.dir = current ? p.dir : d; p.fromX = p.x; p.fromY = p.y; p.x = nx; p.y = ny; p.t = 0; p.moving = true;
    store.set((st) => (st.hud.mode !== mode ? { hud: { ...st.hud, mode, bike: mode === "bike" } } : {}));
    // sounds
    if (mode === "surf") { if (Math.random() < 0.4) audio.play(t === T.RIVER ? "whoosh" : "paddle"); this.particles.push({ t: "wake", x: p.fromX * TS + 16, y: p.fromY * TS + 22, life: 1 }); }
    else if (mode === "scuba") { if (Math.random() < 0.3) audio.play("paddle"); this.achieve("swim", "First swim! 🐠"); }
    else if (mode === "bike") { audio.play("chain"); }
    else if (mode !== "climb") audio.footstep(surfaceOf(t), this.running());
    if ((this.running() || mode === "bike") && Math.random() < 0.7) this.particles.push({ t: "dust", x: p.fromX * TS + 16, y: p.fromY * TS + 28, life: 0.5 });
    if (t === T.SAND) this.footprints.push({ x: nx * TS + 12, y: ny * TS + 22, life: 6, scene: s.id });
  }
  bump(current) { if (current) return; if (this.bumpCd > this.time) return; this.bumpCd = this.time + 0.35; audio.play("bump"); const p = this.player; const [dx, dy] = DIRS[p.dir]; const o = this.scene.solid.get(p.x + dx + "," + (p.y + dy)); if (o?.kind === "tree") this.shake = 0.15; }
  hint(k, text) { if (this.seen.has("hint-" + k)) { toast(text); return; } this.seen.add("hint-" + k); this.say({ speaker: "Hint", pages: [text] }); }
  arrive() {
    const p = this.player, s = this.scene;
    for (const o of s.objects) if (o.kind === "item" && o.x === p.x && o.y === p.y) this.collect(o);
    if (s.outdoor) this.enterZoneCheck();
    if (s.exit && p.x === s.exit[0] && p.y === s.exit[1]) this.leaveInterior();
  }
  enterZoneCheck(force = false) {
    const z = zoneAt(this.player.x, this.player.y);
    if (!force && this.zone && z.id === this.zone.id) return;
    this.zone = z;
    audio.playMusic(z.music); audio.setAmbience(z.amb, this.isNight());
    document.title = `${z.name} · Anandhu's World`;
    store.set({ zone: z.name });
    if (z.id !== "wilds" && !this.visited.has(z.id)) { this.visited.add(z.id); audio.play("zone"); this.updateStats(); }
    store.set({ banner: z.name }); clearTimeout(this.bannerT); this.bannerT = setTimeout(() => store.set({ banner: "" }), 2600);
  }

  // ---------------- interactions ----------------
  interact() {
    const p = this.player, s = this.scene; const [dx, dy] = DIRS[p.dir]; const fx = p.x + dx, fy = p.y + dy;
    const bus = s.objects.find((o) => o.kind === 'bus');
    if (s.outdoor && canBoardBus(bus, p.x, p.y)) { this.enterInterior('bus'); return; }
    for (const o of s.objects) if (o.kind === "npc" && !o.hidden && o.x === fx && o.y === fy) { this.talkToNpc(o); return; }
    const o = s.inter.get(fx + "," + fy) || s.inter.get(p.x + "," + p.y);
    if (o) { if (o.kind === "building") return this.enterBuilding(o); audio.play("menu"); o.interact?.(); }
  }
  talkToNpc(o) {
    const dx = this.player.x - o.x, dy = this.player.y - o.y;
    o.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);
    o.talking = true; o.talk?.();
  }
  say(d) {
    audio.stopSpeak();
    const pages = d.pages.filter(Boolean).map(fill);
    store.set({ dialogue: { voice: { pitch: 1, rate: 1 }, ...d, pages } });
  }
  npcSay(name, portrait, lines, extra = {}) { const o = this.scene.objects.find((x) => x.kind === "npc" && x.name === name); this.say({ speaker: name, portrait, pages: lines, voice: o?.voice, voiceId: name.toLowerCase().replace(/\W+/g, "-"), onEnd: () => { if (o) o.talking = false; }, ...extra }); }
  modal(type, data?) { audio.play("page"); store.set({ modal: { type, data } }); }
  transition(cb) { this.fadeDir = 1; this.fade = 0; this.fadeCb = cb; }
  enterBuilding(b) { audio.play("door"); if (b.track) { this.seen.add(b.track[0] + ":" + b.track[1]); this.updateStats(); } b.enter?.(); }
  enterInterior(kind, data) {
    if (kind === 'chapel' && !this.scene.underwater) return;
    this.living.cancelRace(); this.living.stand(); releasePhotos();
    const key = "in-" + kind + (data?.id || "");
    this.transition(() => {
      if (kind === "repo" || !this.scenes[key]) this.scenes[key] = buildInterior(this, kind, data);
      const s = this.scenes[key];
      this.returnTo = { scene: this.scene.id, x: this.player.x, y: this.player.y };
      const p = this.player; p.mode = 'walk'; store.set(st => ({ hud: { ...st.hud, mode: 'walk', bike: false } }));
      this.placePlayer(s, s.spawn[0], s.spawn[1]); this.player.dir = 3; audio.play("stairs");
      store.set({ banner: s.name, zone: s.name }); document.title = `${s.name} · Anandhu's World`; clearTimeout(this.bannerT); this.bannerT = setTimeout(() => store.set({ banner: "" }), 2000);
    });
  }
  leaveInterior() {
    releasePhotos();
    audio.play("door");
    this.transition(() => { const r = this.returnTo || { x: this.over.spawn[0], y: this.over.spawn[1] }; const scene = this.scenes[r.scene] || this.over; this.player.mode = scene.underwater ? 'scuba' : 'walk'; this.placePlayer(scene, r.x, r.y); this.player.dir = 0; this.zone = null; store.set(st => ({ hud: { ...st.hud, mode: this.player.mode } })); if (scene.outdoor) this.enterZoneCheck(true); else store.set({ zone: scene.name, banner: scene.name }); });
  }
  busTravelTo(town) {
    const stop = BUS_STOPS.find((candidate) => candidate.town === town);
    if (!stop) return;
    this.living.stand(); releasePhotos(); audio.play('door');
    this.transition(() => {
      this.returnTo = null;
      this.player.mode = 'walk';
      this.placePlayer(this.over, stop.arrival[0], stop.arrival[1]);
      this.zone = null; this.enterZoneCheck(true);
      store.set((state) => ({ hud: { ...state.hud, mode: 'walk', bike: false }, banner: stop.label, zone: stop.label }));
      document.title = `${stop.label} · Anandhu's World`;
    });
  }
  teleport(x, y) { this.living.cancelRace(); this.living.stand(); releasePhotos(); this.transition(() => { const p = this.player; p.mode = "walk"; const valid = (a, b) => WALK.has(tileAt(this.over, a, b)) && !this.over.solid.has(a + "," + b); if (!valid(x, y)) { const queue = [[x, y]], seen = new Set(); while (queue.length) { const [a, b] = queue.shift(); if (seen.has(a + "," + b) || a < 0 || b < 0 || a >= this.over.w || b >= this.over.h) continue; seen.add(a + "," + b); if (valid(a, b)) { x = a; y = b; break; } for (const [dx, dy] of DIRS) queue.push([a + dx, b + dy]); } } this.placePlayer(this.over, x, y); this.zone = null; this.enterZoneCheck(true); store.set((s) => ({ hud: { ...s.hud, mode: "walk", underwater: false, bike: false } })); }); }
  travelTo(zoneId) { const z = ZONES.find((z) => z.id === zoneId); if (z) this.teleport(z.entry[0], z.entry[1]); }
  travelToBuilding(name) { const b = this.over.objects.find((o) => o.kind === "building" && o.name === name); if (b) this.teleport(b.door[0], b.door[1] + 1); else { const person = this.over.objects.find((o) => o.kind === "npc" && name === o.name + "'s House"); if (person) this.teleport(person.x, person.y + 1); } }

  collect(o) {
    this.scene.objects = this.scene.objects.filter((x) => x !== o); this.collected.add(o.id); audio.play("collect");
    toast(`Collected: ${o.label}!`); this.updateStats(); this.save();
    if (this.collected.size >= P.techStack.length + 1) this.achieve("all", "Collected every item! ⭐");
  }
  achieve(id, text) { if (this.achievements.has(id)) return; this.achievements.add(id); audio.play("achievement"); toast("🏆 " + text); this.updateStats(); }
  updateStats() {
    const c = (pre) => [...this.seen].filter((k) => k.startsWith(pre)).length;
    store.set((s) => ({ stats: { ...s.stats, zones: this.visited.size, houses: c("houses:"), offices: c("offices:"), collectibles: this.collected.size, friends: c("friend:"), achievements: [...this.achievements] } }));
  }
  outfitFx() { audio.play("outfit"); for (let i = 0; i < 10; i++) this.particles.push({ t: "spark", x: this.player.px + 16, y: this.player.py + 16, vx: (Math.random() - 0.5) * 80, vy: (Math.random() - 0.5) * 80, life: 0.6 }); }

  guide() {
    const menu = () => this.say({ speaker: "Guide", portrait: P.profile.portrait, pages: ["What would you like to know?"], choices: [
      { label: "Who are you?", action: () => this.say({ speaker: "Guide", portrait: P.profile.portrait, pages: [...P.guideIntro, ...P.profile.about], onEnd: menu }) },
      { label: "Ask me anything", action: () => this.modal("ask") },
      { label: "Show me your projects", action: () => this.modal("projects") },
      { label: "Show me your clubs", action: () => this.modal("clubs") },
      { label: "Show me your memories", action: () => this.modal("memories") },
      { label: "Where are your friends?", action: () => this.say({ speaker: "Guide", portrait: P.profile.portrait, pages: ["They live in Friends' Village, to the south-west.", "Go say thanks — or open More, then Friends."], onEnd: menu }) },
      { label: "Bye", action: () => {} },
    ] });
    if (!this.flags.shoes) { this.flags.shoes = true; this.say({ speaker: "Guide", portrait: P.profile.portrait, pages: [...P.guideIntro, "Here, take these Running Shoes! Hold Shift or B to run.", "The wardrobe on the left lets you change your look. The desk has Anandhu's Trainer Card."], onEnd: () => { audio.play("jingle"); toast("Got Running Shoes! Hold Shift / B to run."); this.save(); setTimeout(menu, 50); } }); return; }
    menu();
  }
  bikeShed() {
    if (this.flags.bike) return this.say({ speaker: "Bicycle Shed", pages: ["Your bicycle is ready. Press C (or the bike button) to ride. Ring the bell with B!"] });
    this.flags.bike = true; audio.play("jingle"); store.set((s) => ({ hud: { ...s.hud, canBike: true } }));
    this.say({ speaker: "Bicycle Shed", pages: ["You found Anandhu's spare bicycle!", "Press C or the bike button to hop on. It's about 3x faster. Ring the bell with B."] }); this.save();
  }
  toggleBike() {
    const p = this.player, s = this.scene;
    if (!this.flags.bike) return toast("Find the bicycle shed in Start Village first.");
    if (s.indoor || s.underwater || p.mode === "surf" || p.mode === "climb") return toast("You can't ride here.");
    p.mode = p.mode === "bike" ? "walk" : "bike"; audio.play(p.mode === "bike" ? "bell" : "menu");
    store.set((st) => ({ hud: { ...st.hud, mode: p.mode, bike: p.mode === "bike" } }));
  }
  getBoard(where) { this.flags.board = true; audio.play("jingle"); this.say({ speaker: "Surfboard Rack", pages: [where === "river" ? "You grabbed a surfboard! Step into the river and the current will carry you down to the lake. Steer left and right." : "You grabbed a surfboard! Walk into the lake to start surfing."] }); this.save(); }
  getGear() { this.flags.gear = true; audio.play("outfit"); this.say({ speaker: "Gear Rack", pages: ["You equipped a helmet, gloves and a rope!", "Walk up into a cliff to start climbing. Climbing is up and down only."] }); this.save(); }
  askDive() {
    if (!diveAllowed(this.scene,this.player.x,this.player.y,tileAt(this.scene,this.player.x,this.player.y))) return toast('Visit the lake dock to dive.');
    this.say({ speaker: "Dive Spot", pages: ["The water is crystal clear here. Dive in?"], choices: [{ label: "Dive", action: () => this.dive() }, { label: "Not now", action: () => {} }] });
  }
  dive() {
    if (!diveAllowed(this.scene,this.player.x,this.player.y,tileAt(this.scene,this.player.x,this.player.y))) return;
    this.diveReturn = { x: this.player.x, y: this.player.y }; this.returnTo = this.diveReturn; audio.play("splash"); audio.play("outfit");
    this.transition(() => { this.oxygen = 1; this.o2warn = false; const s = this.scenes.underwater; this.player.mode = "scuba"; this.placePlayer(s, s.spawn[0], s.spawn[1]); this.player.dir = 0; store.set((st) => ({ zone: s.name, banner: s.name, hud: { ...st.hud, mode: "scuba", underwater: true } })); this.achieve("dive", "First dive! 🤿"); document.title = "Under the Lake · Anandhu's World"; setTimeout(() => store.set({ banner: "" }), 2000); });
  }
  surface() {
    if (!this.scene.underwater) return; audio.play("splash");
    this.transition(() => { const r = this.diveReturn || { x: 82, y: 77 }; const wet = WATERS.has(tileAt(this.over,r.x,r.y)); this.player.mode = wet ? 'surf' : 'walk'; if (wet) this.flags.board = true; this.placePlayer(this.over, r.x, r.y); this.diveReturn = null; this.returnTo = null; this.zone = null; this.enterZoneCheck(true); store.set((s) => ({ hud: { ...s.hud, mode: this.player.mode, underwater: false } })); });
  }
  chest() { audio.play("chest"); const pick = P.techStack[Math.floor(Math.random() * P.techStack.length)]; this.say({ speaker: "Treasure Chest", pages: ["The chest creaks open...", `Inside: a scroll that reads "${pick}" — one of Anandhu's skills!`, "Fun fact: " + P.profile.funFact] }); }
  secretBottle() { audio.play("chest"); this.achieve("secret", "Found the secret message! 💌"); this.say({ speaker: "Message in a Bottle", pages: ["\"If you found this, you really explored everything. Thank you for visiting my world!\" — Anandhu"] }); }
  summit() { this.achieve("summit", "Summit reached! 🏔️"); this.say({ speaker: "Summit Flag", pages: ["You reached the summit of Anandhu's World!", "From up here you can see every place he's been part of."] }); }
  friendTalk(f) {
    this.seen.add("friend:" + f.id); this.updateStats(); this.achieve("friend", "Met your first friend! 🤝");
    if (f.about) this.npcSay(f.name, f.portrait, [f.about], { role: f.role, linkedin: f.linkedin });
    else this.npcSay(f.name, f.portrait, [...f.dialogue, `How I helped: ${f.howTheyHelped}`]);
  }
  repoModal(i) { const r = store.get().repos[i]; if (!r) return this.say({ speaker: "Cottage", pages: ["This cottage is empty for now."] }); this.seen.add("repo:" + r.name); this.modal("repo", r); }
  timeText() { const current = worldTime(Date.now()); return `${current.label} · ${current.phase}. ${current.phase === "Night" ? "The stars are out." : "The sky follows real Indian Standard Time."}`; }
  isNight() { return this.nightAmount() > 0.4; }
  nightAmount() { const hour = this.clock * 24; return hour < 6 || hour >= 19 ? 1 : hour < 7 ? 7 - hour : hour >= 17 ? (hour - 17) / 2 : 0; }

  async loadRepos() {
    const curated = new Set(["automata", "spotsafe", "lokantar", "snehakoodu", "elam-sahayi", "elamsahayi", "rudhirasena", "treetag"]);
    const applyRepos = (list) => { const repos = list.slice(0, 12); store.set({ repos }); this.over.objects.forEach((o) => { if (o.kind === "building" && o.repoIndex != null) { o.name = repos[o.repoIndex]?.name || "Empty cottage"; } }); };
    try { const c = JSON.parse(localStorage.getItem("anandhus-world-repos") || "null"); if (c && Date.now() - c.t < 6 * 3600e3) return applyRepos(c.list); } catch {}
    applyRepos(P.fallbackRepos.slice(0, 12));
    try {
      const r = await fetch("https://api.github.com/users/Anandhu0724/repos?per_page=100&sort=updated"); if (!r.ok) return;
      const data = await r.json(); if (!Array.isArray(data)) return; data.sort((a, b) => (b.description ? 1 : 0) - (a.description ? 1 : 0));
      const list = data.filter((d) => !d.fork && !/^(skills|skills-|pull-shark|Anandhu0724$|learn-github|useless_project_temp)/i.test(d.name) && ![...curated].some((c) => d.name.toLowerCase().replace(/[^a-z]/g, "").includes(c.replace(/-/g, "")))).map((d) => ({ name: d.name, description: d.description || "No description yet.", language: d.language || "", stars: d.stargazers_count || 0, url: d.html_url, live: d.homepage || "" }));
      if (list.length) { applyRepos(list); try { localStorage.setItem("anandhus-world-repos", JSON.stringify({ t: Date.now(), list })); } catch {} }
    } catch {}
  }

  // ---------------- npcs & life ----------------
  updateNpcs(dt) {
    for (const o of this.scene.objects) {
      if (o.kind !== "npc" && o.kind !== "animal") continue;
      if (o.hidden || (o.kind === "animal" && store.get().settings.lowGraphics)) continue;
      o.blinkT = (o.blinkT || 0) + dt;
      if (o.moving) { o.t += dt * (o.kind === "animal" ? 1.5 : 2.5); o.frame = Math.floor(o.t * 4) % 4; if (o.t >= 1) { o.moving = false; o.fx = o.x; o.fy = o.y; } continue; }
      if (o.mansionGuest !== undefined) {
        const routine = mansionGuestActivity(this.time,o.mansionGuest);
        o.stayAction = routine.action;
        o.stayReady = o.x===routine.target[0] && o.y===routine.target[1];
        if (o.talking || this.paused() && store.get().modal?.type !== 'mansion') continue;
        const next = routeFor(this.scene,[o.x,o.y],routine.target)[0];
        const room = next ? mansionPrivateRoom(next[0],next[1]) : null;
        if (room && (this.mansionStay?.action === room || mansionPrivateRoom(this.player.x,this.player.y) === room || this.scene.objects.some(q=>q!==o&&q.kind==='npc'&&mansionPrivateRoom(q.x,q.y)===room))) continue;
        if (!next || this.player.x===next[0]&&this.player.y===next[1] || this.scene.objects.some(q=>q!==o&&q.kind==='npc'&&q.x===next[0]&&q.y===next[1])) continue;
        o.dir = next[1]>o.y?0:next[0]<o.x?1:next[0]>o.x?2:3;
        o.fx=o.x;o.fy=o.y;o.x=next[0];o.y=next[1];o.t=0;o.moving=true;continue;
      }
      if (o.talking || (o.roam ?? (o.kind === "animal" ? 3 : 0)) <= 0) continue;
      const p = this.player; if (Math.abs(p.x - o.x) > 25 || Math.abs(p.y - o.y) > 18) continue;
      o.wait = (o.wait ?? Math.random() * 3) - dt;
      if (o.wait > 0) continue;
      o.wait = 1.5 + Math.random() * 3;
      const d = Math.floor(Math.random() * 4); const [dx, dy] = DIRS[d]; const nx = o.x + dx, ny = o.y + dy; const r = o.roam ?? 3;
      o.dir = d;
      if (!roamingAllowed(o, nx, ny)) continue;
      const t = tileAt(this.scene, nx, ny);
      if (!WALK.has(t) || t === T.STEPS || this.scene.solid.has(nx + "," + ny) || (p.x === nx && p.y === ny) || (p.moving && p.fromX === nx && p.fromY === ny)) continue;
      if (this.scene.objects.some((q) => q !== o && (q.kind === "npc" || q.kind === "animal") && q.x === nx && q.y === ny)) continue;
      if (this.scene.exit && nx === this.scene.exit[0] && ny === this.scene.exit[1]) continue;
      o.fx = o.x; o.fy = o.y; o.x = nx; o.y = ny; o.t = 0; o.moving = true;
    }
  }
  updateLife(dt) {
    if (!this.scene.outdoor || store.get().settings.lowGraphics) return;
    const p = this.player;
    for (const b of this.birds) {
      const dist = Math.hypot(b.x - p.px, b.y - p.py);
      if (!b.fly && dist < 70) { b.fly = 3; b.vx = (b.x - p.px) / dist * 140; b.vy = -120; }
      if (b.fly) { b.fly -= dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.fly <= 0) { b.fly = 0; b.x = b.hx + (Math.random() - 0.5) * 100; b.y = b.hy + (Math.random() - 0.5) * 60; } }
      else if (Math.random() < dt) b.x += (Math.random() - 0.5) * 6;
    }
    for (const c of this.clouds) { c.x += dt * 14; if (c.x > 120 * TS + 300) c.x = -300; }
    if (zoneAt(p.x, p.y).id === "lake" && Math.random() < dt * 0.4) { const fx = (76 + Math.random() * 28) * TS, fy = (76 + Math.random() * 8) * TS; this.particles.push({ t: "fish", x: fx, y: fy, life: 0.8, max: 0.8 }); }
    if (Math.random() < dt * 2) this.particles.push({ t: "smoke", x: 53 * TS + 50, y: 38 * TS + 20, life: 3 });
  }
  updateParticles(dt) {
    for (const q of this.particles) { q.life -= dt; if (q.vx) q.x += q.vx * dt; if (q.vy) q.y += q.vy * dt; if (q.t === "smoke") { q.y -= 14 * dt; q.x += 6 * dt; } }
    this.particles = this.particles.filter((q) => q.life > 0);
    for (const f of this.footprints) f.life -= dt; this.footprints = this.footprints.filter((f) => f.life > 0).slice(-LIMITS.particles);
    this.particles = this.particles.slice(-LIMITS.particles);
  }

  // ---------------- rendering ----------------
  snapCam() { const v = this.viewSize(); this.cam.x = this.player.px + 16 - v.w / 2; this.cam.y = this.player.py + 16 - v.h / 2; this.clampCam(); }
  viewSize() { return { w: this.canvas.width / this.zoom, h: this.canvas.height / this.zoom }; }
  clampCam() { const v = this.viewSize(), s = this.scene; const mw = s.w * TS, mh = s.h * TS; this.cam.x = mw < v.w ? (mw - v.w) / 2 : Math.max(0, Math.min(mw - v.w, this.cam.x)); this.cam.y = mh < v.h ? (mh - v.h) / 2 : Math.max(0, Math.min(mh - v.h, this.cam.y)); }
  chunk(s, cx, cy) {
    const k = s.id + ":" + cx + "," + cy; let c = this.chunks.get(k); if (c) return c;
    c = document.createElement("canvas"); c.width = 16 * TS; c.height = 16 * TS; const g = c.getContext("2d");
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const x = cx * 16 + i, y = cy * 16 + j; if (x >= s.w || y >= s.h) continue; const t = tileAt(s, x, y); if (s.underwater && t === T.UWSAND) continue;
      drawTile(g, t, i * TS, j * TS, x, y, { n: tileAt(s, x, y - 1), s: tileAt(s, x, y + 1), w: tileAt(s, x - 1, y), e: tileAt(s, x + 1, y) }, s.depth[y * s.w + x]); }
    this.chunks.set(k, c); return c;
  }
  drawBusInterior(g, t) {
    const w=this.scene.w*TS,h=this.scene.h*TS,mid=w/2;
    g.fillStyle='#28343a';g.fillRect(0,0,w,h);
    g.fillStyle='#d9c99b';g.beginPath();g.moveTo(70,0);g.lineTo(w-70,0);g.lineTo(w-150,118);g.lineTo(150,118);g.closePath();g.fill();
    g.fillStyle='#51565a';g.fillRect(80,0,w-160,15);g.fillRect(115,84,w-230,36);
    g.fillStyle='#273139';g.beginPath();g.moveTo(0,0);g.lineTo(146,0);g.lineTo(215,152);g.lineTo(0,224);g.closePath();g.fill();
    g.beginPath();g.moveTo(w,0);g.lineTo(w-146,0);g.lineTo(w-215,152);g.lineTo(w,224);g.closePath();g.fill();
    for(let i=0;i<5;i++){
      const y=20+i*25, inset=12+i*14, panelW=76-i*6;
      for(const side of [-1,1]){
        const x=side<0?inset:w-inset-panelW;
        g.fillStyle='#182a32';g.fillRect(x,y,panelW,25-i*2);
        g.fillStyle='#57c6d4';g.fillRect(x+4,y+4,panelW-8,16-i*2);
        g.fillStyle='rgba(235,255,255,.35)';g.fillRect(x+8,y+5,3,12-i);
        g.strokeStyle='#59666c';g.lineWidth=4;g.strokeRect(x,y,panelW,25-i*2);
      }
    }
    g.fillStyle='#101a22';g.beginPath();g.moveTo(212,30);g.lineTo(396,30);g.lineTo(382,91);g.lineTo(226,91);g.closePath();g.fill();
    const glass=g.createLinearGradient(0,32,0,90);glass.addColorStop(0,'#52d3e2');glass.addColorStop(1,'#257d9b');g.fillStyle=glass;g.fillRect(222,39,164,45);
    g.fillStyle='#303c42';g.beginPath();g.moveTo(188,88);g.lineTo(420,88);g.lineTo(460,122);g.lineTo(148,122);g.closePath();g.fill();
    g.fillStyle='#b8aa87';g.beginPath();g.moveTo(148,118);g.lineTo(460,118);g.lineTo(w, h);g.lineTo(0,h);g.closePath();g.fill();
    g.fillStyle='#85654c';g.beginPath();g.moveTo(268,120);g.lineTo(340,120);g.lineTo(436,h);g.lineTo(172,h);g.closePath();g.fill();
    for(let i=1;i<13;i++){
      const p=i/13,y=120+p*(h-120),half=36+p*96;
      g.strokeStyle=i%2?'rgba(234,204,165,.35)':'rgba(55,38,29,.28)';g.lineWidth=2;
      g.beginPath();g.moveTo(mid-half,y);g.lineTo(mid+half,y);g.stroke();
    }
    g.strokeStyle='rgba(255,230,190,.55)';g.lineWidth=3;g.beginPath();g.moveTo(mid-32,120);g.lineTo(mid-132,h);g.moveTo(mid+32,120);g.lineTo(mid+132,h);g.stroke();
    const seat=(cx,y,scale)=>{
      const sw=58*scale,sh=56*scale;
      g.fillStyle='rgba(0,0,0,.32)';g.beginPath();g.ellipse(cx,y+sh*.35,sw*.58,8*scale,0,0,Math.PI*2);g.fill();
      g.fillStyle='#3b3030';g.fillRect(cx-sw*.43,y+sh*.16,5*scale,sh*.56);g.fillRect(cx+sw*.35,y+sh*.16,5*scale,sh*.56);
      g.fillStyle='#6b1521';g.beginPath();g.roundRect(cx-sw*.5,y-sh*.48,sw,sh*.72,9*scale);g.fill();
      g.fillStyle='#d52d3d';g.beginPath();g.roundRect(cx-sw*.42,y-sh*.43,sw*.84,sh*.56,8*scale);g.fill();
      g.fillStyle='#f34a51';g.fillRect(cx-sw*.34,y-sh*.37,sw*.68,4*scale);
      g.fillStyle='#9f1d2b';g.beginPath();g.roundRect(cx-sw*.53,y+sh*.12,sw*1.06,sh*.26,5*scale);g.fill();
      g.fillStyle='#e8404b';g.fillRect(cx-sw*.46,y+sh*.13,sw*.92,4*scale);
    };
    for(const row of [5,7,9]){
      const scale=.62+(row-5)*.11,y=row*TS+20;
      const spread=102+(row-5)*18;
      seat(mid-spread,y,scale);seat(mid+spread,y,scale);
    }
    g.fillStyle='#151f25';g.fillRect(164,112,280,8);g.fillStyle='#f3cb56';g.fillRect(190,109,228,3);
    g.strokeStyle='#171d21';g.lineWidth=5;g.beginPath();g.arc(184,103,17,0,Math.PI*2);g.stroke();
    g.fillStyle='rgba(238,250,255,.15)';g.fillRect(0,h-8,w,8);
  }
  render(elapsed = 1 / 60) {
    const targetZoom = (this.baseZoom || this.zoom) * (this.living.sitting ? 1.12 : store.get().dialogue ? 1.05 : this.player.mode === "bike" || this.player.y < 8 && this.scene.outdoor ? .88 : 1);
    this.zoom += (targetZoom - this.zoom) * smoothingFactor(.06, elapsed);
    const g = this.ctx, s = this.scene, p = this.player, z = this.zoom; const v = this.viewSize();
    // smooth camera
    const lookDirection = !this.paused() ? cameraDirection(p.moving, p.dir, input.dir()) : -1;
    const ahead = DIRS[lookDirection] || [0,0];
    const focus=this.living.sitting?this.over.objects.find(o=>o.regular===(this.living.activeIds[this.living.seat]||'master')):null;
    const fly=this.living.intro>0&&!store.get().modal ? {x:(57+Math.sin((6-this.living.intro)*.8)*22)*TS,y:(44-Math.sin((6-this.living.intro)*.5)*22)*TS}:null;
    const tx = (fly?.x||focus?.x*TS||p.px) + 16 + ahead[0]*24 + (this.photoPan?.x || 0) - v.w / 2, ty = (fly?.y||focus?.y*TS||p.py) + 16 + ahead[1]*24 + (this.photoPan?.y || 0) - v.h / 2; const rm = store.get().settings.reducedMotion;
    const follow = rm ? 1 : smoothingFactor(.18, elapsed);
    this.cam.x += (tx - this.cam.x) * follow; this.cam.y += (ty - this.cam.y) * follow; this.clampCam();
    let cx = this.cam.x, cy = this.cam.y;
    if (this.shake > 0 && !rm) { cx += (Math.random() - 0.5) * 4; cy += (Math.random() - 0.5) * 4; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = s.underwater ? "#0d3550" : "#0b1020"; g.fillRect(0, 0, this.canvas.width, this.canvas.height);
    g.setTransform(z, 0, 0, z, Math.round(-cx * z), Math.round(-cy * z)); g.imageSmoothingEnabled = false;
    if (s.underwater) { const im = sprites.pack_underwater_background || sprites.lake_depths || sprites.underwater_bg; if (im?.width) g.drawImage(im, 0, 0, s.w * TS, s.h * TS); }
    const x0 = Math.floor(cx / TS) - 1, y0 = Math.floor(cy / TS) - 1, x1 = Math.ceil((cx + v.w) / TS) + 1, y1 = Math.ceil((cy + v.h) / TS) + 1;
    if(s.busInterior)this.drawBusInterior(g,this.time);
    else for (let ky = Math.max(0, Math.floor(y0 / 16)); ky <= Math.floor(y1 / 16); ky++) for (let kx = Math.max(0, Math.floor(x0 / 16)); kx <= Math.floor(x1 / 16); kx++) { if (kx * 16 >= s.w || ky * 16 >= s.h) continue; g.drawImage(this.chunk(s, kx, ky), kx * 16 * TS, ky * 16 * TS); }
    // animated water
    const low = store.get().settings.lowGraphics; const t = low || rm ? 0 : this.time;
    if (!low) for (let y = Math.max(0, y0); y < Math.min(s.h, y1); y++) for (let x = Math.max(0, x0); x < Math.min(s.w, x1); x++) {
      const tt = tileAt(s, x, y); if (!WATERS.has(tt)) continue;
      const ph = t * (tt === T.RIVER ? 3 : 1.2) + hash(x, y) * 6;
      g.fillStyle = "rgba(255,255,255,0.18)";
      if (tt === T.RIVER) { const off = ((t * 60 + hash(x, y) * 32) % 32); g.fillRect(x * TS + 6 + (hash(y, x) * 18 | 0), y * TS + off, 2, 6); g.fillRect(x * TS + 20, y * TS + ((off + 16) % 32), 2, 5); }
      else { g.fillRect(x * TS + 4 + Math.sin(ph) * 3, y * TS + 10 + Math.cos(ph) * 2, 8, 1); g.fillRect(x * TS + 18 + Math.cos(ph) * 3, y * TS + 22, 6, 1); }
    }
    // cliff ropes/footprints
    for (const f of this.footprints) if (f.scene === s.id) { g.fillStyle = `rgba(120,90,50,${0.35 * Math.min(1, f.life / 3)})`; g.fillRect(f.x, f.y, 3, 2); g.fillRect(f.x + 5, f.y + 3, 3, 2); }
    // objects
    const vis = [];
    for (const o of s.objects) { if (!objectVisible(o, { x: cx, y: cy, w: v.w, h: v.h }, sprites)) continue; if (o.hidden) continue; vis.push(o); }
    vis.push({ kind: "player" });
    const ry = (o) => { if (o.kind === "player") return p.py + 31; if (o.floor || o.kind === "door-mat" || o.kind === "marker") return -1e9; if (o.kind === "npc" || o.kind === "animal") return (o.fy + ((o.y - o.fy) * (o.t || 0))) * TS + 31; if (o.kind === "building") return (o.y + o.h) * TS - 2; return o.y * TS + 30; };
    vis.sort((a, b) => ry(a) - ry(b));
    const night = s.indoor || s.underwater ? 0 : this.nightAmount();
    const sun = (this.clock - 0.5) * 2; // -1..1
    const near = this.nearInteract();
    for (const o of vis) this.drawObj(g, o, t, night, sun, near);
    if (s.id === 'in-mansion') {
      for (const [room,x] of [['toilet',13],['shower',17]]) {
        const occupied = this.mansionStay?.action === room && !this.mansionStay.path.length && !p.moving || s.objects.some(o=>o.kind==='npc'&&mansionPrivateRoom(o.x,o.y)===room);
        if (!occupied) continue;
        g.fillStyle=INK.dark;g.fillRect(x*TS,9*TS,3*TS,3*TS);
        g.fillStyle=INK.paper;g.font='9px monospace';g.textAlign='center';g.fillText('PRIVATE',(x+1.5)*TS,10*TS);g.fillText('Occupied',(x+1.5)*TS,10*TS+14);g.textAlign='left';
      }
    }
    this.living.drawWorld(g, t, vis);
    // particles
    for (const q of this.particles) {
      if (q.t === "dust") { g.fillStyle = `rgba(200,180,140,${q.life})`; g.beginPath(); g.arc(q.x, q.y, 3 + (0.5 - q.life) * 8, 0, 7); g.fill(); }
      else if (q.t === "bubble") { g.strokeStyle = "rgba(220,245,255,0.8)"; g.lineWidth = 1; g.beginPath(); g.arc(q.x + Math.sin(q.life * 8) * 3, q.y, 2.5, 0, 7); g.stroke(); }
      else if (q.t === "wake") { g.strokeStyle = `rgba(255,255,255,${q.life * 0.6})`; g.lineWidth = 2; g.beginPath(); g.ellipse(q.x, q.y, 10 + (1 - q.life) * 14, 4 + (1 - q.life) * 4, 0, 0, 7); g.stroke(); }
      else if (q.t === "spark") { g.fillStyle = `rgba(255,240,160,${q.life / 0.6})`; g.fillRect(q.x, q.y, 3, 3); }
      else if (q.t === "smoke") { g.fillStyle = `rgba(220,220,220,${0.25 * q.life / 3})`; g.beginPath(); g.arc(q.x, q.y, 5 + (3 - q.life) * 4, 0, 7); g.fill(); }
      else if (q.t === "fish") { const k = 1 - q.life / q.max; g.fillStyle = "#e8a04a"; g.fillRect(q.x + k * 20, q.y - Math.sin(k * Math.PI) * 20, 8, 4); g.strokeStyle = "rgba(255,255,255,0.6)"; g.beginPath(); g.ellipse(q.x + 10, q.y + 4, 8 * k + 2, 3, 0, 0, 7); g.stroke(); }
    }
    if (s.outdoor && !low) {
      // birds
      for (const b of this.birds) { if (b.x < cx - 20 || b.x > cx + v.w + 20) continue; g.fillStyle = "#4a3a2a"; if (b.fly) { const w = Math.sin(t * 20) * 3; g.fillRect(b.x - 4, b.y + w, 4, 1); g.fillRect(b.x + 1, b.y - w, 4, 1); g.fillRect(b.x - 1, b.y, 2, 2); } else { g.fillRect(b.x, b.y, 4, 3); g.fillStyle = "#e8a04a"; g.fillRect(b.x + 4, b.y + 1, 1, 1); } }
      // butterflies by day
      if (night < 0.3) for (let i = 0; i < 6; i++) { const bx = (54 + i * 2.3) * TS + Math.sin(t * 0.7 + i) * 40, by = (50 + (i % 3)) * TS + Math.cos(t * 0.9 + i * 2) * 30; g.fillStyle = ["#f5e663", "#f28bb0", "#ffffff"][i % 3]; const fl = Math.abs(Math.sin(t * 12 + i)) * 3 + 1; g.fillRect(bx - fl, by, fl, 3); g.fillRect(bx + 1, by, fl, 3); }
      // mountain mist
      const zid = zoneAt(p.x, p.y).id; if (!low && zid === "mountain") { for (let i = 0; i < 5; i++) { g.fillStyle = "rgba(255,255,255,0.12)"; g.beginPath(); g.ellipse(cx + ((t * 20 + i * 300) % (v.w + 400)) - 200, cy + v.h * (0.2 + i * 0.15), 260, 40, 0, 0, 7); g.fill(); } const cloud = sprites.pixel_clouds; if (cloud?.width) { g.save(); g.globalAlpha = 0.42; for (let i = 0; i < 3; i++) g.drawImage(cloud, 88 * TS + ((t * 10 + i * 300) % (28 * TS)), (3 + i * 5) * TS, 180, 100); g.restore(); } }
    }
    // lighting
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (night > 0.02 && !low) this.drawDarkness(g, night, cx, cy, vis, t);
    if (!low && !rm && night > 0.3 && s.outdoor) { g.setTransform(z, 0, 0, z, Math.round(-cx * z), Math.round(-cy * z)); for (const f of this.fireflies) { const fx = f.x + Math.sin(t * 0.5 + f.p) * 30, fy = f.y + Math.cos(t * 0.4 + f.p) * 20; if (fx < cx || fx > cx + v.w || fy < cy || fy > cy + v.h) continue; g.fillStyle = `rgba(230,255,120,${0.5 + 0.5 * Math.sin(t * 3 + f.p)})`; g.fillRect(fx, fy, 2, 2); } g.setTransform(1, 0, 0, 1, 0, 0); }
    if (s.underwater) { g.fillStyle = "rgba(20,90,160,0.28)"; g.fillRect(0, 0, this.canvas.width, this.canvas.height); g.fillStyle = "rgba(200,240,255,0.06)"; for (let i = 0; i < 5; i++) { const x = ((i * 280 + t * 15) % (this.canvas.width + 200)) - 100; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 60, 0); g.lineTo(x + 200, this.canvas.height); g.lineTo(x + 100, this.canvas.height); g.fill(); } }
    this.living.drawScreen(g, t);
    if (this.fade > 0) { g.fillStyle = `rgba(0,0,0,${this.fade})`; g.fillRect(0, 0, this.canvas.width, this.canvas.height); }
  }
  nearInteract() { const p = this.player; const [dx, dy] = DIRS[p.dir]; const fx = p.x + dx, fy = p.y + dy; const bus=this.scene.objects.find(o=>o.kind==='bus'); if(this.scene.outdoor&&canBoardBus(bus,p.x,p.y))return bus; for (const o of this.scene.objects) if (o.kind === "npc" && !o.hidden && o.x === fx && o.y === fy) return o; return this.scene.inter.get(fx + "," + fy) || null; }
  drawObj(g, o, t, night, sun, near) {
    if (drawLiving(g, o, t, night, this.living.rain, store.get().settings.lowGraphics)) { if (near === o) this.bubble(g, o.x*TS+16, o.y*TS-20, t); return; }
    const p = this.player;
    if (o.kind === "player") {
      const stay = this.mansionStay;
      if (stay && !stay.path.length && !p.moving && this.scene.id === 'in-mansion') {
        if (stay.action === 'sleep') {
          g.drawImage(playerSprite(store.get().player,0,0,'walk'),p.px+4,p.py-54,24,34);
          g.fillStyle=INK.teal;g.fillRect(p.px+4,p.py-31,24,18);
          g.fillStyle=INK.paper;g.font='10px monospace';g.fillText('Zzz',p.px+30,p.py-42);return;
        }
        if (stay.action === 'rest' || stay.action === 'eat') {
          g.drawImage(playerSprite(store.get().player,0,0,'walk'),p.px-4,p.py-30,40,44);
          if(stay.action==='eat'){g.fillStyle=INK.paper;g.beginPath();g.ellipse(p.px+16,p.py+15,10,4,0,0,7);g.fill();g.fillStyle=INK.green;g.fillRect(p.px+12,p.py+10,8,4);}return;
        }
      }
      const mode = p.mode === "walk" && this.running() && p.moving ? "run" : p.mode;
      const frame = p.moving || mode === "scuba" ? Math.floor(p.anim) % 4 : 0;
      const look = store.get().player;
      const bob = mode === "scuba" ? Math.sin(t * 3) * 2 : mode === "surf" ? Math.sin(t * 4) * 1.5 : 0;
      g.fillStyle = "rgba(0,0,0,0.25)"; g.beginPath(); g.ellipse(p.px + 16, p.py + 30, 10, 4, 0, 0, 7); g.fill();
      g.drawImage(playerSprite(look, p.dir, frame, mode), p.px - 4, p.py - 22 + bob);
      g.font = "bold 8px monospace"; g.textAlign = "center"; const nm = look.name; const w = g.measureText(nm).width + 6;
      g.fillStyle = "rgba(10,15,30,0.6)"; g.fillRect(p.px + 16 - w / 2, p.py - 30, w, 10); g.fillStyle = "#fff"; g.fillText(nm, p.px + 16, p.py - 22); g.textAlign = "left";
      return;
    }
    const X = o.x * TS, Y = o.y * TS;
    if (o.kind === 'mansion-door') {
      const occupied = this.mansionStay?.action === o.action || this.scene.objects.some(q=>q.kind==='npc'&&mansionPrivateRoom(q.x,q.y)===o.action);
      g.fillStyle=occupied?INK.dark:INK.wood;g.fillRect(X+2,Y+2,28,28);g.fillStyle=INK.paper;g.font='8px monospace';g.textAlign='center';g.fillText(occupied?'Locked':'Door',X+16,Y+18);g.textAlign='left';
      if(near===o)this.bubble(g,X+16,Y-10,t);return;
    }
    if (o.kind === 'mansion-fixture') {
      g.fillStyle=INK.dark;g.fillRect(X+3,Y-18,27,48);g.fillStyle=INK.paper;
      if(o.action==='toilet'){g.fillRect(X+6,Y-15,21,17);g.beginPath();g.ellipse(X+16,Y+14,11,14,0,0,7);g.fill();g.fillStyle=INK.teal;g.beginPath();g.ellipse(X+16,Y+11,7,8,0,0,7);g.fill();}
      else {g.fillRect(X+5,Y-16,23,44);g.strokeStyle=INK.teal;g.lineWidth=2;g.strokeRect(X+8,Y-12,17,36);g.fillStyle=INK.dark;g.fillRect(X+9,Y-9,12,3);for(let i=0;i<3;i++)g.fillRect(X+11+i*4,Y-3,1,13);}
      if(near===o)this.bubble(g,X+16,Y-26,t);return;
    }
    if (o.kind === 'bus') {
      const im = sprites.bus_side, front=sprites.bus_front; if (!im?.width) return;
      const width = 280, height = width * im.height / im.width;
      const baseY = 47 * TS + 26;
      const centerX = X + 16;
      g.fillStyle = 'rgba(0,0,0,0.34)'; g.beginPath(); g.ellipse(centerX, baseY + 2, width * .4, 8, 0, 0, Math.PI * 2); g.fill();
      g.save(); g.translate(centerX, baseY); if (o.dir === 2) g.scale(-1,1);
      g.drawImage(im,-width/2,-height,width,height);
      if(front?.width){const fw=height*.82,fh=height*.9;g.drawImage(front,-width/2-12,-height+4,fw,fh);}
      g.fillStyle='rgba(210,247,255,.32)';g.fillRect(-width*.28,-height+15,width*.65,3);
      g.fillStyle='rgba(7,20,30,.32)';g.fillRect(-width*.42,-height+height*.74,width*.85,5);
      const wheelY=-height*.23, rotation=o.stopped?0:t*3.4;
      for(const wheelX of [-width*.29,width*.29]){
        g.fillStyle='#111619';g.beginPath();g.ellipse(wheelX,wheelY,18,19,0,0,Math.PI*2);g.fill();
        g.strokeStyle='#323a3d';g.lineWidth=3;g.beginPath();g.ellipse(wheelX,wheelY,14,15,0,0,Math.PI*2);g.stroke();
        g.fillStyle='#8c9698';g.beginPath();g.ellipse(wheelX,wheelY,9,10,0,0,Math.PI*2);g.fill();
        g.save();g.translate(wheelX,wheelY);g.rotate(rotation);g.strokeStyle='#4b5558';g.lineWidth=2;
        for(let spoke=0;spoke<8;spoke++){g.rotate(Math.PI/4);g.beginPath();g.moveTo(0,-2);g.lineTo(0,-8);g.stroke();}
        g.restore();g.fillStyle='#d3d8d6';g.beginPath();g.arc(wheelX,wheelY,3,0,Math.PI*2);g.fill();
      }
      g.restore();
      if (near === o) this.bubble(g, X + 16, Y - height - 8, t);
      return;
    }
    if (o.kind === "tree") {
      const im = sprites[o.img]; if (!im?.width) return; const w = im.width * o.s, h = im.height * o.s;
      const sway = Math.sin(t * 1.2 + o.x) * 0.6;
      g.fillStyle = `rgba(0,0,0,${0.22 * (1 - night * 0.6)})`; g.beginPath(); g.ellipse(X + 16 + sun * 14, Y + 26, w * 0.32, w * 0.12, 0, 0, 7); g.fill();
      g.save(); g.translate(X + 16 + sway, Y + 30); if (o.flip) g.scale(-1, 1); if(store.get().settings.lowGraphics)g.drawImage(im,-w/2,-h*.94,w,h);else g.drawImage(im,0,im.height*.58,im.width,im.height*.42,-w/2,-h*.94+h*.58,w,h*.42); g.restore();
      return;
    }
    if (o.kind === "building") {
      const img = o.img ? sprites[o.img] : tinted("house", o.tint || "#c0392b", 0.58); if (!img?.width) return; const w = (o.drawWidth || 146) * o.s, h = (o.drawHeight || 127) * o.s;
      g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(X + 6 + sun * 8, Y + h - 10, w - 6, 12);
      g.drawImage(img, X, Y, w, h);
      if (night > 0.2) { g.fillStyle = `rgba(255,210,110,${0.65 * night})`; const wy = Y + h * 0.78; [0.15, 0.36, 0.58].forEach((fx) => g.fillRect(X + w * fx, wy, 12 * o.s, 10 * o.s)); g.fillRect(X + w * 0.42, Y + h * 0.42, 10 * o.s, 10 * o.s); g.fillRect(X + w * 0.59, Y + h * 0.42, 10 * o.s, 10 * o.s); }
      if (o.name && o.kind === "building") { const label = o.name.length > 22 ? o.name.slice(0, 21) + "…" : o.name; g.font = "bold 8px monospace"; const tw = g.measureText(label).width + 8; const lx = X + w / 2 - tw / 2, ly = Y + 2; g.fillStyle = "#3a2410"; g.fillRect(lx - 1, ly - 1, tw + 2, 12); g.fillStyle = "#e9d3a6"; g.fillRect(lx, ly, tw, 10); g.fillStyle = "#3a2410"; g.fillText(label, lx + 4, ly + 8); }
      if (near === o) this.bubble(g, o.door[0] * TS + 16, o.door[1] * TS - 10, t);
      return;
    }
    if (o.kind === "sprite") { const im = sprites[o.img]; if (!im?.width) return; const w = im.width * o.s, h = im.height * o.s; if (o.floor) { g.drawImage(im, X, Y, w, h); return; } g.drawImage(im, X + 16 - w / 2, Y + 32 - h, w, h); if (near === o) this.bubble(g, X + 16, Y + 32 - h - 6, t); return; }
    if (o.kind === "prop") { drawProp(g, o.prop, X, Y, t, { ...o, night: night > 0.3, sky: this.skyColor() }); if (o.interact && (near === o || o.glow)) this.bubble(g, X + 16 * (o.w || 1), Y - 8, t, near !== o); return; }
    if (o.kind === "door-mat") { g.fillStyle = "#6b3a1a"; g.fillRect(X + 2, Y + 4, 28, 24); g.fillStyle = "#a8743f"; g.fillRect(X + 4, Y + 6, 24, 20); return; }
    if (o.kind === "item") { drawProp(g, "orb", X, Y, t, { color: o.color }); return; }
    if (o.kind === "npc" || o.kind === "animal") {
      const k = o.moving ? o.t : 1; const x = (o.fx + (o.x - o.fx) * k) * TS, y = (o.fy + (o.y - o.fy) * k) * TS;
      g.fillStyle = "rgba(0,0,0,0.22)"; g.beginPath(); g.ellipse(x + 16, y + 30, 9, 3.5, 0, 0, 7); g.fill();
      if (o.kind === "animal") { drawStreetAnimal(g,o.street || 'dog',x,y,t,o.moving,o.dir); return; }
      const mode = o.scuba ? "scuba" : "walk";
      g.drawImage(charSprite(o.look, o.dir, o.moving ? o.frame : 0, mode), x - 4, y - 22 + (o.scuba ? Math.sin(t * 2) * 2 : 0));
      if (o.holdingCup) {
        const cup = o.dir === 1 ? [x + 2, y + 9] : o.dir === 2 ? [x + 25, y + 9] : o.dir === 3 ? [x + 22, y + 5] : [x + 7, y + 5];
        g.fillStyle = '#fff1cb'; g.fillRect(cup[0], cup[1], 6, 6); g.fillStyle = '#b9543f'; g.fillRect(cup[0] + 1, cup[1] + 2, 4, 2); g.strokeStyle = '#fff1cb'; g.lineWidth = 1; g.strokeRect(cup[0] + 5, cup[1] + 1, 3, 3);
      }
      if (o.mansionGuest !== undefined && !o.moving && o.stayReady) {g.fillStyle=INK.paper;g.font='9px monospace';g.fillText(o.stayAction==='sleep'?'Zzz':o.stayAction==='eat'?'Meal':o.stayAction==='shower'?'Freshen up':'Resting',x-4,y-28);}
      if (!o.moving && (o.blinkT % 4) < 0.12 && o.dir === 0) { g.fillStyle = o.look.outfit.skin; g.fillRect(x + 8, y - 10, 12, 4); }
      const dist = Math.abs(p.x - o.x) + Math.abs(p.y - o.y);
      if (dist <= 3) this.bubble(g, x + 16, y - 30, t, near !== o);
    }
  }
  bubble(g, x, y, t, faint = false) { const b = Math.sin(t * 5) * 2; g.globalAlpha = faint ? 0.6 : 1; g.fillStyle = "#fff"; g.fillRect(x - 6, y - 12 + b, 12, 12); g.fillStyle = "#1a1a2a"; g.fillRect(x - 6, y - 12 + b, 12, 1); g.fillRect(x - 6, y - 1 + b, 12, 1); g.fillRect(x - 6, y - 12 + b, 1, 12); g.fillRect(x + 5, y - 12 + b, 1, 12); g.fillStyle = faint ? "#1a1a2a" : "#e94f37"; g.font = "bold 9px monospace"; g.textAlign = "center"; g.fillText(faint ? "!" : "A", x, y - 3 + b); g.textAlign = "left"; g.globalAlpha = 1; }
  skyColor() { const n = this.nightAmount(); return n > 0.5 ? "#1a2350" : n > 0.1 ? "#f2a65a" : "#8fd3ff"; }
  drawDarkness(g, night, cx, cy, vis, t) {
    if (!this.dark) this.dark = document.createElement("canvas");
    const d = this.dark; if (d.width !== this.canvas.width || d.height !== this.canvas.height) { d.width = this.canvas.width; d.height = this.canvas.height; }
    const dg = d.getContext("2d"); const z = this.zoom;
    dg.globalCompositeOperation = "source-over"; dg.clearRect(0, 0, d.width, d.height);
    dg.fillStyle = `rgba(10,16,48,${0.62 * night})`; dg.fillRect(0, 0, d.width, d.height);
    dg.globalCompositeOperation = "destination-out";
    const light = (x, y, r, a = 1) => { const sx = (x - cx) * z, sy = (y - cy) * z, sr = r * z; const gr = dg.createRadialGradient(sx, sy, 0, sx, sy, sr); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, "rgba(0,0,0,0)"); dg.fillStyle = gr; dg.fillRect(sx - sr, sy - sr, sr * 2, sr * 2); };
    light(this.player.px + 16, this.player.py + 16, 70, 0.6);
    for (const o of vis) { if (o.kind === "prop" && (o.lamp || o.fire)) light(o.x * TS + 16, o.y * TS + 8, o.fire ? 110 + Math.sin(t * 9) * 6 : 90); if (o.kind === "building") light(o.x * TS + 73 * o.s, o.y * TS + 100 * o.s, 60 * o.s, 0.7); if (o.kind === "prop" && o.prop === "stage") light(o.x * TS + 64, o.y * TS, 120, 0.8); }
    g.drawImage(d, 0, 0);
    // warm glow
    g.globalCompositeOperation = "lighter";
    for (const o of vis) if (o.kind === "prop" && o.fire) { const sx = (o.x * TS + 16 - cx) * z, sy = (o.y * TS + 12 - cy) * z; const gr = g.createRadialGradient(sx, sy, 0, sx, sy, 70 * z); gr.addColorStop(0, "rgba(255,140,40,0.25)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(sx - 70 * z, sy - 70 * z, 140 * z, 140 * z); }
    g.globalCompositeOperation = "source-over";
  }
  renderMinimap(cv, big = false) {
    const s = this.over; const g = cv.getContext("2d");
    if (!this.minimapBase) {
      const c = document.createElement("canvas"); c.width = s.w; c.height = s.h; const mg = c.getContext("2d"); const im = mg.createImageData(s.w, s.h);
      const col = { [T.GRASS]: [92, 154, 58], [T.FLOWER]: [110, 170, 70], [T.PATH]: [179, 140, 90], [T.ROAD]: [154, 138, 120], [T.WATER]: [70, 160, 210], [T.DEEP]: [40, 110, 170], [T.RIVER]: [60, 150, 200], [T.SAND]: [226, 199, 139], [T.CLIFF]: [110, 98, 89], [T.ROCK]: [138, 143, 116], [T.SNOW]: [232, 240, 247], [T.TEA]: [42, 109, 51], [T.DARK]: [44, 69, 55], [T.DOCK]: [154, 106, 60], [T.BRIDGE]: [154, 106, 60], [T.STEPS]: [217, 180, 74], [T.HEDGE]: [36, 92, 55], [T.FENCE]: [138, 90, 50], [T.MOUNTAIN]: [100, 108, 110] };
      for (let i = 0; i < s.w * s.h; i++) { const c3 = col[s.tiles[i]] || [0, 0, 0]; im.data.set([...c3, 255], i * 4); }
      for (const o of s.objects) if (o.kind === "tree") { const i = (o.y * s.w + o.x) * 4; im.data.set([30, 80, 35, 255], i); } else if (o.kind === "building") { for (let j = 0; j < o.h; j++) for (let k = 0; k < o.w; k++) { const i = ((o.y + j) * s.w + o.x + k) * 4; if (i >= 0 && i < im.data.length) im.data.set([200, 70, 60, 255], i); } }
      mg.putImageData(im, 0, 0); this.minimapBase = c;
    }
    g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height);
    const sc = Math.min(cv.width / s.w, cv.height / s.h); g.drawImage(this.minimapBase, 0, 0, s.w * sc, s.h * sc);
    g.fillStyle = "rgba(8,12,28,0.78)";
    for (const z of ZONES) if (!this.visited.has(z.id)) { const [a, b, w, h] = z.rect; g.fillRect(a * sc, b * sc, w * sc, h * sc); }
    if (big) { g.font = `bold ${Math.max(9, sc * 2.2)}px monospace`; g.textAlign = "center"; for (const z of ZONES) { const [a, b, w, h] = z.rect; g.fillStyle = "rgba(0,0,0,0.6)"; g.fillText(z.name, (a + w / 2) * sc + 1, (b + h / 2) * sc + 1); g.fillStyle = this.visited.has(z.id) ? "#fff" : "#9aa"; g.fillText(z.name, (a + w / 2) * sc, (b + h / 2) * sc); } g.textAlign = "left"; }
    const pp = this.scene === this.over ? this.player : this.returnTo || this.player;
    g.fillStyle = "#ff3b3b"; g.fillRect(pp.x * sc - 2, pp.y * sc - 2, 5, 5); g.strokeStyle = "#fff"; g.strokeRect(pp.x * sc - 2.5, pp.y * sc - 2.5, 6, 6);
  }
  checkKonami(code) {
    const seq = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "KeyB", "KeyA"];
    this.konami.push(code); this.konami = this.konami.slice(-10);
    if (this.konami.join() === seq.join()) { this.konami = []; this.achieve("konami", "Konami code! You're a true gamer 🎮"); this.flags.shoes = true; this.flags.bike = true; this.flags.board = true; this.flags.gear = true; store.set((s) => ({ hud: { ...s.hud, canBike: true } })); toast("All equipment unlocked!"); }
  }
}
