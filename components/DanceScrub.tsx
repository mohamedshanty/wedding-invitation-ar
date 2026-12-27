"use client";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "./useScroll";

type Frames = { count: number; mobile: string; desktop: string };

/** يبني اسم الصورة رقم i من قالب فيه {n} (رقم من 3 خانات) */
const frameUrl = (pattern: string, i: number) => pattern.replace("{n}", String(i + 1).padStart(3, "0"));

/**
 * رقصة العروسين بتتبع الماوس:
 * سلسلة صور (مش فيديو) بترسم على canvas، ومكان الماوس بيختار الصورة، فالحركة ناعمة وبجودة الصورة الأصلية.
 * - الجوال: سحب بالإصبع يمين وشمال، وميلان الجوال على أندرويد. بدون لمس بترقص لحالها بهدوء.
 * - الصور بتنزل لما القسم يقرب: أول صورة، بعدين كل رابع صورة، بعدين الباقي.
 * - مع تقليل الحركة: الصورة الأولى بس.
 */
export default function DanceScrub({ frames, poster, alt }: { frames: Frames; poster: string; alt: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const n = frames.count;
    const imgs: (HTMLImageElement | null)[] = Array(n).fill(null);
    let pattern = "";
    let visible = false;
    let raf = 0;
    let current = 0; // الصورة الحالية (عشري للنعومة)
    let target = 0;
    let lastInput = 0;
    let drawn = -1;
    let px = 0; // للـ parallax
    let ppx = 0;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      drawn = -1;
    };

    const nearestLoaded = (i: number) => {
      for (let d = 0; d < n; d++) {
        const a = imgs[(i + d) % n];
        if (a?.complete && a.naturalWidth) return a;
        const b = imgs[(i - d + n) % n];
        if (b?.complete && b.naturalWidth) return b;
      }
      return null;
    };

    const draw = (i: number) => {
      const img = nearestLoaded(i);
      if (!img) return;
      const cw = canvas.width, ch = canvas.height;
      const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * s, h = img.naturalHeight * s;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    };

    const loop = (t: number) => {
      // بدون لمس أو ماوس لثانيتين: رقصة هادية رايحة جاية
      if (t - lastInput > 2000) target = (Math.sin(t / 2600) * 0.5 + 0.5) * (n - 1);
      current += (target - current) * 0.12;
      const i = Math.round(current);
      if (i !== drawn) { draw(i); drawn = i; }
      ppx += (px - ppx) * 0.08;
      canvas.style.transform = `translate3d(${ppx * -14}px, 0, 0) scale(1.06)`;
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    const start = () => { if (!raf && visible) raf = requestAnimationFrame(loop); };

    const load = () => {
      pattern = window.matchMedia("(min-width: 768px)").matches ? frames.desktop : frames.mobile;
      const order: number[] = [0];
      for (let i = 4; i < n; i += 4) order.push(i);
      for (let i = 1; i < n; i++) if (i % 4) order.push(i);
      let k = 0;
      // 4 تحميلات بنفس الوقت عشان ما نزحم الشبكة
      const next = () => {
        if (k >= order.length) return;
        const i = order[k++];
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          if (i === 0) { size(); draw(0); setReady(true); }
          next();
        };
        img.onerror = next;
        img.src = frameUrl(pattern, i);
        imgs[i] = img;
      };
      for (let c = 0; c < 4; c++) next();
    };

    const loadIo = new IntersectionObserver((e) => {
      if (!e[0].isIntersecting) return;
      loadIo.disconnect();
      load();
    }, { rootMargin: "120% 0px" });
    loadIo.observe(wrap);

    const visIo = new IntersectionObserver((e) => {
      visible = e[0].isIntersecting;
      if (visible) start();
    });
    visIo.observe(wrap);

    const setFromX = (clientX: number) => {
      const x = Math.min(1, Math.max(0, clientX / window.innerWidth));
      target = x * (n - 1);
      px = x - 0.5;
      lastInput = performance.now();
    };
    const onMove = (e: PointerEvent) => { if (visible && e.pointerType === "mouse") setFromX(e.clientX); };
    // السحب بالإصبع: بيكمّل من مكان الرقصة الحالي
    let dragX = 0, dragFrom = 0;
    const onDown = (e: PointerEvent) => { if (e.pointerType !== "mouse") { dragX = e.clientX; dragFrom = current; } };
    const onDrag = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      const dx = (e.clientX - dragX) / window.innerWidth;
      target = Math.min(n - 1, Math.max(0, dragFrom + dx * (n - 1) * 1.4));
      px = dx;
      lastInput = performance.now();
    };
    const onTilt = (e: DeviceOrientationEvent) => {
      if (!visible || e.gamma == null) return;
      const x = Math.min(1, Math.max(0, (e.gamma + 30) / 60));
      target = x * (n - 1);
      px = x - 0.5;
      lastInput = performance.now();
    };
    const onResize = () => { size(); };

    window.addEventListener("pointermove", onMove, { passive: true });
    wrap.addEventListener("pointerdown", onDown, { passive: true });
    wrap.addEventListener("pointermove", onDrag, { passive: true });
    window.addEventListener("deviceorientation", onTilt, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      loadIo.disconnect();
      visIo.disconnect();
      window.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerdown", onDown);
      wrap.removeEventListener("pointermove", onDrag);
      window.removeEventListener("deviceorientation", onTilt);
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
      imgs.forEach((im) => { if (im) im.src = ""; });
    };
  }, [frames.count, frames.mobile, frames.desktop]);

  return (
    <div ref={wrapRef} className="relative h-full w-full overflow-hidden" style={{ touchAction: "pan-y" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} alt={alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      <canvas ref={canvasRef} aria-hidden className={`absolute inset-0 h-full w-full will-change-transform transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
}
