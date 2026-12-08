// @ts-nocheck
import { T } from './art';
import { regulars } from './banter';
export const CHAYA = { x: 55, y: 52 };
export function installLandmarks(s, E, addObj, lookFor) {
  const place=(x,y,art,opts={})=>{
    const w=opts.w||1, solid=opts.solid===false?[]:Array.from({length:w},(_,i)=>[x+i,y]);
    for(let j=y-2;j<=y+2;j++)for(let i=x-1;i<=x+w;i++)if(i>=0&&j>=0&&i<s.w&&j<s.h){s.reserved[j*s.w+i]=1;const old=s.solid.get(`${i},${j}`);if(old?.kind==='tree'||old?.kind==='sprite'){s.solid.delete(`${i},${j}`);s.objects=s.objects.filter(o=>o!==old);}}
    return addObj(s,{kind:'living',art,x,y,w,solidTiles:solid,interTiles:[[x,y]],...opts});
  };
  place(53,50,'tea',{w:5,interTiles:[[57,50],[58,50]],interact:()=>E.modal('chaya'),label:"Anandhu's Chaya Kada"});
  place(53,54,'bench',{w:2,cat:true,interact:()=>E.living?.sit('chaya')});
  place(57,54,'bench',{w:2,interact:()=>E.living?.sit('chaya')});
  regulars.forEach((r,i)=>addObj(s,{kind:'npc',x:r.seat[0],y:r.seat[1],fx:r.seat[0],fy:r.seat[1],hx:r.seat[0],hy:r.seat[1],dir:i===0?3:i%3===0?1:i%3===1?2:0,frame:0,look:lookFor(i),voice:{pitch:r.pitch,rate:1},name:r.name,roam:0,regular:r.id,solidTiles:[],talk:()=>E.modal('chaya-talk',r)}));
  place(62,54,'waste-bin',{solid:false});
  place(60,50,'newspaper',{solid:false,interact:()=>E.modal('newspaper'),symbol:'N'});
  place(61,50,'radio',{solid:false,interact:()=>E.modal('radio'),symbol:'R'});
  place(60,48,'tip',{solid:false,interact:()=>E.modal('tea-note'),symbol:'+'});
  place(68,44,'pet',{solid:false,interact:()=>E.modal('adopt'),symbol:'P'});
  place(64,42,'terminal',{solid:false,interact:()=>E.modal('activity',{kind:'typing'}),symbol:'T'});
  place(79,44,'terminal',{solid:false,interact:()=>E.modal('activity',{kind:'match'}),symbol:'M'});
  place(43,14,'terminal',{solid:false,interact:()=>E.modal('activity',{kind:'ctf'}),symbol:'?'});
  place(82,77,'fishing',{solid:false,interact:()=>E.modal('activity',{kind:'fishing'}),symbol:'F'});
  place(69,46,'race',{solid:false,interact:()=>E.living?.startRace('bike'),symbol:'>'});
  place(103,27,'race',{solid:false,interact:()=>E.living?.startRace('surf'),symbol:'>'});
  place(109,32,'cave',{kind:'sprite',img:'rock_big2',s:1.1,w:2,interact:()=>E.enterInterior('cave'),label:'Waterfall cave'});
  place(24,22,'ruin',{kind:'sprite',img:'stairs',s:1.2,w:2,interact:()=>E.enterInterior('ruin'),label:'Old ruin'});
  place(40,23,'dam',{w:4,solid:false,interact:()=>E.say({speaker:'Dam viewpoint',pages:['Rain gathered in the hills feeds rivers and reservoirs.', 'Elam Sahayi is Anandhu\'s AI-vision-assisted cardamom rover concept.']})});
  place(42,22,'telescope',{solid:false,interact:()=>E.modal('stack'),symbol:'O'});
  place(70,42,'market',{w:2,solid:false,interact:()=>E.modal('collection'),label:'Spice stall'});
  place(87,75,'boat',{w:3,solid:false});
  place(79,73,'beach-bar',{w:3,interTiles:[[80,74]],interact:()=>E.say({speaker:'Lake Beach Bar',pages:['Welcome to the Vembanad Lake Beach Bar! Fresh tender coconut, lime soda, and sunset views.','Grab a seat by the shore or cast a fishing line at the pier!']}),label:'Lake Beach Bar'});
  for(const [x,y] of [[84,74],[77,75]])place(x,y,'beach-umbrella',{solid:false});
  for(const [x,y] of [[49,49],[64,51],[74,41],[95,32],[106,40]])place(x,y,'autumn-tree',{solid:true});
  place(76,25,'shed',{w:3,interact:()=>E.modal('projects'),label:'CARDAMOM'});
  for(const [x,y,art] of [[52,8,'rubber'],[83,8,'jackfruit'],[77,71,'areca'],[79,26,'rubber']])place(x,y,art,{solid:false});
  for(const [x,y,id,art] of [[52,52,'hibiscus','flower'],[83,7,'jackfruit','fruit'],[39,83,'cardamom','fruit'],[18,22,'clover','flower']])place(x,y,art,{solid:false,collectId:id,interact:()=>E.living?.pick(id)});
  for(const [x,y,art] of [[40,79,'swing'],[17,23,'hammock'],[37,15,'bench']])place(x,y,art,{w:2,solid:false,interact:()=>E.living?.sit(art)});
  for(const o of s.objects)if(o.kind==='prop'&&o.prop==='bench'&&!o.interact){o.interact=()=>E.living?.sit('bench');o.interTiles=[[o.x,o.y]];s.inter.set(`${o.x},${o.y}`,o);}
}
