// @ts-nocheck
// Photo resources belong to the current interior/modal, not the eager sprite registry.
const cache = new Map();
const pending = new Map();
let generation = 0;
export function releasePhotos() { generation++; for (const url of cache.values()) URL.revokeObjectURL(url); cache.clear(); pending.clear(); }
export function loadPhoto(src) {
  if (cache.has(src)) return Promise.resolve(cache.get(src));
  if (pending.has(src)) return pending.get(src);
  const epoch = generation;
  const task = (async () => {
    const candidates = /\.jpg$/i.test(src) ? [src.replace(/\.jpg$/i, ".webp"), src] : [src];
    for (const candidate of candidates) {
      try {
        const response = await fetch(candidate.startsWith("/") || candidate.startsWith("https://") ? candidate : "/" + candidate);
        if (!response.ok) continue;
        if (Number(response.headers.get("content-length")) > 12 * 1024 * 1024) continue;
        const blob = await response.blob(); if (blob.size > 12 * 1024 * 1024) continue;
        const image = await createImageBitmap(blob);
        if (epoch !== generation) { image.close(); return null; }
        const scale = Math.min(1, 1280 / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas"); canvas.width = Math.max(1, Math.round(image.width * scale)); canvas.height = Math.max(1, Math.round(image.height * scale));
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height); image.close();
        const resized = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.85));
        if (!resized || epoch !== generation) return null;
        const url = URL.createObjectURL(resized); cache.set(src, url); return url;
      } catch { /* Draw the placeholder for missing/unsupported media. */ }
    }
    return null;
  })();
  pending.set(src, task); return task;
}