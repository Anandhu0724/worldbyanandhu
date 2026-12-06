import { describe, expect, it } from 'vitest';
import { completeMansionStay, mansionGuestActivity, mansionPrivateRoom, mansionSpots, residentBlocksPlayer, type MansionAction } from '@/game/mansionRules';
import { buildInterior, tileAt, WALK } from '@/game/world';
import { routeFor } from '@/game/routines';
import { T } from '@/game/art';
import { restingMansion } from '@/game/data/portfolio';

describe('shared mansion activities', () => {
  it('keeps the lounge, guest beds and dining shared, not private', () => {
    for (const action of ['rest','sleep','eat'] as const) expect(mansionPrivateRoom(...mansionSpots[action])).toBeNull();
    const scene = buildInterior({},'mansion',undefined);
    for (const [x,y] of [[8,4],[8,10],[12,4],[5,7]]) expect(WALK.has(tileAt(scene,x,y))).toBe(true);
  });
  it('provides separate enclosed toilet and shower rooms inside the mansion', () => {
    expect(mansionPrivateRoom(14,10)).toBe('toilet');
    expect(mansionPrivateRoom(18,10)).toBe('shower');
    const scene = buildInterior({},'mansion',undefined);
    for (let y=8;y<=12;y++) expect(tileAt(scene,16,y)).toBe(T.WALL);
    for (const x of [14,18]) expect(tileAt(scene,x,12)).toBe(T.FLOOR);
  });
  it.each<MansionAction>(['rest','sleep','eat','toilet','shower'])('has a walkable route from the entrance to the actual %s facility', action => {
    const scene = buildInterior({},'mansion',undefined);
    const path = routeFor(scene,[10,13],mansionSpots[action]);
    expect(path.length).toBeGreaterThan(0);
    expect(path.at(-1)).toEqual(mansionSpots[action]);
  });
  it('keeps shared mansion guests from blocking doors and hallways', () => {
    expect(residentBlocksPlayer({kind:'npc',mansionGuest:0})).toBe(false);
    expect(residentBlocksPlayer({kind:'npc'})).toBe(true);
  });
  it.each<MansionAction>(['rest','sleep','eat','toilet','shower'])('allows a visitor to complete %s and records the stay', action => {
    const duration = restingMansion.activities[action].seconds * 1000;
    expect(completeMansionStay('in-mansion',action,1000,1000+duration-1)).toBeNull();
    expect(completeMansionStay('in-mansion',action,1000,1000+duration,{[action]:2})).toEqual({[action]:3});
  });
  it('does not record a mansion activity completed elsewhere', () => {
    expect(completeMansionStay('overworld','sleep',0,100000)).toBeNull();
  });
  it('gives every guest rest, meals, sleep, toilet and shower time', () => {
    for(let guest=0;guest<4;guest++) {
      const activities=Array.from({length:5},(_,phase)=>mansionGuestActivity(phase*24,guest).action);
      expect(new Set(activities)).toEqual(new Set(['rest','eat','sleep','toilet','shower']));
    }
  });
});