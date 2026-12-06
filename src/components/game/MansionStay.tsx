import { useEffect, useState } from 'react';
import { Armchair, BedDouble, Utensils, Bath, DoorClosed, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { restingMansion } from '@/game/data/portfolio';
import { completeMansionStay, mansionAction, type MansionAction } from '@/game/mansionRules';
import { engineRef } from '@/game/engineRef';
import { guardInput } from '@/game/input';

const icons = { rest: Armchair, sleep: BedDouble, eat: Utensils, toilet: DoorClosed, shower: Bath };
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
  useEffect(() => {
    if (started === null) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setProgress(Math.min(1, (now - started) / (activity.seconds * 1000)));
      const engine = engineRef.current;
      if (!engine) return;
      const visits = completeMansionStay(engine.scene.id, choice, started, now, engine.flags.mansionVisits);
      if (!visits) return;
      engine.flags.mansionVisits = visits;
      engine.flags.lastMansionStay = { action: choice, ...(choice === 'eat' ? { meal } : {}), at: now };
      engine.save(); setVisits(visits); setStarted(null); setFinished(true); clearInterval(timer);
    }, 100);
    return () => clearInterval(timer);
  }, [started, choice, meal, activity.seconds]);
  const begin = () => {
    if (engineRef.current?.scene.id !== 'in-mansion') { setError('Visit the Resting Mansion first.'); return; }
    guardInput(); setError(''); setFinished(false); setProgress(0); setStarted(Date.now());
  };
  return <div className="space-y-4">
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {(Object.keys(restingMansion.activities) as MansionAction[]).map(action => {
        const ActionIcon = icons[action];
        return <Button key={action} variant={choice === action ? 'secondary' : 'outline'} disabled={started !== null} aria-pressed={choice === action} className={'h-auto min-h-11 justify-start whitespace-normal text-left font-body ' + (choice === action ? '' : 'bg-card text-card-foreground hover:bg-muted hover:text-card-foreground')} onClick={() => { setChoice(action); setFinished(false); setProgress(0); }}><ActionIcon className="shrink-0" />{restingMansion.activities[action].label}</Button>;
      })}
    </div>
    {choice === 'eat' && <label className="block">Meal<select aria-label="Meal" disabled={started !== null} value={meal} onChange={e => setMeal(e.target.value)} className="mt-1 w-full rounded border-2 border-border bg-muted p-2">{restingMansion.meals.map(name => <option key={name}>{name}</option>)}</select></label>}
    <div className="flex min-h-20 items-center gap-4 border-y-2 border-border py-4"><Icon className="size-9 shrink-0 text-secondary" /><p role="status">{finished ? activity.done : started !== null ? activity.active : activity.label}</p></div>
    {started !== null ? <><progress aria-label="Stay progress" value={progress} max={1} className="h-3 w-full accent-primary" /><Button variant="outline" className="w-full" onClick={() => { setStarted(null); setProgress(0); }}>Cancel</Button></> : <Button className="w-full font-body" onClick={begin}>{finished ? <Check /> : <Icon />}{finished ? 'Enjoy another break' : activity.label}</Button>}
    {finished && <p className="text-sm text-muted-foreground">Stay saved · {choice === 'eat' ? meal : 'Ready to explore'}</p>}
    {error && <p role="alert" className="text-destructive">{error}</p>}
    {Object.keys(visits).length > 0 && <div aria-label="Your saved stays" className="flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-3 text-sm text-muted-foreground">{(Object.keys(restingMansion.activities) as MansionAction[]).filter(action=>visits[action]).map(action=><span key={action}>{restingMansion.activities[action].label}: {visits[action]}</span>)}</div>}
  </div>;
}