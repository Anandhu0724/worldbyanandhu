import { describe, expect, it } from 'vitest';
import { busPosition, BUS_STOPS, canBoardBus } from '@/game/townTraffic';
import { roamingAllowed } from '@/game/worldRules';

describe('main-town bus', () => {
  it.each(['friends', 'start', 'colony'])('visits and pauses in %s', town => {
    const stop = BUS_STOPS.find(s => s.town === town);
    expect(stop).toBeDefined();
    const positions = Array.from({length: 760}, (_, i) => busPosition(i / 10));
    expect(positions.some(p => p.x === stop?.x && p.stopped)).toBe(true);
    expect(positions.some(p => p.x === stop?.x && p.stopped && p.dir === 1)).toBe(true);
  });
  it('loops continuously and stays on the two-lane main road', () => {
    expect(busPosition(76)).toEqual(busPosition(0));
    for(let i=0;i<760;i++) {
      const p=busPosition(i/10), next=busPosition((i+1)/10);
      expect(p.x).toBeGreaterThanOrEqual(20); expect(p.x).toBeLessThanOrEqual(98);
      expect(p.y).toBe(47); expect(Math.abs(next.x-p.x)).toBeLessThanOrEqual(.301);
    }
  });
  it('allows boarding only while the bus is stopped nearby', () => {
    expect(canBoardBus({ x: 46, y: 47, stopped: true }, 47, 47)).toBe(true);
    expect(canBoardBus({ x: 46, y: 47, stopped: false }, 47, 47)).toBe(false);
    expect(canBoardBus({ x: 46, y: 47, stopped: true }, 51, 47)).toBe(false);
  });
});

describe('village roaming', () => {
  const resident = {roamBounds: [9,61,37,26]};
  it('allows wandering across the village but not out through its gates', () => {
    expect(roamingAllowed(resident,44,68)).toBe(true);
    expect(roamingAllowed(resident,10,85)).toBe(true);
    expect(roamingAllowed(resident,46,68)).toBe(false);
    expect(roamingAllowed(resident,22,60)).toBe(false);
  });
});