import { useEffect, useRef, useState } from 'react';
import { Armchair, BedDouble, Utensils, Bath, DoorClosed, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { restingMansion } from '@/game/data/portfolio';
import { completeMansionStay, mansionAction, mansionPrivateRoom, mansionSpots, mansionStage, type MansionAction } from '@/game/mansionRules';
import { routeFor } from '@/game/routines';
import { engineRef } from '@/game/engineRef';
import { guardInput } from '@/game/input';

const icons = { rest: Armchair, sleep: BedDouble, eat: Utensils, toilet: DoorClosed, shower: Bath };
function StayScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let frame = 0;
    const draw = () => {
      const engine = engineRef.current;
      const context = canvas.current?.getContext('2d');
      if (engine && context && canvas.current) {
        const source = engine.canvas;
        const width = Math.min(source.width, 320 * engine.zoom);
        const height = Math.min(source.height, 144 * engine.zoom);
        const x = Math.max(0,Math.min(source.width-width,(engine.player.px+16-engine.cam.x)*engine.zoom-width/2));
        const y = Math.max(0,Math.min(source.height-height,(engine.player.py-engine.cam.y)*engine.zoom-height/2));
        context.imageSmoothingEnabled=false;
        context.drawImage(source,x,y,width,height,0,0,320,144);
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <canvas ref={canvas} width={320} height={144} aria-label="Mansion activity scene" className="h-28 w-full border-2 border-border bg-muted object-cover sm:h-40" />;
}
export function MansionStay({ initial }: { initial?: string }) {
  const [choice, setChoice] = useState<MansionAction>(initial && mansionAction(initial) ? initial : 'rest');
  const [meal, setMeal] = useState(restingMansion.meals[0] ?? 'Vegetarian meal');
  const [started, setStarted] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState('');
  const [visits, setVisits] = useState<Record<string,number>>(() => engineRef.current?.flags.mansionVisits ?? {});
  const activity = restingMansion.activities[choice];
  const Icon = icons[choice];
  const [walking, setWalking] = useState(false);
  useEffect(() => () => { if (engineRef.current) engineRef.current.mansionStay = null; }, []);
  useEffect(() => {
    if (started === null) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      const engine = engineRef.current;
      if (!engine) return;
      if (engine.scene.id !== 'in-mansion') { engine.mansionStay = null; setStarted(null); setWalking(false); return; }
      const stay = engine.mansionStay;
      if (!stay) { setStarted(null); setWalking(false); return; }
      if (stay.path.length || engine.player.moving) {
        if (engine.player.moving) return;
        const next = stay.path.shift();
        if (next) {
          const p = engine.player;
          p.dir=next[1]>p.y?0:next[0]<p.x?1:next[0]>p.x?2:3;
          p.fromX=p.x;p.fromY=p.y;p.x=next[0];p.y=next[1];p.t=0;p.moving=true;
        }
        stay.lastStep = now;
        return;
      }
      if (walking) { stay.at = now; setStarted(now); setWalking(false); return; }
      const ratio = Math.min(1, (now - started) / (activity.seconds * 1000));
      setProgress(ratio); stay.progress = ratio;
      const visits = completeMansionStay(engine.scene.id, choice, started, now, engine.flags.mansionVisits);
      if (!visits) return;
      engine.flags.mansionVisits = visits;
      engine.flags.lastMansionStay = { action: choice, ...(choice === 'eat' ? { meal } : {}), at: now };
      engine.mansionStay = null;
      engine.save(); setVisits(visits); setStarted(null); setFinished(true); clearInterval(timer);
    }, 100);
    return () => clearInterval(timer);
  }, [started, choice, meal, activity.seconds, walking]);
  const begin = () => {
    const engine = engineRef.current;
    if (!engine || engine.scene.id !== 'in-mansion') { setError('Visit the Resting Mansion first.'); return; }
    const spot = mansionSpots[choice];
    if ((choice === 'toilet' || choice === 'shower') && engine.scene.objects.some((o: {kind: string; x: number; y: number}) => o.kind === 'npc' && mansionPrivateRoom(o.x,o.y) === choice)) { setError('This room is occupied. Please wait for the guest to leave.'); return; }
    const path = routeFor(engine.scene, [engine.player.x,engine.player.y], spot);
    if (!path.length && (engine.player.x !== spot[0] || engine.player.y !== spot[1])) { setError('The way is blocked. Please move closer and try again.'); return; }
    engine.mansionStay = {action:choice,path,at:Date.now(),lastStep:0,progress:0};
    setWalking(path.length > 0);
    guardInput(); setError(''); setFinished(false); setProgress(0); setStarted(Date.now());
  };
  return <div className="space-y-4">
    {started === null && <div className="grid grid-cols-2 gap-2">
      {(Object.keys(restingMansion.activities) as MansionAction[]).map(action => {
        const ActionIcon = icons[action];
        return <Button key={action} variant={choice === action ? 'secondary' : 'outline'} disabled={started !== null} aria-pressed={choice === action} className={'h-auto min-h-11 justify-start whitespace-normal text-left font-body ' + (choice === action ? '' : 'bg-card text-card-foreground hover:bg-muted hover:text-card-foreground')} onClick={() => { setChoice(action); setFinished(false); setProgress(0); }}><ActionIcon className="shrink-0" />{restingMansion.activities[action].label}</Button>;
      })}
    </div>}
    {choice === 'eat' && <label className="block">Meal<select aria-label="Meal" disabled={started !== null} value={meal} onChange={e => setMeal(e.target.value)} className="mt-1 w-full rounded border-2 border-border bg-muted p-2">{restingMansion.meals.map(name => <option key={name}>{name}</option>)}</select></label>}
    {(started !== null || finished) && <StayScene />}
    <div className="flex min-h-20 items-center gap-4 border-y-2 border-border py-4"><Icon className="size-9 shrink-0 text-secondary" /><p role="status">{finished ? activity.done : walking ? 'Walking to ' + (choice === 'toilet' || choice === 'shower' ? 'the private room…' : choice === 'sleep' ? 'the guest bed…' : choice === 'eat' ? 'the dining table…' : 'the lounge chair…') : started !== null ? mansionStage(choice,progress) : activity.label}</p></div>
    {started !== null && !walking && (choice === 'toilet' || choice === 'shower') && <p className="text-sm text-muted-foreground">Private room · Door locked</p>}
    {started !== null ? <><progress aria-label="Stay progress" value={progress} max={1} className="h-3 w-full accent-primary" /><Button variant="outline" className="w-full bg-card text-card-foreground hover:bg-muted hover:text-card-foreground" onClick={() => { if(engineRef.current) engineRef.current.mansionStay=null; setStarted(null); setWalking(false); setProgress(0); }}>Cancel</Button></> : <Button className="w-full font-body" onClick={begin}>{finished ? <Check /> : <Icon />}{finished ? 'Enjoy another break' : activity.label}</Button>}
    {finished && <p className="text-sm text-muted-foreground">Stay saved · {choice === 'eat' ? meal : 'Ready to explore'}</p>}
    {error && <p role="alert" className="text-destructive">{error}</p>}
    {Object.keys(visits).length > 0 && <div aria-label="Your saved stays" className="flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-3 text-sm text-muted-foreground">{(Object.keys(restingMansion.activities) as MansionAction[]).filter(action=>visits[action]).map(action=><span key={action}>{restingMansion.activities[action].label}: {visits[action]}</span>)}</div>}
  </div>;
}