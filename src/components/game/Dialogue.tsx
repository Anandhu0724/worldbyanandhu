// @ts-nocheck
import { useEffect, useRef, useState } from "react";
import { store, useStore } from "@/game/store";
import { audio } from "@/game/audio";
import { guardInput } from "@/game/input";
import { portraitUrl } from "@/game/sprites";
import { Button } from '@/components/ui/button';

export function Dialogue() {
  const d = useStore((s) => s.dialogue);
  const settings = useStore((s) => s.settings);
  const [page, setPage] = useState(0);
  const [shown, setShown] = useState(0);
  const [sel, setSel] = useState(0);
  const text = d?.pages[page] ?? "";
  const done = shown >= text.length;
  const last = d ? page >= d.pages.length - 1 : false;
  const showChoices = !!(d?.choices && last && done);
  const ref = useRef({});

  useEffect(() => { setPage(0); setShown(0); setSel(0); }, [d]);
  useEffect(() => {
    if (!d) return;
    if (settings.spokenVoice) audio.speak(text, (d.voice?.pitch ?? 1), d.voice?.rate ?? 1);
    if (settings.reducedMotion) { setShown(text.length); return; }
    const speed = [0, 45, 28, 14][settings.textSpeed] ?? 28;
    let i = 0; setShown(0);
    const id = setInterval(() => { i++; setShown((v) => Math.max(v, i)); if (i % 2 === 0 && !settings.spokenVoice && /\S/.test(text[i] || "")) audio.blip(d.voice?.pitch ?? 1); if (i >= text.length) clearInterval(id); }, speed);
    return () => clearInterval(id);
  }, [d, page, text, settings.textSpeed, settings.reducedMotion, settings.spokenVoice]);

  const close = () => { guardInput(); audio.stopSpeak(); const cb = d?.onEnd; store.set({ dialogue: null }); cb?.(); };
  const advance = () => {
    if (!d) return;
    if (!done) { setShown(text.length); return; }
    if (showChoices) { const c = d.choices[sel]; guardInput(); audio.play("menu"); store.set({ dialogue: null }); c?.action(); return; }
    audio.play("page");
    if (!last) { audio.stopSpeak(); setPage(page + 1); } else close();
  };
  ref.current = { advance, showChoices, close };
  useEffect(() => {
    if (!d) return;
    const k = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const r = ref.current;
      if (["Enter", "Space", "KeyE"].includes(e.code)) { e.preventDefault(); r.advance(); }
      else if (r.showChoices && ["ArrowUp", "KeyW"].includes(e.code)) { e.preventDefault(); setSel((v) => (v - 1 + d.choices.length) % d.choices.length); audio.play("menu"); }
      else if (r.showChoices && ["ArrowDown", "KeyS"].includes(e.code)) { e.preventDefault(); setSel((v) => (v + 1) % d.choices.length); audio.play("menu"); }
      else if (["Escape", "KeyB"].includes(e.code) && !r.showChoices) { e.preventDefault(); r.close(); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [d]);
  useEffect(() => { const h = () => ref.current.advance(); window.addEventListener("game-a", h); return () => window.removeEventListener("game-a", h); }, []);
  useEffect(() => { const h = () => { if (!ref.current.showChoices) ref.current.close(); }; window.addEventListener("game-b", h); return () => window.removeEventListener("game-b", h); }, []);

  if (!d) return null;
  const hc = settings.highContrast;
  return (
    <div className="pointer-events-auto absolute inset-x-2 bottom-2 z-30 mx-auto max-w-3xl sm:inset-x-4 sm:bottom-4" data-ui-modal>
      {showChoices && (
        <div className="mb-2 ml-auto w-fit min-w-48 pixel-box bg-card p-2 text-card-foreground" role="listbox" aria-label="Choices">
          {d.choices.map((c, i) => (
            <Button variant="ghost" key={c.label} role="option" aria-selected={sel === i} onMouseEnter={() => setSel(i)} onClick={() => { setSel(i); guardInput(); audio.play("menu"); store.set({ dialogue: null }); c.action(); }} className={"flex h-auto w-full justify-start gap-2 whitespace-normal rounded px-2 py-1.5 text-left font-body text-base " + (sel === i ? "bg-secondary" : "")}>
              <span className={"w-3 " + (sel === i ? "" : "opacity-0")}>▶</span>{c.label}
            </Button>
          ))}
        </div>
      )}
      <div className={"pixel-box p-3 font-body sm:p-4 " + (hc ? "bg-background text-foreground" : "bg-card text-card-foreground")}>
        <div className="flex items-start gap-3">
          {d.portrait && <img src={portraitUrl(d.portrait)} alt="" className="hidden h-16 w-16 shrink-0 rounded border-2 border-border bg-muted object-cover sm:block sm:h-20 sm:w-20" />}
          <div className="min-w-0 flex-1">
            <Button variant="ghost" type="button" onClick={advance} className="flex h-auto w-full items-start justify-between gap-3 whitespace-normal p-0 text-left" aria-live="polite">
              <span className="min-w-0">
                <span className={"mb-1 block font-pixel text-[10px] sm:text-xs " + (hc ? "text-yellow-300" : "text-primary")}>{d.speaker}</span>
                {d.role && <span className="mb-1 block text-sm font-semibold text-muted-foreground">{d.role}</span>}
                <span className="block min-h-[3.2em] text-lg leading-snug sm:text-xl">{text.slice(0, shown)}</span>
              </span>
              {done && !showChoices && <span className="animate-blink self-end text-primary">▼</span>}
            </Button>
            {d.linkedin && <a href={d.linkedin} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-10 items-center rounded border-2 border-border bg-secondary px-3 py-1 font-pixel text-[9px] text-secondary-foreground hover:bg-primary hover:text-primary-foreground">View LinkedIn ↗</a>}
          </div>
        </div>
      </div>
    </div>
  );
}
