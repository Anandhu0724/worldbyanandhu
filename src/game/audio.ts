// @ts-nocheck
// AudioManager: everything is synthesized with Web Audio. Nothing plays until init() runs on a user gesture.
type Vol = { master: number; music: number; sfx: number; voice: number; ambience: number; muted: boolean };

const THEMES: Record<string, { bpm: number; scale: number[]; root: number; wave: OscillatorType; bass: OscillatorType; seed: number; pad?: boolean }> = {
  village: { bpm: 104, scale: [0, 2, 4, 7, 9], root: 60, wave: "square", bass: "triangle", seed: 3 },
  colony: { bpm: 118, scale: [0, 2, 3, 5, 7, 10], root: 57, wave: "square", bass: "sawtooth", seed: 7 },
  campus: { bpm: 112, scale: [0, 2, 4, 5, 7, 9, 11], root: 62, wave: "triangle", bass: "square", seed: 11 },
  memory: { bpm: 84, scale: [0, 2, 4, 7, 9], root: 64, wave: "sine", bass: "triangle", seed: 5, pad: true },
  ridge: { bpm: 96, scale: [0, 3, 5, 7, 10], root: 55, wave: "sawtooth", bass: "square", seed: 13 },
  lake: { bpm: 90, scale: [0, 2, 4, 7, 9], root: 65, wave: "triangle", bass: "sine", seed: 17, pad: true },
  river: { bpm: 126, scale: [0, 2, 4, 5, 7, 9], root: 62, wave: "square", bass: "triangle", seed: 19 },
  mountain: { bpm: 80, scale: [0, 2, 5, 7, 9], root: 57, wave: "triangle", bass: "sine", seed: 23, pad: true },
  underwater: { bpm: 70, scale: [0, 3, 5, 7, 10], root: 60, wave: "sine", bass: "sine", seed: 29, pad: true },
  house: { bpm: 92, scale: [0, 2, 4, 5, 7, 9], root: 67, wave: "triangle", bass: "triangle", seed: 31 },
  friends: { bpm: 100, scale: [0, 2, 4, 7, 9], root: 62, wave: "triangle", bass: "triangle", seed: 37 },
  forest: { bpm: 88, scale: [0, 2, 3, 7, 8], root: 59, wave: "triangle", bass: "sine", seed: 41, pad: true },
};
function rng(seed: number) { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

class AudioManager {
  ctx: AudioContext | null = null;
  master; music; sfx; voice; amb; filter; noise;
  vol: Vol = { master: 0.8, music: 0.5, sfx: 0.8, voice: 0.7, ambience: 0.6, muted: false };
  theme = ""; themeGain = null; step = 0; nextTime = 0; timer = null; patterns = {};
  ambKind = ""; ambNodes = []; ambTimer = null; night = false;
  voices: SpeechSynthesisVoice[] = []; spoken = false; stepFoot = 0;

  init() {
    if (this.ctx) { this.ctx.resume?.(); return; }
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    const c = (this.ctx = new AC());
    this.master = c.createGain();
    this.filter = c.createBiquadFilter(); this.filter.type = "lowpass"; this.filter.frequency.value = 20000;
    this.filter.connect(this.master); this.master.connect(c.destination);
    this.music = c.createGain(); this.sfx = c.createGain(); this.voice = c.createGain(); this.amb = c.createGain();
    [this.music, this.sfx, this.voice, this.amb].forEach((g) => g.connect(this.filter));
    const len = c.sampleRate * 2; const b = c.createBuffer(1, len, c.sampleRate); const d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noise = b;
    this.apply();
    document.addEventListener("visibilitychange", () => { if (!this.ctx) return; document.hidden ? this.ctx.suspend() : this.ctx.resume(); });
    if ("speechSynthesis" in window) {
      const load = () => (this.voices = speechSynthesis.getVoices());
      load(); speechSynthesis.onvoiceschanged = load;
    }
    const t = this.theme; this.theme = ""; if (t) this.playMusic(t);
    const a = this.ambKind; this.ambKind = ""; if (a) this.setAmbience(a, this.night);
  }
  setVolumes(v: Partial<Vol>) { Object.assign(this.vol, v); this.apply(); }
  apply() {
    if (!this.ctx) return; const v = this.vol; const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(v.muted ? 0 : v.master, t, 0.05);
    this.music.gain.setTargetAtTime(v.music * 0.35, t, 0.05);
    this.sfx.gain.setTargetAtTime(v.sfx * 0.7, t, 0.05);
    this.voice.gain.setTargetAtTime(v.voice * 0.5, t, 0.05);
    this.amb.gain.setTargetAtTime(v.ambience * 0.5, t, 0.05);
  }
  setUnderwater(on: boolean) { if (this.ctx) this.filter.frequency.setTargetAtTime(on ? 650 : 20000, this.ctx.currentTime, 0.3); }

  tone(freq: number, dur: number, type: OscillatorType = "square", vol = 0.2, bus = this.sfx, when = 0, slide = 0, pan = 0) {
    if (!this.ctx || !(vol > 0)) return; const c = this.ctx; const t = c.currentTime + when;
    const o = c.createOscillator(); const g = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let out: AudioNode = g;
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; }
    o.connect(g); out.connect(bus); o.start(t); o.stop(t + dur + 0.02);
  }
  burst(freq: number, q: number, dur: number, vol: number, type: BiquadFilterType = "bandpass", bus = this.sfx, when = 0, pan = 0) {
    if (!this.ctx) return; const c = this.ctx; const t = c.currentTime + when;
    const s = c.createBufferSource(); s.buffer = this.noise; s.playbackRate.value = 0.8 + Math.random() * 0.4;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g);
    let out: AudioNode = g; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; }
    out.connect(bus); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  footstep(surface: string, running: boolean) {
    if (!this.ctx) return; this.stepFoot ^= 1; const pan = this.stepFoot ? -0.15 : 0.15; const r = 0.85 + Math.random() * 0.3; const v = running ? 0.5 : 0.38;
    const S = { grass: [1800, 0.7, 0.07], dirt: [700, 1.2, 0.08], wood: [380, 4, 0.09], stone: [2400, 2.5, 0.05], sand: [1100, 0.5, 0.11], water: [900, 0.6, 0.16], carpet: [500, 0.6, 0.05], snow: [1500, 0.4, 0.12] }[surface] || [1000, 1, 0.07];
    this.burst(S[0] * r, S[1], S[2], v, "bandpass", this.sfx, 0, pan);
    if (surface === "wood") this.tone(140 * r, 0.06, "sine", 0.15, this.sfx, 0, -40, pan);
  }
  play(name: string) {
    if (!this.ctx) return;
    const T = (f, d, ty?, v?, w?, sl?) => this.tone(f, d, ty, v, this.sfx, w, sl);
    switch (name) {
      case "bump": T(90, 0.12, "sine", 0.35, 0, -30); break;
      case "door": this.burst(500, 2, 0.18, 0.4); T(220, 0.1, "triangle", 0.15, 0.08, -80); break;
      case "stairs": [0, 0.08, 0.16].forEach((w) => this.burst(800, 3, 0.06, 0.3, "bandpass", this.sfx, w)); break;
      case "wardrobe": this.burst(300, 5, 0.3, 0.3); T(180, 0.2, "sine", 0.2, 0.05, 60); break;
      case "chest": [523, 659, 784, 1046].forEach((f, i) => T(f, 0.18, "square", 0.12, i * 0.08)); break;
      case "collect": [880, 1175, 1568].forEach((f, i) => T(f, 0.12, "square", 0.12, i * 0.06)); break;
      case "menu": T(660, 0.05, "square", 0.1); break;
      case "page": this.burst(3000, 0.8, 0.12, 0.2, "highpass"); break;
      case "zone": [523, 659, 784, 659, 1046].forEach((f, i) => T(f, 0.2, "triangle", 0.15, i * 0.11)); break;
      case "achievement": [784, 988, 1175, 1568].forEach((f, i) => T(f, 0.25, "square", 0.12, i * 0.1)); break;
      case "bell": T(1760, 0.6, "sine", 0.2); T(2637, 0.4, "sine", 0.1, 0.02); break;
      case "chain": this.burst(5000, 6, 0.03, 0.12); break;
      case "splash": this.burst(1200, 0.5, 0.4, 0.5, "lowpass"); break;
      case "paddle": this.burst(900, 1, 0.2, 0.25); break;
      case "whoosh": this.burst(900, 0.7, 0.35, 0.3, "bandpass"); break;
      case "outfit": this.burst(2500, 1, 0.25, 0.25, "highpass"); [440, 660, 880].forEach((f, i) => T(f, 0.1, "triangle", 0.12, 0.1 + i * 0.07)); break;
      case "bubble": T(400 + Math.random() * 500, 0.08, "sine", 0.15, 0, 400); break;
      case "breath": this.burst(1400, 0.6, 0.6, 0.18, "bandpass"); break;
      case "grip": this.burst(2000, 3, 0.05, 0.3); break;
      case "creak": T(160, 0.3, "sawtooth", 0.06, 0, 40); break;
      case "pebble": [0, 0.12, 0.22].forEach((w) => this.burst(3500, 8, 0.04, 0.15, "bandpass", this.sfx, w)); break;
      case "jingle": [659, 784, 988].forEach((f, i) => T(f, 0.15, "triangle", 0.15, i * 0.09)); break;
    }
  }
  blip(pitch = 1) { this.tone(300 * pitch + Math.random() * 30, 0.04, "square", 0.08, this.voice); }
  speak(text: string, pitch = 1, rate = 1) {
    if (!("speechSynthesis" in window)) return false;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = this.voices.find((v) => v.lang === "en-IN") || this.voices.find((v) => v.lang?.startsWith("en"));
      if (v) u.voice = v; u.pitch = Math.max(0.1, Math.min(2, pitch)); u.rate = rate; u.volume = this.vol.muted ? 0 : this.vol.voice * this.vol.master;
      speechSynthesis.speak(u); return true;
    } catch { return false; }
  }
  stopSpeak() { try { if ("speechSynthesis" in window) speechSynthesis.cancel(); } catch {} }
  voiceFile: HTMLAudioElement | null = null;
  tryVoiceFile(id: string, onFail: () => void) {
    try {
      this.voiceFile?.pause();
      const a = new Audio(`/assets/voice/${id}.mp3`);
      a.volume = this.vol.muted ? 0 : this.vol.voice * this.vol.master;
      a.onerror = () => onFail();
      a.play().catch(() => onFail());
      this.voiceFile = a;
    } catch { onFail(); }
  }

  // --- music ---
  pattern(name: string) {
    if (this.patterns[name]) return this.patterns[name];
    const th = THEMES[name]; const r = rng(th.seed); const mel = []; let idx = 2;
    for (let i = 0; i < 32; i++) {
      if (r() < 0.25) { mel.push(null); continue; }
      idx = Math.max(0, Math.min(th.scale.length * 2 - 1, idx + Math.floor(r() * 5) - 2));
      const oct = Math.floor(idx / th.scale.length); mel.push(th.root + th.scale[idx % th.scale.length] + 12 * oct);
    }
    const prog = [0, 5, 3, 4].map((d) => th.root - 24 + (th.scale[d % th.scale.length] ?? 0));
    return (this.patterns[name] = { mel, prog });
  }
  playMusic(name: string) {
    if (!THEMES[name] || name === this.theme) return;
    this.theme = name;
    if (!this.ctx) return;
    const c = this.ctx;
    if (this.themeGain) { const old = this.themeGain; old.gain.setTargetAtTime(0, c.currentTime, 0.6); setTimeout(() => old.disconnect(), 3000); }
    const g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(1, c.currentTime + 0.3, 0.8); g.connect(this.music); this.themeGain = g;
    this.step = 0; this.nextTime = c.currentTime + 0.1;
    if (!this.timer) this.timer = setInterval(() => this.schedule(), 80);
  }
  schedule() {
    if (!this.ctx || !this.theme || this.ctx.state !== "running") return;
    const th = THEMES[this.theme]; const p = this.pattern(this.theme); const dt = 60 / th.bpm / 2;
    while (this.nextTime < this.ctx.currentTime + 0.3) {
      const t = this.nextTime - this.ctx.currentTime; const s = this.step % 32; const n = p.mel[s];
      if (n != null) this.tone(mtof(n), dt * 0.9, th.wave, th.pad ? 0.08 : 0.06, this.themeGain, t);
      if (s % 4 === 0) { const b = p.prog[Math.floor(s / 8) % 4]; this.tone(mtof(b), dt * 3.5, th.bass, 0.1, this.themeGain, t); if (th.pad) this.tone(mtof(b + 12 + 7), dt * 7, "sine", 0.03, this.themeGain, t); }
      if (!th.pad && s % 2 === 0) { this.burst(s % 8 === 4 ? 2500 : 8000, 1, 0.04, s % 8 === 4 ? 0.06 : 0.025, "highpass", this.themeGain, t); }
      this.step++; this.nextTime += dt;
    }
  }

  // --- ambience ---
  setAmbience(kind: string, night: boolean) {
    if (kind === this.ambKind && night === this.night) return;
    this.ambKind = kind; this.night = night;
    if (!this.ctx) return; const c = this.ctx;
    this.ambNodes.forEach((n) => { try { n.g.gain.setTargetAtTime(0, c.currentTime, 0.5); setTimeout(() => n.s.stop(), 2500); } catch {} });
    this.ambNodes = [];
    const bed = (freq, q, vol, type: BiquadFilterType = "lowpass") => {
      const s = c.createBufferSource(); s.buffer = this.noise; s.loop = true; const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
      const g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(vol, c.currentTime, 0.8); s.connect(f); f.connect(g); g.connect(this.amb); s.start(); this.ambNodes.push({ s, g });
    };
    const beds = { village: [[500, 0.5, 0.06]], forest: [[700, 0.5, 0.08]], lake: [[400, 1, 0.12]], river: [[900, 0.6, 0.22]], ridge: [[300, 1, 0.12]], mountain: [[350, 2, 0.2]], indoor: [], underwater: [[200, 1, 0.25]] }[kind] || [[500, 0.5, 0.05]];
    beds.forEach((b) => bed(b[0], b[1], b[2]));
    clearInterval(this.ambTimer);
    this.ambTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== "running") return;
      const pan = Math.random() * 1.6 - 0.8; const r = Math.random();
      if (kind === "indoor") { this.tone(1800, 0.02, "square", 0.04, this.amb); setTimeout(() => this.tone(1500, 0.02, "square", 0.04, this.amb), 500); return; }
      if (kind === "underwater") { if (r < 0.5) this.tone(300 + Math.random() * 400, 0.1, "sine", 0.08, this.amb, 0, 500, pan); return; }
      if (this.night) {
        if (r < 0.6) for (let i = 0; i < 4; i++) this.tone(4200, 0.03, "square", 0.02, this.amb, i * 0.06, 0, pan);
        else if (r < 0.7) { this.tone(420, 0.3, "sine", 0.06, this.amb, 0, -40, pan); this.tone(380, 0.5, "sine", 0.06, this.amb, 0.4, -40, pan); }
        return;
      }
      if (kind === "lake" && r < 0.3) { this.tone(180, 0.12, "sawtooth", 0.04, this.amb, 0, 60, pan); return; }
      if ((kind === "village" || kind === "forest" || kind === "friends") && r < 0.55) {
        const f = 2500 + Math.random() * 1500; this.tone(f, 0.08, "sine", 0.05, this.amb, 0, 900, pan); this.tone(f * 1.1, 0.06, "sine", 0.04, this.amb, 0.12, 700, pan);
      }
      if (kind === "forest" && r > 0.7) this.burst(4000, 0.6, 0.4, 0.05, "highpass", this.amb, 0, pan);
    }, 900);
  }
}
export const audio = new AudioManager();
