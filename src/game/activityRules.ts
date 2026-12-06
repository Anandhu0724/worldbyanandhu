export function decodeCaesar(value: string, shift=3) {
 return value.replace(/[A-Z]/g,c=>String.fromCharCode(65+(c.charCodeAt(0)-65-shift+26)%26));
}
export function fishingHit(phase: number) { return phase >= .4 && phase <= .6; }
export function moveStone(board: { player: number[]; block: number[] }, dx: number, dy: number) {
 const x=board.player[0],y=board.player[1],bx=board.block[0],by=board.block[1];
 if(x===undefined||y===undefined||bx===undefined||by===undefined)return board;
 const n=[x+dx,y+dy];if((n[0]??0)<1||(n[0]??0)>5||(n[1]??0)<1||(n[1]??0)>3)return board;
 let block=board.block;if(n[0]===bx&&n[1]===by){block=[bx+dx,by+dy];if((block[0]??0)<1||(block[0]??0)>5||(block[1]??0)<1||(block[1]??0)>3)return board;}
 return {player:n,block};
}
export function stoneSolved(board: { block: number[] }) { return board.block[0]===5&&board.block[1]===2; }
