import { describe, expect, it } from 'vitest';
import { decodeCaesar, fishingHit, moveStone, stoneSolved } from '@/game/activityRules';
import { drawLiving } from '@/game/livingArt';

describe('original village challenges',()=>{
 it('decodes the tea terminal with a three-letter shift',()=>{expect(decodeCaesar('FKDBD')).toBe('CHAYA');});
 it('catches fish only in the marked 40–60 percent timing zone',()=>{expect(fishingHit(.4)).toBe(true);expect(fishingHit(.6)).toBe(true);expect(fishingHit(.39)).toBe(false);expect(fishingHit(.61)).toBe(false);});
 it('requires the stone to reach the goal and prevents pushing into walls',()=>{
  const start={player:[2,2],block:[3,2]};expect(stoneSolved(start)).toBe(false);
  const once=moveStone(start,1,0);expect(once.block).toEqual([4,2]);expect(stoneSolved(once)).toBe(false);
  const solved=moveStone(once,1,0);expect(stoneSolved(solved)).toBe(true);expect(moveStone(solved,1,0)).toEqual(solved);
 });
 it('uses valid canvas drawing calls for every new landmark',()=>{
  const g=new Proxy({}, {get:(_,key)=>key==='ellipse'? (...args: unknown[])=>{if(args.length<7)throw Error('Invalid canvas ellipse');}:()=>{},set:()=>true});
  for(const art of ['tea','bench','swing','hammock','busstop','library','church','temple','shed','market','rubber','jackfruit','areca','boat','dam','ruin','cave','flower','fruit'])expect(()=>drawLiving(g,{kind:'living',x:4,y:5,art,w:2,cat:true},12,1,1)).not.toThrow();
 });
});
