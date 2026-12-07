import { describe, expect, it } from 'vitest';
import { T } from '@/game/art';
import { facingToward, petAllowed, diveAllowed, objectVisible } from '@/game/worldRules';
import { animalAngle } from '@/game/streetAnimals';

describe('world access rules', () => {
  it('faces companion movement in all four world directions', () => {
    expect(facingToward(0, 1)).toBe(0);
    expect(facingToward(-1, 0)).toBe(1);
    expect(facingToward(1, 0)).toBe(2);
    expect(facingToward(0, -1)).toBe(3);
  });
  it('uses upright top-down rotations for the four pet directions', () => {
    expect(animalAngle(0)).toBe(0);
    expect(animalAngle(1)).toBe(Math.PI / 2);
    expect(animalAngle(2)).toBe(-Math.PI / 2);
    expect(animalAngle(3)).toBe(Math.PI);
  });
  it('keeps pets out of water', () => {
    for (const tile of [T.WATER,T.DEEP,T.RIVER]) expect(petAllowed({outdoor:true},tile)).toBe(false);
    expect(petAllowed({outdoor:true},T.GRASS)).toBe(true);
  });
  it('keeps pets outside homes and underwater', () => {
    expect(petAllowed({indoor:true},T.FLOOR)).toBe(false);
    expect(petAllowed({underwater:true},T.UWSAND)).toBe(false);
  });
  it('allows diving at the lake dock and lake water, not dry inland ground', () => {
    expect(diveAllowed({outdoor:true},82,77,T.DOCK)).toBe(true);
    expect(diveAllowed({outdoor:true},90,80,T.DEEP)).toBe(true);
    expect(diveAllowed({outdoor:true},57,45,T.PATH)).toBe(false);
    expect(diveAllowed({underwater:true},20,3,T.UWSAND)).toBe(false);
  });
  it('retains a house whose roof anchor is above the viewport but body is visible', () => {
    const house={kind:'building',x:10,y:10,s:1.5};
    expect(objectVisible(house,{x:300,y:390,w:500,h:350},{})).toBe(true);
    expect(objectVisible(house,{x:1000,y:390,w:500,h:350},{})).toBe(false);
  });
  it('keeps the full waterfall visible when only its upper curtain intersects the view', () => {
    const fall={kind:'prop',prop:'waterfall',x:107,y:37,w:8};
    expect(objectVisible(fall,{x:107*32,y:37*32-180,w:180,h:48},{})).toBe(true);
    expect(objectVisible(fall,{x:120*32,y:37*32-180,w:80,h:48},{})).toBe(false);
  });
});