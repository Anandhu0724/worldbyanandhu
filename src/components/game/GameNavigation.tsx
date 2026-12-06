import { useEffect, useState } from 'react';
import { Map, MoreHorizontal, Volume2, VolumeX, UserRound, ExternalLink, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { store, useStore } from '@/game/store';
import { audio } from '@/game/audio';
import { guardInput } from '@/game/input';
import { engineRef } from '@/game/engineRef';
import { contact } from '@/game/data/portfolio';

export function GameNavigation() {
  const muted = useStore(s => s.settings.muted);
  const [open, setOpen] = useState(false);
  const [portraitTouch, setPortraitTouch] = useState(false);
  useEffect(() => {
    const query = matchMedia('(pointer: coarse) and (orientation: portrait)');
    const update = () => setPortraitTouch(query.matches);
    update(); query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const changeOpen = (value: boolean) => {
    guardInput(); setOpen(value);
    if (value) store.set({ modal: { type: 'navigation' }, dialogue: null });
    else if (store.get().modal?.type === 'navigation') store.set({ modal: null });
  };
  const go = (type: string) => { changeOpen(false); audio.play('page'); store.set({ modal: { type }, dialogue: null }); };
  const toggleAudio = () => {
    const settings = { ...store.get().settings, muted: !store.get().settings.muted };
    store.set({ settings }); audio.setVolumes(settings); engineRef.current?.save();
  };
  const options = (expanded: boolean) => <>
    <Button variant="ghost" size={expanded ? 'default' : 'icon'} className={expanded ? 'justify-start gap-3' : ''} title="Map" aria-label="Map" onClick={() => go('map')}><Map />{expanded && 'Map'}</Button>
    <Button variant="ghost" size={expanded ? 'default' : 'icon'} className={expanded ? 'justify-start gap-3' : ''} title="More" aria-label="More" onClick={() => go('menu')}><MoreHorizontal />{expanded && 'More'}</Button>
    <Button variant="ghost" size={expanded ? 'default' : 'icon'} className={expanded ? 'justify-start gap-3' : ''} title={muted ? 'Audio: off' : 'Audio: on'} aria-label="Audio" aria-pressed={!muted} onClick={toggleAudio}>{muted ? <VolumeX /> : <Volume2 />}{expanded && 'Audio'}</Button>
    <Button asChild variant="secondary" className={expanded ? 'justify-start gap-3' : 'h-9 px-2 font-body text-sm'}><a href={contact.classic} target="_blank" rel="noopener noreferrer" onClick={() => changeOpen(false)}>{expanded && <ExternalLink />}Classic View{!expanded && <ExternalLink className="size-3" />}</a></Button>
    <Button variant="ghost" size={expanded ? 'default' : 'icon'} className={expanded ? 'justify-start gap-3' : ''} title="About Anandhu" aria-label="About" onClick={() => go('about')}><UserRound />{expanded && 'About'}</Button>
  </>;
  const railButton = 'h-10 w-10 p-0';
  return <>
    {!portraitTouch && <nav aria-label="World navigation" className="pointer-events-auto absolute right-3 top-3 hidden items-center gap-1 pixel-box bg-panel p-1 text-panel-foreground sm:flex">{options(false)}</nav>}
    {portraitTouch && <nav aria-label="World navigation" className="pointer-events-auto absolute right-2 top-1/2 z-20 flex -translate-y-1/2 flex-col items-center gap-1 pixel-box bg-panel p-1 text-panel-foreground">
      <Button variant="ghost" size="icon" className={railButton} title="Map" aria-label="Map" onClick={() => go('map')}><Map /></Button>
      <Button variant="ghost" size="icon" className={railButton} title="More" aria-label="More" onClick={() => go('menu')}><MoreHorizontal /></Button>
      <Button variant="ghost" size="icon" className={railButton} title={muted ? 'Audio: off' : 'Audio: on'} aria-label="Audio" aria-pressed={!muted} onClick={toggleAudio}>{muted ? <VolumeX /> : <Volume2 />}</Button>
      <Button asChild variant="secondary" size="icon" className={railButton} title="Classic View" aria-label="Classic View"><a href={contact.classic} target="_blank" rel="noopener noreferrer"><ExternalLink /></a></Button>
      <Button variant="ghost" size="icon" className={railButton} title="About Anandhu" aria-label="About" onClick={() => go('about')}><UserRound /></Button>
    </nav>}
    {!portraitTouch && <div className="pointer-events-auto absolute right-2 top-2 sm:hidden">
      <Sheet open={open} onOpenChange={changeOpen}>
        <SheetTrigger asChild><Button variant="secondary" size="icon" aria-label="Open navigation" title="Navigation" className="pixel-box h-11 w-11"><Menu /></Button></SheetTrigger>
        <SheetContent side="right" aria-describedby={undefined} className="w-60 max-w-[80vw] border-border bg-panel text-panel-foreground">
          <SheetTitle className="mb-8 text-left font-body text-xl text-panel-foreground">Anandhu's World</SheetTitle>
          <nav aria-label="Mobile navigation" className="flex flex-col gap-2">{options(true)}</nav>
        </SheetContent>
      </Sheet>
    </div>}
  </>;
}