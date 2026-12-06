// @ts-nocheck
import { INK } from './livingArt';
import { hash } from './art';
export function drawWildlife(g,e,t){
 const p=e.player,zone=e.zone?.id||'', night=e.isNight();
 const origins=zone==='forest'?[[112,42],[115,50],[112,57]]:zone==='lake'?[[77,73],[92,70],[105,74]]:zone==='tea'?[[68,14],[80,20],[53,24]]:[[54,48],[64,43],[68,47]];
 // Twelve ambient creatures maximum; existing birds/farm animals keep the total below 40.
 for(let i=0;i<12;i++){
  const base=origins[i%3],dist=Math.hypot(p.x-base[0],p.y-base[1]);if(dist>22)continue;
  const flee=p.moving&&dist<4?Math.min(30,Math.sin(t*2+i)*30):0;
  const x=base[0]*32+Math.sin(t*.4+i)*18+flee+(i%4)*21,y=base[1]*32+Math.cos(t*.5+i)*10;
  const R=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(x+a,y+b,w,h);};
  if(night){R(-7,-4,5,2,INK.dark);R(3,-4,5,2,INK.dark);R(-4,-2,8,3,INK.dark);R(-1,-5,2,7,INK.dark);}
  else if(zone==='forest'&&i%3===0){R(-5,4,12,7,INK.edge);R(5,0,7,7,INK.edge);R(8,-2,2,4,INK.dark);R(-10,0,6,12,INK.edge);R(9,2,1,1,INK.dark);}
  else if(zone==='lake'&&i%3===0){R(-6,5,12,5,INK.green);R(-4,0,4,7,INK.green);R(2,0,4,7,INK.green);R(-3,1,2,2,INK.paper);R(3,1,2,2,INK.paper);}
  else if(zone==='lake'&&i%3===1){R(-6,3,14,5,INK.water);R(-10,2,4,7,INK.teal);R(4,4,1,1,INK.dark);}
  else if(zone==='tea'&&i%3===0){R(-8,5,20,10,INK.paper);R(8,3,8,10,INK.paper);R(-6,15,3,6,INK.dark);R(7,15,3,6,INK.dark);R(10,0,2,5,INK.edge);R(-2,8,5,5,INK.dark);}
  else {const flap=Math.abs(Math.sin(t*4+i))*4;R(-7,-flap,6,3,i%2?INK.pink:INK.teal);R(2,flap,6,3,i%2?INK.light:INK.water);R(-1,-2,2,7,INK.dark);}
 }
 // Distant elephant silhouettes are intentionally far from all playable paths.
 if(zone==='tea'||zone==='mountain'){for(let i=0;i<2;i++){const x=(89+i*4)*32,y=3*32;g.fillStyle=INK.dark;g.fillRect(x,y,28,15);g.fillRect(x+23,y+5,11,14);g.fillRect(x+31,y+17,3,14);g.fillRect(x+4,y+15,4,11);g.fillRect(x+20,y+15,4,11);}}
 // Kites are decorative, not simulated entities.
 if(!night&&zone==='start'){for(let i=0;i<2;i++){const x=(54+i*8)*32+Math.sin(t*.4+i)*20,y=39*32+Math.cos(t*.3+i)*14;g.strokeStyle=INK.paper;g.beginPath();g.moveTo(x,y);g.lineTo(x-8,y+30);g.stroke();g.fillStyle=INK.pink;g.beginPath();g.moveTo(x,y-8);g.lineTo(x+7,y);g.lineTo(x,y+10);g.lineTo(x-7,y);g.fill();}}
}
export function drawWaterDepth(g,e,t){
 const p=e.player,near=Math.hypot(p.x-90,p.y-80)<25;if(!near)return;
 // Calm-water reflections use only the small, visible set of shore objects.
 const visible=e.over.objects.filter(o=>(o.kind==='tree'||o.kind==='building')&&o.y>=66&&o.y<=73&&Math.abs(o.x-p.x)<13).slice(0,12);
 for(const o of visible){const im=e.livingSprites[o.img];if(!im?.width)continue;g.save();g.globalAlpha=.12;g.translate(o.x*32+16,74*32);g.scale(1,-.32);g.drawImage(im,-im.width*.3,0,im.width*.6,im.height*.6);g.restore();}
 for(let i=0;i<8;i++){const x=(78+i*3)*32,y=(77+(i%3))*32;if(Math.hypot((x/32-90)/18,(y/32-80)/8.5)>=1)continue;g.fillStyle=INK.green;g.beginPath();g.ellipse(x,y,6,3,0,0,7);g.fill();g.fillStyle=INK.light;g.fillRect(x-1,y-2,2,2);}
 if(p.mode==='surf'){g.strokeStyle='rgba(230,250,250,.35)';g.beginPath();g.ellipse(p.px+16,p.py+28,18+Math.sin(t*3)*4,6,0,0,7);g.stroke();}
}
export function drawParallax(g,e,t){
 const v=e.viewSize(),p=e.player;if(p.y>9&&p.x>6&&p.x<114)return;
 for(let i=0;i<5;i++){const x=e.cam.x-100+i*190+(e.cam.x*.06)%90,y=e.cam.y+30+Math.sin(i)*25;g.fillStyle=i%2?'rgba(120,155,165,.12)':'rgba(100,145,140,.15)';g.beginPath();g.moveTo(x,y+70);g.lineTo(x+80,y-30);g.lineTo(x+180,y+70);g.fill();}
}
