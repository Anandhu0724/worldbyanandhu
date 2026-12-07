// @ts-nocheck
export function animalAngle(dir) {
  return [0, Math.PI / 2, -Math.PI / 2, Math.PI][dir] ?? 0;
}

export function drawStreetAnimal(g, kind, x, y, time, moving = false, dir = 2) {
  const palettes={
    dog:{body:'#9c6845',light:'#c48a5d',dark:'#53382b',face:'#d7aa7b',nose:'#221b18'},
    cat:{body:'#87919a',light:'#c2c8c8',dark:'#4b525b',face:'#d5b6a2',nose:'#d47c83'},
    bird:{body:'#4b8c91',light:'#8bc4b2',dark:'#315768',face:'#e8c85b',nose:'#edac3d'},
    rat:{body:'#85817c',light:'#c4b8aa',dark:'#49464a',face:'#d8878a',nose:'#bb606c'},
  };
  const p=palettes[kind]||palettes.dog,step=moving?Math.sin(time*12)*2:0;
  g.save();g.translate(x+16,y+17);g.rotate(animalAngle(dir));
  g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(0,5,10,5,0,0,Math.PI*2);g.fill();
  if(kind==='bird'){
    g.fillStyle=p.dark;g.fillRect(-2,-8,4,8);g.fillStyle=p.body;g.beginPath();g.ellipse(0,0,7,9,0,0,Math.PI*2);g.fill();
    g.fillStyle=p.light;g.beginPath();g.ellipse(0,2,4,5,0,0,Math.PI*2);g.fill();
    g.fillStyle=p.nose;g.beginPath();g.moveTo(-2,6);g.lineTo(2,6);g.lineTo(0,11);g.closePath();g.fill();
    g.fillStyle='#17242a';g.fillRect(-3,-2,2,2);g.fillRect(1,-2,2,2);
  }else{
    g.strokeStyle=kind==='rat'?p.face:p.dark;g.lineWidth=2;g.beginPath();g.moveTo(0,-6);g.quadraticCurveTo(kind==='cat'?8:4,-12,kind==='cat'?7:-1,-14);g.stroke();
    g.fillStyle=p.dark;g.fillRect(-7,-3+step,3,7);g.fillRect(4,-3-step,3,7);g.fillRect(-6,4-step,3,7);g.fillRect(3,4+step,3,7);
    g.fillStyle=p.body;g.beginPath();g.ellipse(0,0,6,10,0,0,Math.PI*2);g.fill();
    g.fillStyle=p.light;g.beginPath();g.ellipse(0,1,3,7,0,0,Math.PI*2);g.fill();
    g.fillStyle=p.dark;g.beginPath();g.ellipse(0,7,6,5,0,0,Math.PI*2);g.fill();
    g.fillStyle=p.face;g.beginPath();g.ellipse(0,8,4,3,0,0,Math.PI*2);g.fill();
    if(kind==='cat'){
      g.fillStyle=p.dark;g.beginPath();g.moveTo(-5,5);g.lineTo(-6,-2);g.lineTo(-1,2);g.closePath();g.fill();g.beginPath();g.moveTo(5,5);g.lineTo(6,-2);g.lineTo(1,2);g.closePath();g.fill();
    }else{
      g.fillStyle=p.dark;g.beginPath();g.ellipse(-5,6,3,4,-.4,0,Math.PI*2);g.fill();g.beginPath();g.ellipse(5,6,3,4,.4,0,Math.PI*2);g.fill();
    }
    g.fillStyle='#fff4dc';g.fillRect(-3,6,2,2);g.fillRect(2,6,2,2);g.fillStyle='#1d1b1a';g.fillRect(-2,7,1,1);g.fillRect(2,7,1,1);g.fillStyle=p.nose;g.fillRect(-1,10,2,2);
  }
  g.restore();
}