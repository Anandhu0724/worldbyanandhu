// @ts-nocheck
import { useEffect, useRef, useState } from "react";
import { virtualPress, virtualRelease } from "@/game/input";
import { store, useStore } from "@/game/store";
import { engineRef } from "@/game/engineRef";
import { guardInput } from "@/game/input";
import { audio } from "@/game/audio";
import { Button } from "@/components/ui/button";

const DIRS = ["up", "down", "left", "right"];
function Ps4Icon({ col, row, size = 28 }: { col: number; row: number; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none inline-block shrink-0"
      style={{
        width: size,
        height: size,
        backgroundImage: "url(/game-art/ps4-buttons.png)",
        backgroundRepeat: "no-repeat",
        backgroundSize: `${size * 5}px ${size * 7}px`,
        backgroundPosition: `-${col * size}px -${row * size}px`,
        imageRendering: "pixelated",
      }}
    />
  );
}
function DPad() {
  const cur = useRef<string | null>(null); const pid = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const paused = useStore((s) => !!s.modal || !!s.dialogue || s.photoMode || s.living.sitting || s.living.intro > 0 || s.lowGraphicsPrompt);
  const setDir = (d) => { if (cur.current === d) return; if (cur.current) virtualRelease(cur.current); cur.current = d; if (d) virtualPress(d); };
  const reset = () => { pid.current = null; setDir(null); setKnob({ x: 0, y: 0 }); };
  useEffect(() => { if (paused) reset(); }, [paused]);
  useEffect(() => {
    const hide = () => { if (document.hidden) reset(); };
    window.addEventListener("blur", reset); document.addEventListener("visibilitychange", hide);
    return () => { reset(); window.removeEventListener("blur", reset); document.removeEventListener("visibilitychange", hide); };
  }, []);
  const fromEvent = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    const dist = Math.hypot(x, y);
    const maxR = r.width * 0.28;
    const scale = dist > maxR && dist > 0 ? maxR / dist : 1;
    setKnob({ x: x * scale, y: y * scale });
    if (dist < r.width * 0.12) return setDir(null);
    setDir(Math.abs(x) > Math.abs(y) ? (x > 0 ? "right" : "left") : y > 0 ? "down" : "up");
  };
  return (
    <div
      className="relative flex h-28 w-28 touch-none select-none items-center justify-center rounded-full border-2 border-white/55 bg-black/25 shadow-lg backdrop-blur-[2px]"
      aria-label="Direction pad"
      onPointerDown={(e) => { e.preventDefault(); if (paused || pid.current !== null) return; audio.init(); pid.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); fromEvent(e); }}
      onPointerMove={(e) => { if (pid.current === e.pointerId) fromEvent(e); }}
      onPointerUp={(e) => { if (pid.current === e.pointerId) reset(); }}
      onPointerCancel={(e) => { if (pid.current === e.pointerId) reset(); }}
      onLostPointerCapture={reset}
    >
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 112 112" aria-hidden="true">
        <polygon points="56,6 50,14 62,14" fill="rgba(255,255,255,0.9)" />
        <polygon points="56,106 50,98 62,98" fill="rgba(255,255,255,0.9)" />
        <polygon points="6,56 14,50 14,62" fill="rgba(255,255,255,0.9)" />
        <polygon points="106,56 98,50 98,62" fill="rgba(255,255,255,0.9)" />
      </svg>
      <div
        className="pointer-events-none relative flex h-14 w-14 items-center justify-center rounded-full shadow-[0_3px_10px_rgba(0,0,0,0.45)] transition-transform duration-75"
        style={{
          transform: `translate(${knob.x}px, ${knob.y}px)`,
          background: "conic-gradient(from 0deg, #7aaec9 0deg 28deg, #3c6075 30deg 32deg, #8ec0d9 34deg 58deg, #3c6075 60deg 62deg, #7aaec9 64deg 88deg, #3c6075 90deg 92deg, #8ec0d9 94deg 118deg, #3c6075 120deg 122deg, #7aaec9 124deg 148deg, #3c6075 150deg 152deg, #8ec0d9 154deg 178deg, #3c6075 180deg 182deg, #7aaec9 184deg 208deg, #3c6075 210deg 212deg, #8ec0d9 214deg 238deg, #3c6075 240deg 242deg, #7aaec9 244deg 268deg, #3c6075 270deg 272deg, #8ec0d9 274deg 298deg, #3c6075 300deg 302deg, #7aaec9 304deg 328deg, #3c6075 330deg 332deg, #8ec0d9 334deg 358deg, #3c6075 360deg)",
          border: "2px solid #263f4e",
        }}
      >
        <div
          className="h-10 w-10 rounded-full border-2 border-[#1f4f1c] shadow-inner"
          style={{
            background: "radial-gradient(circle at 35% 28%, #c7ff78 0%, #5ae234 45%, #1d9616 100%)",
          }}
        />
      </div>
    </div>
  );
}
function Btn({ k, label, icon, className = "", onTap }: any) {
  const pid = useRef<number | null>(null);
  const reset = () => { pid.current = null; if (k) virtualRelease(k); };
  const paused = useStore((s) => !!s.modal || !!s.dialogue || s.photoMode || s.living.sitting || s.living.intro > 0 || s.lowGraphicsPrompt);
  useEffect(() => { if (paused) reset(); }, [paused]);
  useEffect(() => {
    const hide = () => { if (document.hidden) reset(); };
    window.addEventListener("blur", reset); document.addEventListener("visibilitychange", hide);
    return () => { reset(); window.removeEventListener("blur", reset); document.removeEventListener("visibilitychange", hide); };
  }, [k]);
  return <Button variant="ghost" aria-label={label} className={"grid touch-none select-none place-items-center rounded-full border-2 border-panel-foreground/50 p-0 font-pixel text-panel-foreground shadow-lg active:scale-95 " + className}
    onPointerDown={(e) => { e.preventDefault(); if (pid.current !== null) return; audio.init(); pid.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); if (onTap) return onTap(); const s = store.get(); if (s.living.sitting && !s.modal) { if(k==='a')engineRef.current?.living.cycleSeat(); if(k==='b')engineRef.current?.living.stand(); return; } if (k === "a" && s.dialogue && !s.modal) { window.dispatchEvent(new Event("game-a")); return; } if (k === "b" && s.modal) { guardInput(); store.set({ modal: null }); engineRef.current?.canvas.focus(); return; } if (k === "b" && s.dialogue) { window.dispatchEvent(new Event("game-b")); return; } if (!paused) virtualPress(k); }}
    onPointerUp={(e) => { if (pid.current === e.pointerId) reset(); }} onPointerCancel={(e) => { if (pid.current === e.pointerId) reset(); }} onLostPointerCapture={reset}>{icon ?? label}</Button>;
}
export function TouchControls({ docked }: { docked: boolean }) {
  const canBike = useStore((s) => s.hud.canBike); const under = useStore((s) => s.hud.underwater);
  const canDive = useStore((s) => s.hud.canDive);
  return (
    <div className={docked ? "flex h-full w-full items-center justify-between gap-5 px-4" : "pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between p-4"}>
      <div className="pointer-events-auto"><DPad /></div>
      <div className="pointer-events-auto grid grid-cols-2 items-center justify-items-center gap-x-2 gap-y-1">
        <Btn label="☰" icon={<Ps4Icon col={0} row={4} size={22} />} className="h-10 w-10 bg-panel text-xs" onTap={() => store.set({ modal: { type: "menu" } })} />
        {under ? <Btn label="⬆" icon={<Ps4Icon col={3} row={0} size={22} />} className="h-10 w-10 bg-accent/80 text-xs" onTap={() => engineRef.current?.surface()} /> : canDive ? <Btn label="🤿" icon={<Ps4Icon col={2} row={0} size={22} />} className="h-10 w-10 bg-accent/80 text-sm" onTap={() => engineRef.current?.askDive()} /> : canBike ? <Btn label="🚲" icon={<Ps4Icon col={3} row={0} size={22} />} className="h-10 w-10 bg-panel text-sm" onTap={() => engineRef.current?.toggleBike()} /> : <span className="h-10 w-10" />}
        <Btn k="b" label="B" icon={<Ps4Icon col={1} row={0} size={32} />} className="h-14 w-14 bg-accent/80 text-sm" />
        <Btn k="a" label="A" icon={<Ps4Icon col={0} row={0} size={32} />} className="h-14 w-14 bg-primary/85 text-sm" />
      </div>
    </div>
  );
}
