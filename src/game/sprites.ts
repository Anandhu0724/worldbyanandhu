// @ts-nocheck
// Sprite registry. Every image is addressed by a short key; swap art by replacing the pointer files.
const pointers = import.meta.glob("./assets/*.png.asset.json", { eager: true, import: "default" }) as Record<string, { url: string }>;
export const spriteUrls: Record<string, string> = {};
for (const [path, p] of Object.entries(pointers)) {
  const key = path.replace("./assets/", "").replace(".png.asset.json", "");
  spriteUrls[key] = p.url;
}
export const sprites: Record<string, HTMLImageElement> = {};
export function portraitUrl(key?: string) { return key ? key.startsWith("/") || key.startsWith("https://") ? key : spriteUrls[key] ?? "" : ""; }

export function loadSprites(onProgress: (p: number) => void): Promise<void> {
  const keys = Object.keys(spriteUrls).filter((k) => !k.startsWith("av_") && k !== "social-preview");
  let done = 0;
  return Promise.all(keys.map((k) => new Promise<void>((res) => {
    const img = new Image();
    img.onload = img.onerror = () => { done++; onProgress(done / keys.length); res(); };
    img.src = spriteUrls[k];
    sprites[k] = img;
  }))).then(() => undefined);
}

// Recoloured copies (roof tint etc.), cached.
const tintCache = new Map<string, HTMLCanvasElement>();
export function tinted(key: string, color: string, fraction = 0.6): HTMLCanvasElement | HTMLImageElement {
  const img = sprites[key];
  if (!img || !img.width) return img;
  const ck = key + color + fraction;
  let c = tintCache.get(ck);
  if (c) return c;
  c = document.createElement("canvas");
  c.width = img.width; c.height = img.height;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = "color";
  g.fillStyle = color;
  g.fillRect(0, 0, img.width, img.height * fraction);
  g.globalCompositeOperation = "destination-in";
  g.drawImage(img, 0, 0);
  tintCache.set(ck, c);
  return c;
}
