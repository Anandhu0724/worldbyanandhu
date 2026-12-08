// @ts-nocheck
// All new scenery is original canvas pixel art, with a shared drawing palette.
import { sprites } from './sprites';
export const INK = { dark:'#25352e', wood:'#79492d', roof:'#b9543f', edge:'#eaa16b', paper:'#fff1cb', teal:'#238b8c', light:'#ffe5a0', green:'#4c9a5c', pink:'#ec83a4', water:'#90d7e5' };
export function drawLiving(g, o, t, night, rain = 0, low = false) {
  const x=o.x*32,y=o.y*32, R=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(x+a,y+b,w,h);};
  if(o.kind !== 'living') return false;
  g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(x+(o.w||1)*16,y+30,(o.w||1)*17,6,0,0,7);g.fill();
  if(o.art==='tea') {
    const chayaImg = sprites.chayakada;
    if (chayaImg && chayaImg.complete && chayaImg.naturalWidth > 0) {
      g.drawImage(chayaImg, x - 4, y - 96, 168, 126);
      if(!low)for(let i=0;i<4;i++){g.fillStyle=`rgba(255,255,255,${.4-i*.06})`;g.fillRect(x+103+Math.sin(t+i)*4,y-30-((t*14+i*8)%30),3,5);}
      if(night){g.fillStyle='rgba(255,216,135,.20)';g.fillRect(x+4,y-45,152,65);}
      if(rain&&!low)for(let i=0;i<6;i++)R(i*28,-48+((t*50+i*7)%24),1,4,INK.water);
    } else {
      R(-4,-66,168,16,INK.roof);R(6,-78,148,12,INK.roof);for(let i=0;i<13;i++)R(i*13,-66,2,16,INK.edge);
      R(0,-50,160,70,INK.wood);R(8,-44,144,42,INK.dark);R(4,0,152,22,INK.wood);R(0,-2,160,5,INK.edge);
      R(8,-42,50,13,INK.paper);g.fillStyle=INK.dark;g.font='bold 6px monospace';g.fillText("ANANDHU'S",x+10,y-36);g.fillText('CHAYA KADA',x+10,y-30);
      for(let i=0;i<4;i++){R(12+i*17,-15,12,14,INK.paper);R(13+i*17,-10,10,7,INK.edge);R(12+i*17,-17,12,3,INK.teal);}
      R(95,-24,22,22,INK.teal);R(99,-30,14,7,INK.paper);R(116,-18,7,3,INK.paper);R(135,-22,8,16,INK.paper);
      R(132,-42,18,12,INK.paper);R(133,-40,16,3,INK.roof);R(76,-42,14,10,INK.teal);R(77,-40,8,4,INK.dark);
      g.strokeStyle=INK.paper;g.beginPath();g.arc(x+104,y-40,6,0,7);g.stroke();g.beginPath();g.moveTo(x+104,y-40);g.lineTo(x+107,y-44);g.stroke();
      const a=t*3;g.strokeStyle=INK.paper;g.lineWidth=2;g.beginPath();g.moveTo(x+75-Math.cos(a)*12,y-52);g.lineTo(x+75+Math.cos(a)*12,y-52);g.stroke();
      if(!low)for(let i=0;i<4;i++){g.fillStyle=`rgba(255,255,255,${.4-i*.06})`;g.fillRect(x+103+Math.sin(t+i)*4,y-30-((t*14+i*8)%30),3,5);}
      g.strokeStyle=INK.edge;g.lineWidth=2;g.beginPath();g.moveTo(x+86,y-24-Math.sin(t*2)*5);g.quadraticCurveTo(x+96,y-15,x+91,y-2);g.stroke();
      R(79,-29,6,7,INK.paper);R(89,-3,6,6,INK.paper);
      const fly=t*4;R(30+Math.sin(fly)*7,-20+Math.cos(fly)*4,2,1,INK.dark);
      if(night){g.fillStyle='rgba(255,216,135,.24)';g.fillRect(x+4,y-45,152,65);}R(74,-45,5,6,night?INK.light:INK.paper);
      if(rain&&!low)for(let i=0;i<6;i++)R(i*28,-48+((t*50+i*7)%24),1,4,INK.water);
    }
  } else if(o.art==='autumn-tree') {
    const treeImg = sprites.animated_autumn_tree;
    if (treeImg && treeImg.complete && treeImg.naturalWidth > 0) {
      const frame = low ? 0 : Math.floor(t * 6 + o.x + o.y) % 16;
      g.drawImage(treeImg, frame * 64, 0, 64, 64, x - 16, y - 40, 64, 64);
    } else {
      R(14,-34,5,66,INK.wood);g.fillStyle=INK.edge;g.beginPath();g.ellipse(x+16,y-30,26,20,0,0,7);g.fill();
    }
  } else if(o.art==='beach-bar') {
    const beachImg = sprites.beach_assets;
    if (beachImg && beachImg.complete && beachImg.naturalWidth > 0) {
      // Draw beach bar hut from beach_expansion_v1.1 assets.png (top-left bar/hut region)
      g.drawImage(beachImg, 0, 0, 96, 80, x - 4, y - 54, 104, 84);
      if (night) { g.fillStyle = 'rgba(255,216,135,.22)'; g.fillRect(x + 6, y - 24, 84, 46); }
    } else {
      R(0,-40,96,65,INK.paper);R(-6,-50,108,14,INK.roof);R(38,0,20,28,INK.wood);
    }
    g.fillStyle = INK.paper; g.font = 'bold 7px monospace'; g.fillText('LAKE BAR', x + 22, y - 42);
  } else if(o.art==='beach-umbrella') {
    const beachImg = sprites.beach_assets;
    if (beachImg && beachImg.complete && beachImg.naturalWidth > 0) {
      g.drawImage(beachImg, 128, 0, 48, 48, x - 8, y - 24, 48, 48);
    } else {
      R(14,-10,3,38,INK.wood);g.fillStyle=INK.roof;g.beginPath();g.ellipse(x+16,y-12,20,10,0,0,7);g.fill();
    }
  } else if(o.art==='bench'||o.art==='swing'||o.art==='hammock') {
    R(0,10,56,6,INK.edge);R(2,22,52,6,INK.wood);R(5,28,4,6,INK.dark);R(48,28,4,6,INK.dark);
    if(o.art!=='bench'){R(2,-34,3,62,INK.wood);R(51,-34,3,62,INK.wood);R(2,-34,52,4,INK.wood);R(13,-30,1,52,INK.paper);R(42,-30,1,52,INK.paper);}
    if(o.cat){R(23,29,16,6,INK.dark);R(34,26,6,5,INK.dark);R(35,24,2,3,INK.dark);R(39,24,2,3,INK.dark);}
  } else if(o.art==='busstop'){R(3,-40,3,72,INK.wood);R(0,-40,32,20,INK.teal);g.fillStyle=INK.paper;g.font='8px monospace';g.fillText('BUS',x+4,y-27);}
  else if(o.art==='library'||o.art==='church'||o.art==='temple'||o.art==='shed') {
    R(0,-40,96,65,INK.paper);R(-6,-50,108,14,INK.roof);R(4,-63,88,14,INK.roof);R(38,0,20,28,INK.wood);
    R(10,-20,18,18,INK.teal);R(68,-20,18,18,INK.teal);R(10,-20,18,2,INK.wood);R(68,-20,18,2,INK.wood);
    if(o.art==='church'){R(45,-80,5,20,INK.paper);R(38,-75,19,4,INK.paper);}if(o.art==='temple'){R(30,-76,36,13,INK.edge);R(44,-87,8,11,INK.roof);}
    g.fillStyle=INK.dark;g.font='bold 7px monospace';g.fillText(o.label||o.art,x+8,y-29);
  } else if(o.art==='market'){R(0,-24,64,12,INK.roof);R(2,-12,3,40,INK.wood);R(59,-12,3,40,INK.wood);R(0,10,64,19,INK.wood);for(let i=0;i<8;i++)R(6+i*6,3+(i%2)*2,5,7,i%2?INK.edge:INK.green);}
  else if(o.art==='waste-bin'){R(5,-16,24,44,'#52656a');R(3,-19,28,5,'#25352e');R(8,-11,18,3,'#a6c5bd');R(8,0,3,18,'#364c50');R(16,0,3,18,'#364c50');R(23,0,3,18,'#364c50');if(o.cupCount){R(12,-5,10,7,INK.paper);R(14,-7,6,2,INK.edge);g.fillStyle=INK.paper;g.font='bold 7px monospace';g.fillText(String(Math.min(o.cupCount,99)),x+12,y-22);}}
  else if(o.art==='rubber'||o.art==='jackfruit'||o.art==='areca'){R(14,-34,5,66,INK.wood);R(9,10,12,5,INK.dark);g.fillStyle=INK.green;g.beginPath();g.ellipse(x+16,y-30,o.art==='areca'?20:30,20,0,0,7);g.fill();if(o.art==='jackfruit'){R(21,-10,8,14,INK.edge);}}
  else if(o.art==='boat'){R(0,16,80,12,INK.wood);R(5,28,70,3,INK.dark);R(12,-12,58,26,INK.paper);R(5,-20,72,10,INK.roof);R(20,-4,12,10,INK.teal);R(44,-4,16,10,INK.teal);}
  else if(o.art==='dam'){R(0,-34,128,65,INK.dark);for(let i=0;i<4;i++){R(i*32,-30,26,56,INK.paper);R(i*32+8,-20,10,40,INK.water);}R(-4,-40,136,6,INK.wood);}
  else if(o.art==='ruin'||o.art==='cave'){R(0,-26,64,54,INK.dark);R(4,-30,56,6,INK.paper);R(20,-10,24,38,'#101c22');R(6,-20,8,48,INK.wood);R(50,-20,8,48,INK.wood);}
  else if(o.art==='flower'||o.art==='fruit'){R(14,16,3,16,INK.green);R(8,9,18,10,o.art==='flower'?INK.pink:INK.edge);R(14,6,6,16,INK.light);}
  else {R(3,4,26,24,INK.teal);R(5,6,22,14,INK.dark);g.fillStyle=INK.light;g.font='8px monospace';g.fillText(o.symbol||'?',x+12,y+18);}
  return true;
}
