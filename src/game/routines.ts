// @ts-nocheck
import { tileAt, WALK } from './world';
const DIRS=[[0,1],[-1,0],[1,0],[0,-1]];
export function routeFor(s,from,to){
 const queue=[from],prev=new Map([[from.join(','),null]]);let end=null;
 for(let i=0;i<queue.length;i++){const [x,y]=queue[i];if(x===to[0]&&y===to[1]){end=[x,y];break;}
  for(const [dx,dy]of DIRS){const a=x+dx,b=y+dy,key=[a,b].join(',');if(prev.has(key)||!WALK.has(tileAt(s,a,b))||s.solid.has(key))continue;prev.set(key,[x,y]);queue.push([a,b]);}
 }
 if(!end)return [];const path=[];while(end&&prev.get(end.join(','))){path.unshift(end);end=prev.get(end.join(','));}return path;
}
export function tickRoutines(e,hour){
 const phase=hour<5||hour>=22?'home':hour>=11&&hour<16?'work':'tea';const s=e.over;const actors=e.teaActors||(e.teaActors=s.objects.filter(q=>q.regular));
 for(const [i,o] of actors.entries()){const fixed=i===0||i===6;
  const target=phase==='tea'||fixed?[o.hx,o.hy]:phase==='work'?[[66,45],[64,44],[60,41],[59,45],[61,44],[62,44],[60,43],[67,45]][i]:[57+(i%3),44];
  if(o.routinePhase!==phase){o.routinePhase=phase;o.hidden=false;o.route=routeFor(s,[o.x,o.y],target);}
  if(o.moving)continue;
  if(!o.route?.length){o.hidden=phase!=='tea'&&!fixed;continue;}o.hidden=false;
  if(e.scene!==s||Math.hypot(o.x-e.player.x,o.y-e.player.y)>25){const next=o.route.shift();if(next){o.x=next[0];o.y=next[1];o.fx=o.x;o.fy=o.y;}continue;}
  const next=o.route[0];if(e.player.x===next[0]&&e.player.y===next[1]||s.objects.some(q=>q!==o&&q.kind==='npc'&&!q.hidden&&q.x===next[0]&&q.y===next[1]))continue;
  o.route.shift();o.dir=next[1]>o.y?0:next[0]<o.x?1:next[0]>o.x?2:3;o.fx=o.x;o.fy=o.y;o.x=next[0];o.y=next[1];o.t=0;o.moving=true;
 }
}
