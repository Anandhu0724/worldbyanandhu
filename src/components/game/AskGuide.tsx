// @ts-nocheck
import { useRef, useState, useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { askGuide, leaveContact } from "@/lib/guide.functions";
import { portraitUrl } from "@/game/sprites";
import * as P from "@/game/data/portfolio";

export function AskGuide() {
  const ask = useServerFn(askGuide);
  const leave = useServerFn(leaveContact);
  const [msgs, setMsgs] = useState([{ role: "assistant", text: "Ask me anything about Anandhu — his projects, clubs, skills or friends!" }]);
  const [q, setQ] = useState(""); const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState(""); const [cName, setCName] = useState(""); const [cWho, setCWho] = useState(""); const [sent, setSent] = useState(false);
  const inp = useRef(null); const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs, busy]);
  useEffect(() => { inp.current?.focus(); }, [busy]);
  const send = async (e) => {
    e.preventDefault(); const question = q.trim(); if (!question || busy) return;
    const history = msgs.slice(1).slice(-10);
    setMsgs((m) => [...m, { role: "user", text: question }]); setQ(""); setBusy(true);
    try { const r = await ask({ data: { question, history } }); setMsgs((m) => [...m, { role: "assistant", text: r.answer }]); if (r.forwarded) { setPending(question); setSent(false); } }
    catch { setMsgs((m) => [...m, { role: "assistant", text: "Something went wrong. Please try again." }]); }
    finally { setBusy(false); }
  };
  const sendContact = async (e) => { e.preventDefault(); const r = await leave({ data: { question: pending, name: cName, contact: cWho } }); if (r.ok) setSent(true); };
  const stop = (e) => e.stopPropagation();
  return (
    <div onKeyDown={stop} onKeyUp={stop}>
      <div className="max-h-[45vh] space-y-2 overflow-y-auto pr-1">
        {msgs.map((m, i) => m.role === "assistant"
          ? <div key={i} className="flex items-start gap-2"><img src={portraitUrl(P.profile.portrait)} alt="" className="h-8 w-8 shrink-0 rounded border-2 border-border" /><p className="min-w-0">{m.text}</p></div>
          : <p key={i} className="ml-auto w-fit max-w-[85%] rounded border-2 border-border bg-primary px-2 py-1 text-primary-foreground">{m.text}</p>)}
        {busy && <p className="animate-pulse text-muted-foreground">The Guide is thinking…</p>}
        <div ref={end} />
      </div>
      {pending && (sent ? <p className="mt-3 rounded border-2 border-border bg-secondary p-2 text-sm">Thanks! Anandhu will get back to you.</p> :
        <form onSubmit={sendContact} className="mt-3 grid gap-2 rounded border-2 border-border bg-muted p-2 text-sm">
          <p>Your question was passed to Anandhu. Want a reply? Leave your email (optional).</p>
          <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]"><input value={cName} onChange={(e) => setCName(e.target.value)} placeholder="Your name" aria-label="Your name" className="rounded border-2 border-border bg-card px-2 py-1" /><input value={cWho} onChange={(e) => setCWho(e.target.value)} placeholder="Email or phone" aria-label="Email or phone" required className="rounded border-2 border-border bg-card px-2 py-1" /><button className="pixel-btn bg-accent px-3 text-accent-foreground">Send</button></div>
        </form>)}
      <form onSubmit={send} className="mt-3 flex gap-2">
        <input ref={inp} value={q} onChange={(e) => setQ(e.target.value)} maxLength={500} placeholder="Type your question…" aria-label="Your question" className="min-w-0 flex-1 rounded border-4 border-border bg-card px-2 py-1" />
        <button disabled={busy || !q.trim()} className="pixel-btn shrink-0 bg-primary px-3 text-primary-foreground disabled:opacity-50">Ask</button>
      </form>
    </div>
  );
}
