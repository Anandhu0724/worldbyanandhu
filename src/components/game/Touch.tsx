// @ts-nocheck
import { useRef } from "react";
import { virtualPress, virtualRelease } from "@/game/input";
import { store, useStore } from "@/game/store";
import { engineRef } from "@/game/engineRef";
import { guardInput } from "@/game/input";
import { audio } from "@/game/audio";

const DIRS = ["up", "down", "left", "right"];
function DPad() {
  const cur = useRef<string | null>(null); const pid = useRef<number | null>(null);
  const setDir = (d) => { if (cur.current === d) return; if (cur.current) virtualRelease(cur.current); cur.current = d; if (d) virtualPress(d); };
  const fromEvent = (e) => { const r = e.currentTarget.getBoundingClientRect(); const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; if (Math.hypot(x, y) < r.width * 0.12) return setDir(null); setDir(Math.abs(x) > Math.abs(y) ? (x > 0 ? "right" : "left") : y > 0 ? "down" : "up"); };
  return (
    <div className="relative h-36 w-36 touch-none select-none rounded-full bg-black/25" aria-label="Direction pad"
      onPointerDown={(e) => { e.preventDefault(); audio.init(); pid.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); fromEvent(e); }}
      onPointerMove={(e) => { if (pid.current === e.pointerId) fromEvent(e); }}
      onPointerUp={(e) => { if (pid.current === e.pointerId) { pid.current = null; setDir(null); } }}
      onPointerCancel={() => { pid.current = null; setDir(null); }}>
      <div className="absolute left-1/2 top-2 h-12 w-12 -translate-x-1/2 rounded-md border-2 border-white/40 bg-white/25 text-center leading-[3rem] text-white">▲</div>
      <div className="absolute bottom-2 left-1/2 h-12 w-12 -translate-x-1/2 rounded-md border-2 border-white/40 bg-white/25 text-center leading-[3rem] text-white">▼</div>
      <div className="absolute left-2 top-1/2 h-12 w-12 -translate-y-1/2 rounded-md border-2 border-white/40 bg-white/25 text-center leading-[3rem] text-white">◀</div>
      <div className="absolute right-2 top-1/2 h-12 w-12 -translate-y-1/2 rounded-md border-2 border-white/40 bg-white/25 text-center leading-[3rem] text-white">▶</div>
    </div>
  );
}
function Btn({ k, label, className = "", onTap }: any) {
  return <button aria-label={label} className={"grid touch-none select-none place-items-center rounded-full border-2 border-white/50 font-pixel text-white shadow-lg active:scale-95 " + className}
    onPointerDown={(e) => { e.preventDefault(); audio.init(); if (onTap) return onTap(); const s = store.get(); if (k === "a" && s.dialogue) { window.dispatchEvent(new Event("game-a")); return; } if (k === "b" && s.modal) { guardInput(); store.set({ modal: null }); engineRef.current?.canvas.focus(); return; } virtualPress(k); }}
    onPointerUp={() => k && virtualRelease(k)} onPointerCancel={() => k && virtualRelease(k)} onPointerLeave={() => k && virtualRelease(k)}>{label}</button>;
}
export function TouchControls({ docked }: { docked: boolean }) {
  const canBike = useStore((s) => s.hud.canBike); const under = useStore((s) => s.hud.underwater);
  return (
    <div className={docked ? "flex h-full items-center justify-between px-4" : "pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between p-4"}>
      <div className="pointer-events-auto"><DPad /></div>
      <div className="pointer-events-auto grid grid-cols-2 items-center gap-3">
        <Btn label="☰" className="h-11 w-11 bg-black/40 text-xs" onTap={() => store.set({ modal: { type: "menu" } })} />
        {under ? <Btn label="⬆" className="h-11 w-11 bg-accent/80 text-xs" onTap={() => engineRef.current?.surface()} /> : canBike ? <Btn label="🚲" className="h-11 w-11 bg-black/40 text-sm" onTap={() => engineRef.current?.toggleBike()} /> : <span />}
        <Btn k="b" label="B" className="h-16 w-16 bg-[oklch(0.45_0.12_260/0.8)] text-sm" />
        <Btn k="a" label="A" className="h-16 w-16 -translate-y-4 bg-primary/85 text-sm" />
      </div>
    </div>
  );
}
