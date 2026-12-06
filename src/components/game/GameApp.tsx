// @ts-nocheck
import { useEffect, useRef, useState } from "react";
import { store, useStore, defaultOutfit } from "@/game/store";
import { loadSprites, portraitUrl } from "@/game/sprites";
import { audio } from "@/game/audio";
import { bindKeyboard } from "@/game/input";
import { Engine } from "@/game/engine";
import { engineRef } from "@/game/engineRef";
import * as P from "@/game/data/portfolio";
import titleBg from "@/game/assets/title-bg.png.asset.json";
import { Dialogue } from "./Dialogue";
import { Modals } from "./Modals";
import { TouchControls } from "./Touch";
import { CharPreview } from "./CharPreview";
import { Button } from "@/components/ui/button";
import { Map as MapIcon, MoreHorizontal, Volume2, VolumeX, UserRound, ExternalLink } from "lucide-react";
import { WorldOverlay } from "./WorldOverlay";
import { LivingOverlay } from "./Enhancements";
import { TitleAtmosphere } from "./TitleAtmosphere";
import { mergeWorldSettings } from "@/game/enhancementRules";
import frameAsset from '@/game/assets/rpg-panel.png.asset.json';
import portraitFrameAsset from '@/game/assets/rpg-panel.png.asset.json';

const useMedia = (q) => { const [m, setM] = useState(false); useEffect(() => { const mq = matchMedia(q); setM(mq.matches); const f = () => setM(mq.matches); mq.addEventListener("change", f); return () => mq.removeEventListener("change", f); }, [q]); return m; };

export default function GameApp() {
  const screen = useStore((s) => s.screen);
  const [fromSave, setFromSave] = useState(false);
  useEffect(() => {
    store.set((s) => ({ settings: { ...s.settings, reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches }, debug: { ...s.debug, tools: new URLSearchParams(location.search).get("debug") === "1" } }));
    if (import.meta.env.PROD && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
    const unlock = () => audio.init();
    window.addEventListener("pointerdown", unlock); window.addEventListener("keydown", unlock);
    loadSprites((p) => store.set({ loadProgress: p })).then(() => {
      let saved = Engine.hasSave();
      try { const d = JSON.parse(localStorage.getItem("anandhus-world-save-v1") || "null"); if (d?.settings) store.set({ settings: mergeWorldSettings(store.get().settings,d.settings) }); } catch {}
      store.set({ screen: "title", hasSave: saved });
    });
    return () => { window.removeEventListener("pointerdown", unlock); window.removeEventListener("keydown", unlock); };
  }, []);
  useEffect(() => { if (screen === "title") audio.playMusic("village"); }, [screen]);
  return (
    <div className="rpg-interface fixed inset-0 overflow-hidden bg-background text-foreground" style={{ '--rpg-frame': `url(${frameAsset.url})`, '--rpg-portrait-frame': `url(${portraitFrameAsset.url})` }}>
      {screen === "loading" && <Loading />}
      {screen === "title" && <Title onStart={(s) => { setFromSave(s); store.set({ screen: s ? "game" : "create" }); }} />}
      {screen === "create" && <Create onDone={() => { setFromSave(false); store.set({ screen: "game" }); }} />}
      {screen === "game" && <GameScreen fromSave={fromSave} />}
    </div>
  );
}

function Loading() {
  const p = useStore((s) => s.loadProgress);
  return <div className="flex h-full flex-col items-center justify-center gap-6 p-6"><h1 className="text-center font-pixel text-lg leading-relaxed text-secondary sm:text-2xl">ANANDHU'S WORLD</h1><div className="h-6 w-72 max-w-full pixel-box bg-card p-0.5"><div className="h-full bg-primary transition-[width]" style={{ width: `${Math.round(p * 100)}%` }} /></div><p className="font-pixel text-[10px] text-muted">Loading the world… {Math.round(p * 100)}%</p></div>;
}

function Title({ onStart }) {
  const hasSave = useStore((s) => s.hasSave);
  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-8 overflow-hidden p-6">
      <img src={titleBg.url} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover [image-rendering:pixelated]" /><div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,oklch(0.15_0.05_250/0.55),oklch(0.12_0.04_250/0.75))]" />
      <TitleAtmosphere />
      <div className="relative text-center">
        <p className="mb-4 font-pixel text-[10px] text-accent">A PORTFOLIO ADVENTURE</p>
        <h1 className="font-pixel text-3xl leading-tight text-secondary drop-shadow-[4px_4px_0_var(--color-primary)] sm:text-5xl">ANANDHU'S<br />WORLD</h1>
        <p className="mx-auto mt-5 max-w-md text-lg text-white drop-shadow-[2px_2px_0_#000]">Explore the world of Anandhu Krishnan — his projects, clubs, memories and friends.</p>
      </div>
      <div className="relative flex w-64 flex-col gap-3">
        <button autoFocus onClick={() => { audio.init(); audio.play("menu"); onStart(false); }} className="pixel-btn bg-primary px-4 py-3 font-pixel text-xs text-primary-foreground">NEW GAME</button>
        {hasSave && <button onClick={() => { audio.init(); audio.play("menu"); onStart(true); }} className="pixel-btn bg-secondary px-4 py-3 font-pixel text-xs text-secondary-foreground">CONTINUE</button>}
        <a href={P.contact.classic} target="_blank" rel="noopener noreferrer" className="pixel-btn bg-card px-4 py-2 text-center text-base text-card-foreground">Classic portfolio view ↗</a>
      </div>
      <p className="relative text-sm text-white drop-shadow-[2px_2px_0_#000]">Arrow keys / WASD to move · E to interact · Esc for menu</p>
    </div>
  );
}

function Create({ onDone }) {
  const pl = useStore((s) => s.player);
  const [name, setName] = useState(pl.name === "Traveler" ? "" : pl.name);
  const setGender = (g) => { audio.play("menu"); store.set({ player: { ...pl, gender: g, outfit: defaultOutfit(g) } }); };
  const start = (e) => { e.preventDefault(); store.set({ player: { ...store.get().player, name: name.trim().slice(0, 12) || "Traveler" } }); audio.play("jingle"); onDone(); };
  return (
    <div className="flex h-full items-center justify-center overflow-y-auto p-4">
      <form onSubmit={start} className="w-full max-w-lg pixel-box bg-card p-5 text-card-foreground">
        <h2 className="mb-4 text-center font-pixel text-sm">CREATE YOUR TRAINER</h2>
        <div className="grid items-center gap-4 sm:grid-cols-[auto_1fr]">
          <div className="mx-auto rounded border-4 border-border bg-[oklch(0.75_0.12_140)]"><CharPreview look={pl} size={3} /></div>
          <div className="space-y-4">
            <div><div className="mb-1 text-base">Are you a boy or a girl?</div><div className="flex gap-2">{["boy", "girl"].map((g) => <button type="button" key={g} onClick={() => setGender(g)} aria-pressed={pl.gender === g} className={"pixel-btn flex-1 px-3 py-2 text-lg capitalize " + (pl.gender === g ? "bg-secondary" : "bg-muted")}>{g}</button>)}</div></div>
            <label className="block"><span className="mb-1 block text-base">Your name</span><input autoFocus value={name} maxLength={12} onChange={(e) => setName(e.target.value)} placeholder="Traveler" className="w-full rounded border-4 border-border bg-muted px-3 py-2 text-lg outline-hidden focus:border-primary" /><span className="text-sm text-muted-foreground">{name.length}/12</span></label>
          </div>
        </div>
        <button type="submit" className="mt-5 w-full pixel-btn bg-primary px-4 py-3 font-pixel text-xs text-primary-foreground">START ADVENTURE</button>
      </form>
    </div>
  );
}

function GameScreen({ fromSave }) {
  const cvs = useRef<HTMLCanvasElement>(null); const wrap = useRef<HTMLDivElement>(null);
  const touch = useMedia("(pointer: coarse)");
  const portrait = useMedia("(orientation: portrait)");
  const showControls = useStore((s) => s.settings.showControls);
  const photoMode = useStore((s) => s.photoMode);
  const [tip, setTip] = useState(false);
  const [deskCtl, setDeskCtl] = useState(false);
  useEffect(() => {
    const e = new Engine(cvs.current); engineRef.current = e;
    if (import.meta.env.DEV) (window as any).__aw = e;
    const ro = new ResizeObserver(() => e.resize()); ro.observe(wrap.current); e.resize();
    const unbind = bindKeyboard(() => { const a = document.activeElement; return !!a && (a.tagName === "INPUT" || a.tagName === "SELECT" || a.tagName === "TEXTAREA"); });
    const kon = (ev) => e.checkKonami(ev.code); window.addEventListener("keydown", kon);
    const debug = () => store.set((s) => ({ debug: { ...s.debug, enabled: !s.debug.enabled } })); window.addEventListener("game-debug", debug);
    const unload = () => e.save(); window.addEventListener("pagehide", unload);
    e.start(fromSave);
    const prevent = (ev) => ev.preventDefault();
    cvs.current.addEventListener("touchmove", prevent, { passive: false });
    return () => { ro.disconnect(); unbind(); window.removeEventListener("keydown", kon); window.removeEventListener("game-debug", debug); window.removeEventListener("pagehide", unload); e.destroy(); engineRef.current = null; };
  }, []);
  useEffect(() => { if (touch && portrait) { setTip(true); const t = setTimeout(() => setTip(false), 5000); return () => clearTimeout(t); } setTip(false); }, [touch, portrait]);
  const docked = touch && portrait && showControls;
  return (
    <div className="flex h-full flex-col">
      <div ref={wrap} className="relative min-h-0 flex-1 select-none">
        <canvas ref={cvs} tabIndex={0} aria-label="Anandhu's World game" className="game-canvas absolute inset-0 h-full w-full" />
        {!photoMode && <Hud />}
        <Dialogue />
        <Modals />
        {!photoMode && <WorldOverlay />}
        <LivingOverlay />
        {!photoMode && touch && showControls && !docked && <TouchControls docked={false} />}
        {!photoMode && <Button variant="ghost" onClick={() => (touch ? store.set((s) => ({ settings: { ...s.settings, showControls: !s.settings.showControls } })) : setDeskCtl((v) => !v))} className="pointer-events-auto absolute left-2 top-[9rem] z-20 pixel-btn h-auto sm:top-[4.25rem] bg-panel px-2 py-0.5 font-body text-xs text-panel-foreground sm:left-3">🎮 {(touch ? showControls : deskCtl) ? "Hide" : "Show"} controls</Button>}
        {!photoMode && !touch && deskCtl && <TouchControls docked={false} />}
        {tip && <button onClick={() => { setTip(false); try { document.documentElement.requestFullscreen?.().catch(() => {}); screen.orientation?.lock?.("landscape").catch(() => {}); } catch {} }} className="absolute inset-x-4 top-24 z-50 pixel-box bg-card p-3 text-center text-base text-card-foreground">📱 Landscape gives you a bigger view. Rotate your phone for the best experience.<span className="block text-sm text-muted-foreground">Tap to dismiss</span></button>}
      </div>
      {docked && !photoMode && <div className="h-[34vh] min-h-48 shrink-0 border-t-4 border-border bg-panel"><TouchControls docked /></div>}
    </div>
  );
}

function Hud() {
  const pl = useStore((s) => s.player); const zone = useStore((s) => s.zone); const banner = useStore((s) => s.banner); const toasts = useStore((s) => s.toasts);
  const hud = useStore((s) => s.hud); const muted = useStore((s) => s.settings.muted);
  const clock = useStore((s) => s.worldTime);
  const mini = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const id = setInterval(() => { if (mini.current && engineRef.current) engineRef.current.renderMinimap(mini.current); }, 500); return () => clearInterval(id); }, []);
  const go = (t) => { audio.play("page"); store.set({ modal: { type: t }, dialogue: null }); };
  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <div className="pointer-events-auto absolute left-2 top-2 flex max-w-[calc(100%-1rem)] items-center gap-2 pixel-box bg-panel p-1.5 pr-3 text-panel-foreground sm:left-3 sm:top-3 sm:max-w-sm">
        <img src={portraitUrl(P.profile.portrait)} alt="" className="h-10 w-10 shrink-0 rounded border-2 border-border object-cover" />
        <div className="min-w-0"><div className="truncate font-pixel text-[9px]">{pl.name}</div><div className="truncate text-sm text-secondary">📍 {zone}</div><div className="text-xs" aria-label="Indian Standard Time">{clock.phase === "Night" ? "☾" : "☀"} {clock.label} · {clock.phase}</div></div>
      </div>
      <nav aria-label="DevNav" className="pointer-events-auto absolute right-2 top-20 flex max-w-[calc(100%-1rem)] items-center gap-1 pixel-box bg-panel p-1 text-panel-foreground sm:right-3 sm:top-3">
        <Button variant="ghost" size="icon" title="Map" aria-label="Map" onClick={() => go("map")}><MapIcon /></Button>
        <Button variant="ghost" size="icon" title="More" aria-label="More" onClick={() => go("menu")}><MoreHorizontal /></Button>
        <Button variant="ghost" size="icon" title={muted ? "Audio: off" : "Audio: on"} aria-label="Audio" aria-pressed={!muted} onClick={() => { const n = { ...store.get().settings, muted: !store.get().settings.muted }; store.set({ settings: n }); audio.setVolumes(n); engineRef.current?.save(); }}>{muted ? <VolumeX /> : <Volume2 />}</Button>
        <Button asChild variant="secondary" className="h-9 px-2 font-body text-sm"><a href={P.contact.classic} target="_blank" rel="noopener noreferrer">Classic View <ExternalLink className="size-3" /></a></Button>
        <Button variant="ghost" size="icon" title="About Anandhu" aria-label="About" onClick={() => go("about")}><UserRound /></Button>
      </nav>
      <button onClick={() => go("map")} className="pointer-events-auto absolute right-3 top-32 hidden overflow-hidden pixel-box bg-panel sm:block" aria-label="Open map"><canvas ref={mini} width={120} height={90} className="game-canvas block h-[90px] w-[120px]" /></button>
      {banner && <div key={banner} className="pointer-events-none absolute left-1/2 top-40 max-w-[calc(100%-1rem)] -translate-x-1/2 animate-banner pixel-box bg-card px-6 py-2 font-pixel text-[10px] text-card-foreground sm:text-xs">{banner}</div>}
      {hud.underwater && <div className="pointer-events-auto absolute left-3 top-44 flex items-center gap-2 pixel-box bg-panel p-2 text-panel-foreground sm:top-28"><span className="text-sm">O₂</span><div className="h-3 w-28 rounded bg-muted"><div className="h-full rounded bg-accent transition-[width]" style={{ width: `${hud.oxygen * 100}%` }} /></div><Button variant="ghost" onClick={() => engineRef.current?.surface()} className="pixel-btn h-auto bg-accent px-2 py-0 font-body text-sm text-accent-foreground">Surface ⬆</Button></div>}
      {hud.canDive && !hud.underwater && <Button variant="secondary" className="pointer-events-auto absolute bottom-44 left-1/2 -translate-x-1/2 pixel-btn font-body sm:bottom-12" onClick={() => engineRef.current?.askDive()}>🤿 Dive</Button>}
      {(hud.mode !== "walk") && <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded bg-panel px-3 py-1 text-sm text-panel-foreground">{{ bike: "🚲 Cycling", surf: "🏄 Surfing", climb: "🧗 Climbing", scuba: "🤿 Diving" }[hud.mode]}</div>}
      <div className="pointer-events-none absolute left-1/2 top-52 flex max-w-[calc(100%-1rem)] -translate-x-1/2 flex-col items-center gap-2">{toasts.map((t) => <div key={t.id} className="animate-toast pixel-box bg-card px-4 py-1.5 text-base text-card-foreground">{t.text}</div>)}</div>
    </div>
  );
}
