import { describe, expect, it } from 'vitest';
import { completeMansionStay, mansionGuestActivity, residentBlocksPlayer, type MansionAction } from '@/game/mansionRules';
import { restingMansion } from '@/game/data/portfolio';

describe('shared mansion activities', () => {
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