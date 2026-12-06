// @ts-nocheck
import { AskGuide } from "./AskGuide";
import { useEffect, useRef, useState } from "react";
import { store, useStore, defaultOutfit, toast } from "@/game/store";
import { audio } from "@/game/audio";
import { guardInput } from "@/game/input";
import { engineRef } from "@/game/engineRef";
import { portraitUrl } from "@/game/sprites";
import { ZONES } from "@/game/world";
import * as P from "@/game/data/portfolio";
import { CharPreview } from "./CharPreview";
import { Engine } from "@/game/engine";
import { loadPhoto, releasePhotos } from "@/game/photos";
import { explorationGoals } from "@/game/quests";
import { Button } from "@/components/ui/button";
import { EnhancementModal, LivingSettings } from "./Enhancements";

const E = () => engineRef.current;
export const closeModal = () => { guardInput(); releasePhotos(); audio.play("menu"); store.set({ modal: null }); requestAnimationFrame(() => engineRef.current?.canvas.focus()); };
const open = (type, data?) => { audio.play("page"); store.set({ modal: { type, data } }); };
const ext = { target: "_blank", rel: "noopener noreferrer" };

function Shell({ title, children, wide = false, back }: any) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; const prev = document.activeElement as HTMLElement;
    el?.querySelector<HTMLElement>("button, a, input, select")?.focus();
    const k = (e: KeyboardEvent) => {
      if (e.code === "Escape") { e.preventDefault(); closeModal(); } else if (e.code === "KeyB" && !(e.target as HTMLElement)?.matches?.("input, textarea, select")) { e.preventDefault(); closeModal(); }
      if (e.key === "Tab" && el) { const f = [...el.querySelectorAll<HTMLElement>("button, a[href], input, select, [tabindex]")].filter((x) => !x.hasAttribute("disabled")); if (!f.length) return; const first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
    };
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); if (prev?.isConnected) prev.focus?.(); else engineRef.current?.canvas.focus(); };
  }, [back]);
  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-black/55 p-2 sm:p-6" data-ui-modal onMouseDown={(e) => e.target === e.currentTarget && closeModal()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} className={"flex max-h-full w-full flex-col pixel-box bg-card text-card-foreground " + (wide ? "max-w-4xl" : "max-w-xl")}>
        <div className="flex items-center justify-between gap-2 border-b-4 border-border bg-secondary px-4 py-2">
          <h2 className="min-w-0 truncate font-pixel text-[11px] sm:text-sm">{title}</h2>
          <div className="flex shrink-0 gap-2">
            <Button variant="ghost" aria-label="Close with B" onClick={closeModal} className="pixel-btn h-auto bg-card px-2 py-0.5 font-body text-sm">B</Button>
            {back && <button onClick={back} className="pixel-btn bg-card px-2 py-0.5 text-sm">◀ Back</button>}
            <button onClick={closeModal} aria-label="Close" className="pixel-btn bg-primary px-2 py-0.5 text-sm text-primary-foreground">✕</button>
          </div>
        </div>
        <div className="overflow-y-auto p-4 text-base sm:text-lg">{children}</div>
      </div>
    </div>
  );
}
const Btn = ({ children, onClick, className = "", ...r }: any) => <Button variant="ghost" onClick={onClick} className={"pixel-btn h-auto whitespace-normal bg-muted px-3 py-1.5 font-body text-base hover:bg-secondary " + className} {...r}>{children}</Button>;
const LinkBtn = ({ href, children, className = "" }: any) => href ? <a href={href} {...ext} className={"pixel-btn inline-block bg-accent px-3 py-1.5 text-base text-accent-foreground " + className}>{children}</a> : <span className={"pixel-btn inline-block cursor-not-allowed bg-muted px-3 py-1.5 text-base opacity-60 " + className}>{children} (coming soon)</span>;

function Photo({ src, caption, consent = true }: any) {
  const [url, setUrl] = useState(null);
  useEffect(() => { let active = true; setUrl(null); if (consent && src && P.availableImages.has(src)) loadPhoto(P.imageSources[src] || src).then((value) => { if (active) setUrl(value); }); return () => { active = false; }; }, [src, consent]);
  return (
    <figure className="overflow-hidden rounded border-4 border-border bg-muted">
      {url ? <img src={url} onError={() => setUrl(null)} alt={caption} loading="lazy" className="aspect-video w-full object-cover" /> : (
        <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 bg-[repeating-linear-gradient(45deg,var(--color-muted),var(--color-muted)_12px,var(--color-input)_12px,var(--color-input)_24px)] text-muted-foreground">
          <span className="font-pixel text-2xl">{consent ? "🖼" : "♟"}</span><span className="text-sm">{consent ? "Screenshot coming soon" : "Photo coming soon"}</span>
        </div>)}
      <figcaption className="px-2 py-1 text-sm">{caption}</figcaption>
    </figure>
  );
}
const List = ({ items }) => <ul className="ml-5 list-disc space-y-0.5">{items.map((i) => <li key={i}>{i}</li>)}</ul>;
const Visit = ({ name }) => <Btn onClick={() => { closeModal(); E()?.travelToBuilding(name); }}>🚶 Visit in world</Btn>;

export function Modals() {
  const m = useStore((s) => s.modal);
  if (!m) return null;
  const d = m.data;
  switch (m.type) {
    case "about": return <Shell title="About Anandhu"><div className="flex gap-4"><img src={portraitUrl(P.profile.portrait)} alt="" className="h-20 w-20 shrink-0 rounded border-4 border-border object-cover" /><div><h3 className="font-pixel text-xs">{P.profile.name}</h3><p className="text-muted-foreground">{P.profile.title}</p><p className="text-sm">{P.profile.college}</p></div></div>{P.profile.about.map((a) => <p key={a} className="mt-3">{a}</p>)}<div className="mt-4 flex flex-wrap gap-2"><Btn onClick={() => open("stack")}>Tech stack</Btn><Btn onClick={() => open("contact")}>Contact</Btn><Visit name="Anandhu's House" /></div></Shell>;
    case "stack": case "skills": return <Shell title={m.type === "skills" ? "Bookshelf: Skills" : "Notice Board: Tech Stack"}><p className="mb-3">Anandhu's tech stack. Each one is hidden somewhere in the world as a collectible orb!</p><div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{P.techStack.map((t, i) => { const got = E()?.collected.has("tech-" + i); return <div key={t} className={"rounded border-2 border-border px-2 py-1.5 " + (got ? "bg-secondary" : "bg-muted")}>{got ? "★" : "☆"} {t}</div>; })}</div></Shell>;
    case "projects": return <Shell title="Projects · Code Colony" wide><div className="grid gap-3 sm:grid-cols-2">{P.projects.map((p) => <div key={p.id} className="rounded border-4 border-border bg-muted p-3"><div className="mb-1 flex items-center gap-2"><span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: p.color }} /><h3 className="font-pixel text-[10px]">{p.name}</h3></div><p className="text-base">{p.summary}</p><div className="mt-2 flex flex-wrap gap-2"><Btn onClick={() => open("project", p)}>Details</Btn><Visit name={p.name} /></div></div>)}</div><div className="mt-3"><Btn onClick={() => open("repos")}>More repositories on Repo Row →</Btn></div></Shell>;
    case "project": return <Shell title={d.name} wide back={() => open("projects")}><div className="grid gap-3 sm:grid-cols-2">{(d.images.length ? d.images : [""]).map((s, i) => <Photo key={i} src={s} caption={`${d.name} screenshot ${i + 1}`} />)}</div><p className="mt-3">{d.summary}</p><h4 className="mt-3 font-pixel text-[10px]">Tech stack</h4><p>{d.stack.join(" · ")}</p><h4 className="mt-3 font-pixel text-[10px]">Features</h4><List items={d.features} /><h4 className="mt-3 font-pixel text-[10px]">Role</h4><p>{d.role}</p><div className="mt-4 flex flex-wrap gap-2"><LinkBtn href={d.liveUrl}>Open Live Site</LinkBtn><LinkBtn href={d.repoUrl}>View Repository</LinkBtn></div></Shell>;
    case "clubs": return <Shell title="Clubs · Campus Quarter" wide><div className="grid gap-3 sm:grid-cols-2">{P.clubs.map((c) => <div key={c.id} className="rounded border-4 border-border bg-muted p-3"><div className="flex items-center gap-2"><span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: c.color }} /><h3 className="font-pixel text-[10px] leading-relaxed">{c.name}</h3></div><p className="text-base text-muted-foreground">{c.role}</p><div className="mt-2 flex flex-wrap gap-2"><Btn onClick={() => open("club", c)}>Details</Btn><Visit name={c.name} /></div></div>)}</div></Shell>;
    case "club": return <Shell title={d.name} back={() => open("clubs")}><p><b>Role:</b> {d.role}</p><p><b>Period:</b> {d.period}</p><p className="mt-2">{d.description}</p><h4 className="mt-3 font-pixel text-[10px]">Events & achievements</h4><List items={d.events} /><div className="mt-3 grid grid-cols-2 gap-2">{(d.photos.length ? d.photos : ["", ""]).map((s, i) => <Photo key={i} src={s} caption={`${d.name} photo ${i + 1}`} />)}</div></Shell>;
    case "memories": return <Shell title="Memories · Timeline" wide><ol className="relative ml-3 border-l-4 border-border">{P.memories.map((x) => <li key={x.id} className="mb-4 ml-4"><span className="absolute -left-[10px] mt-1.5 h-4 w-4 rounded-sm border-2 border-border bg-secondary" /><div className="text-sm text-muted-foreground">{x.year}</div><button className="text-left font-semibold underline-offset-2 hover:underline" onClick={() => open("memory", x)}>{x.title}</button><p className="text-base">{x.caption}</p></li>)}</ol><Btn onClick={() => { closeModal(); E()?.travelTo("memory"); }}>🚶 Walk Memory Lane</Btn></Shell>;
    case "memory": return <Shell title={d.title} back={() => open("memories")}><Photo src={d.image} caption={d.title} consent={d.consent === true} /><p className="mt-2 text-sm text-muted-foreground">{d.year}</p><p>{d.caption}</p></Shell>;
    case "badges": return <Shell title="Hall of Fame · Badges"><div className="grid grid-cols-2 gap-3">{P.badges.map((b) => <button key={b.id} onClick={() => open("badge", b)} className="flex flex-col items-center gap-2 rounded border-4 border-border bg-muted p-3 hover:bg-secondary"><span className="grid h-14 w-14 place-items-center rounded-full border-4 border-border font-pixel text-white" style={{ background: b.color }}>★</span><span className="text-center text-base">{b.name}</span></button>)}</div><div className="mt-3"><Visit name="Hall of Fame" /></div></Shell>;
    case "badge": return <Shell title={d.name} back={() => open("badges")}><div className="flex items-center gap-3"><span className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-4 border-border font-pixel text-xl text-white" style={{ background: d.color }}>★</span><List items={d.items} /></div><div className="mt-3"><Photo src={d.photos[0] || ""} caption={d.name} /></div></Shell>;
    case "hackathons": return <Shell title="Hackathon Ridge · CTF Terminal"><div className="rounded border-4 border-border bg-[oklch(0.18_0.04_150)] p-3 font-mono text-base text-[oklch(0.85_0.2_150)]"><p>$ cat hackathons.log</p>{P.hackathons.map((h) => <p key={h.name}>&gt; {h.name} — <span className="text-white">{h.role}</span></p>)}<p className="animate-blink">_</p></div></Shell>;
    case "friends": return <Shell title="Friends' Village"><p className="mb-3">The people who helped Anandhu along the way.</p><div className="space-y-2">{P.friends.map((f) => <div key={f.id} className="flex items-center gap-3 rounded border-4 border-border bg-muted p-2"><div className="w-16 shrink-0 text-center"><span className="text-3xl text-muted-foreground" aria-hidden="true">♟</span><div className="text-xs text-muted-foreground">Photo coming soon</div></div><div className="min-w-0 flex-1"><div className="font-semibold">{f.name}</div><div className="text-sm text-muted-foreground">{f.role}</div><div className="text-sm">{f.howTheyHelped}</div></div><Btn onClick={() => { closeModal(); E()?.travelToBuilding(f.name + "'s House"); }}>Visit</Btn></div>)}</div></Shell>;
    case "ask": return <Shell title="Ask the Guide"><AskGuide /></Shell>;
    case "repos": return <Repos />;
    case "repo": return <Shell title={d.name} back={() => open("repos")}><p>{d.description}</p><p className="mt-2 text-sm text-muted-foreground">{d.language && <>Language: {d.language} · </>}★ {d.stars}</p><div className="mt-3 flex flex-wrap gap-2"><LinkBtn href={d.url}>View on GitHub</LinkBtn>{d.live && <LinkBtn href={d.live}>Open Live Site</LinkBtn>}</div></Shell>;
    case "photo": return <Shell title={d.caption}><Photo src={d.src} caption={d.caption} /></Shell>;
    case "contact": return <Contact />;
    case "trainer": return <Trainer />;
    case "wardrobe": return <Wardrobe />;
    case "settings": return <Settings />;
    case "map": return <MapModal />;
    case "menu": return <Menu />;
    case "stats": return <Stats />;
    case "quests": return <Quests />;
    case "onboarding": return <Onboarding />;
    case "debug": return <DebugTools />;
    case "controls": return <Shell title="Controls" back={() => open("menu")}><ul className="space-y-1"><li><b>Move:</b> WASD / Arrow keys / D-Pad</li><li><b>Talk / interact:</b> E, Enter, Space or A</li><li><b>Run:</b> hold Shift or B (after you get the Running Shoes)</li><li><b>Bicycle:</b> C or the 🚲 button · bell: B while riding</li><li><b>Menu:</b> Esc · <b>Map:</b> M</li><li><b>Close windows:</b> Esc or B</li><li>Gamepads work too.</li></ul></Shell>;
    case "credits": return <Shell title="Credits" back={() => open("menu")}><p className="font-pixel text-xs">World created by Anandhu Krishnan</p><p className="mt-3">With thanks to:</p><List items={P.friends.map((f) => f.name)} /><p className="mt-3 text-sm text-muted-foreground">Pixel art packs: CraftPix.net free assets (trees, farm animals, paths, home tiles, fantasy avatars). Music and sounds are generated in code. Fonts: Pixelify Sans and Press Start 2P, SIL Open Font License.</p><div className="mt-3 flex flex-wrap gap-2"><LinkBtn href={P.contact.classic}>Classic View ↗</LinkBtn><Btn onClick={() => open("contact")}>Report an error or request removal</Btn></div></Shell>;
    default: return <EnhancementModal type={m.type} data={d} Shell={Shell} Btn={Btn} />;
  }
}

function Repos() {
  const repos = useStore((s) => s.repos);
  return <Shell title="GitHub · Repo Row" wide><p className="mb-3">Other public repositories from <a className="underline" href={P.contact.github} {...ext}>github.com/Anandhu0724</a>.</p><div className="grid gap-2 sm:grid-cols-2">{repos.map((r) => <a key={r.name} href={r.url} {...ext} className="block rounded border-4 border-border bg-muted p-2 hover:bg-secondary"><div className="truncate font-semibold">{r.name}</div><div className="line-clamp-2 text-sm">{r.description}</div><div className="text-sm text-muted-foreground">{r.language} ★ {r.stars}</div></a>)}</div><div className="mt-3"><Btn onClick={() => { closeModal(); E()?.travelTo("reporow"); }}>🚶 Walk Repo Row</Btn></div></Shell>;
}

function Contact() {
  const [copied, setCopied] = useState(false);
  const c = P.contact;
  const copy = async () => { try { await navigator.clipboard.writeText(c.email); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { toast(c.email); } };
  return <Shell title="Contact · Let's Talk">
    <div className="space-y-3">
      <div className="rounded border-4 border-border bg-muted p-3"><div className="text-sm text-muted-foreground">Email</div><div className="break-all font-semibold">{c.email}</div><div className="mt-2 flex flex-wrap gap-2"><a className="pixel-btn bg-accent px-3 py-1.5 text-accent-foreground" href={`mailto:${c.email}?subject=${encodeURIComponent("Hi Anandhu — from your world")}&body=${encodeURIComponent("Hi Anandhu,\n\nI explored your world and ")}`}>✉ Send Email</a><Btn onClick={copy}>{copied ? "Copied!" : "Copy Email"}</Btn></div></div>
      <a href={c.whatsapp} {...ext} className="pixel-btn block bg-success px-4 py-3 text-center font-pixel text-xs text-success-foreground">💬 Let's Talk</a>
      <div className="flex flex-wrap gap-2"><LinkBtn href={c.github}>GitHub</LinkBtn><LinkBtn href={c.linkedin}>LinkedIn</LinkBtn><LinkBtn href={c.medium}>Medium</LinkBtn><LinkBtn href={c.resume}>Resume</LinkBtn></div>
    </div>
  </Shell>;
}

function Trainer() {
  const pl = useStore((s) => s.player); const st = useStore((s) => s.stats);
  return <Shell title="Trainer Card"><div className="rounded border-4 border-border bg-[linear-gradient(135deg,var(--color-secondary),var(--color-accent))] p-3"><div className="flex gap-3"><img src={portraitUrl(P.profile.portrait)} alt="" className="h-24 w-24 shrink-0 rounded border-4 border-border object-cover" /><div className="min-w-0"><div className="font-pixel text-xs">{P.profile.name}</div><div className="text-base">{P.profile.title}</div><div className="text-sm">{P.profile.college}</div></div></div><div className="mt-3 flex flex-wrap gap-2">{P.badges.map((b) => <span key={b.id} title={b.name} className="grid h-9 w-9 place-items-center rounded-full border-2 border-border text-white" style={{ background: b.color }}>★</span>)}</div></div><p className="mt-3 text-sm">Visitor: <b>{pl.name}</b> · Zones {st.zones}/{st.zonesTotal} · Items {st.collectibles}/{st.collectiblesTotal}</p><div className="mt-3"><Btn onClick={() => open("contact")}>Open Contact</Btn></div></Shell>;
}

const HAIR = ["#22160f", "#3b2219", "#6b3a1a", "#c98b3a", "#e8d08a", "#a83232", "#3a6ea5", "#7a3fb0", "#d9d9d9"];
const CLOTH = ["#2f6fd1", "#d9506b", "#3f9b4a", "#f2c230", "#e67e22", "#7a3fb0", "#2c2f3a", "#ffffff", "#c0392b", "#16a085"];
const SKIN = ["#f1c7a5", "#e0a77f", "#c98b63", "#a86f4c", "#8d5a3b", "#6b4430"];
function Swatches({ value, list, onPick, label }) { return <div><div className="mb-1 text-sm">{label}</div><div className="flex flex-wrap gap-1.5">{list.map((c) => <button key={c} aria-label={label + " " + c} onClick={() => onPick(c)} className={"h-7 w-7 rounded border-2 " + (value === c ? "border-primary ring-2 ring-primary" : "border-border")} style={{ background: c }} />)}</div></div>; }
function Opts({ value, list, onPick, label }) { return <div><div className="mb-1 text-sm">{label}</div><div className="flex flex-wrap gap-1.5">{list.map(([v, l]) => <button key={v} onClick={() => onPick(v)} className={"pixel-btn px-2 py-0.5 text-sm " + (value === v ? "bg-secondary" : "bg-muted")}>{l}</button>)}</div></div>; }
function Wardrobe() {
  const pl = useStore((s) => s.player); const o = pl.outfit;
  const set = (k, v) => { audio.play("wardrobe"); store.set({ player: { ...pl, outfit: { ...o, [k]: v } } }); E()?.save(); };
  const styles = pl.gender === "girl" ? [[0, "Long"], [1, "Ponytail"], [2, "Braid"]] : [[0, "Short"], [1, "Spiky"], [2, "Curly"]];
  return <Shell title="Wardrobe" wide><div className="grid gap-4 sm:grid-cols-[auto_1fr]"><div className="flex flex-col items-center rounded border-4 border-border bg-muted p-2"><CharPreview look={pl} size={4} /><Btn onClick={() => { store.set({ player: { ...pl, outfit: defaultOutfit(pl.gender) } }); E()?.save(); }}>Reset look</Btn></div><div className="space-y-3">
    <Opts label="Hair style" value={o.hairStyle} list={styles} onPick={(v) => set("hairStyle", v)} />
    <Swatches label="Hair colour" value={o.hairColor} list={HAIR} onPick={(v) => set("hairColor", v)} />
    <Swatches label="Skin" value={o.skin} list={SKIN} onPick={(v) => set("skin", v)} />
    <Opts label="Outfit style" value={o.topStyle} list={[["hoodie", "Hoodie"], ["jersey", "Jersey"], ["kurta", pl.gender === "girl" ? "Churidar" : "Kurta"], ["jacket", "Jacket"]]} onPick={(v) => set("topStyle", v)} />
    <Swatches label="Top colour" value={o.top} list={CLOTH} onPick={(v) => set("top", v)} />
    <Swatches label="Bottom colour" value={o.bottom} list={CLOTH} onPick={(v) => set("bottom", v)} />
    <Swatches label="Shoes" value={o.shoes} list={CLOTH} onPick={(v) => set("shoes", v)} />
    <Opts label="Cap" value={o.cap} list={[["none", "None"], ["cap", "Cap"], ["beanie", "Beanie"]]} onPick={(v) => set("cap", v)} />
    {!!E()?.flags.cosmetics?.length && <div className="border-t-2 border-border pt-3"><h4 className="text-sm">Explorer rewards</h4><div className="mt-2 flex flex-wrap gap-2">{E().flags.cosmetics.map((id, i) => <Btn key={id} onClick={() => { set("topStyle", "jacket"); set("top", CLOTH[(i+2)%CLOTH.length]); set("cap", "beanie"); }}>★ {id} jacket</Btn>)}</div></div>}
    <Opts label="Accessory" value={o.accessory} list={[["none", "None"], ["glasses", "Glasses"], ["scarf", "Scarf"]]} onPick={(v) => set("accessory", v)} />
  </div></div></Shell>;
}

function Settings() {
  const s = useStore((x) => x.settings);
  const set = (k, v) => { const n = { ...s, [k]: v }; store.set({ settings: n }); audio.setVolumes(n); E()?.save(); };
  const Slider = ({ k, label }) => <label className="grid grid-cols-[7rem_minmax(0,1fr)_3rem] items-center gap-2"><span>{label}</span><input type="range" min={0} max={1} step={0.05} value={s[k]} onChange={(e) => set(k, +e.target.value)} className="accent-[var(--color-primary)]" /><span className="text-right text-sm">{Math.round(s[k] * 100)}</span></label>;
  const Tog = ({ k, label }) => <label className="flex items-center justify-between gap-2"><span>{label}</span><input type="checkbox" checked={!!s[k]} onChange={(e) => set(k, e.target.checked)} className="h-5 w-5 accent-[var(--color-primary)]" /></label>;
  return <Shell title="Settings" back={() => open("menu")}><div className="space-y-2"><Slider k="master" label="Master" /><Slider k="music" label="Music" /><Slider k="sfx" label="SFX" /><Slider k="voice" label="Voice" /><Slider k="ambience" label="Ambience" />
    <label className="grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-2"><span>Text speed</span><select value={s.textSpeed} onChange={(e) => set("textSpeed", +e.target.value)} className="rounded border-2 border-border bg-muted px-2 py-1"><option value={1}>Slow</option><option value={2}>Normal</option><option value={3}>Fast</option></select></label>
    <Tog k="lowGraphics" label="Low Graphics" /><Tog k="muted" label="Mute all" /><Tog k="spokenVoice" label="Spoken voices (text-to-speech)" /><Tog k="reducedMotion" label="Reduced motion" /><Tog k="highContrast" label="High-contrast dialogue" /><Tog k="showControls" label="Show on-screen controls" />
    <LivingSettings s={s} set={set} />
  </div></Shell>;
}

function MapModal() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = ref.current; if (c && E()) E().renderMinimap(c, true); }, []);
  const visited = E()?.visited || new Set();
  return <Shell title="World Map · Fast Travel" wide><canvas ref={ref} width={720} height={540} className="game-canvas mx-auto block w-full max-w-2xl rounded border-4 border-border" /><Btn className="mt-2" onClick={() => { const c=ref.current, e=E(); if (!c || !e) return; e.renderMinimap(c,true); const g=c.getContext('2d'); const p=e.scene.outdoor?e.player:e.returnTo||e.player; g.strokeStyle=getComputedStyle(document.documentElement).getPropertyValue('--primary'); g.lineWidth=3; g.beginPath(); g.arc(p.x*6,p.y*6,14,0,Math.PI*2); g.stroke(); }}>◎ Where am I?</Btn><div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{ZONES.map((z) => <Btn key={z.id} onClick={() => { closeModal(); E()?.travelTo(z.id); }}>{visited.has(z.id) ? "✓ " : ""}{z.name}</Btn>)}</div></Shell>;
}

function Stats() {
  const st = useStore((s) => s.stats);
  const rows = [["Zones discovered", st.zones, st.zonesTotal], ["Project houses visited", st.houses, st.housesTotal], ["Club offices visited", st.offices, st.officesTotal], ["Collectibles", st.collectibles, st.collectiblesTotal], ["Friends met", st.friends, st.friendsTotal]];
  const ach = { surf: "First surf", dive: "First dive", swim: "First swim", climb: "First climb", friend: "First friend", summit: "Summit reached", secret: "Secret message", konami: "Konami code", all: "Collected everything", 'tea-regular': 'Chaya Regular', eavesdropper: 'Eavesdropper', angler: 'Five fish', 'photo-falls': 'Waterfall photographer', cave: 'Cave treasure' };
  return <Shell title="Explorer Tracker" back={() => open("menu")}><div className="space-y-2">{rows.map(([l, a, b]) => <div key={l}><div className="flex justify-between text-base"><span>{l}</span><span>{a}/{b}</span></div><div className="h-3 rounded border-2 border-border bg-muted"><div className="h-full bg-success" style={{ width: `${b ? (a / b) * 100 : 0}%` }} /></div></div>)}</div><h4 className="mt-4 font-pixel text-[10px]">Achievements</h4><div className="mt-2 flex flex-wrap gap-2">{Object.entries(ach).map(([k, l]) => <span key={k} className={"rounded border-2 border-border px-2 py-0.5 text-sm " + (st.achievements.includes(k) ? "bg-secondary" : "bg-muted opacity-50")}>🏆 {l}</span>)}</div></Shell>;
}

function Menu() {
  const [confirm, setConfirm] = useState(false);
  const items = [["▶ Resume", () => closeModal()], ["Projects", () => open("projects")], ["Clubs", () => open("clubs")], ["Memories", () => open("memories")], ["Badges", () => open("badges")], ["Friends", () => open("friends")], ["GitHub", () => open("repos")], ["Contact", () => open("contact")], ["💬 Ask the Guide", () => open("ask")], ["👕 Wardrobe", () => open("wardrobe")], ["🗺 Map", () => open("map")], ["📊 Explorer Tracker", () => open("stats")], ["⚙ Settings", () => open("settings")], ["🎮 How to Play", () => open("onboarding")], ["✧ Exploration Journal", () => open("quests")], ["⭐ Credits", () => open("credits")]];
  return <Shell title="Menu"><div className="grid gap-2"><Btn onClick={() => open('chaya')}>☕ Chaya Kada</Btn><Btn onClick={() => open('activities')}>◇ Village Challenges</Btn><Btn onClick={() => { closeModal(); store.set({photoMode:true}); }}>📷 Photo Mode</Btn><Btn onClick={() => open('collection')}>✿ Field Collection</Btn>{items.map(([l, f]) => <Btn key={l} onClick={f} className="text-left">{l}</Btn>)}
    <LinkBtn href={P.contact.classic}>Classic View ↗</LinkBtn>
    {!confirm ? <Btn onClick={() => setConfirm(true)} className="bg-destructive text-left text-destructive-foreground">🗑 Reset Progress</Btn> : <div className="rounded border-4 border-destructive p-2"><p>Erase your save and start over?</p><div className="mt-2 flex gap-2"><Btn className="bg-destructive text-destructive-foreground" onClick={() => { E()?.destroy(); Engine.reset(); location.reload(); }}>Yes, reset</Btn><Btn onClick={() => setConfirm(false)}>Cancel</Btn></div></div>}
  </div></Shell>;
}

function Onboarding() {
  const [skip, setSkip] = useState(false); const [touch, setTouch] = useState(false);
  useEffect(() => setTouch(matchMedia("(pointer: coarse)").matches), []);
  const finish = () => { try { localStorage.setItem("aw-skip-help", String(skip)); } catch {} closeModal(); };
  return <Shell title="How to Play"><ul className="space-y-2">
    <li><b>Move:</b> {touch ? "Direction pad" : "Arrow keys / WASD"}</li><li><b>Interact:</b> {touch ? "A" : "E / Enter / Space"}</li>
    <li><b>Run:</b> {touch ? "Hold B" : "Hold Shift"} after the Guide gives you shoes</li><li><b>Bicycle:</b> {touch ? "🚲" : "C"} after visiting the shed</li>
    <li><b>Equipment:</b> collect a surfboard at the dock and climbing gear at the mountain base; dive at the dock's end</li>
    <li><b>Menu:</b> {touch ? "☰" : "Escape"} · <b>Map:</b> {touch ? "🗺" : "M"}</li>
  </ul><p className="my-3 border-l-4 border-primary pl-3">In a hurry? Use Map to jump anywhere, or More for projects and memories. Classic View ↗ is always in the top bar.</p>
    <label className="mb-3 flex items-center gap-2"><input type="checkbox" checked={skip} onChange={(e) => setSkip(e.target.checked)} /> Don't show again</label>
    <div className="flex gap-2"><Btn onClick={finish}>Let's explore</Btn><Btn onClick={finish}>Skip</Btn></div>
  </Shell>;
}
function Quests() {
  const stats = useStore((s) => s.stats);
  const living = useStore(s=>s.living);
  const goals = explorationGoals(stats).concat([{id:'rumours',title:'Chaya eavesdropper',target:'chaya',done:Math.min(10,living.rumours),total:10,detail:'Hear ten different rumours; find the waterfall chest'}, {id:'clubs',title:'Meet every club president',target:'campus',done:stats.offices,total:stats.officesTotal,detail:'Visit all club offices'}, {id:'summit',title:'Reach the summit',target:'mountain',done:stats.achievements.includes('summit')?1:0,total:1,detail:'Find climbing gear and follow the mountain route'}, {id:'photo-falls',title:'Photograph the waterfall',target:'forest',done:stats.achievements.includes('photo-falls')?1:0,total:1,detail:'Save a picture near the waterfall'}, {id:'fish',title:'Catch 5 fish',target:'lake',done:Math.min(5,living.fish.length),total:5,detail:'Try your timing at the dock'}]);
  return <Shell title="Exploration Journal"><div className="space-y-4">{goals.map((g) => <div key={g.id} className="border-b-2 border-border pb-3"><div className="flex justify-between gap-2"><b>{g.done >= g.total ? "★" : "☆"} {g.title}</b><span>{g.done}/{g.total}</span></div><p className="text-sm">{g.detail}</p><progress aria-label={g.title} value={g.done} max={g.total} className="my-2 h-3 w-full accent-[var(--color-success)]" /><Btn onClick={() => { if(E())E().flags.questTarget=g.target; closeModal(); E()?.travelTo(g.target); }}>Visit region →</Btn></div>)}</div></Shell>;
}
function DebugTools() {
  const debug = useStore((s) => s.debug); const [collision, setCollision] = useState(E()?.collision !== false);
  if (!debug.tools) return null;
  return <Shell title="World tester"><div className="grid grid-cols-2 gap-2">{ZONES.map((z) => <Btn key={z.id} onClick={() => { closeModal(); E()?.travelTo(z.id); }}>{z.name}</Btn>)}</div><div className="mt-3 flex flex-wrap gap-2"><Btn onClick={() => { const e = E(); if (!e) return; Object.assign(e.flags, { shoes: true, bike: true, board: true, gear: true }); store.set((s) => ({ hud: { ...s.hud, canBike: true } })); toast("Equipment unlocked"); }}>All equipment</Btn><Btn onClick={() => { const e = E(); if (!e) return; P.techStack.forEach((_, i) => e.collected.add("tech-" + i)); e.collected.add("summit-star"); e.over.objects = e.over.objects.filter((o) => o.kind !== "item"); e.updateStats(); }}>All collectibles</Btn></div><label className="mt-3 flex gap-2"><input type="checkbox" checked={collision} onChange={(event) => { setCollision(event.target.checked); if (E()) E().collision = event.target.checked; }} /> Collision enabled</label></Shell>;
}
