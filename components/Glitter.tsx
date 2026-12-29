"use client";
import { useEffect, useRef } from "react";

/** لمعة ذهبية حية فوق الغلاف: تنساب بهدوء وتتناثر حول إصبع الضيف. */
export default function Glitter({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    let w = 0, h = 0, raf = 0;
    const pointer = { x: -999, y: -999 };
    type P = { x: number; y: number; vx: number; vy: number; r: number; a: number; tw: number };
    let parts: P[] = [];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(260, Math.floor((w * h) / 6500));
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - .5) * .25, vy: -.12 - Math.random() * .35,
        r: .7 + Math.random() * 2.1, a: .25 + Math.random() * .75, tw: Math.random() * Math.PI * 2,
      }));
    };
    const move = (e: PointerEvent) => { pointer.x = e.clientX; pointer.y = e.clientY; };
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        const dx = p.x - pointer.x, dy = p.y - pointer.y, d2 = dx * dx + dy * dy;
        if (d2 < 13000) { const d = Math.sqrt(d2) || 1; p.vx += (dx / d) * .22; p.vy += (dy / d) * .22; }
        p.vx *= .965; p.vy = p.vy * .965 - .012; p.x += p.vx; p.y += p.vy; p.tw += .06;
        if (p.y < -6) { p.y = h + 6; p.x = Math.random() * w; }
        if (p.x < -6) p.x = w + 6; if (p.x > w + 6) p.x = -6;
        const alpha = p.a * (.55 + .45 * Math.sin(p.tw));
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232,196,138,${alpha})`; ctx.shadowColor = "rgba(217,180,124,.9)"; ctx.shadowBlur = 7; ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    resize(); tick();
    window.addEventListener("resize", resize); window.addEventListener("pointermove", move, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); window.removeEventListener("pointermove", move); };
  }, [active]);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 z-[15] h-full w-full" />;
}
