// @ts-nocheck
import { useEffect, useRef } from "react";
import { playerSprite } from "@/game/art";

export function CharPreview({ look, size = 4, mode = "walk", className = "" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const lookRef = useRef(look); lookRef.current = look;
  useEffect(() => {
    let raf = 0; const start = performance.now();
    const draw = (t) => {
      raf = requestAnimationFrame(draw);
      const c = ref.current; if (!c) return; const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
      const el = (t - start) / 1000; const dir = [0, 2, 3, 1][Math.floor(el / 1.4) % 4]; const frame = Math.floor(el * 6) % 4;
      g.clearRect(0, 0, c.width, c.height);
      g.fillStyle = "rgba(0,0,0,0.25)"; g.beginPath(); g.ellipse(c.width / 2, c.height - 6 * size, 10 * size, 3 * size, 0, 0, 7); g.fill();
      g.drawImage(playerSprite(lookRef.current, dir, frame, mode), 0, 0, 40, 56, c.width / 2 - 20 * size, c.height - 56 * size + 4 * size, 40 * size, 56 * size);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [size, mode]);
  return <canvas ref={ref} width={44 * size} height={60 * size} className={"game-canvas " + className} aria-label="Character preview" />;
}
