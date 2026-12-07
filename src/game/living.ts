// @ts-nocheck
import { Banter, regulars } from './banter';
import { LIMITS, rainAmount, seasonAt, weatherAt, orderVisit, weatherBudget } from './enhancementRules';
import { CHAYA } from './landmarks';
import { TS, T, hash } from './art';
import { tileAt, zoneAt, ZONES } from './world';
import { audio } from './audio';
import { store, toast } from './store';
import { guardInput, input } from './input';
import { INK } from './livingArt';
import { drawWildlife, drawWaterDepth, drawParallax } from './wildlife';
import { tickRoutines } from './routines';
import { facingToward, petAllowed } from './worldRules';
import { drawStreetAnimal } from './streetAnimals';
export class LivingWorld {
  banter=new Banter(); rain=0; wind=0; weather='clear'; season='none'; lastPublish=-1; sitting=false; seat=0; race=null; activeIds=[]; thunderAt=0; flash=0; lastStorm=0; rainbow=0; intro=0; lastPickup=0; cupCarrier=null; cupUntil=0; nextCup=8; depositedCups=0;
  constructor(E){this.E=E;this.pet={x:E.player.x,y:E.player.y};}
  state(){const e=this.E;return {weather:this.weather,season:this.season,sitting:this.sitting,teaVisits:e.flags.teaVisits||0,rumours:[...e.seen].filter(k=>k.startsWith('rumour-')).length,flowers:e.flags.flowers||[],fish:e.flags.fish||[],scores:e.flags.scores||{},cosmetics:e.flags.cosmetics||[],intro:this.intro,selected:this.activeIds[this.seat%Math.max(1,this.activeIds.length)]||'master',activeIds:this.activeIds,heardText:this.banter.bubbles.find(b=>b.regular===(this.activeIds[this.seat%Math.max(1,this.activeIds.length)]||'master'))?.text||'',race:this.race?{kind:this.race.kind,rings:this.race.index,total:this.race.points.length,seconds:Math.floor(this.race.elapsed)}:null};}
  sync(){store.set({living:this.state()});}
  order(drink,snack){const e=this.E;if(!e.scene.outdoor||Math.hypot(e.player.x-CHAYA.x,e.player.y-CHAYA.y)>6)return toast('Travel to Chaya Kada to order a cup.');if(orderVisit(e.flags,Date.now()))e.achieve('tea-regular','Chaya Kada Regular!');audio.burst(1200,.5,.6,.2);audio.tone(1600,.2,'sine',.1);e.flags.lastOrder={drink,snack};this.serveCup(e.over.objects.find(o=>o.regular==='master'));e.save();this.sync();toast(`${drink} + ${snack}. A warm cup, a little extra spring in your step!`);}
  serveCup(person){if(!person)return; if(this.cupCarrier)this.cupCarrier.holdingCup=false;this.cupCarrier=person;person.holdingCup=true;this.cupUntil=this.E.time+8;}
  pick(id){const e=this.E;e.flags.flowers=[...new Set([...(e.flags.flowers||[]),id])];e.achieve('pick-'+id,'Collected '+id);e.save();this.sync();}
  reward(id,score){const e=this.E;e.flags.scores={...e.flags.scores,[id]:[...(e.flags.scores?.[id]||[]),score].sort((a,b)=>a-b).slice(0,5)};e.flags.cosmetics=[...new Set([...(e.flags.cosmetics||[]),id])];e.achieve('game-'+id,'Challenge complete: '+id);e.save();this.sync();}
  catchFish(){const e=this.E;const names=['Pearl spot','Lake carp','Silver minnow','River barb','Moonfish'];const fish=names[(e.flags.fish||[]).length%names.length];e.flags.fish=[...(e.flags.fish||[]),fish].slice(-50);if(e.flags.fish.length>=5)e.achieve('angler','Caught 5 fish!');e.save();this.sync();return fish;}
  sit(kind){if(kind==='chaya'&&(!this.E.scene.outdoor||Math.hypot(this.E.player.x-CHAYA.x,this.E.player.y-CHAYA.y)>6))return toast('Visit a bench at Chaya Kada first.');this.E.player.moving=false;this.E.player.px=this.E.player.x*32;this.E.player.py=this.E.player.y*32;this.sitting=true;this.seat=0;this.sitKind=kind;guardInput();this.sync();}
  cycleSeat(){this.seat=(this.seat+1)%Math.max(1,this.activeIds.length);this.sync();}
  cancelRace(){if(this.race){this.race=null;this.sync();toast('Time trial ended. Try again at the start marker.');}}
  stand(){this.sitting=false;guardInput();this.sync();}
  startRace(kind){const e=this.E;if(!e.scene.outdoor)return toast('The time trials start outside.');if(kind==='bike'&&!e.flags.bike)return toast('Find the bicycle shed first.');if(kind==='surf'&&!e.flags.board)return toast('Pick up a surfboard from the river rack first.');this.race={kind,index:0,start:e.time,elapsed:0,points:kind==='bike'?[[72,46],[80,46],[90,46],[100,46]]:[[105,30],[105,38],[105,50],[105,58],[105,70]]};if(kind==='bike'&&e.player.mode!=='bike')e.toggleBike();this.sync();toast(kind==='bike'?'Bicycle time trial started!':'River ring race started!');}
  update(dt){
    const e=this.E,s=store.get(),p=e.player;this.season=seasonAt(Date.now(),s.settings.season);this.weather=weatherAt(e.time,s.settings.weather,this.season==='monsoon');
    if(this.intro>0&&!s.modal){if(s.settings.lowGraphics||s.settings.reducedMotion)this.intro=0;else this.intro=Math.max(0,this.intro-dt);}
    this.rain+=(rainAmount(this.weather)-this.rain)*dt*.5;this.wind=Math.sin(e.time*.3)*(.4+this.rain);this.flash=Math.max(0,this.flash-dt*3);
    if(this.weather==='storm'&&e.time-this.lastStorm>23){this.lastStorm=e.time;this.thunderAt=e.time+1.5;if(!s.settings.reducedMotion&&!s.settings.lowGraphics){this.flash=.25;e.shake=.18;}}
    if(this.thunderAt&&e.time>=this.thunderAt){audio.burst(100,.3,1.2,.15,'lowpass',audio.amb);this.thunderAt=0;}
    if(this.rain>.6)this.rainbow=e.time+45;
    const near=e.scene.outdoor&&Math.hypot(p.x-CHAYA.x,p.y-CHAYA.y)<=LIMITS.banterRadius;
    if(!e.scene.outdoor || Math.hypot(p.x-CHAYA.x,p.y-CHAYA.y)>6)e.flags.teaVisitOpen=false;
    const hour=e.clock*24;const quiet=hour>=11&&hour<16||hour>=22||hour<5;const ids=regulars.filter((r,i)=>!quiet||i===0||i===6).map(r=>r.id);
    tickRoutines(e,hour);this.activeIds=e.over.objects.filter(o=>o.regular&&!o.hidden&&Math.hypot(o.x-CHAYA.x,o.y-CHAYA.y)<7).map(o=>o.regular);
    if(this.cupCarrier&&e.time>=this.cupUntil){this.cupCarrier.holdingCup=false;this.cupCarrier=null;this.depositedCups++;}
    if(!this.cupCarrier&&near&&e.time>=this.nextCup){const patrons=e.over.objects.filter(o=>o.regular&&o.regular!=='master'&&!o.hidden);this.serveCup(patrons[Math.floor(e.time/18)%Math.max(1,patrons.length)]);this.nextCup=e.time+18;}
    const bin=e.over.objects.find(o=>o.art==='waste-bin');if(bin)bin.cupCount=this.depositedCups;
    const line=this.banter.update(e.time,near&&!s.dialogue&&!s.modal&&!this.intro,s.settings.chayaTalk,this.weather,this.activeIds,[...e.achievements].slice(-1)[0]||'');
    if(line){const r=regulars.find(r=>r.id===line.regular);const volume=Math.max(0,1-Math.hypot(p.x-r.seat[0],p.y-r.seat[1])/12);if(s.settings.spokenVoice&&volume>.6)audio.speak(line.text,r.pitch,1);else if(!s.settings.spokenVoice)audio.tone(300*r.pitch,.07,'square',.045*volume,audio.voice);if(line.topic==='rumours'&&volume>.35){e.seen.add(line.id);if([...e.seen].filter(k=>k.startsWith('rumour-')).length>=10)e.achieve('eavesdropper','Ten rumours heard - secret tea token found!');}}
    if(near&&Math.floor(e.time)!==this.lastPublish&&Math.floor(e.time)%5===0){audio.burst(700,.6,.4,.015,'bandpass',audio.amb);audio.tone(120,.4,'sine',.01,audio.amb);}
    if(this.sitting){input.held.delete('up');input.held.delete('down');input.held.delete('left');input.held.delete('right');if(input.take('a'))this.cycleSeat();if(input.take('b')||input.take('menu'))this.stand();}
    if(this.race){if(!e.paused())this.race.elapsed+=dt;const target=this.race.points[this.race.index];const correctMode=p.mode===(this.race.kind==='bike'?'bike':'surf');if(e.scene.outdoor&&correctMode&&Math.hypot(p.x-target[0],p.y-target[1])<1.3){this.race.index++;audio.play('collect');if(this.race.index>=this.race.points.length){this.reward(this.race.kind,Math.round(this.race.elapsed*100)/100);this.race=null;}}}
    if(s.settings.pet!=='none'&&petAllowed(e.scene,tileAt(e.scene,p.x,p.y))){
      if(!petAllowed(e.scene,tileAt(e.scene,Math.round(this.pet.x),Math.round(this.pet.y))))this.pet={x:p.x,y:p.y};
      const dx=p.x-this.pet.x,dy=p.y-this.pet.y;this.pet.moving=false;
      if(Math.hypot(dx,dy)>1.5){const x=this.pet.x+dx*Math.min(1,dt*3),y=this.pet.y+dy*Math.min(1,dt*3);if(petAllowed(e.scene,tileAt(e.scene,Math.round(x),Math.round(y)))&&!e.scene.solid.has(`${Math.round(x)},${Math.round(y)}`)){this.pet.x=x;this.pet.y=y;this.pet.moving=true;this.pet.dir=facingToward(dx,dy);}}
    }
    if(Math.floor(e.time)!==this.lastPublish){this.lastPublish=Math.floor(e.time);this.sync();}
    if(e.particles.length>LIMITS.particles)e.particles.splice(0,e.particles.length-LIMITS.particles);
  }
  drawWorld(g,t,visible=[]){
    const e=this.E,p=e.player,s=store.get(),v=e.viewSize(),cx=e.cam.x,cy=e.cam.y;const low=s.settings.lowGraphics,rm=s.settings.reducedMotion;const tm=rm?0:t;
    if(e.scene.outdoor){
      if(this.season==='onam'&&Math.hypot(p.x-58,p.y-48)<20){for(let ring=5;ring>0;ring--){g.strokeStyle=[INK.pink,INK.light,INK.roof,INK.green,INK.paper][ring-1];g.lineWidth=5;g.beginPath();g.arc(58*32,48*32,ring*6,0,7);g.stroke();}for(const b of e.over.objects.filter(o=>o.kind==='building'&&Math.hypot(o.x-p.x,o.y-p.y)<15)){for(let i=0;i<b.w*3;i++){g.fillStyle=i%2?INK.light:INK.pink;g.fillRect(b.x*32+i*10,b.y*32+10+Math.sin(i)*3,3,5);}}}
      if(s.settings.pet!=='none'&&petAllowed(e.scene,tileAt(e.scene,Math.round(this.pet.x),Math.round(this.pet.y))))drawStreetAnimal(g,s.settings.pet,this.pet.x*32,this.pet.y*32,tm,this.pet.moving,this.pet.dir);
      if(!low){
        // Draw foliage tops again after the player; nearby tops fade, trunks stay solid.
        for(const o of visible){if(o.kind!=='tree'||Math.abs(o.x*32-cx-v.w/2)>v.w/2+100||Math.abs(o.y*32-cy-v.h/2)>v.h/2+100)continue;const im=e.livingSprites?.[o.img];if(!im?.width)continue;const w=im.width*o.s,h=im.height*o.s;const under=Math.abs(p.px-o.x*32)<w*.5&&p.py<o.y*32&&p.py>o.y*32-h*.65;g.save();g.globalAlpha=under?.32:1;g.translate(o.x*32+16+Math.sin(tm*1.2+o.x)*.6,o.y*32+30);if(o.flip)g.scale(-1,1);g.drawImage(im,0,0,im.width,im.height*.58,-w/2,-h*.94,w,h*.58);g.restore();}
        // Bounded, deterministic local fauna; no growing entity arrays.
        drawWildlife(g,e,tm); drawWaterDepth(g,e,tm); drawParallax(g,e,tm);
        if(zoneAt(p.x,p.y).id==='forest'){g.fillStyle='rgba(255,235,160,.08)';for(let i=0;i<7;i++){g.beginPath();g.ellipse(cx+(i*113)%v.w,cy+(i*73)%v.h,14,44,.4,0,7);g.fill();}}
        for(const o of visible){if(o.kind!=='npc'||o.hidden||Math.hypot(o.x-p.x,o.y-p.y)>15||this.rain<.2)continue;g.fillStyle=INK.teal;g.beginPath();g.arc(o.x*32+16,o.y*32-27,17,Math.PI,Math.PI*2);g.fill();g.fillStyle=INK.paper;g.fillRect(o.x*32+16,o.y*32-28,1,27);}
        if(this.rain>.1)for(let i=0;i<Math.min(20,weatherBudget(e.particles.length,low));i++){const x=cx+hash(i,7)*v.w,y=cy+hash(7,i)*v.h;g.strokeStyle='rgba(180,225,240,.24)';g.beginPath();g.ellipse(x,y,3+(tm*8+i)%8,2,0,0,7);g.stroke();}
        if(this.rainbow>t&&this.rain<.2&&!e.isNight()){for(let i=0;i<5;i++){g.strokeStyle=[INK.roof,INK.edge,INK.light,INK.green,INK.teal][i];g.lineWidth=3;g.beginPath();g.arc(111*32,34*32,50+i*4,Math.PI,Math.PI*2);g.stroke();}}
      }
      if(this.race){const [x,y]=this.race.points[this.race.index];g.strokeStyle=INK.light;g.lineWidth=3;g.beginPath();g.ellipse(x*32+16,y*32+16,13,20,0,0,7);g.stroke();}
      if(s.settings.pathHints){for(const z of ZONES){const [x,y]=z.entry;if(Math.hypot(x-p.x,y-p.y)<12){g.fillStyle=INK.light;g.fillRect(x*32+12,y*32+12,8,8);}}}
    }
    if(e.scene.underwater&&!low){g.strokeStyle='rgba(180,255,230,.12)';for(let i=0;i<22;i++){const x=cx+(i*97+tm*5)%v.w,y=cy+(i*59)%v.h;g.beginPath();g.ellipse(x,y,20+Math.sin(tm+i)*7,8,0,0,7);g.stroke();}}
    if(!store.get().dialogue&&!store.get().modal&&!store.get().photoMode){
      this.drawBubbles(g);
    }
  }
  drawScreen(g,t){const e=this.E,s=store.get();if(!e.scene.outdoor)return;const low=s.settings.lowGraphics,rm=s.settings.reducedMotion,w=e.canvas.width,h=e.canvas.height;
    if(!low){g.fillStyle=`rgba(30,55,65,${this.rain*.08+(this.weather==='cloudy'?.04:0)})`;g.fillRect(0,0,w,h);if(this.weather==='mist'){g.fillStyle='rgba(220,240,235,.10)';for(let i=0;i<5;i++)g.fillRect(0,(i*89+(rm?0:t*8))%h,w,30);}
      if(this.rain>.05&&!rm){g.strokeStyle='rgba(190,224,240,.4)';g.lineWidth=1;for(let i=0;i<Math.min(Math.floor(this.rain*100),Math.max(0,weatherBudget(e.particles.length,low)-20));i++){const x=(hash(i,11)*w+t*90)%w,y=(hash(11,i)*h+t*600)%h;g.beginPath();g.moveTo(x,y);g.lineTo(x-3,y+11);g.stroke();}}
      if(this.flash&&!rm){g.fillStyle=`rgba(255,255,240,${this.flash})`;g.fillRect(0,0,w,h);}
      const zone=zoneAt(e.player.x,e.player.y).id;g.fillStyle=zone==='mountain'?'rgba(120,170,195,.035)':zone==='ridge'&&e.isNight()?'rgba(190,65,120,.04)':'rgba(250,209,120,.015)';g.fillRect(0,0,w,h);
    }
  }
  drawBubbles(g){
    const e=this.E,z=e.zoom,dpr=Math.min(2,window.devicePixelRatio||1),used=[];
    g.save();g.setTransform(1,0,0,1,0,0);g.font=`${12*dpr}px monospace`;
    for(const b of this.banter.bubbles){const r=e.over.objects.find(o=>o.regular===b.regular);if(!r||r.hidden)continue;
      const lines=(b.text.match(/.{1,24}(?:\s|$)|.{1,24}/g)||[b.text]).slice(0,3);if(b.text.length>72)lines[2]=(lines[2]||'').slice(0,20)+'...';
      const w=178*dpr,h=(lines.length*15+12)*dpr;
      let x=Math.max(4*dpr,Math.min(e.canvas.width-w-4*dpr,(r.x*32-e.cam.x)*z-w/2));
      let y=Math.max(155*dpr,Math.min(e.canvas.height-h-8*dpr,(r.y*32-e.cam.y-48)*z-h));
      for(const box of used)if(x<box.x+w&&x+w>box.x&&y<box.y+box.h&&y+h>box.y)y=box.y+box.h+5*dpr;
      if(y+h>e.canvas.height-12*dpr)continue;used.push({x,y,h});
      g.fillStyle=INK.dark;g.fillRect(x-2*dpr,y-2*dpr,w+4*dpr,h+4*dpr);g.fillStyle=INK.paper;g.fillRect(x,y,w,h);g.fillStyle=INK.dark;lines.forEach((line,i)=>g.fillText(line.trim(),x+5*dpr,y+(15+i*15)*dpr));
    }g.restore();
  }
}
