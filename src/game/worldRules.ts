// @ts-nocheck
import { T } from './art';

export function petAllowed(scene, tile) {
  return !!scene.outdoor && [T.GRASS, T.PATH, T.ROAD, T.SAND, T.ROCK, T.FLOWER, T.DARK, T.SNOW, T.DOCK, T.BRIDGE].includes(tile);
}

export function facingToward(dx, dy) {
  return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);
}

export function diveAllowed(scene, x, y, tile) {
  return !!scene.outdoor && (Math.hypot(x - 82, y - 78) <= 3 || [T.WATER, T.DEEP].includes(tile));
}

export function roamingAllowed(o, x, y) {
  if (o.roamBounds) { const [left, top, width, height] = o.roamBounds; return x >= left && y >= top && x < left + width && y < top + height; }
  const radius = o.roam ?? 3;
  return Math.abs(x - o.hx) <= radius && Math.abs(y - o.hy) <= radius;
}

// Bounds must match the complete drawing, not just its anchor tile.
export function objectVisible(o, view, images) {
  const x = o.x * 32, y = o.y * 32, im = images[o.img];
  let left = x - 96, top = y - 128, right = x + (o.w || 1) * 32 + 96, bottom = y + 64;
  if(o.kind==='prop'&&o.prop==='waterfall'){left=x;top=y-184;right=x+(o.w||8)*32;bottom=y+8;}
  else if (o.kind === 'building') { left = x - 16; top = y - 16; right = x + (o.drawWidth || 146) * o.s + 16; bottom = y + (o.drawHeight || 127) * o.s + 20; }
  else if (im?.width) { const w = im.width * (o.s || 1), h = im.height * (o.s || 1); left = o.floor ? x : x + 16 - w / 2; top = o.floor ? y : y + 30 - h; right = left + w; bottom = top + h + 8; }
  return right >= view.x && left <= view.x + view.w && bottom >= view.y && top <= view.y + view.h;
}