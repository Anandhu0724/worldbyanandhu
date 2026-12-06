// @ts-nocheck
// One decorative vehicle follows the existing main road; it never owns collision tiles.
export const BUS_STOPS = [{ x: 30, town: 'campus' }, { x: 60, town: 'start' }, { x: 85, town: 'colony' }];
export function busPosition(seconds) {
  const points = [20, 30, 60, 85, 98, 85, 60, 30, 20];
  const speed = 3, pause = 4;
  const duration = 156 / speed + 6 * pause;
  let time = ((seconds % duration) + duration) % duration;
  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1], to = points[i];
    if (from === undefined || to === undefined) continue;
    const travel = Math.abs(to - from) / speed;
    const dir = to > from ? 2 : 1;
    if (time < travel) return { x: from + (to - from) * time / travel, y: dir === 2 ? 47 : 46, dir, stopped: false };
    time -= travel;
    if (BUS_STOPS.some(stop => stop.x === to)) {
      if (time < pause) return { x: to, y: dir === 2 ? 47 : 46, dir, stopped: true };
      time -= pause;
    }
  }
  return { x: 20, y: 46, dir: 1, stopped: false };
}