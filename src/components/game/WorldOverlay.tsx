// @ts-nocheck
import { useStore, store } from "@/game/store";
import { engineRef } from "@/game/engineRef";
import { explorationGoals } from "@/game/quests";
import { Button } from "@/components/ui/button";
export function WorldOverlay() {
  const stats = useStore((s) => s.stats); const debug = useStore((s) => s.debug);
  const prompt = useStore((s) => s.lowGraphicsPrompt);
  const next = explorationGoals(stats).find((g) => g.done < g.total);
  return <>
    <div className="pointer-events-auto absolute bottom-2 left-2 z-10 max-w-[calc(100%-1rem)] bg-panel px-3 py-2 text-panel-foreground">
      <Button variant="ghost" className="h-auto justify-start whitespace-normal px-0 py-0 text-left font-body" onClick={() => store.set({ modal: { type: "quests" } })}>
        <span className="block">✧ {next ? next.title : "Master explorer"} <span className="text-secondary">{next ? `${next.done}/${next.total}` : "✓"}</span></span>
      </Button>
      {debug.enabled && <div className="mt-1 font-mono text-xs" role="status">{debug.fps} FPS · {debug.memory}</div>}
      {debug.tools && <Button variant="ghost" className="ml-2 h-auto px-0 text-xs" onClick={() => store.set({ modal: { type: "debug" } })}>⚙ World tester</Button>}
    </div>
    {prompt && <div className="absolute inset-0 z-50 grid place-items-center bg-background/70 p-4" data-ui-modal>
      <div role="dialog" aria-modal="true" aria-label="Graphics performance" className="pixel-box max-w-sm bg-card p-4 text-card-foreground">
        <h2 className="font-pixel text-xs">Smoother exploration?</h2><p className="my-3">The world is running slowly. Switch to Low Graphics?</p>
        <div className="flex flex-wrap gap-2"><Button onClick={() => { store.set((s) => ({ lowGraphicsPrompt: false, settings: { ...s.settings, lowGraphics: true } })); engineRef.current?.save(); }}>Switch</Button><Button variant="outline" onClick={() => store.set({ lowGraphicsPrompt: false })}>Keep current</Button></div>
      </div>
    </div>}
  </>;
}
