// @ts-nocheck
import { sprites } from './sprites';

export function drawStreetAnimal(g, kind, x, y, time, moving = false, dir = 2) {
  const im = sprites[`street_${kind}_${moving ? 'walk' : 'idle'}`];
  if (!im?.width) return;
  const size = im.height, frames = Math.floor(im.width / size);
  const frame = Math.floor(time * (moving ? 9 : 5)) % frames;
  const drawSize = size === 48 ? 42 : 28;
  g.save(); g.translate(x + 16, y + 32); if (dir === 1) g.scale(-1, 1);
  g.drawImage(im, frame * size, 0, size, size, -drawSize / 2, -drawSize, drawSize, drawSize); g.restore();
}